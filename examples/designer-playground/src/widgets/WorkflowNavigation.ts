import { defineComponent, h, ref, type PropType } from 'vue'
import type { WorkflowDocument } from '@formivue/workflow'
import { message } from '../../../shared/language'
import { normalize } from './palette-search'
import { businessIcon } from './businessButton'

export const WorkflowNavigation = defineComponent({
  props: {
    document: { type: Object as PropType<WorkflowDocument>, required: true },
    valid: Boolean,
    onStep: {
      type: Function as PropType<(index: number) => void>,
      required: true,
    },
    onNavigate: {
      type: Function as PropType<(target: string) => void>,
      required: true,
    },
  },
  setup(props) {
    const query = ref('')
    return () => {
      const doc = props.document
      const title = message(['Steps', 'Étapes', 'Etapas'])
      const search = message(['Step or role', 'Étape ou rôle', 'Etapa o rol'])
      const term = normalize(query.value)
      const steps =
        doc.version === '1.0'
          ? doc.steps
              .map((item, index) => ({ item, index }))
              .filter(({ item }) =>
                normalize(
                  [item.name, item.role, item.when?.field].join(' '),
                ).includes(term),
              )
          : []
      const jump = (text: string, selector: string, disabled = false) =>
        h(
          'button',
          {
            type: 'button',
            disabled,
            onClick: () => props.onNavigate(selector),
          },
          text,
        )
      return h('nav', { class: 'workflow-nav', 'aria-label': title }, [
        h('h3', [businessIcon('workflow'), title, h('span', doc.steps.length)]),
        doc.version === '1.0'
          ? [
              (doc.steps.length > 3 || query.value) &&
                h('input', {
                  type: 'search',
                  placeholder: search,
                  'aria-label': search,
                  value: query.value,
                  onInput: (e: Event) => {
                    query.value = (e.target as HTMLInputElement).value
                  },
                  onKeydown: (e: KeyboardEvent) => {
                    if (e.isComposing) return
                    if (e.key === 'Escape' && query.value) {
                      e.preventDefault()
                      query.value = ''
                    }
                    if (e.key === 'Enter' && steps.length) {
                      e.preventDefault()
                      props.onStep(steps[0].index)
                    }
                  },
                }),
              h(
                'div',
                { class: 'workflow-index' },
                steps.length
                  ? steps.map(({ item, index }) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          key: item.id,
                          onClick: () => props.onStep(index),
                        },
                        [
                          h('span', index + 1),
                          h('span', [
                            h('strong', item.name || item.id),
                            h('small', item.role),
                          ]),
                          item.when && h('em', message(['If', 'Si', 'Si'])),
                        ],
                      ),
                    )
                  : [
                      h(
                        'p',
                        { role: 'status' },
                        message([
                          'No matching steps',
                          'Aucune étape trouvée',
                          'Sin resultados',
                        ]),
                      ),
                    ],
              ),
            ]
          : [
              jump(message(['Graph', 'Graphe', 'Grafo']), '.fv-wf-map'),
              jump(
                message(['Branches', 'Branches', 'Ramas']),
                '.fv-wf-inspector',
              ),
              jump('workflow.json', '.fv-wf-editor summary'),
            ],
        jump(
          message(['Simulation', 'Simulation', 'Simulación']),
          '.fv-wf-simulation',
          !props.valid,
        ),
        jump(
          message([
            'Saved instances',
            'Instances enregistrées',
            'Instancias guardadas',
          ]),
          '.fv-wf-saves',
          !props.valid,
        ),
        !props.valid &&
          jump(
            message(['View issue', 'Voir le problème', 'Ver el problema']),
            '.fv-workflow > [role=alert]',
          ),
      ])
    }
  },
})
