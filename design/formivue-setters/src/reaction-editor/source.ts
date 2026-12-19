import { h, ref, watch, type PropType } from 'vue'
import {
  createStructureSource,
  parseStructureJson,
} from '@formivue-design/structure-editor'
import {
  StructureSource,
  type LoadMonaco,
} from '@formivue-design/structure-editor/vue'
import { ExpressionError } from '@formivue/shared/expressions'
import { messages } from '../expressions/messages'
import { translate } from './labels'

export class SourceProblem extends Error {}
export const monacoProp = Function as PropType<LoadMonaco>

// Object order and whitespace are not edits to the tree. Preserve the user's
// exact accepted text until a visual edit actually changes its meaning.
const signature = (value: unknown) =>
  JSON.stringify(value, (_, node) =>
    node && typeof node === 'object' && !Array.isArray(node)
      ? Object.fromEntries(
          Object.keys(node)
            .sort()
            .map((key) => [key, node[key]]),
        )
      : node,
  )

export function useReactionText<T>(
  props: { locale?: string; loadMonaco?: LoadMonaco },
  current: () => T | undefined,
  accept: (value: T) => void,
  valid: () => boolean = () => true,
) {
  const sync = createStructureSource<T>()
  const source = ref('')
  const error = ref<string>()
  const last = ref<string>()
  const editing = ref(false)
  const open = ref(false)
  let accepted: string | undefined
  watch(
    current,
    (value) => {
      if (value === undefined || error.value) return
      const key = signature(value)
      if (key !== accepted) {
        if (valid()) {
          source.value = last.value = sync.write(value)
          accepted = key
        } else {
          source.value = JSON.stringify(value, null, 2)
          accepted = undefined
        }
      }
      editing.value = false
    },
    { immediate: true },
  )
  function edit(text: string) {
    source.value = text
    open.value = true
    const result = sync.read(text, (raw) => {
      const value = parseStructureJson(raw, {
        locale: props.locale,
        maxDepth: 80,
        maxNodes: 16384,
        literal(value, fail) {
          if (
            typeof value === 'string' &&
            (value.length > 16384 || /^\s*\{\{[\s\S]*\}\}\s*$/u.test(value))
          )
            fail(translate(props.locale)('unsupported'))
        },
      }) as T
      accept(value)
      return value
    })
    if (!result.ok) {
      const cause = result.error
      error.value =
        cause instanceof ExpressionError
          ? [messages(props.locale)(cause.code), cause.path]
              .filter(Boolean)
              .join(' · ')
          : cause instanceof SourceProblem ||
              (cause instanceof Error && /^\d+:\d+ · /.test(cause.message))
            ? cause.message
            : translate(props.locale)('unsupported')
      return
    }
    editing.value = current() === undefined
    accepted = signature(result.value)
    last.value = sync.last
    error.value = undefined
  }
  function render(value: T | undefined, blank?: T) {
    const t = translate(props.locale)
    if (value === undefined && !editing.value && !error.value) {
      if (last.value !== undefined)
        return h(
          'button',
          { type: 'button', onClick: () => edit(last.value) },
          t('restoreJson'),
        )
      if (!blank) return
      return h(
        'button',
        {
          type: 'button',
          onClick: () => {
            source.value = JSON.stringify(blank, null, 2)
            open.value = true
            editing.value = true
          },
        },
        t('startJson'),
      )
    }
    return h(
      'details',
      {
        class: 'fv-rx-source',
        open: open.value,
        onToggle: (e: Event) =>
          (open.value = (e.target as HTMLDetailsElement).open),
      },
      [
        h('summary', 'JSON'),
        error.value &&
          (last.value === undefined || last.value === source.value) &&
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                source.value =
                  value === undefined ? '' : JSON.stringify(value, null, 2)
                error.value = undefined
                editing.value = false
                open.value = false
              },
            },
            t('discardText'),
          ),
        h(StructureSource, {
          label: 'JSON',
          source: source.value,
          restore: last.value,
          error: error.value,
          locale: props.locale,
          loadMonaco: props.loadMonaco,
          onEdit: edit,
        }),
      ],
    )
  }
  return { error, render }
}
