import { defineComponent, h, markRaw, type PropType } from 'vue'
import { type FooterRoundingOverride, type GroupKey } from '@formivue/shared'
import { arrayMessage } from './runtime'

const labels = {
  en: {
    inherit: 'Table setting',
    none: 'No distribution',
    title: 'Rounding distribution',
    largestRemainder: 'Largest remainders',
    proportional: 'Proportional',
    designated: 'Designated subtotal',
    type: 'Group type',
    group: 'Group value',
    text: 'Text',
    number: 'Number',
    yes: 'True',
    no: 'False',
    empty: 'Unassigned',
    hint: 'Enter the group value before formatting. Missing groups fall back to largest remainders.',
    weights: 'Uses absolute subtotal amounts before final rounding.',
  },
  fr: {
    inherit: 'Réglage du tableau',
    none: 'Sans répartition',
    title: 'Méthode de répartition',
    largestRemainder: 'Plus forts restes',
    proportional: 'Au prorata',
    designated: 'Sous-total désigné',
    type: 'Type du groupe',
    group: 'Valeur du groupe',
    text: 'Texte',
    number: 'Nombre',
    yes: 'Vrai',
    no: 'Faux',
    empty: 'Non attribué',
    hint: 'Indiquez la valeur du groupe avant formatage. Si le groupe est absent, les plus forts restes s’appliquent.',
    weights:
      'Le prorata utilise les valeurs absolues des sous-totaux avant arrondi final.',
  },
  es: {
    inherit: 'Ajuste de la tabla',
    none: 'Sin reparto',
    title: 'Método de reparto',
    largestRemainder: 'Mayores restos',
    proportional: 'Proporcional',
    designated: 'Subtotal designado',
    type: 'Tipo de grupo',
    group: 'Valor del grupo',
    text: 'Texto',
    number: 'Número',
    yes: 'Verdadero',
    no: 'Falso',
    empty: 'Sin asignar',
    hint: 'Indica el valor del grupo sin formato. Si falta el grupo, se aplican los mayores restos.',
    weights:
      'Se usan los valores absolutos de los subtotales antes del redondeo final.',
  },
}

export const FooterRoundingDistributionSetter = markRaw(
  defineComponent({
    name: 'FooterRoundingDistributionSetter',
    inheritAttrs: false,
    props: {
      value: Object as PropType<FooterRoundingOverride>,
      tableDefault: Object as PropType<FooterRoundingOverride>,
    },
    emits: ['change'],
    setup(props, { emit }) {
      const selectGroup = (group: GroupKey) =>
        emit('change', { method: 'designated', group })
      const control = 'min-w-0 w-full rounded border bg-background p-1'
      const choices = { text: '', number: 0, yes: true, no: false, empty: null }
      return () => {
        const language = arrayMessage('locale')?.slice(0, 2)
        const t =
          labels[language === 'fr' || language === 'es' ? language : 'en']
        const inherited = props.tableDefault
        const method =
          props.value?.method ?? (inherited ? '' : 'largestRemainder')
        const group =
          props.value?.method === 'designated' ? props.value.group : ''
        const kind =
          typeof group === 'string'
            ? 'text'
            : typeof group === 'number'
              ? 'number'
              : group === null
                ? 'empty'
                : group
                  ? 'yes'
                  : 'no'
        return h('div', { class: 'grid gap-1 w-full text-sm' }, [
          h('label', [
            t.title,
            h(
              'select',
              {
                class: control,
                'aria-label': t.title,
                value: method,
                onChange: (event: Event) => {
                  const next = (event.target as HTMLSelectElement).value
                  if (!next) emit('change', undefined)
                  else if (next === 'designated') selectGroup('')
                  else emit('change', { method: next })
                },
              },
              [
                inherited
                  ? h(
                      'option',
                      { value: '' },
                      [
                        t.inherit,
                        t[inherited.method],
                        ...(inherited.method === 'designated'
                          ? [JSON.stringify(inherited.group)]
                          : []),
                      ].join(' · '),
                    )
                  : null,
                inherited ? h('option', { value: 'none' }, t.none) : null,
                ...(
                  ['largestRemainder', 'proportional', 'designated'] as const
                ).map((value) => h('option', { value }, t[value])),
              ],
            ),
          ]),
          method === 'proportional' ? h('small', t.weights) : null,
          ...(method === 'designated'
            ? [
                h(
                  'select',
                  {
                    class: control,
                    'aria-label': t.type,
                    value: kind,
                    onChange: (event: Event) =>
                      selectGroup(
                        choices[
                          (event.target as HTMLSelectElement)
                            .value as keyof typeof choices
                        ],
                      ),
                  },
                  (Object.keys(choices) as (keyof typeof choices)[]).map(
                    (value) => h('option', { value }, t[value]),
                  ),
                ),
                kind === 'text' || kind === 'number'
                  ? h('input', {
                      key: kind,
                      class: control,
                      'aria-label': t.group,
                      placeholder: t.group,
                      type: kind,
                      step: kind === 'number' ? 'any' : undefined,
                      value: group,
                      onInput: (event: Event) => {
                        const input = event.target as HTMLInputElement
                        if (kind === 'text') selectGroup(input.value)
                        else if (Number.isFinite(input.valueAsNumber))
                          selectGroup(input.valueAsNumber)
                      },
                    })
                  : null,
                h('small', { class: 'text-muted-foreground' }, t.hint),
              ]
            : []),
        ])
      }
    },
  }),
)
