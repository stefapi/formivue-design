import {
  createNumberSummary,
  footerRoundingModes,
  type NumberAggregate,
  type GroupKey,
  type FooterRoundingDistribution,
  type FooterFormat,
} from './number-summary'

type Mode = FooterFormat['roundingMode']

// Precision is expressed in data units, including for percentages.
export interface FooterRounding {
  decimals: number
  mode?: Mode
  stage?: FooterFormat['roundingStage']
  exact?: boolean
}

export function isFooterRounding(value: unknown): value is FooterRounding {
  const v = value as FooterRounding
  return (
    Number.isInteger(v?.decimals) &&
    v.decimals >= 0 &&
    v.decimals <= 20 &&
    (v.stage === undefined || v.stage === 'row' || v.stage === 'final') &&
    (v.mode === undefined || footerRoundingModes.includes(v.mode)) &&
    (v.exact === undefined || typeof v.exact === 'boolean')
  )
}

// Align decimal coefficients before summing. A binary sum like 0.1 + 0.2
// must not round up to 0.31 when the user selects ceiling.
function decimal(value: number | string) {
  const [mantissa, exponent = '0'] = String(value).split('e')
  const fraction = mantissa.split('.')[1]?.length ?? 0
  return {
    units: BigInt(mantissa.replace('.', '')),
    scale: fraction - Number(exponent),
  }
}

function rounded(n: bigint, d: bigint, mode: Mode) {
  const quotient = n / d
  const rest = n % d
  if (!rest || mode === 'trunc') return quotient
  const step = n < 0n ? -1n : 1n
  if (mode === 'floor') return n < 0n ? quotient - 1n : quotient
  if (mode === 'ceil') return n > 0n ? quotient + 1n : quotient
  const twice = rest * step * 2n
  const up =
    twice > d || (twice === d && (mode === 'halfUp' || quotient % 2n !== 0n))
  return up ? quotient + step : quotient
}

function quantize(
  coefficient: bigint,
  scale: number,
  digits: number,
  mode: Mode,
  divisor = 1n,
) {
  const shift = digits - scale
  if (shift > 0) coefficient *= 10n ** BigInt(shift)
  if (shift < 0) divisor *= 10n ** BigInt(-shift)
  return rounded(coefficient, divisor, mode ?? 'halfUp')
}
function finish(
  coefficient: bigint,
  scale: number,
  digits: number,
  mode: Mode,
  divisor = 1n,
) {
  const result = quantize(coefficient, scale, digits, mode, divisor)
  const text = result + 'e-' + digits
  return Number.isFinite(Number(text)) ? text : null
}

// Inputs are the decimal results of a single metric, never localized text.
// Add them exactly, then apply the grand total precision once.
const roundedValue = /^-?\d{1,330}(?:e-(?:[0-9]|1[0-9]|20))?$/

export function sumRoundedSubtotals(
  values: Iterable<string | null>,
  rounding?: FooterRounding,
) {
  if (rounding && !isFooterRounding(rounding))
    throw new Error('Invalid footer rounding')
  let units = 0n,
    scale = 0
  for (const value of values) {
    if (value === null) continue
    if (!roundedValue.test(value)) throw new Error('Invalid rounded subtotal')
    const item = decimal(value)
    if (item.scale > scale) {
      units *= 10n ** BigInt(item.scale - scale)
      scale = item.scale
    }
    units += item.units * 10n ** BigInt(scale - item.scale)
  }
  const raw = finish(units, scale, scale, undefined)
  return {
    raw,
    rounded: rounding
      ? finish(units, scale, rounding.decimals, rounding.mode)
      : raw,
  }
}

// Return a decimal string so both Intl and exact formulas can consume
// the result without a binary floating-point conversion in between.
export function createRoundedFooterSummary(
  op: NumberAggregate,
  settings: FooterRounding,
) {
  if (!isFooterRounding(settings)) throw new Error('Invalid footer rounding')
  const { decimals: digits, mode } = settings
  const perRow = settings.stage === 'row'
  if (op === 'count' || (!perRow && settings.exact === false)) {
    // Inherited display defaults historically round the numeric summary.
    const raw = createNumberSummary()
    return {
      add: raw.add,
      sumParts() {
        const { min, sum } = raw.result()
        return min === null || sum === null ? null : decimal(sum)
      },
      result() {
        const value = raw.result()[op]
        if (value === null) return null
        if (op === 'count') return String(value)
        const item = decimal(value)
        return finish(item.units, item.scale, digits, mode)
      },
    }
  }
  let count = 0,
    units = 0n,
    scale = digits,
    extreme: number | undefined
  return {
    add(value: unknown) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return
      if (op === 'min' || op === 'max') {
        if (
          extreme !== undefined &&
          (op === 'min' ? value >= extreme : value <= extreme)
        )
          return
        extreme = value
        units = 0n
      }
      const item = decimal(value)
      // A row-rounded accumulator stays in integer units of the requested
      // precision. Only division for an average can introduce new fractions.
      if (perRow) {
        units += quantize(item.units, item.scale, digits, mode)
        count++
        return
      }
      if (item.scale > scale) {
        units *= 10n ** BigInt(item.scale - scale)
        scale = item.scale
      }
      units += item.units * 10n ** BigInt(scale - item.scale)
      count++
    },
    sumParts: () => (count ? { units, scale } : null),
    result() {
      if (!count && op !== 'sum') return null
      return finish(
        units,
        scale,
        digits,
        mode,
        op === 'average' ? BigInt(count) : 1n,
      )
    },
  }
}

type FooterGroups = ReadonlyMap<
  GroupKey,
  ReturnType<typeof createRoundedFooterSummary>
>

export function distributeFooterRounding(
  target: string | null,
  groups: FooterGroups,
  distribution?: FooterRoundingDistribution,
) {
  return allocate(target, groups, distribution, (adjusted) => adjusted)
}

// Keep the signed integer share at the allocation precision. Subtracting
// two localized or binary amounts can lose a small correction entirely.
export function footerRoundingChanges(
  target: string | null,
  groups: FooterGroups,
  distribution?: FooterRoundingDistribution,
) {
  return allocate(target, groups, distribution, (adjusted, units, digits) => ({
    adjusted,
    adjustment: units + 'e-' + digits,
  }))
}

// Use a typed key for ties so dragging a row never changes the recipient.
function allocate<T>(
  target: string | null,
  groups: FooterGroups,
  distribution: FooterRoundingDistribution | undefined,
  project: (adjusted: string, units: bigint, digits: number) => T,
) {
  const changes = new Map<GroupKey, T>()
  if (target === null) return changes
  if (!roundedValue.test(target)) throw new Error('Invalid rounded total')
  const total = decimal(target)
  let digits = 0
  let scale = total.scale
  const entries = []
  for (const [key, summary] of groups) {
    const value = summary.result()
    if (value === null) return changes
    const raw = summary.sumParts()
    if (!raw) continue
    const shown = decimal(value)
    digits = Math.max(digits, shown.scale)
    scale = Math.max(scale, raw.scale, digits)
    entries.push({ key, raw, shown })
  }
  if (!entries.length) return changes
  // Only extend subtotal precision if the target cannot be expressed in
  // subtotal units. Trailing zeroes in the grand total don't count.
  while (total.scale > digits && total.units % 10n === 0n) {
    total.units /= 10n
    total.scale--
  }
  digits = Math.max(digits, total.scale)
  const align = (value: ReturnType<typeof decimal>, places: number) =>
    value.units * 10n ** BigInt(places - value.scale)
  let delta = align(total, digits)
  const ranked = entries.map(({ key, raw, shown }) => {
    const units = align(shown, digits)
    const amount = align(raw, scale)
    delta -= units
    return {
      key,
      units,
      weight: amount < 0n ? -amount : amount,
      score: amount - align(shown, scale),
      share: 0n,
      tie: JSON.stringify(key),
    }
  })
  if (!delta) return changes
  const direction = delta > 0n ? 1n : -1n
  const designated =
    distribution?.method === 'designated'
      ? ranked.find((entry) => entry.key === distribution.group)
      : undefined
  const weight =
    distribution?.method === 'proportional'
      ? ranked.reduce((sum, entry) => sum + entry.weight, 0n)
      : 0n
  // Use the original allocation if the target group is missing or all
  // weights are zero. No new group is created by a rounding adjustment.
  let remaining = delta * direction
  for (const entry of ranked) {
    if (designated) {
      entry.share = entry === designated ? delta : 0n
    } else if (weight) {
      const numerator = delta * entry.weight
      entry.share = numerator / weight
      entry.score = numerator % weight
    } else {
      entry.share = delta / BigInt(ranked.length)
    }
    remaining -= entry.share * direction
  }
  // The remainder is strictly smaller than the number of groups.
  const extra = Number(remaining)
  if (extra)
    ranked.sort((a, b) => {
      if (a.score === b.score) return a.tie < b.tie ? -1 : 1
      return a.score > b.score ? -Number(direction) : Number(direction)
    })
  for (const [index, entry] of ranked.entries()) {
    const adjustment = entry.share + (index < extra ? direction : 0n)
    if (!adjustment) continue
    const value = finish(entry.units + adjustment, digits, digits, undefined)
    if (value === null) {
      changes.clear()
      break
    }
    changes.set(entry.key, project(value, adjustment, digits))
  }
  return changes
}
