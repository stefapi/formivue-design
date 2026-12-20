import { defineComponent, h, useId, type PropType } from 'vue'
import { Input } from '@formivue-design/vue-ui'
import { appearanceText } from './appearance'

// An absent asterisk follows the field's required state. Explicit false hides it.
export const DecoratorInput = defineComponent({
  inheritAttrs: false,
  props: {
    mark: Boolean,
    value: { type: [String, Boolean], default: undefined },
    onChange: Function as PropType<(value?: boolean | string) => void>,
  },
  setup(props, { attrs }) {
    const helpId = useId()
    return () => {
      const control = { id: attrs.id as string, 'aria-describedby': helpId }
      return h('div', { 'data-decorator-input': '' }, [
        props.mark
          ? h(
              'select',
              {
                ...control,
                value:
                  props.value === undefined
                    ? 'auto'
                    : props.value
                      ? 'show'
                      : 'hide',
                onChange: (event: Event) => {
                  const mode = (event.target as HTMLSelectElement).value
                  props.onChange?.(
                    mode === 'auto' ? undefined : mode === 'show',
                  )
                },
              },
              ['auto', 'show', 'hide'].map((mode) =>
                h('option', { value: mode }, appearanceText(mode)),
              ),
            )
          : h(Input, {
              ...control,
              value: props.value as string | undefined,
              placeholder: appearanceText('auto'),
              onChange: (value: string) => props.onChange?.(value || undefined),
            }),
        h(
          'p',
          { id: helpId, 'data-appearance-help': '' },
          appearanceText(props.mark ? 'mark' : 'association'),
        ),
      ])
    }
  },
})
