import type { PropType } from 'vue'

export type NumberFormat = 'decimal' | 'currency' | 'percent'
export interface NumberPresentation {
  format?: NumberFormat
  currency?: string
  locale?: string
  precision?: number
  useGrouping?: boolean
}

export const numberFormatProps = {
  format: String as PropType<NumberFormat>,
  currency: String,
  locale: String,
  precision: Number,
  useGrouping: { type: Boolean, default: undefined },
}

export function numericValue(value: unknown) {
  if (typeof value === 'string' && value.trim()) value = Number(value)
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

// Keep Intl and the editable number parser on the same locale and options.
// A partially typed locale or currency must not break the designer canvas.
export function numberPresentation(props: NumberPresentation, editing = false) {
  const style =
    props.format === 'currency' || props.format === 'percent'
      ? props.format
      : 'decimal'
  let locale = 'en-US'
  try {
    const requested =
      props.locale?.trim() ||
      (props.format && typeof navigator !== 'undefined'
        ? navigator.language
        : locale)
    locale = Intl.NumberFormat.supportedLocalesOf(requested)[0] ?? locale
  } catch {
    /* Invalid language tag while editing. */
  }
  const options: Intl.NumberFormatOptions = { style }
  if (style === 'currency') {
    const code =
      typeof props.currency === 'string'
        ? props.currency.trim().toUpperCase()
        : undefined
    options.currency = code && /^[A-Z]{3}$/.test(code) ? code : 'EUR'
  }
  if (typeof props.useGrouping === 'boolean')
    options.useGrouping = props.useGrouping
  const { precision } = props
  const max = style === 'percent' ? 18 : 20
  if (editing) {
    options.maximumFractionDigits = max
    options.minimumFractionDigits = 0
  } else if (
    typeof precision === 'number' &&
    Number.isInteger(precision) &&
    precision >= 0
  ) {
    options.minimumFractionDigits = options.maximumFractionDigits = Math.min(
      precision,
      max,
    )
  } else if (style === 'percent') options.maximumFractionDigits = 2
  return { locale, options }
}

export function numberFormatter(props: NumberPresentation) {
  const { locale, options } = numberPresentation(props)
  return new Intl.NumberFormat(locale, options)
}

export function formatNumber(value: unknown, props: NumberPresentation) {
  const number = numericValue(value)
  if (number === null) return undefined
  return numberFormatter(props).format(number)
}
