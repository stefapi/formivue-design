import {
  computed,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
  type PropType,
  type VNodeChild,
} from 'vue'
import { sourceMessage, parseStructureJson } from './source'

// A host can supply its existing Monaco loader. No editor assets are fetched by default.
export type LoadMonaco = () => PromiseLike<{
  editor: {
    create: (
      container: HTMLElement,
      options: Record<string, unknown>,
    ) => CodeEditor
  }
}>
interface CodeEditor {
  getValue(): string
  setValue(value: string): void
  getModel(): {
    getOffsetAt(position: unknown): number
    getPositionAt(offset: number): unknown
    dispose(): void
  }
  getSelection(): { getStartPosition(): unknown; getEndPosition(): unknown }
  executeEdits(source: string, edits: unknown[]): void
  onDidChangeModelContent(listener: () => void): { dispose(): void }
  focus(): void
  dispose(): void
}

interface SourceProps {
  source: string
  error?: string
  locale?: string
  loadMonaco?: LoadMonaco
  onEdit: (value: string) => void
  onFormat?: () => void
  restore?: string
  label?: string
  textClass?: string
  allowEmpty?: boolean
  field?: string
  describedBy?: string
}
export function useSourceEditor(
  props: SourceProps,
  hooks: {
    toolbarClass?: string
    suggest?: (source: string) => void
    clear?: () => void
  } = {},
) {
  const text = ref<HTMLTextAreaElement>()
  const host = ref<HTMLElement>()
  const syntax = computed(() => {
    if (
      props.error !== undefined ||
      props.onFormat ||
      (props.allowEmpty && !props.source)
    )
      return
    try {
      return {
        formatted: JSON.stringify(
          parseStructureJson(props.source, { locale: props.locale }),
          null,
          2,
        ),
      }
    } catch (cause) {
      return { error: (cause as Error).message }
    }
  })
  const status = ref<'plain' | 'loading' | 'ready' | 'failed'>('plain')
  let editor: CodeEditor | undefined
  let disposed = false
  let syncing = false
  function selection() {
    if (editor) {
      const range = editor.getSelection()
      const model = editor.getModel()
      return [
        model.getOffsetAt(range.getStartPosition()),
        model.getOffsetAt(range.getEndPosition()),
      ]
    }
    return [text.value?.selectionStart ?? 0, text.value?.selectionEnd ?? 0]
  }

  function edit(value: string) {
    props.onEdit(value)
    if (editor)
      nextTick(() => {
        if (editor) hooks.suggest?.(editor.getValue())
      })
    else hooks.suggest?.(value)
  }
  function replace(start: number, end: number, value: string) {
    if (editor) {
      const model = editor.getModel()
      const a = model.getPositionAt(start) as {
        lineNumber: number
        column: number
      }
      const b = model.getPositionAt(end) as typeof a
      editor.executeEdits('source', [
        {
          range: {
            startLineNumber: a.lineNumber,
            startColumn: a.column,
            endLineNumber: b.lineNumber,
            endColumn: b.column,
          },
          text: value,
        },
      ])
      editor.focus()
    } else if (text.value) {
      text.value.setRangeText(value, start, end, 'end')
      edit(text.value.value)
      text.value.focus()
    }
  }
  let subscription: { dispose(): void } | undefined
  function close() {
    subscription?.dispose()
    subscription = undefined
    const model = editor?.getModel()
    editor?.dispose()
    model?.dispose()
    editor = undefined
    if (!disposed && status.value === 'ready')
      nextTick(() => text.value?.focus())
    status.value = 'plain'
  }
  onBeforeUnmount(() => {
    disposed = true
    close()
  })
  watch(
    () => props.source,
    (value) => {
      if (editor && editor.getValue() !== value) {
        syncing = true
        try {
          editor.setValue(value)
        } finally {
          syncing = false
        }
      }
    },
  )
  async function open() {
    status.value = 'loading'
    try {
      const api = await props.loadMonaco!()
      if (disposed || !host.value) return
      editor = api.editor.create(host.value, {
        value: props.source,
        language: 'json',
        autoClosingBrackets: 'never',
        autoClosingQuotes: 'never',
        automaticLayout: true,
        minimap: { enabled: false },
        tabSize: 2,
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        ariaLabel: props.label ?? 'JSON',
      })
      subscription = editor.onDidChangeModelContent(() => {
        if (syncing || !editor) return
        const value = editor.getValue()
        if (value !== props.source) edit(value)
      })
      status.value = 'ready'
      nextTick(() => editor?.focus())
    } catch {
      if (disposed) return
      close()
      status.value = 'failed'
    }
  }

  function render(
    toolbar?: VNodeChild,
    onKeydown?: (event: KeyboardEvent) => void,
  ) {
    const t = sourceMessage(props.locale)
    const ready = status.value === 'ready'
    const error = props.error ?? syntax.value?.error
    const invalid = error !== undefined
    return [
      h('div', { class: ['fv-source-tools', hooks.toolbarClass] }, [
        toolbar,
        h(
          'button',
          {
            type: 'button',
            disabled: invalid || (props.allowEmpty && !props.source),
            onClick: () =>
              props.onFormat
                ? props.onFormat()
                : props.onEdit(syntax.value!.formatted!),
          },
          t('Format', 'Formater', 'Formatear'),
        ),
        invalid &&
          props.restore !== undefined &&
          props.restore !== props.source &&
          h(
            'button',
            { type: 'button', onClick: () => props.onEdit(props.restore!) },
            t(
              'Restore last valid JSON',
              'Restaurer le dernier JSON valide',
              'Restaurar el último JSON válido',
            ),
          ),
        props.loadMonaco &&
          h(
            'button',
            {
              type: 'button',
              disabled: status.value === 'loading',
              'aria-pressed': ready,
              onClick: ready ? close : open,
            },
            status.value === 'loading' ? 'Monaco…' : 'Monaco',
          ),
      ]),
      h('div', {
        ref: host,
        class: 'fv-source-monaco',
        hidden: !ready,
        onKeydownCapture: onKeydown,
        onClick: hooks.clear,
      }),
      !ready &&
        h('textarea', {
          ref: text,
          'aria-label': props.label ?? 'JSON',
          class: props.textClass,
          'data-structure-field': props.field,
          'aria-describedby': props.describedBy,
          autocapitalize: 'off',
          wrap: 'off',
          'aria-invalid': invalid,
          spellcheck: false,
          value: props.source,
          onInput: (e: Event) => edit((e.target as HTMLTextAreaElement).value),
          onClick: hooks.clear,
          onKeydown,
        }),
      status.value === 'failed' &&
        h(
          'small',
          { role: 'status' },
          t(
            'Monaco unavailable',
            'Monaco indisponible',
            'Monaco no disponible',
          ),
        ),
      error && h('small', { role: 'alert' }, error),
    ]
  }
  return { render, selection, replace }
}
export const StructureSource = defineComponent({
  name: 'StructureSource',
  props: {
    source: { type: String, required: true },
    error: String,
    locale: String,
    loadMonaco: Function as PropType<LoadMonaco>,
    onEdit: {
      type: Function as PropType<(value: string) => void>,
      required: true,
    },
    onFormat: Function as PropType<() => void>,
    restore: String,
    label: String,
    textClass: String,
    describedBy: String,
    field: String,
    allowEmpty: Boolean,
  },
  setup(props) {
    const editor = useSourceEditor(props)
    return () => editor.render()
  },
})
