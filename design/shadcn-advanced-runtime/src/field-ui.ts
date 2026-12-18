import { defineComponent, h, type PropType } from 'vue'
import type { AdvancedOption, ChoiceValue } from './fields'
export const optionsProp = {
  type: Array as PropType<AdvancedOption[]>,
  default: () => [],
}
export const textInput =
  'min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50'
export const inputFrame =
  'flex min-h-9 items-center gap-1.5 rounded-md border border-input bg-background px-2 shadow-xs focus-within:ring-2 focus-within:ring-ring/50'
export const optionLabel = (option: AdvancedOption) =>
  option.label ?? String(option.value)

export const ReadValue = defineComponent({
  inheritAttrs: false,
  props: {
    value: [String, Number, Array] as PropType<ChoiceValue | ChoiceValue[]>,
    options: optionsProp,
    mask: Boolean,
  },
  setup(props) {
    return () => {
      const values = Array.isArray(props.value) ? props.value : [props.value]
      const label = values
        .flatMap((value) =>
          value == null
            ? []
            : [
                optionLabel(
                  props.options.find((option) => option.value === value) ?? {
                    value,
                  },
                ),
              ],
        )
        .join(', ')
      return h(
        'span',
        { class: 'text-sm wrap-anywhere' },
        props.mask ? '•'.repeat(label.length) : label || '—',
      )
    }
  },
})
