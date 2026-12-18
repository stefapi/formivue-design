import { computed, defineComponent, h, ref, watch, type PropType } from 'vue'
import type { ScenarioArrayDifference } from '@formivue/rules-inspector'
import { RequestRowDifferences } from './RequestRowDifferences'

const labels = {
  compare: [
    'Compare received items',
    'Comparer les occurrences reçues',
    'Comparar elementos recibidos',
  ],
  reference: ['Reference', 'Référence', 'Referencia'],
  compared: ['Compared item', 'Occurrence comparée', 'Elemento comparado'],
  identical: ['Identical content', 'Contenu identique', 'Contenido idéntico'],
}

export const RequestDuplicateComparison = defineComponent({
  props: {
    issue: {
      type: Object as PropType<ScenarioArrayDifference['issues'][number]>,
      required: true,
    },
    path: { type: String, required: true },
    locale: String,
  },
  setup(props) {
    const t = (key: keyof typeof labels) =>
      labels[key][
        props.locale?.startsWith('fr')
          ? 1
          : props.locale?.startsWith('es')
            ? 2
            : 0
      ]
    const reference = ref(props.issue.actualIndices[0])
    const compared = ref(props.issue.actualIndices[1])
    watch(
      () => props.issue,
      (issue) => {
        reference.value = issue.actualIndices[0]
        compared.value = issue.actualIndices[1]
      },
    )
    const row = computed(() =>
      props.issue.compareOccurrences?.(reference.value, compared.value),
    )
    const path = (index: number) => props.path + '/' + index
    function select(side: 'reference' | 'compared') {
      const current = side === 'reference' ? reference : compared
      const other = side === 'reference' ? compared : reference
      return h('label', [
        t(side),
        h(
          'select',
          {
            value: current.value,
            onChange: (event: Event) => {
              const index = Number((event.target as HTMLSelectElement).value)
              if (other.value === index) other.value = current.value
              current.value = index
            },
          },
          props.issue.actualIndices.map((index) =>
            h('option', { value: index }, path(index)),
          ),
        ),
      ])
    }
    return () =>
      h('details', { class: 'fv-peer-comparison' }, [
        h('summary', [
          t('compare'),
          h('code', path(reference.value) + ' → ' + path(compared.value)),
        ]),
        h('div', { class: 'fv-peer-selectors' }, [
          select('reference'),
          select('compared'),
        ]),
        row.value &&
          (row.value.changes.length
            ? h(RequestRowDifferences, {
                inline: true,
                peers: true,
                row: row.value,
                locale: props.locale,
              })
            : h('p', t('identical'))),
      ])
  },
})
