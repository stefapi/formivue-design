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
import type { ConnectorDocument } from '@formivue/connectors'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import {
  ConnectorBuilder,
  validConnectorDraft,
  type ConnectorField,
} from '@formivue-design/connector-builder'
import '@formivue-design/connector-builder/styles.css'
import { scalarFields } from '../service/scalar-fields'
import { exampleLanguage, message } from '../../../shared/language'

export const ConnectorWidget = defineComponent({
  props: {
    modelValue: Object as PropType<ConnectorDocument>,
    getTree: { type: Function as PropType<() => TreeNode>, required: true },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const modal = ref<HTMLDialogElement>()
    const draft = shallowRef<ConnectorDocument>()
    const fields = shallowRef<ConnectorField[]>([])
    async function open() {
      fields.value = scalarFields(transformToSchema(props.getTree()).schema)
        .filter((f) => !f.path.includes('*'))
        .map(({ path, label, component }) => ({
          path,
          label,
          options: [
            'Select',
            'AutoComplete',
            'Mentions',
            'Radio',
            'Radio.Group',
            'Checkbox.Group',
            'TreeSelect',
            'Transfer',
            'TreeTransfer',
            'TableTransfer',
            'Cascader',
          ].includes(component),
        }))
      draft.value = props.modelValue
        ? JSON.parse(JSON.stringify(props.modelValue))
        : { version: '1.0', connectors: [] }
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
      const title = message(['Connectors', 'Connecteurs', 'Conectores'])
      return h('div', [
        businessButton(
          'connectors',
          title,
          open,
          props.modelValue?.connectors.length ?? 0,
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
                button(message(['Cancel', 'Annuler', 'Cancelar']), close),
                button(
                  message(['Apply', 'Appliquer', 'Aplicar']),
                  () => {
                    emit(
                      'update:modelValue',
                      draft.value.connectors.length ? draft.value : undefined,
                    )
                    close()
                  },
                  !validConnectorDraft(draft.value, fields.value),
                ),
              ]),
              h(
                'p',
                { class: 'mt-3 text-sm' },
                message([
                  'Local example for a Select field: GET /formivue-cities.json · cities → name / id',
                  'Exemple local pour un champ Select · GET /formivue-cities.json · cities → name / id',
                  'Ejemplo local para Select · GET /formivue-cities.json · cities → name / id',
                ]),
              ),
              h(ConnectorBuilder, {
                modelValue: draft.value,
                fields: fields.value,
                locale: exampleLanguage.value,
                'onUpdate:modelValue': (doc: ConnectorDocument) => {
                  draft.value = doc
                },
              }),
            ],
          ),
      ])
    }
  },
})
