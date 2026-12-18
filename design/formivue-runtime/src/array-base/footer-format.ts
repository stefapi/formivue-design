import {
  createRoundedFooterSummary,
  footerRoundingModes,
  type FooterFormat,
  type NumberAggregate,
} from '@formivue/shared'
import {
  numberFormatter,
  type NumberPresentation,
} from '@formivue-design/vue-ui'

export function footerPresentation(
  op: NumberAggregate,
  field: NumberPresentation,
  override: FooterFormat | undefined,
  language?: string,
) {
  const base: NumberPresentation =
    op === 'count'
      ? {
          precision: 0,
          locale: field.locale,
          useGrouping: field.useGrouping,
        }
      : field
  const settings = { ...base, ...override }
  settings.locale =
    settings.locale || (field.format || override?.format ? language : undefined)
  const formatter = numberFormatter(settings)
  const mode = footerRoundingModes.includes(override?.roundingMode)
    ? override.roundingMode
    : undefined
  const perRow = op !== 'count' && override?.roundingStage === 'row'
  const decimals =
    formatter.resolvedOptions().maximumFractionDigits +
    (settings.format === 'percent' ? 2 : 0)
  return {
    formatter,
    rounding: {
      decimals,
      mode: mode ?? ('halfUp' as const),
      stage: perRow ? ('row' as const) : ('final' as const),
      exact: perRow || !!mode || override?.precision !== undefined,
    },
  }
}

export function footerDisplay(
  op: NumberAggregate,
  field: NumberPresentation,
  override: FooterFormat | undefined,
  language?: string,
) {
  const { formatter, rounding } = footerPresentation(
    op,
    field,
    override,
    language,
  )
  // All groups for this calculation share the same locale and unit.
  const formats = new Map<string, Intl.NumberFormat>()
  return () => {
    const summary = createRoundedFooterSummary(op, rounding)
    return {
      ...summary,
      rounding,
      text(decimal = summary.result(), signed = false) {
        if (decimal === null) return '—'
        const digits = Number(decimal.split('e-')[1] ?? 0)
        let display = formatter
        if (signed || digits > rounding.decimals) {
          const precision = Math.max(digits, rounding.decimals)
          const key = precision + (signed ? '+' : '')
          const cached = formats.get(key)
          if (cached) display = cached
          else {
            const options = formatter.resolvedOptions()
            display = new Intl.NumberFormat(options.locale, {
              style: options.style,
              currency: options.currency,
              useGrouping: options.useGrouping,
              minimumFractionDigits: options.minimumFractionDigits,
              maximumFractionDigits:
                precision - (options.style === 'percent' ? 2 : 0),
              signDisplay: signed ? 'exceptZero' : 'auto',
            })
            formats.set(key, display)
          }
        }
        return (display.format as (value: string | number) => string)(decimal)
      },
    }
  }
}
