import { defineComponent, h, markRaw, type PropType } from 'vue'
import {
  numberAggregates,
  usesRoundedSubtotals,
  type FooterTotalSource,
  type FooterRoundingOverride,
  uid,
  type FooterCalculation,
  type FooterFormat,
  type RowFilter,
} from '@formivue/shared'
import { FooterAdjustmentVisibilitySetter } from './FooterAdjustmentVisibilitySetter'
import { FooterRoundingDistributionSetter } from './FooterRoundingDistributionSetter'
import { FooterFormatSetter } from './FooterFormatSetter'
import { FooterTotalSourceSetter } from './FooterTotalSourceSetter'
import { FooterFilterSetter } from './FooterFilterSetter'
import type { footerFieldOptions } from './array-footer'
import { arrayMessage } from './runtime'

const messages = {
  en: {
    add: 'Add calculation',
    remove: 'Remove calculation',
    up: 'Move up',
    down: 'Move down',
    label: 'Label',
    aggregate: 'Aggregation',
    scope: 'Show in',
    both: 'Total and subtotals',
    total: 'Total only',
    subtotal: 'Subtotals only',
    group: 'Select a grouping field on the list to show subtotals.',
  },
  fr: {
    add: 'Ajouter un calcul',
    remove: 'Supprimer le calcul',
    up: 'Monter',
    down: 'Descendre',
    label: 'Libellé',
    aggregate: 'Agrégation',
    scope: 'Afficher dans',
    both: 'Total et sous-totaux',
    total: 'Total uniquement',
    subtotal: 'Sous-totaux uniquement',
    group:
      'Choisissez un champ de regroupement sur la liste pour afficher les sous-totaux.',
  },
  es: {
    add: 'Añadir cálculo',
    remove: 'Eliminar cálculo',
    up: 'Subir',
    down: 'Bajar',
    label: 'Etiqueta',
    aggregate: 'Agregación',
    scope: 'Mostrar en',
    both: 'Total y subtotales',
    total: 'Solo total',
    subtotal: 'Solo subtotales',
    group: 'Elige un campo de agrupación en la lista para mostrar subtotales.',
  },
}
const control = 'min-w-0 w-full rounded border bg-background p-1 text-sm'
export const FooterCalculationsSetter = markRaw(
  defineComponent({
    name: 'FooterCalculationsSetter',
    inheritAttrs: false,
    props: {
      value: Array as PropType<FooterCalculation[]>,
      options: {
        type: Array as PropType<ReturnType<typeof footerFieldOptions>>,
        required: true,
      },
      grouped: Boolean,
      tableShowAdjustment: Boolean,
      tableDistribution: Object as PropType<FooterRoundingOverride>,
      tableDefault: {
        type: String as PropType<FooterTotalSource>,
        default: 'rows',
      },
    },
    emits: ['change'],
    setup(props, { emit }) {
      return () => {
        const locale = arrayMessage('locale')?.slice(0, 2)
        const t = messages[locale === 'fr' || locale === 'es' ? locale : 'en']
        const items = Array.isArray(props.value) ? props.value : []
        const save = (next: FooterCalculation[]) =>
          emit('change', next.length ? next : undefined)
        const button = (
          label: string,
          run: () => void,
          text = label,
          disabled = false,
        ) =>
          h(
            'button',
            {
              type: 'button',
              'aria-label': label,
              title: label,
              class: control,
              disabled,
              onClick: run,
            },
            text,
          )
        return h(
          'div',
          { class: 'grid gap-2 w-full', 'data-slot': 'footer-calculations' },
          [
            ...items.map((entry, index) => {
              const remove = () => save(items.filter((_, i) => i !== index))
              if (!entry || typeof entry !== 'object')
                return button(t.remove, remove)
              const patch = (change: Partial<FooterCalculation>) =>
                save(
                  items.map((old, i) =>
                    i === index ? { ...old, ...change } : old,
                  ),
                )
              const move = (target: number) => {
                const next = items.slice()
                next.splice(index, 1)
                next.splice(target, 0, entry)
                save(next)
              }
              const scope = entry.scope ?? 'both'
              const groupedSum =
                props.grouped && scope === 'both' && entry.aggregate === 'sum'
              return h(
                'fieldset',
                {
                  key: entry?.id ?? index,
                  class: 'grid gap-2 min-w-0 border rounded p-2',
                },
                [
                  h(
                    'legend',
                    index +
                      1 +
                      ' · ' +
                      (entry.label ||
                        arrayMessage(entry.aggregate) ||
                        entry.aggregate),
                  ),
                  h('input', {
                    class: control,
                    'aria-label': t.label,
                    placeholder: t.label,
                    value: entry.label ?? '',
                    onChange: (e: Event) =>
                      patch({ label: (e.target as HTMLInputElement).value }),
                  }),
                  h(
                    'select',
                    {
                      class: control,
                      'aria-label': t.aggregate,
                      value: entry.aggregate,
                      onChange: (e: Event) =>
                        patch({
                          aggregate:
                            numberAggregates[
                              (e.target as HTMLSelectElement).selectedIndex
                            ],
                        }),
                    },
                    numberAggregates.map((value) =>
                      h('option', { value }, arrayMessage(value) ?? value),
                    ),
                  ),
                  h(
                    'select',
                    {
                      class: control,
                      'aria-label': t.scope,
                      value: scope,
                      onChange: (e: Event) =>
                        patch({
                          scope: (e.target as HTMLSelectElement)
                            .value as FooterCalculation['scope'],
                        }),
                    },
                    (['both', 'total', 'subtotal'] as const).map((value) =>
                      h('option', { value }, t[value]),
                    ),
                  ),
                  !props.grouped && scope === 'subtotal'
                    ? h('small', t.group)
                    : null,
                  props.grouped &&
                    scope === 'both' &&
                    h(FooterTotalSourceSetter, {
                      value: entry.totalSource,
                      tableDefault: props.tableDefault,
                      onChange: (totalSource?: FooterTotalSource) =>
                        patch({ totalSource }),
                    }),
                  groupedSum &&
                    h(FooterRoundingDistributionSetter, {
                      tableDefault: props.tableDistribution,
                      value: entry.roundingDistribution,
                      onChange: (
                        roundingDistribution?: FooterRoundingOverride,
                      ) => patch({ roundingDistribution }),
                    }),
                  groupedSum &&
                    h(FooterAdjustmentVisibilitySetter, {
                      tableDefault: props.tableShowAdjustment,
                      value: entry.showAdjustment,
                      onChange: (showAdjustment?: boolean) =>
                        patch({ showAdjustment }),
                    }),
                  h(FooterFilterSetter, {
                    independent: true,
                    options: props.options,
                    value: entry.filter,
                    onChange: (filter?: RowFilter) => patch({ filter }),
                  }),
                  scope !== 'subtotal' &&
                    h(FooterFormatSetter, {
                      fixedStage:
                        entry.aggregate === 'count' ||
                        usesRoundedSubtotals(
                          entry.totalSource ?? props.tableDefault,
                          props.grouped,
                          scope,
                        ),
                      value: entry.totalFormat,
                      onChange: (totalFormat?: FooterFormat) =>
                        patch({ totalFormat }),
                    }),
                  scope !== 'total' &&
                    props.grouped &&
                    h(FooterFormatSetter, {
                      fixedStage: entry.aggregate === 'count',
                      subtotal: true,
                      value: entry.subtotalFormat,
                      onChange: (subtotalFormat?: FooterFormat) =>
                        patch({ subtotalFormat }),
                    }),
                  h('div', { class: 'flex gap-1' }, [
                    button(t.up, () => move(index - 1), '↑', index === 0),
                    button(
                      t.down,
                      () => move(index + 1),
                      '↓',
                      index === items.length - 1,
                    ),
                    button(t.remove, remove, '×'),
                  ]),
                ],
              )
            }),
            button(t.add, () =>
              save([
                ...items,
                {
                  id: uid(),
                  aggregate: 'sum',
                  scope: props.grouped ? 'both' : 'total',
                },
              ]),
            ),
          ],
        )
      }
    },
  }),
)
