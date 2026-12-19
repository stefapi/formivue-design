import { businessButton, businessIcon } from './businessButton'
import {
  defineComponent,
  inject,
  h,
  nextTick,
  ref,
  shallowRef,
  type PropType,
} from 'vue'
import type { TreeNode } from '@formivue-design/core'
import { ConnectorSecretsKey, copySecrets } from '../service/connector-secrets'
import {
  createConnectorSecrets,
  type ConnectorDocument,
} from '@formivue/connectors'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import {
  validConnectorDraft,
  type ConnectorField,
} from '@formivue-design/connector-builder'
import '@formivue-design/connector-builder/styles.css'
import { ConnectorWorkspace } from './ConnectorWorkspace'
import { scalarFields } from '../service/scalar-fields'
import { message } from '../../../shared/language'

import type { WorkflowDocument } from '@formivue/workflow'

export function workflowFields(
  workflow?: WorkflowDocument,
  doc?: ConnectorDocument,
  form: readonly ConnectorField[] = [],
) {
  const fields: ConnectorField[] = [
    'requester',
    'workflow',
    'stepId',
    'locale',
  ].map((key) => ({
    path: '$context.' + key,
    type: 'string',
    label: message(['Context', 'Contexte', 'Contexto']),
  }))
  if (workflow?.version !== '2.0') return fields
  // A connector may occur more than once, including on a bounded loop.
  const predecessors = new Map<string, Set<string>>()
  const incoming = new Map<string, string[]>()
  for (const { from, to } of workflow.transitions) {
    if (from === null) continue
    if (!incoming.has(to)) incoming.set(to, [])
    incoming.get(to).push(from)
  }
  for (const step of workflow.steps) {
    if (step.kind !== 'connector') continue
    if (!predecessors.has(step.ref)) predecessors.set(step.ref, new Set())
    const visited = predecessors.get(step.ref)
    const queue = [...(incoming.get(step.id) ?? [])]
    for (const id of queue) {
      if (visited.has(id)) continue
      visited.add(id)
      queue.push(...(incoming.get(id) ?? []))
    }
  }
  for (const step of workflow.steps) {
    const unavailableFor = [...predecessors]
      .filter(([, ids]) => !ids.has(step.id))
      .map(([ref]) => ref)
    if (
      !/^[\w\p{L}\p{N}-]+$/u.test(step.id) ||
      ['constructor', 'prototype', '__proto__'].includes(step.id)
    )
      continue
    const prefix = '$steps.' + step.id + '.'
    fields.push({
      unavailableFor,
      path: prefix + 'status',
      type: 'string',
      label: step.name,
    })
    if (!step.kind)
      fields.push({
        unavailableFor,
        path: prefix + 'actor',
        type: 'string',
        label: step.name,
      })
    if (step.kind === 'connector') {
      const output = doc?.connectors.find(
        (item) => item.id === step.ref,
      )?.output
      if (output)
        fields.push({
          unavailableFor,
          path: prefix + 'value',
          label: step.name,
          ...(output.kind === 'options'
            ? ({ type: 'array', rowPaths: ['label', 'value'] } as const)
            : { type: form.find((f) => f.path === output.field)?.type }),
        })
    }
  }
  return fields
}

function connectorFields(
  tree: TreeNode,
  workflow?: WorkflowDocument,
  doc?: ConnectorDocument,
) {
  const containers: ConnectorField[] = []
  const upload = (component: string) =>
    ['Upload', 'Upload.Dragger', 'MediaUpload'].includes(component)
  const all = scalarFields(
    transformToSchema(tree).schema,
    '',
    (path, type, component) =>
      containers.push({
        path,
        type: upload(component) ? 'file' : type,
        options: false,
      }),
  )
  for (const field of containers) {
    if (field.type !== 'array') continue
    const prefix = field.path + '.*.'
    field.rowPaths = all
      .filter((f) => f.path.startsWith(prefix))
      .map((f) => f.path.slice(prefix.length))
  }
  const fields: ConnectorField[] = all
    .filter((f) => !f.path.includes('*'))
    .map(({ path, label, component, type }) => ({
      type: upload(component) ? ('file' as const) : type,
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
  fields.push(...containers, ...workflowFields(workflow, doc, fields))
  return fields
}
export function validProjectConnectors(
  doc: ConnectorDocument,
  tree: TreeNode,
  workflow?: WorkflowDocument,
) {
  return validConnectorDraft(doc, connectorFields(tree, workflow, doc))
}

export const ConnectorWidget = defineComponent({
  props: {
    workflow: Object as PropType<WorkflowDocument>,
    modelValue: Object as PropType<ConnectorDocument>,
    getTree: { type: Function as PropType<() => TreeNode>, required: true },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const saved =
      inject(ConnectorSecretsKey, undefined) ?? createConnectorSecrets()
    const secrets = createConnectorSecrets()
    const invalidBodies = ref(new Set<string>())
    const modal = ref<HTMLDialogElement>()
    const draft = shallowRef<ConnectorDocument>()
    const fields = shallowRef<ConnectorField[]>([])
    async function open() {
      invalidBodies.value.clear()
      fields.value = connectorFields(
        props.getTree(),
        props.workflow,
        props.modelValue,
      )
      draft.value = props.modelValue
        ? JSON.parse(JSON.stringify(props.modelValue))
        : { version: '1.0', connectors: [] }
      copySecrets(saved, secrets, draft.value)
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
              class: 'business-dialog connectors-dialog',
              onClose: () => {
                secrets.clear()
                draft.value = undefined
              },
            },
            [
              h('header', { class: 'business-heading' }, [
                h('h2', [businessIcon('connectors'), title]),
                button(message(['Cancel', 'Annuler', 'Cancelar']), close),
                button(
                  message(['Apply', 'Appliquer', 'Aplicar']),
                  () => {
                    copySecrets(secrets, saved, draft.value)
                    emit(
                      'update:modelValue',
                      draft.value.connectors.length ? draft.value : undefined,
                    )
                    close()
                  },
                  invalidBodies.value.size > 0 ||
                    !validConnectorDraft(draft.value, fields.value),
                ),
              ]),
              h(ConnectorWorkspace, {
                modelValue: draft.value,
                fields: fields.value,
                secrets,
                invalidBodies: invalidBodies.value,
                onBodyValidity: (id: string, valid: boolean) => {
                  if (valid) invalidBodies.value.delete(id)
                  else invalidBodies.value.add(id)
                },
                'onUpdate:modelValue': (doc: ConnectorDocument) => {
                  for (const old of draft.value.connectors) {
                    if (!doc.connectors.some((c) => c.id === old.id)) {
                      invalidBodies.value.delete(old.id)
                      for (const header of old.headers ?? [])
                        if ('secret' in header) secrets.set(old, header, '')
                    }
                  }
                  draft.value = doc
                },
              }),
            ],
          ),
      ])
    }
  },
})
