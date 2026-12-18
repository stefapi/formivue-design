import {
  defineComponent,
  h,
  onUnmounted,
  ref,
  type Component,
  type VNodeChild,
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
          function render(node: CanvasNode): VNodeChild {
            if (node.hidden || node.props?.hidden) return null
            const title = String(node.props?.title ?? '')
            if (node.componentName === 'Field')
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
                    defaultValue: String(node.props?.default ?? ''),
                    placeholder: String(node.props?.placeholder ?? ''),
                  }),
                ],
              )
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
          const items = tree.serialize().children ?? []
          return h(
            'div',
            { class: 'mx-auto grid max-w-xl gap-4 p-6' },
            items.length
              ? items.map(render)
              : message([
                  'Add a field on the canvas.',
                  'Ajoutez un champ au canevas.',
                  'Añade un campo al lienzo.',
                ]),
          )
        },
      },
    ),
  ]
}
