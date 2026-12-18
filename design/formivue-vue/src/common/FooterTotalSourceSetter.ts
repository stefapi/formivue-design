import { defineComponent, h, markRaw, type PropType } from 'vue'
import type { FooterTotalSource } from '@formivue/shared'
import { arrayMessage } from './runtime'

const labels = {
  en: {
    title: 'Grand total source',
    inherit: 'Table setting',
    rows: 'Rows',
    roundedSubtotals: 'Sum of rounded subtotals',
    hint: 'Uses the subtotal filter and rounds the sum once.',
  },
  fr: {
    title: 'Source du total général',
    inherit: 'Réglage du tableau',
    rows: 'Lignes',
    roundedSubtotals: 'Somme des sous-totaux arrondis',
    hint: 'Le filtre des sous-totaux s’applique. La somme est arrondie une seule fois.',
  },
  es: {
    title: 'Origen del total general',
    inherit: 'Ajuste de la tabla',
    rows: 'Filas',
    roundedSubtotals: 'Suma de subtotales redondeados',
    hint: 'Usa el filtro de subtotales y redondea la suma una vez.',
  },
}

export const FooterTotalSourceSetter = markRaw(
  defineComponent({
    name: 'FooterTotalSourceSetter',
    inheritAttrs: false,
    props: {
      value: String as PropType<FooterTotalSource>,
      tableDefault: String as PropType<FooterTotalSource>,
    },
    emits: ['change'],
    setup(props, { emit }) {
      return () => {
        const locale = arrayMessage('locale')?.slice(0, 2)
        const t = labels[locale === 'fr' || locale === 'es' ? locale : 'en']
        const source = props.value ?? props.tableDefault ?? 'rows'
        return h('label', { class: 'grid gap-1 w-full text-sm' }, [
          t.title,
          h(
            'select',
            {
              class: 'min-w-0 w-full rounded border bg-background p-1',
              'aria-label': t.title,
              value: props.value ?? (props.tableDefault ? '' : 'rows'),
              onChange: (event: Event) =>
                emit(
                  'change',
                  (event.target as HTMLSelectElement).value || undefined,
                ),
            },
            [
              props.tableDefault
                ? h(
                    'option',
                    { value: '' },
                    t.inherit + ' · ' + t[props.tableDefault],
                  )
                : null,
              h('option', { value: 'rows' }, t.rows),
              h('option', { value: 'roundedSubtotals' }, t.roundedSubtotals),
            ],
          ),
          source === 'roundedSubtotals'
            ? h('small', { class: 'text-muted-foreground' }, t.hint)
            : null,
        ])
      }
    },
  }),
)
