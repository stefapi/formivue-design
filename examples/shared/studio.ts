import {
  defineComponent,
  h,
  onUnmounted,
  ref,
  type Component,
  type VNodeChild,
  type PropType,
} from 'vue'
import { LanguagePicker, message, type Message } from './language'
import { downloadJson } from './download'

interface CanvasNode {
  id?: string
  componentName?: string
  hidden?: boolean
  props?: Record<string, unknown>
  children?: CanvasNode[]
}
interface CanvasTree {
  serialize(): CanvasNode
  from(node: CanvasNode): void
}

function example(index: number): CanvasNode {
  return {
    children: [
      {
        componentName: 'Field',
        props: {
          title: message(
            index
              ? ['Email', 'Courriel', 'Correo electrónico']
              : ['Name', 'Nom', 'Nombre'],
          ),
          default: index ? 'alex@example.org' : 'Alex Martin',
          type: 'string',
          'x-component': 'Input',
          'x-decorator': 'FormItem',
        },
      },
    ],
  }
}

function validNode(node: CanvasNode, root = false): boolean {
  return (
    !!node &&
    (root
      ? node.componentName === 'Root'
      : node.componentName === 'Field' || node.componentName === 'Card') &&
    Array.isArray(node.children) &&
    node.children.every((child) => validNode(child))
  )
}

export function createStudioActions(
  Button: Component,
  name: string,
  ids: string[],
  getTree: (id: string) => CanvasTree,
) {
  const key = 'formivue:demo:' + name
  const trees = ids.map(getTree)
  const snapshot = () => ({
    version: 1,
    demo: name,
    workspaces: Object.fromEntries(
      ids.map((id, i) => [id, trees[i].serialize()]),
    ),
  })
  let restored: Record<string, CanvasNode> | undefined
  const status = ref<Message>()
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const data = JSON.parse(raw)
      if (
        data.version !== 1 ||
        data.demo !== name ||
        !ids.every((id) => validNode(data.workspaces?.[id], true))
      )
        throw new Error('Invalid canvas')
      restored = data.workspaces
    }
  } catch {
    status.value = [
      'Could not restore the saved canvas',
      'Restauration impossible',
      'No se pudo restaurar el lienzo',
    ]
  }
  trees.forEach((tree, i) => tree.from(restored?.[ids[i]] ?? example(i)))
  return defineComponent({
    name: 'StudioActions',
    setup() {
      let timer: ReturnType<typeof setTimeout>
      onUnmounted(() => clearTimeout(timer))
      function save() {
        clearTimeout(timer)
        try {
          localStorage.setItem(key, JSON.stringify(snapshot()))
          status.value = [
            'Saved locally',
            'Enregistré localement',
            'Guardado localmente',
          ]
          timer = setTimeout(() => (status.value = undefined), 2500)
        } catch {
          status.value = [
            'Save failed',
            'Échec de l’enregistrement',
            'Error al guardar',
          ]
        }
      }
      const button =
        'rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted'
      return () =>
        h('div', { class: 'mr-2 flex flex-wrap items-center gap-2' }, [
          status.value &&
            h(
              'span',
              { role: 'status', class: 'text-xs' },
              message(status.value),
            ),
          h(LanguagePicker),
          h(
            'a',
            {
              href: 'https://github.com/stefapi/formivue-design',
              target: '_blank',
              rel: 'noopener',
              class: button,
            },
            'GitHub',
          ),
          h(
            Button,
            { onClick: save },
            { default: () => message(['Save', 'Enregistrer', 'Guardar']) },
          ),
          h(
            Button,
            {
              type: 'primary',
              onClick: () => downloadJson(name + '.json', snapshot()),
            },
            {
              default: () =>
                message(['Export JSON', 'Exporter JSON', 'Exportar JSON']),
            },
          ),
        ])
    },
  })
}

// Keep trial input local to this mounted preview, including in two-workspace demos.
export const StudioPreview = defineComponent({
  props: { nodes: { type: Array as PropType<CanvasNode[]>, required: true } },
  setup(props) {
    const edits = ref(new Map<string, string>())
    return () => {
      const values: Record<string, string> = Object.create(null)
      let position = 0
      function render(node: CanvasNode): VNodeChild {
        if (node.hidden || node.props?.hidden) return null
        const title = String(node.props?.title ?? '')
        if (node.componentName === 'Field') {
          const key = node.id || 'field-' + ++position
          const value =
            edits.value.get(key) ?? String(node.props?.default ?? '')
          values[key] = value
          return h(
            'label',
            {
              key: node.id,
              style: node.props?.style,
              class: 'grid gap-1 text-sm font-medium',
            },
            [
              title === 'Input'
                ? message(['Input', 'Champ de saisie', 'Campo de entrada'])
                : title,
              h('input', {
                class: 'rounded-md border bg-background px-3 py-2',
                value,
                onInput: (event: Event) =>
                  edits.value.set(
                    key,
                    (event.target as HTMLInputElement).value,
                  ),
                placeholder: String(node.props?.placeholder ?? ''),
              }),
            ],
          )
        }
        return h(
          'fieldset',
          {
            key: node.id,
            style: node.props?.style,
            class: 'grid gap-4 rounded-lg border p-4',
          },
          [
            h('legend', { class: 'px-1 font-semibold' }, title),
            node.children?.map(render),
          ],
        )
      }

      const items = props.nodes.map(render)
      return h('div', { class: 'mx-auto grid max-w-xl gap-4 p-6' }, [
        h(
          'strong',
          { class: 'text-sm' },
          message([
            'Designer preview',
            'Aperçu du designer',
            'Vista previa del diseñador',
          ]),
        ),
        ...(items.length
          ? items
          : [
              message([
                'Add a field on the canvas.',
                'Ajoutez un champ au canevas.',
                'Añade un campo al lienzo.',
              ]),
            ]),
        Object.keys(values).length > 0 &&
          h(
            'section',
            { class: 'grid gap-3 rounded-lg border bg-muted p-4 text-sm' },
            [
              h(
                'strong',
                message([
                  'Test values by field ID',
                  'Valeurs de test par identifiant de champ',
                  'Valores de prueba por ID de campo',
                ]),
              ),
              h(
                'p',
                message([
                  'Try editing a field above. Saving the canvas keeps its original defaults.',
                  'Modifiez un champ ci-dessus. La sauvegarde du canevas conserve les valeurs par défaut.',
                  'Edita un campo. Al guardar el lienzo se conservan los valores iniciales.',
                ]),
              ),
              h(
                'pre',
                { class: 'overflow-auto rounded-md bg-background p-3 text-xs' },
                JSON.stringify(values, null, 2),
              ),
              h('div', { class: 'flex flex-wrap gap-2' }, [
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'rounded-md border bg-background px-3 py-2',
                    onClick: () => edits.value.clear(),
                  },
                  message([
                    'Reset values',
                    'Réinitialiser les valeurs',
                    'Restablecer valores',
                  ]),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class:
                      'rounded-md bg-primary px-3 py-2 text-primary-foreground',
                    onClick: () => downloadJson('preview-values.json', values),
                  },
                  message([
                    'Download values',
                    'Télécharger les valeurs',
                    'Descargar valores',
                  ]),
                ),
              ]),
            ],
          ),
      ])
    }
  },
})

export function studioViews(ViewPanel: Component, MonacoInput: Component) {
  return [
    h(
      ViewPanel,
      { type: 'JSONTREE', scrollable: false },
      {
        default: ({ tree }: { tree: CanvasTree }) =>
          h(MonacoInput, {
            language: 'json',
            value: JSON.stringify(tree.serialize(), null, 2),
            options: { readOnly: true, ariaLabel: 'JSON' },
          }),
      },
    ),
    h(
      ViewPanel,
      { type: 'PREVIEW' },
      {
        default: ({ tree }: { tree: CanvasTree }) => {
          const root = tree.serialize()
          return h(StudioPreview, { key: root.id, nodes: root.children ?? [] })
        },
      },
    ),
  ]
}
