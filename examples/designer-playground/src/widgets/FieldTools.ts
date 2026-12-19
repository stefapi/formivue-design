import { useDesigner } from '@formivue-design/vue'
import { Popover } from '@formivue-design/vue-ui'
import { defineComponent, h, ref, type PropType } from 'vue'
import { useObserver } from '@formivue/reactive-vue'
import type { TreeNode } from '@formivue-design/core'
import {
  connectorInputPaths,
  type ConnectorDocument,
} from '@formivue/connectors'
import { mapRulePaths, type RuleDocument } from '@formivue/rules'
import { suggestionSource } from '../service/suggestions'
import { message } from '../../../shared/language'

export interface Context {
  path?: string
  previewPath?: string
  rules?: RuleDocument
  connectors?: ConnectorDocument
  issues?: readonly { componentId?: string; path: string; message: string }[]
}

export function fieldDetails(node: TreeNode, context: Context) {
  const { path, previewPath = path, connectors, issues } = context
  const rules: string[] = []
  if (path && context.rules) {
    for (const rule of context.rules.rules) {
      let matches = false
      mapRulePaths({ version: '1.0', rules: [rule] }, (reference) => {
        if (reference === path) matches = true
        return reference
      })
      if (matches) rules.push(rule.name)
    }
  }
  const reactions = node.props['x-reactions']
  const entries = node.props['x-declarative-reactions']?.entries
  const count =
    (Array.isArray(entries) ? entries.length : 0) +
    (Array.isArray(reactions) ? reactions.length : reactions ? 1 : 0)
  if (count)
    rules.push(
      message(['Reactions', 'Réactions', 'Reacciones']) + ' × ' + count,
    )
  const related =
    connectors?.connectors.filter(
      (item) =>
        item.output.field === path || connectorInputPaths(item).includes(path),
    ) ?? []
  const errors = (issues ?? [])
    .filter((issue) =>
      issue.componentId
        ? issue.componentId === node.id
        : previewPath && issue.path === '/' + previewPath.replaceAll('.', '/'),
    )
    .map((issue) => issue.message)
  const config = node.props['x-component-props']
  if (
    config?.remote &&
    (!path || !suggestionSource(connectors, path, config.connector))
  )
    errors.push(
      message([
        'Missing options connector',
        'Connecteur d’options introuvable',
        'Falta el conector de opciones',
      ]),
    )
  return { rules, connectors: related.map((item) => item.name), errors }
}

export const FieldTools = defineComponent({
  name: 'FieldTools',
  props: {
    node: { type: Object as PropType<TreeNode>, required: true },
    context: { type: Function as PropType<() => Context>, required: true },
  },
  setup(props) {
    useObserver()
    const designer = useDesigner()
    const open = ref(false)
    const draft = ref('')
    const input = ref<HTMLInputElement>()
    const close = () => {
      open.value = false
    }
    return () => {
      const node = props.node
      const title = node.props.title
      const editable =
        title == null ||
        (typeof title === 'string' && !title.trim().startsWith('{{'))
      const { rules, connectors, errors } = fieldDetails(node, props.context())
      const groups: [string, string[]][] = [
        [message(['Errors', 'Erreurs', 'Errores']), errors],
        [message(['Rules', 'Règles', 'Reglas']), rules],
        [message(['Connectors', 'Connecteurs', 'Conectores']), connectors],
      ]
      const label = message([
        'Field label',
        'Libellé du champ',
        'Etiqueta del campo',
      ])
      const summary = groups
        .filter(([, items]) => items.length)
        .map(([name, items]) => name + ' (' + items.length + ')')
        .join(' · ')
      if (!editable && !summary) return null
      const save = () => {
        if (draft.value.trim().startsWith('{{')) {
          input.value?.setCustomValidity(
            message([
              'Enter plain text',
              'Saisissez du texte simple',
              'Escriba texto sin formato',
            ]),
          )
          input.value?.reportValidity()
          return
        }
        if (editable && draft.value !== (title ?? ''))
          node.setProps({ title: draft.value })
        close()
      }
      return h(
        Popover,
        {
          open: open.value,
          [designer?.props.clickStopPropagationAttrName ||
          'data-click-stop-propagation']: '',
          onMousedown: (e: MouseEvent) => e.stopPropagation(),
          'onUpdate:open': (value: boolean) => {
            if (value) draft.value = editable ? (title ?? '') : ''
            open.value = value
          },
          onOpenAutoFocus: (e: Event) => {
            if (input.value) {
              e.preventDefault()
              input.value.select()
            }
          },
        },
        {
          default: () =>
            h(
              'button',
              {
                type: 'button',
                class: 'rounded bg-primary px-2 py-1 text-primary-foreground',
                'aria-label': [editable && label, summary]
                  .filter(Boolean)
                  .join(' · '),
                'aria-expanded': open.value,
                title: summary || label,
                onMousedown: (e: MouseEvent) => e.stopPropagation(),
                onPointerdown: (e: PointerEvent) => e.stopPropagation(),
              },
              [
                editable ? '✎' : 'ⓘ',
                errors.length
                  ? ' ⚠ ' + errors.length
                  : summary
                    ? ' · ' + (rules.length + connectors.length)
                    : '',
              ],
            ),
          content: () =>
            h(
              'div',
              {
                class:
                  'max-h-72 space-y-2 overflow-auto whitespace-normal break-words text-sm',
              },
              [
                editable &&
                  h('label', [
                    label,
                    h('input', {
                      ref: input,
                      value: draft.value,
                      class:
                        'block w-full rounded border bg-background px-2 py-1',
                      onInput: (e: Event) => {
                        input.value?.setCustomValidity('')
                        draft.value = (e.target as HTMLInputElement).value
                      },
                      onKeydown: (e: KeyboardEvent) => {
                        if (e.key === 'Enter' && !e.isComposing) {
                          e.preventDefault()
                          save()
                        }
                      },
                    }),
                  ]),
                ...groups
                  .filter(([, items]) => items.length)
                  .map(([name, items]) =>
                    h('div', [
                      h('strong', name),
                      ...items.map((item) => h('div', item)),
                    ]),
                  ),
                h('div', { class: 'flex justify-end gap-3' }, [
                  h(
                    'button',
                    { type: 'button', onClick: close },
                    message(['Close', 'Fermer', 'Cerrar']),
                  ),
                  editable &&
                    h(
                      'button',
                      { type: 'button', class: 'text-primary', onClick: save },
                      message(['Apply', 'Appliquer', 'Aplicar']),
                    ),
                ]),
              ],
            ),
        },
      )
    }
  },
})
