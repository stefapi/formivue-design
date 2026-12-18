import { defineComponent, h, type Component } from 'vue'
import { message } from './language'

// The iframe examples load their own Vue runtime. Keep the presentation
// independent of host CSS and receive the active designer bindings from it.
interface Node {
  props?: Record<string, unknown>
}
export function createCanvas(
  ComponentTreeWidget: Component,
  useTreeNode: () => Node | null | undefined,
  observer: <C>(component: C) => C,
) {
  const Field = observer(
    defineComponent({
      name: 'ExampleField',
      inheritAttrs: false,
      setup(_, { attrs }) {
        const node = useTreeNode()
        return () => {
          const props = node?.props ?? {}
          const title =
            props.title === 'Input'
              ? message(['Input', 'Champ de saisie', 'Campo de entrada'])
              : String(props.title ?? '')
          return h(
            'div',
            {
              ...attrs,
              style: [
                {
                  display: 'grid',
                  gap: '6px',
                  padding: '12px',
                  color: '#1e293b',
                  font: '500 14px system-ui',
                  opacity: props.hidden ? 0.55 : 1,
                },
                attrs.style,
              ],
            },
            [
              h('span', { 'data-content-editable': 'title' }, title),
              h(
                'span',
                {
                  style: {
                    background: '#fff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    padding: '9px 12px',
                    minHeight: '18px',
                    color: props.default == null ? '#64748b' : '#1e293b',
                  },
                },
                String(props.default ?? props.placeholder ?? ''),
              ),
            ],
          )
        }
      },
    }),
  )
  const Card = defineComponent({
    name: 'ExampleCard',
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () =>
        h(
          'div',
          {
            ...attrs,
            style: [
              {
                boxSizing: 'border-box',
                minHeight: '100px',
                padding: '12px',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                background: '#f8fafc',
                font: '14px system-ui',
                color: '#475569',
              },
              attrs.style,
            ],
          },
          slots.default?.() ??
            message([
              'Drop fields here',
              'Déposez des champs ici',
              'Suelta los campos aquí',
            ]),
        )
    },
  })
  return defineComponent({
    name: 'Content',
    setup: () => () => h(ComponentTreeWidget, { components: { Field, Card } }),
  })
}
