import { WorkflowNavigation } from './WorkflowNavigation'
import { businessButton, businessIcon } from './businessButton'
import {
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  type PropType,
} from 'vue'
import type { TreeNode } from '@formivue-design/core'
import type { WorkflowExecutor, WorkflowDocument } from '@formivue/workflow'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import type {
  WorkflowField,
  WorkflowResources,
} from '@formivue-design/workflow-builder/editor'
import '@formivue-design/workflow-builder/styles.css'
import './workflow.css'
import { localWorkflowSimulations } from '../service/workflow-simulations'
import { scalarFields } from '../service/scalar-fields'
import { exampleLanguage, message } from '../../../shared/language'

export const workflowFields = (tree: TreeNode): WorkflowField[] =>
  scalarFields(transformToSchema(tree).schema).filter(
    (f) => !f.path.includes('*'),
  )

export const WorkflowWidget = defineComponent({
  props: {
    resources: Object as PropType<WorkflowResources>,
    initialValues: Object as PropType<Record<string, unknown>>,
    execute: Function as PropType<WorkflowExecutor>,
    profile: { type: String, default: 'standard' },
    modelValue: Object as PropType<WorkflowDocument>,
    getTree: { type: Function as PropType<() => TreeNode>, required: true },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const simulationStore = localWorkflowSimulations(props.profile)
    const modal = ref<HTMLDialogElement>()
    const draft = shallowRef<WorkflowDocument>()
    const fields = shallowRef<WorkflowField[]>([])
    let editor: typeof import('./workflow-editor')
    const loading = ref(false)
    async function open() {
      if (loading.value) return
      loading.value = true
      try {
        editor ??= await import('./workflow-editor')
      } finally {
        loading.value = false
      }
      fields.value = workflowFields(props.getTree())
      draft.value = props.modelValue
        ? JSON.parse(JSON.stringify(props.modelValue))
        : editor.createGraph(exampleLanguage.value)
      await nextTick()
      modal.value?.showModal()
    }
    function navigate(selector: string) {
      const target = modal.value?.querySelector<HTMLElement>(selector)
      if (!target) return
      if (target.matches('summary')) {
        const details = target.closest('details')
        if (details) details.open = true
      }
      if (!target.matches('input,button,select,textarea,summary'))
        target.tabIndex = -1
      target.focus({ preventScroll: true })
      target.scrollIntoView?.({ block: 'center' })
    }
    function step(index: number) {
      navigate(`.fv-wf-steps > li:nth-child(${index + 1}) input`)
    }
    function close() {
      modal.value?.close()
      draft.value = undefined
    }
    const button = (label: string, onClick: () => void, disabled = false) =>
      h(
        'button',
        {
          type: 'button',
          class:
            'rounded border border-input px-2 py-1 text-xs disabled:opacity-50',
          onClick,
          disabled,
        },
        label,
      )
    return () => {
      const title = message([
        'Workflow',
        'Circuit de validation',
        'Circuito de aprobación',
      ])
      const valid =
        draft.value &&
        editor.validWorkflowDraft(draft.value, fields.value, props.resources)
      return h('div', [
        businessButton(
          'workflow',
          title,
          open,
          props.modelValue?.steps.length ?? 0,
          loading.value,
        ),
        draft.value &&
          h(
            'dialog',
            {
              ref: modal,
              'aria-label': title,
              class: 'business-dialog workflow-dialog',
              onClose: () => {
                draft.value = undefined
              },
            },
            [
              h('header', { class: 'business-heading' }, [
                h('h2', [businessIcon('workflow'), title]),
                props.modelValue &&
                  button(
                    message([
                      'Delete workflow',
                      'Supprimer le circuit',
                      'Eliminar circuito',
                    ]),
                    () => {
                      if (
                        window.confirm(
                          message([
                            'Delete this workflow?',
                            'Supprimer ce circuit de validation ?',
                            '¿Eliminar este circuito?',
                          ]),
                        )
                      ) {
                        emit('update:modelValue', undefined)
                        close()
                      }
                    },
                  ),
                button(message(['Cancel', 'Annuler', 'Cancelar']), close),
                button(
                  message(['Apply', 'Appliquer', 'Aplicar']),
                  () => {
                    emit('update:modelValue', draft.value)
                    close()
                  },
                  !valid,
                ),
              ]),
              h(
                'div',
                {
                  class: 'workflow-workspace',
                  'data-graph': draft.value.version === '2.0',
                },
                [
                  h(WorkflowNavigation, {
                    document: draft.value,
                    valid,
                    onStep: step,
                    onNavigate: navigate,
                  }),
                  h(editor.WorkflowBuilder, {
                    modelValue: draft.value,
                    fields: fields.value,
                    simulationStore,
                    initialValues: props.initialValues,
                    execute: props.execute,
                    resources: props.resources,
                    locale: exampleLanguage.value,
                    'onUpdate:modelValue': (doc: WorkflowDocument) => {
                      const added =
                        doc.version === '1.0' &&
                        doc.steps.length > draft.value!.steps.length
                      draft.value = doc
                      if (added) nextTick(() => step(doc.steps.length - 1))
                    },
                  }),
                ],
              ),
            ],
          ),
      ])
    }
  },
})
