import { defineComponent, h, ref, watch } from 'vue'
import { getEditorLoader, useCodeEditor } from '../registry'

/** Import the full Monaco API type from @formivue-design/code-editor. */
export type Monaco = Record<string, any>
export interface MonacoInputProps {
  /** Let the host validate and format the draft, including incomplete edits. */
  rawDraft?: boolean
  helpLink?: string | boolean
  helpCode?: string
  helpCodeLabel?: string
  helpCodeViewWidth?: number | string
  extraLib?: string
  value?: string
  defaultValue?: string
  language?: string
  defaultLanguage?: string
  width?: number | string
  height?: number | string
  options?: Record<string, any>
  onChange?: (value: string) => void
  onMount?: (editor: any, monaco: Monaco) => void
}

const dimension = (value: string | number) =>
  typeof value === 'number' ? value + 'px' : (value ?? '100%')

const Input = defineComponent({
  name: 'MonacoInput',
  inheritAttrs: false,
  props: [
    'value',
    'defaultValue',
    'rawDraft',
    'language',
    'defaultLanguage',
    'options',
    'width',
    'height',
    'onChange',
    'helpCode',
  ],
  setup(props, { attrs }) {
    const editor = useCodeEditor()?.settings.MonacoInput
    if (editor) return () => h(editor, { ...attrs, ...props })
    const draft = ref(props.value ?? props.defaultValue ?? '')
    const invalid = ref(false)
    watch(
      () => props.value,
      (value) => {
        draft.value = value ?? ''
        invalid.value = false
      },
    )
    return () => {
      const language = props.language ?? props.defaultLanguage
      return h('textarea', {
        class: ['font-mono border rounded p-2', attrs.class],
        style: [
          { width: dimension(props.width), height: dimension(props.height) },
          attrs.style,
        ],
        'aria-label':
          attrs['aria-label'] ?? props.options?.ariaLabel ?? language ?? 'Code',
        'aria-invalid': invalid.value,
        readonly: props.options?.readOnly || attrs.readOnly || attrs.readonly,
        disabled: attrs.disabled,
        spellcheck: false,
        value: draft.value,
        onInput(event: Event) {
          const input = event.target as HTMLTextAreaElement
          if (input.readOnly || input.disabled) return
          draft.value = input.value
          if (!props.rawDraft && language === 'json') {
            try {
              JSON.parse(input.value)
            } catch {
              invalid.value = true
              return
            }
          }
          invalid.value = false
          props.onChange?.(input.value)
        },
      })
    }
  },
})

export const MonacoInput = Object.defineProperty(Input, 'loader', {
  get: getEditorLoader,
}) as typeof Input & { readonly loader: ReturnType<typeof getEditorLoader> }
