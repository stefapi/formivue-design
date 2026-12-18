import Decimal from 'decimal.js'

// Isolate arithmetic from the host's Decimal settings. Allow enough significant
// digits for a sum spanning the full range of finite form numbers.
export const Exact = Decimal.clone({
  precision: 660,
  rounding: Decimal.ROUND_HALF_EVEN,
})
const modes = {
  halfUp: Decimal.ROUND_HALF_UP,
  halfEven: Decimal.ROUND_HALF_EVEN,
  floor: Decimal.ROUND_FLOOR,
  ceil: Decimal.ROUND_CEIL,
  trunc: Decimal.ROUND_DOWN,
}
export type RoundingMode = keyof typeof modes
export const roundingModes = Object.keys(modes) as RoundingMode[]
export const maxDecimals = 15
export interface Rounding {
  decimals: number
  mode?: RoundingMode
}

export function canRound(operation: unknown) {
  return (
    operation === 'footerTotal' ||
    operation === 'footerSubtotal' ||
    operation === 'sum' ||
    operation === 'average' ||
    operation === 'min' ||
    operation === 'max'
  )
}
export function validRounding(value: unknown, operation: unknown): boolean {
  if (value === undefined) return true
  return (
    (operation === 'formula' || canRound(operation)) &&
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => key === 'decimals' || key === 'mode') &&
    'decimals' in value &&
    typeof value.decimals === 'number' &&
    Number.isInteger(value.decimals) &&
    value.decimals >= 0 &&
    value.decimals <= maxDecimals &&
    (!('mode' in value) ||
      (typeof value.mode === 'string' && Object.hasOwn(modes, value.mode)))
  )
}

export function round(value: Decimal, settings?: Rounding) {
  return settings
    ? value.toDecimalPlaces(settings.decimals, modes[settings.mode ?? 'halfUp'])
    : value
}
export function toNumber(value: Decimal) {
  const result = value.toNumber()
  return Number.isFinite(result) ? (result === 0 ? 0 : result) : null
}

// Used only for sums and averages within an explicit rounding boundary.
export function createDecimalSummary() {
  let sum = new Exact(0),
    numbers = 0
  return {
    add(value: unknown) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        sum = sum.plus(value)
        numbers++
      }
    },
    result: () => ({ sum, average: numbers ? sum.div(numbers) : null }),
  }
}
