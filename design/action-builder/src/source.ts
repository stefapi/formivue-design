import { h, ref, type PropType } from 'vue'
import { ActionDocumentError } from '@formivue/actions'
import {
  createStructureSource,
  parseStructureJson,
} from '@formivue-design/structure-editor'
import {
  StructureSource,
  type LoadMonaco,
} from '@formivue-design/structure-editor/vue'
import { useCodeEditor } from '@formivue-design/vue-settings-form'
import { translate } from './labels'

export const monacoProp = Function as PropType<LoadMonaco>

export function useActionSource(
  props: { loadMonaco?: LoadMonaco },
  locale: () => string,
  accept: (value: unknown) => void,
) {
  const loader = useCodeEditor()?.loader
  const load = loader ? () => loader.init() : undefined
  const sync = createStructureSource<unknown>()
  const source = ref('')
  const error = ref('')
  const open = ref(false)
  let signature: string | undefined
  function start(value: unknown, reset = false) {
    const key = JSON.stringify(value)
    if (reset || signature !== key) {
      source.value = sync.write(value)
      signature = key
      error.value = ''
    }
    open.value = true
  }
  function edit(text: string) {
    source.value = text
    const result = sync.read(text, (raw) => {
      const value = parseStructureJson(raw, {
        locale: locale(),
        maxDepth: 80,
        maxNodes: 16384,
      })
      accept(value)
      return value
    })
    if (result.ok) {
      signature = JSON.stringify(result.value)
      error.value = ''
    } else {
      const cause = result.error
      const message = translate(locale())('invalidSource')
      error.value =
        cause instanceof ActionDocumentError
          ? message + ' · ' + cause.path + ' (' + cause.code + ')'
          : cause instanceof Error && /^\d+:\d+ · /.test(cause.message)
            ? cause.message
            : message
    }
  }
  function render(label: string) {
    return h(
      'div',
      { class: 'fv-actions-source' },
      h(StructureSource, {
        label,
        locale: locale(),
        source: source.value,
        error: error.value || undefined,
        restore: sync.last,
        loadMonaco: props.loadMonaco ?? load,
        onEdit: edit,
      }),
    )
  }
  return { open, start, render, error }
}
