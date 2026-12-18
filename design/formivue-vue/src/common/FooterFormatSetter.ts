import { defineComponent, h, markRaw, type PropType } from 'vue'
import { footerRoundingModes, type FooterFormat } from '@formivue/shared'
import { arrayMessage } from './runtime'

const labels = {
  en: {
    total: 'Total format',
    subtotal: 'Subtotal format',
    inherit: 'Inherit',
    reset: 'Restore defaults',
    format: 'Number format',
    decimal: 'Number',
    currency: 'Currency',
    percent: 'Percentage',
    code: 'Currency code',
    locale: 'Locale',
    grouping: 'Group thousands',
    yes: 'Yes',
    no: 'No',
    precision: 'Decimal places',
    stage: 'When to round',
    row: 'Each row before aggregation',
    final: 'Final result',
    rounding: 'Rounding mode',
    halfUp: 'Nearest, ties away from zero',
    halfEven: 'Nearest, ties to even',
    floor: 'Floor',
    ceil: 'Ceiling',
    trunc: 'Truncate toward zero',
  },
  fr: {
    total: 'Format du total',
    subtotal: 'Format des sous-totaux',
    inherit: 'Hériter',
    reset: 'Rétablir les valeurs par défaut',
    format: 'Format numérique',
    decimal: 'Nombre',
    currency: 'Monnaie',
    percent: 'Pourcentage',
    code: 'Code devise',
    locale: 'Langue et région',
    grouping: 'Séparer les milliers',
    yes: 'Oui',
    no: 'Non',
    precision: 'Décimales',
    stage: 'Quand arrondir',
    row: 'Chaque ligne avant agrégation',
    final: 'Résultat final',
    rounding: 'Mode d’arrondi',
    halfUp: 'Au plus proche, égalité loin de zéro',
    halfEven: 'Au plus proche, égalité au pair',
    floor: 'Vers le bas',
    ceil: 'Vers le haut',
    trunc: 'Tronquer vers zéro',
  },
  es: {
    total: 'Formato del total',
    subtotal: 'Formato de subtotales',
    inherit: 'Heredar',
    reset: 'Restaurar valores',
    format: 'Formato numérico',
    decimal: 'Número',
    currency: 'Moneda',
    percent: 'Porcentaje',
    code: 'Código de moneda',
    locale: 'Idioma y región',
    grouping: 'Separar miles',
    yes: 'Sí',
    no: 'No',
    precision: 'Decimales',
    stage: 'Cuándo redondear',
    row: 'Cada fila antes de agregar',
    final: 'Resultado final',
    rounding: 'Modo de redondeo',
    halfUp: 'Al más cercano, empate lejos de cero',
    halfEven: 'Al más cercano, empate al par',
    floor: 'Hacia abajo',
    ceil: 'Hacia arriba',
    trunc: 'Truncar hacia cero',
  },
}
const control = 'min-w-0 w-full rounded border bg-background p-1 text-sm'

export const FooterFormatSetter = markRaw(
  defineComponent({
    name: 'FooterFormatSetter',
    inheritAttrs: false,
    props: {
      value: Object as PropType<FooterFormat>,
      subtotal: Boolean,
      fixedStage: Boolean,
    },
    emits: ['change'],
    setup(props, { emit }) {
      return () => {
        const locale = arrayMessage('locale')?.slice(0, 2)
        const t = labels[locale === 'fr' || locale === 'es' ? locale : 'en']
        const value = props.value ?? {}
        function change(key: keyof FooterFormat, next: unknown) {
          const settings = { ...value, [key]: next }
          if (next === '') delete settings[key]
          emit('change', Object.keys(settings).length ? settings : undefined)
        }
        function select(
          key: 'format' | 'roundingMode' | 'useGrouping' | 'roundingStage',
          title: string,
          choices: readonly string[],
          defaultValue = '',
        ) {
          return h('label', [
            title,
            h(
              'select',
              {
                class: control,
                'aria-label': title,
                value: String(value[key] ?? defaultValue),
                onChange: (e: Event) => {
                  const v = (e.target as HTMLSelectElement).value
                  change(key, key === 'useGrouping' && v ? v === 'true' : v)
                },
              },
              (defaultValue ? choices : ['', ...choices]).map((v) =>
                h(
                  'option',
                  { value: v },
                  v === 'true'
                    ? t.yes
                    : v === 'false'
                      ? t.no
                      : v
                        ? t[v]
                        : t.inherit,
                ),
              ),
            ),
          ])
        }
        function input(
          key: 'precision' | 'currency' | 'locale',
          title: string,
          placeholder: string,
        ) {
          const digits = key === 'precision'
          return h('label', [
            title,
            h('input', {
              class: control,
              'aria-label': title,
              placeholder,
              type: digits ? 'number' : 'text',
              ...(digits
                ? { min: 0, max: 18, step: 1 }
                : key === 'currency'
                  ? { maxlength: 3 }
                  : {}),
              value: value[key] ?? '',
              onChange: (event: Event) => {
                const el = event.target as HTMLInputElement
                if (digits && !el.validity.valid) {
                  el.value = String(value[key] ?? '')
                  return
                }
                const v = el.value.trim()
                change(
                  key,
                  digits && v
                    ? Number(v)
                    : key === 'currency'
                      ? v.toUpperCase()
                      : v,
                )
              },
            }),
          ])
        }
        return h(
          'details',
          {
            class: 'min-w-0 w-full text-sm',
            'data-slot': props.subtotal ? 'subtotal-format' : 'total-format',
          },
          [
            h(
              'summary',
              { class: 'cursor-pointer' },
              props.subtotal ? t.subtotal : t.total,
            ),
            h('div', { class: 'grid gap-2 p-1' }, [
              select('format', t.format, ['decimal', 'currency', 'percent']),
              (!value.format || value.format === 'currency') &&
                input('currency', t.code, 'EUR'),
              input('locale', t.locale, 'fr-FR, en-US…'),
              select('useGrouping', t.grouping, ['true', 'false']),
              input('precision', t.precision, t.inherit),
              !props.fixedStage &&
                select('roundingStage', t.stage, ['final', 'row'], 'final'),
              select('roundingMode', t.rounding, footerRoundingModes),
              props.value &&
                h(
                  'button',
                  {
                    type: 'button',
                    class: control,
                    onClick: () => emit('change', undefined),
                  },
                  t.reset,
                ),
            ]),
          ],
        )
      }
    },
  }),
)
