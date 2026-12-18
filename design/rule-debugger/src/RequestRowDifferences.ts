import { defineComponent, h, ref, watch, type PropType } from 'vue'
import type { ScenarioRowDifference } from '@formivue/rules-inspector'

const labels = {
  field: ['Field', 'Champ', 'Campo'],
  change: ['Difference', 'Écart', 'Diferencia'],
  reference: ['Reference', 'Référence', 'Referencia'],
  compared: ['Compared item', 'Occurrence comparée', 'Elemento comparado'],
  expected: ['Expected', 'Attendu', 'Esperado'],
  actual: ['Received', 'Reçu', 'Recibido'],
  changed: ['Changed', 'Modifié', 'Modificado'],
  typeChanged: ['Different type', 'Type différent', 'Tipo distinto'],
  missingKey: [
    'Missing or invalid key',
    'Clé absente ou invalide',
    'Clave ausente o inválida',
  ],
  duplicateKey: ['Duplicate key', 'Clé en double', 'Clave duplicada'],
  missing: ['Missing', 'Manquant', 'Faltante'],
  unexpected: ['Extra', 'Supplémentaire', 'Adicional'],
  absent: ['Absent', 'Absent', 'Ausente'],
  string: ['Text', 'Texte', 'Texto'],
  boolean: ['Boolean', 'Booléen', 'Booleano'],
  number: ['Number', 'Nombre', 'Número'],
  null: ['null', 'null', 'null'],
  object: ['Object', 'Objet', 'Objeto'],
  array: ['Array', 'Tableau', 'Lista'],
  masked: ['Masked', 'Masqué', 'Oculto'],
  reveal: ['Show values', 'Afficher les valeurs', 'Mostrar valores'],
  hide: ['Hide values', 'Masquer les valeurs', 'Ocultar valores'],
}

export const RequestRowDifferences = defineComponent({
  props: {
    row: { type: Object as PropType<ScenarioRowDifference>, required: true },
    locale: String,
    inline: Boolean,
    peers: Boolean,
  },
  setup(props) {
    const visible = ref(false)
    watch(
      () => props.row,
      () => {
        visible.value = false
      },
    )
    const t = (key: keyof typeof labels) =>
      labels[key][
        props.locale?.startsWith('fr')
          ? 1
          : props.locale?.startsWith('es')
            ? 2
            : 0
      ]
    return () => {
      const row = props.row
      return h(props.inline ? 'div' : 'details', { class: 'fv-request-row' }, [
        !props.inline &&
          h('summary', [
            t('expected') + ' ',
            h('code', row.expectedPath),
            ' → ' + t('actual') + ' ',
            h('code', row.actualPath),
            ' (' + row.changes.length + ')',
          ]),
        row.changes.some((change) => change.preview) &&
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': visible.value,
              onClick: () => {
                visible.value = !visible.value
              },
            },
            t(visible.value ? 'hide' : 'reveal'),
          ),
        h('table', [
          h(
            'thead',
            h(
              'tr',
              (['field', 'change', 'expected', 'actual'] as const).map((key) =>
                h(
                  'th',
                  { scope: 'col' },
                  t(
                    props.peers && key === 'expected'
                      ? 'reference'
                      : props.peers && key === 'actual'
                        ? 'compared'
                        : key,
                  ),
                ),
              ),
            ),
          ),
          h(
            'tbody',
            row.changes.map((change) => {
              const values = visible.value ? change.preview?.() : undefined
              function cell(side: 'expected' | 'actual') {
                const type =
                  side === 'expected' ? change.expectedType : change.actualType
                const value = values?.[side]
                return h(
                  'td',
                  value !== undefined
                    ? h('code', value)
                    : t(change.masked && type !== 'absent' ? 'masked' : type),
                )
              }
              return h(
                'tr',
                {
                  key: JSON.stringify([
                    change.path,
                    change.actualPath,
                    change.expectedType === 'absent',
                  ]),
                },
                [
                  h('th', { scope: 'row' }, [
                    h('code', change.path),
                    change.actualPath && [' → ', h('code', change.actualPath)],
                  ]),
                  h('td', t(change.kind)),
                  cell('expected'),
                  cell('actual'),
                ],
              )
            }),
          ),
        ]),
      ])
    }
  },
})
