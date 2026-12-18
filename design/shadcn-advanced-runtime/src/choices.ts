import { computed, defineComponent, h, type PropType } from 'vue'
import { connect, mapReadPretty } from '@formivue/vue'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
  ToggleGroupItem,
  ToggleGroupRoot,
} from 'reka-ui'
import { CheckIcon, ChevronsUpDownIcon } from '@lucide/vue'
import { useAdvancedOverlayTarget } from './overlay'
import {
  labelFromField,
  optionsFromField,
  type ChoiceValue,
  type AdvancedOption,
} from './fields'
import {
  optionsProp,
  textInput,
  inputFrame,
  optionLabel,
  ReadValue,
} from './field-ui'
const ComboboxControl = defineComponent({
  name: 'Combobox',
  inheritAttrs: false,
  props: {
    value: [String, Number] as PropType<ChoiceValue>,
    options: optionsProp,
    disabled: Boolean,
    readOnly: Boolean,
    placeholder: { type: String, default: 'Search options…' },
    emptyText: { type: String, default: 'No matching options' },
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    const overlayTarget = useAdvancedOverlayTarget()
    const selected = computed(() =>
      props.options.find((option) => option.value === props.value),
    )
    return () => {
      const { class: className, style, ...inputAttrs } = attrs
      return h(
        ComboboxRoot,
        {
          class: ['relative min-w-0', className],
          style,
          modelValue: selected.value ?? null,
          by: 'value',
          disabled: props.disabled || props.readOnly,
          openOnClick: true,
          'onUpdate:modelValue': (option) =>
            emit('change', (option as AdvancedOption)?.value),
        },
        () => [
          h(ComboboxAnchor, { class: inputFrame }, () => [
            h(ComboboxInput, {
              ...inputAttrs,
              'aria-label': inputAttrs['aria-label'] ?? 'Search options',
              placeholder: props.placeholder,
              displayValue: (option) =>
                option ? optionLabel(option as AdvancedOption) : '',
              class: [textInput, 'flex-1 py-1'],
            }),
            h(
              ComboboxTrigger,
              {
                'aria-label': 'Show options',
                class: 'shrink-0 rounded-sm p-1 text-muted-foreground',
              },
              () =>
                h(ChevronsUpDownIcon, { class: 'size-4', 'aria-hidden': true }),
            ),
          ]),
          h(ComboboxPortal, { to: overlayTarget?.value }, () =>
            h(
              ComboboxContent,
              {
                position: 'popper',
                sideOffset: 4,
                collisionPadding: 8,
                class:
                  'pointer-events-auto z-50 w-(--reka-combobox-trigger-width) rounded-md border bg-popover p-1 text-popover-foreground shadow-md',
              },
              () => [
                h(
                  ComboboxEmpty,
                  { class: 'p-2 text-sm text-muted-foreground' },
                  () => props.emptyText,
                ),
                h(
                  ComboboxViewport,
                  {
                    class:
                      'max-h-[min(15rem,var(--reka-combobox-content-available-height))] overflow-y-auto',
                  },
                  () =>
                    props.options.map((option) =>
                      h(
                        ComboboxItem,
                        {
                          key: option.value,
                          value: option,
                          disabled: option.disabled,
                          class:
                            'relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50',
                        },
                        () => [
                          h(
                            'span',
                            { class: 'min-w-0 flex-1 wrap-anywhere' },
                            optionLabel(option),
                          ),
                          h(ComboboxItemIndicator, {}, () =>
                            h(CheckIcon, {
                              class: 'size-4',
                              'aria-hidden': true,
                            }),
                          ),
                        ],
                      ),
                    ),
                ),
              ],
            ),
          ),
        ],
      )
    }
  },
})

const ToggleGroupControl = defineComponent({
  name: 'ToggleGroup',
  inheritAttrs: false,
  props: {
    value: [String, Number, Array] as PropType<ChoiceValue | ChoiceValue[]>,
    options: optionsProp,
    variant: {
      type: String as PropType<'buttons' | 'cards' | 'segmented'>,
      default: 'buttons',
    },
    multiple: Boolean,
    disabled: Boolean,
    readOnly: Boolean,
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    return () => {
      const selected = Array.isArray(props.value)
        ? props.value
        : props.value == null
          ? []
          : [props.value]
      const keys = selected.map((value) => JSON.stringify(value))
      const { id, ...groupAttrs } = attrs
      return h(
        ToggleGroupRoot,
        {
          ...groupAttrs,
          'data-variant': props.variant,
          'aria-label': groupAttrs['aria-label'] ?? 'Options',
          class: [
            'inline-flex min-w-0 max-w-full flex-wrap gap-1 rounded-md',
            props.variant === 'segmented' && 'bg-muted p-1',
            attrs.class,
          ],
          type: props.multiple ? 'multiple' : 'single',
          modelValue: props.multiple ? keys : (keys[0] ?? ''),
          disabled: props.disabled || props.readOnly,
          'onUpdate:modelValue': (value) => {
            const selectedKeys = Array.isArray(value)
              ? value
              : value
                ? [value]
                : []
            const selectedOptions = selectedKeys.flatMap((key) => {
              const option = props.options.find(
                (item) => JSON.stringify(item.value) === key,
              )
              return option ? [option.value] : []
            })
            emit(
              'change',
              props.multiple ? selectedOptions : selectedOptions[0],
            )
          },
        },
        () =>
          props.options.map((option, index) =>
            h(
              ToggleGroupItem,
              {
                key: option.value,
                id: index === 0 ? id : undefined,
                value: JSON.stringify(option.value),
                disabled: option.disabled,
                class: [
                  props.variant === 'cards' &&
                    'flex-col gap-2 p-3 data-[state=on]:border-primary',
                  props.variant === 'segmented'
                    ? 'border-transparent data-[state=on]:bg-background data-[state=on]:shadow-sm'
                    : 'border-input data-[state=on]:bg-accent',
                  'inline-flex min-h-9 min-w-0 max-w-full items-center justify-center rounded-md border px-3 py-1 text-sm font-medium wrap-anywhere hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:text-accent-foreground disabled:opacity-50',
                ],
              },
              () => [
                option.icon
                  ? h(
                      'span',
                      {
                        'aria-hidden': true,
                        class: props.variant === 'cards' ? 'text-2xl' : 'mr-1',
                      },
                      option.icon,
                    )
                  : null,
                props.variant === 'cards' && option.image
                  ? h('img', {
                      src: option.image,
                      alt: '',
                      class: 'h-20 w-32 rounded object-cover',
                    })
                  : null,
                h(
                  'span',
                  { class: 'min-w-0 wrap-anywhere' },
                  optionLabel(option),
                ),
                props.variant === 'cards' && option.description
                  ? h(
                      'small',
                      { class: 'text-muted-foreground' },
                      option.description,
                    )
                  : null,
              ],
            ),
          ),
      )
    }
  },
})

export const Combobox = connect(
  ComboboxControl,
  labelFromField,
  optionsFromField,
  mapReadPretty(ReadValue),
)
export const ToggleGroup = connect(
  ToggleGroupControl,
  labelFromField,
  optionsFromField,
  mapReadPretty(ReadValue),
)
