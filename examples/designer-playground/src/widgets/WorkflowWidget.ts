import { businessButton } from './businessButton'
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
import { localWorkflowSimulations } from '../service/workflow-simulations'
import { scalarFields } from '../service/scalar-fields'
import { exampleLanguage, message } from '../../../shared/language'

export const WorkflowWidget = defineComponent({
  props: {
    resources: Object as PropType<WorkflowResources>,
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
      fields.value = scalarFields(
        transformToSchema(props.getTree()).schema,
      ).filter((f) => !f.path.includes('*'))
      draft.value = props.modelValue
        ? JSON.parse(JSON.stringify(props.modelValue))
        : editor.createWorkflowDocument(exampleLanguage.value)
      await nextTick()
      modal.value?.showModal()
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
              class:
                'm-auto w-[min(56rem,94vw)] rounded-xl bg-background p-5 text-foreground shadow-xl backdrop:bg-black/40',
              onClose: () => {
                draft.value = undefined
              },
            },
            [
              h('div', { class: 'flex flex-wrap items-center gap-2' }, [
                h('strong', { class: 'mr-auto' }, title),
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
                  !editor.validWorkflowDraft(
                    draft.value,
                    fields.value,
                    props.resources,
                  ),
                ),
              ]),
              h(editor.WorkflowBuilder, {
                modelValue: draft.value,
                fields: fields.value,
                simulationStore,
                execute: props.execute,
                resources: props.resources,
                locale: exampleLanguage.value,
                'onUpdate:modelValue': (doc: WorkflowDocument) => {
                  draft.value = doc
                },
              }),
            ],
          ),
      ])
    }
  },
})
