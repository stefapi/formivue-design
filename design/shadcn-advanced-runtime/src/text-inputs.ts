import { defineComponent, h, type PropType } from 'vue'
import { connect, mapReadPretty } from '@formivue/vue'
import {
  PinInputInput,
  PinInputRoot,
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputItemText,
  TagsInputRoot,
} from 'reka-ui'
import { XIcon } from '@lucide/vue'
import { labelFromField } from './fields'
import { textInput, inputFrame, ReadValue } from './field-ui'
const TagsInputControl = defineComponent({
  name: 'TagsInput',
  inheritAttrs: false,
  props: {
    value: { type: Array as PropType<string[]>, default: () => [] },
    disabled: Boolean,
    readOnly: Boolean,
    placeholder: { type: String, default: 'Add a tag…' },
    max: Number,
    delimiter: { type: String, default: ',' },
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    return () => {
      const { class: className, style, ...inputAttrs } = attrs
      return h(
        TagsInputRoot,
        {
          class: [inputFrame, 'min-w-0 flex-wrap py-1', className],
          style,
          modelValue: props.value ?? [],
          disabled: props.disabled || props.readOnly,
          max: props.max > 0 ? props.max : undefined,
          delimiter: props.delimiter,
          addOnPaste: true,
          'onUpdate:modelValue': (tags) => emit('change', tags),
        },
        () => [
          ...(props.value ?? []).map((tag) =>
            h(
              TagsInputItem,
              {
                key: tag,
                value: tag,
                class:
                  'inline-flex min-w-0 max-w-full items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-sm text-secondary-foreground data-[state=active]:outline-ring',
              },
              () => [
                h(TagsInputItemText, { class: 'min-w-0 wrap-anywhere' }),
                h(
                  TagsInputItemDelete,
                  {
                    'aria-label': `Remove ${tag}`,
                    class:
                      'shrink-0 rounded-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
                  },
                  () => h(XIcon, { class: 'size-3', 'aria-hidden': true }),
                ),
              ],
            ),
          ),
          h(TagsInputInput, {
            ...inputAttrs,
            'aria-label': inputAttrs['aria-label'] ?? 'Tags',
            placeholder: props.placeholder,
            class: [textInput, 'min-h-7 w-0 min-w-[min(6rem,100%)] flex-1'],
          }),
        ],
      )
    }
  },
})

const InputOTPControl = defineComponent({
  name: 'InputOTP',
  inheritAttrs: false,
  props: {
    value: String,
    length: { type: Number, default: 6 },
    disabled: Boolean,
    readOnly: Boolean,
    mask: Boolean,
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    return () => {
      const { id, 'aria-label': label = 'One-time code', ...groupAttrs } = attrs
      const length = Math.max(1, Math.min(12, Math.trunc(props.length) || 6))
      return h(
        PinInputRoot,
        {
          ...groupAttrs,
          role: 'group',
          'aria-label': label,
          class: ['flex flex-wrap gap-1.5', groupAttrs.class],
          modelValue: (props.value ?? '').split('').slice(0, length),
          disabled: props.disabled || props.readOnly,
          mask: props.mask,
          otp: true,
          type: 'number',
          'onUpdate:modelValue': (characters) =>
            emit('change', characters.join('')),
        },
        () =>
          Array.from({ length }, (_, index) =>
            h(PinInputInput, {
              key: index,
              index,
              id: index === 0 ? id : undefined,
              'aria-label': `${label} ${index + 1} / ${length}`,
              class:
                'size-9 rounded-md border border-input bg-background text-center text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50',
            }),
          ),
      )
    }
  },
})

export const TagsInput = connect(
  TagsInputControl,
  labelFromField,
  mapReadPretty(ReadValue),
)
export const InputOTP = connect(
  InputOTPControl,
  labelFromField,
  mapReadPretty(ReadValue),
)
