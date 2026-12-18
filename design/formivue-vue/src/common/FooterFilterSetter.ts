import { defineComponent, h, markRaw, type PropType } from 'vue'
import {
  isRowFilter,
  type RowCondition,
  type RowFilter,
} from '@formivue/shared'
import { arrayMessage } from './runtime'
import type { footerFieldOptions } from './array-footer'

const labels = {
  en: {
    inherit: 'Table filter',
    unfiltered: 'All rows',
    custom: 'Custom filter',
    selection: 'Row selection',
    add: 'Add condition',
    remove: 'Remove condition',
    all: 'All conditions',
    any: 'Any condition',
    field: 'Field',
    operator: 'Operator',
    value: 'Value',
    mode: 'Match',
    empty: 'Is empty',
    notEmpty: 'Is not empty',
    contains: 'Contains',
    yes: 'Yes',
    no: 'No',
    missing: 'Missing field',
    invalid: 'Invalid filter',
  },
  fr: {
    inherit: 'Filtre du tableau',
    unfiltered: 'Toutes les lignes',
    custom: 'Filtre personnalisé',
    selection: 'Sélection des lignes',
    add: 'Ajouter une condition',
    remove: 'Supprimer la condition',
    all: 'Toutes les conditions',
    any: 'Au moins une condition',
    field: 'Champ',
    operator: 'Opérateur',
    value: 'Valeur',
    mode: 'Correspondance',
    empty: 'Est vide',
    notEmpty: 'N’est pas vide',
    contains: 'Contient',
    yes: 'Oui',
    no: 'Non',
    missing: 'Champ introuvable',
    invalid: 'Filtre invalide',
  },
  es: {
    inherit: 'Filtro de la tabla',
    unfiltered: 'Todas las filas',
    custom: 'Filtro personalizado',
    selection: 'Selección de filas',
    add: 'Añadir condición',
    remove: 'Eliminar condición',
    all: 'Todas las condiciones',
    any: 'Alguna condición',
    field: 'Campo',
    operator: 'Operador',
    value: 'Valor',
    mode: 'Coincidencia',
    empty: 'Está vacío',
    notEmpty: 'No está vacío',
    contains: 'Contiene',
    yes: 'Sí',
    no: 'No',
    missing: 'Campo no encontrado',
    invalid: 'Filtro no válido',
  },
}
const symbols = { eq: '=', neq: '≠', gt: '>', gte: '≥', lt: '<', lte: '≤' }
const control = 'min-w-0 w-full rounded border bg-background p-1 text-sm'
type Operator = RowCondition['operator']
type Options = ReturnType<typeof footerFieldOptions>

export const FooterFilterSetter = markRaw(
  defineComponent({
    name: 'FooterFilterSetter',
    inheritAttrs: false,
    props: {
      independent: Boolean,
      value: Object as PropType<RowFilter>,
      options: { type: Array as PropType<Options>, required: true },
    },
    emits: ['change'],
    setup(props, { emit }) {
      return () => {
        const locale = arrayMessage('locale')?.slice(0, 2)
        const t = labels[locale === 'fr' || locale === 'es' ? locale : 'en']
        const filter = isRowFilter(props.value) ? props.value : undefined
        const { mode, conditions } = filter ?? { mode: 'all', conditions: [] }
        const fields = props.options
        const selection =
          props.value === undefined
            ? 'inherit'
            : filter?.mode === 'all' && !conditions.length
              ? 'unfiltered'
              : 'custom'
        const editing = !props.independent || selection === 'custom'
        const resolve = (field: string) =>
          fields.find((f) => f.value === field) ??
          fields.find((f) => f.path === field)
        const update = (next: RowCondition[], match = mode) =>
          emit(
            'change',
            next.length ? { mode: match, conditions: next } : undefined,
          )
        function select(
          label: string,
          value: string,
          choices: { value: string; label: string }[],
          change: (v: string) => void,
        ) {
          return h(
            'select',
            {
              class: control,
              'aria-label': label,
              value,
              onChange: (event: Event) =>
                change((event.target as HTMLSelectElement).value),
            },
            choices.map((c) => h('option', { value: c.value }, c.label)),
          )
        }
        function condition(
          field: string,
          operator: Operator = 'eq',
          previous?: RowCondition,
        ): RowCondition {
          if (operator === 'empty' || operator === 'notEmpty')
            return { field, operator }
          const type = resolve(field)?.type
          const value =
            previous?.value ??
            (type === 'number' || type === 'integer'
              ? 0
              : type === 'boolean'
                ? true
                : '')
          return { field, operator, value }
        }
        return h(
          'div',
          { class: 'grid gap-2 w-full', 'data-slot': 'footer-filter' },
          [
            props.independent
              ? select(
                  t.selection,
                  selection,
                  [
                    { value: 'inherit', label: t.inherit },
                    { value: 'unfiltered', label: t.unfiltered },
                    ...(fields.length
                      ? [{ value: 'custom', label: t.custom }]
                      : []),
                  ],
                  (v) => {
                    if (v === 'inherit') update([])
                    else if (v === 'unfiltered')
                      emit('change', { mode: 'all', conditions: [] })
                    else update([condition(fields[0].value)], 'all')
                  },
                )
              : null,
            editing && props.value && !conditions.length
              ? h('div', { role: 'alert' }, [
                  t.invalid,
                  h(
                    'button',
                    {
                      type: 'button',
                      class: control,
                      onClick: () => update([]),
                    },
                    t.remove,
                  ),
                ])
              : null,
            conditions.length > 1
              ? select(
                  t.mode,
                  mode,
                  [
                    { label: t.all, value: 'all' },
                    { label: t.any, value: 'any' },
                  ],
                  (v) => update(conditions, v === 'all' ? 'all' : 'any'),
                )
              : null,
            ...conditions.map((c, index) => {
              const set = (next: RowCondition) =>
                update(conditions.map((old, i) => (i === index ? next : old)))
              const source = resolve(c.field)
              const numeric =
                source?.type === 'number' || source?.type === 'integer'
              const boolean = source?.type === 'boolean'
              const operators: Operator[] = ['eq', 'neq']
              if (numeric) operators.push('gt', 'gte', 'lt', 'lte')
              else if (!boolean) operators.push('contains')
              operators.push('empty', 'notEmpty')
              return h('div', { class: 'grid gap-1 border rounded p-2' }, [
                select(
                  t.field,
                  source?.value ?? c.field,
                  source
                    ? fields
                    : [{ value: c.field, label: t.missing }, ...fields],
                  (field) => set(condition(field)),
                ),
                select(
                  t.operator,
                  c.operator,
                  operators.map((value) => ({
                    value,
                    label: { ...symbols, ...t }[value],
                  })),
                  (op) =>
                    set(condition(source?.value ?? c.field, op as Operator, c)),
                ),
                c.value === undefined
                  ? null
                  : boolean
                    ? select(
                        t.value,
                        String(c.value),
                        [
                          { value: 'true', label: t.yes },
                          { value: 'false', label: t.no },
                        ],
                        (value) => set({ ...c, value: value === 'true' }),
                      )
                    : h('input', {
                        class: control,
                        'aria-label': t.value,
                        type: numeric ? 'number' : 'text',
                        step: numeric ? 'any' : undefined,
                        value: c.value,
                        onChange: (event: Event) => {
                          const input = event.target as HTMLInputElement
                          if (numeric && !Number.isFinite(input.valueAsNumber))
                            input.value = String(c.value)
                          else
                            set({
                              ...c,
                              value: numeric
                                ? input.valueAsNumber
                                : input.value,
                            })
                        },
                      }),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'text-xs text-destructive',
                    onClick: () =>
                      update(conditions.filter((_, i) => index !== i)),
                  },
                  t.remove,
                ),
              ])
            }),
            editing && fields.length
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: control,
                    onClick: () =>
                      update([...conditions, condition(fields[0].value)]),
                  },
                  t.add,
                )
              : null,
          ],
        )
      }
    },
  }),
)
