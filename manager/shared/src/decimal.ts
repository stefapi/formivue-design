import type { FooterFormat } from './number-summary'
type Mode = FooterFormat['roundingMode']
// Align decimal coefficients before summing. A binary sum like 0.1 + 0.2
// must not round up to 0.31 when the user selects ceiling.
export function decimal(value: number | string) {
  const [mantissa, exponent = '0'] = String(value).split('e')
  const fraction = mantissa.split('.')[1]?.length ?? 0
  return {
    units: BigInt(mantissa.replace('.', '')),
    scale: fraction - Number(exponent),
  }
}

export function rounded(n: bigint, d: bigint, mode: Mode) {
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

export function quantize(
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
export function finish(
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
