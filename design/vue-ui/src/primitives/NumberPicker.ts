// @formivue-design/vue-ui — primitives — NumberPicker (sur le NumberField
// shadcn-vue : Increment/Decrement Plus/Minus lucide).
import {
  numberFormatProps,
  numberPresentation,
  numericValue,
} from './number-format'
import { defineComponent, h, ref, type PropType } from 'vue'
import {
  UiNumberField,
  UiNumberFieldDecrement,
  UiNumberFieldIncrement,
  UiNumberFieldInput,
} from '../ui/number-field'
import { cn } from '../lib/utils'
import { ChevronDown, ChevronUp } from '@lucide/vue'

const STEPPER =
  'static flex h-1/2 w-full translate-y-0 items-center justify-center p-0 text-muted-foreground hover:bg-accent hover:text-foreground'

const stepperLabels: Record<string, readonly [string, string]> = {
  en: ['increase', 'decrease'],
  fr: ['Augmenter', 'Diminuer'],
  es: ['Aumentar', 'Disminuir'],
}

export const NumberPicker = defineComponent({
  name: 'DNumberPicker',
  inheritAttrs: false,
  props: {
    value: {
      type: [Number, String] as PropType<number | string>,
      default: undefined,
    },
    onChange: {
      type: Function as PropType<(value: number | null) => void>,
      default: undefined,
    },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: Number,
    ...numberFormatProps,
    placeholder: String,

    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
  },
  emits: ['update:value'],
  setup(props, { attrs, emit }) {
    const focused = ref(false)
    // The parser treats an empty percentage as zero and snaps even unedited
    // values to the step grid. Keep the text for the synchronous commit.
    let commitText: string | undefined
    function captureCommit(event: Event) {
      commitText = (event.target as HTMLInputElement).value
      queueMicrotask(() => {
        commitText = undefined
      })
    }
    return () => {
      const {
        onFocus,
        onBlur,
        'aria-label': label,
        'aria-labelledby': labelledBy,
        ...rootAttrs
      } = attrs
      const formatted =
        !!props.format ||
        !!props.locale ||
        props.precision != null ||
        props.useGrouping !== undefined
      const { locale, options } = numberPresentation(
        props,
        formatted && focused.value,
      )
      const language = locale.toLowerCase().split('-')[0]
      const [increase, decrease] = stepperLabels[language] ?? stepperLabels.en
      return h(
        UiNumberField,
        {
          ...rootAttrs,
          modelValue: numericValue(props.value),
          min: props.min,
          max: props.max,
          step: props.step ?? (props.format === 'percent' ? 0.01 : 1),
          stepSnapping:
            rootAttrs.stepSnapping ?? (!formatted || props.step != null),
          locale,
          formatOptions: options,
          disabled: props.disabled,
          readonly: props.readOnly,
          'onUpdate:modelValue': (v: number | undefined) => {
            if (props.readOnly || props.disabled) return
            const text = commitText
            commitText = undefined
            const value = text?.trim() === '' ? null : (v ?? null)
            const original = numericValue(props.value)
            if (
              formatted &&
              (value === original ||
                (text !== undefined &&
                  original !== null &&
                  text ===
                    new Intl.NumberFormat(locale, options).format(original)))
            )
              return
            emit('update:value', value)
            props.onChange?.(value)
          },
          class: cn('group w-full', attrs.class as string),
        },
        {
          // gabarit InputNumber antd d'ère : valeur à gauche, flèches
          // empilées à droite (révélées au survol / focus)
          default: ({ textValue }: { textValue: string }) => [
            h(UiNumberFieldInput, {
              'aria-label': label,
              'aria-labelledby': labelledBy,
              'aria-valuetext': formatted && textValue ? textValue : undefined,
              class: 'h-8 pl-2 pr-7 text-left',
              placeholder: props.placeholder,
              onFocusCapture: () => {
                if (!props.readOnly && !props.disabled) focused.value = true
              },
              onBlurCapture: (event: Event) => {
                captureCommit(event)
                focused.value = false
              },
              onKeydownCapture: (event: KeyboardEvent) => {
                if (event.key === 'Enter') captureCommit(event)
              },
              onFocus,
              onBlur,
            }),
            h(
              'div',
              {
                class:
                  'absolute inset-y-px right-px flex w-5 flex-col overflow-hidden rounded-r-md border-l border-input opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100',
              },
              [
                h(
                  UiNumberFieldIncrement,
                  { 'aria-label': increase, class: STEPPER },
                  { default: () => h(ChevronUp, { class: 'size-3' }) },
                ),
                h(
                  UiNumberFieldDecrement,
                  {
                    'aria-label': decrease,
                    class: cn(STEPPER, 'border-t border-input'),
                  },
                  { default: () => h(ChevronDown, { class: 'size-3' }) },
                ),
              ],
            ),
          ],
        },
      )
    }
  },
})
