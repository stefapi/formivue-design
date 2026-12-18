import {
  computed,
  defineComponent,
  h,
  inject,
  nextTick,
  ref,
  shallowRef,
  useId,
  watch,
  type PropType,
} from 'vue'
import { normalizeOptionLabel } from '@formivue-design/vue-ui'
import { SuggestionLoaderKey, type SuggestionOption } from './context'
interface Token {
  start: number
  end: number
  prefix: string
  query: string
}
type Editor = HTMLInputElement | HTMLTextAreaElement

// A prefix starts a word, never an address such as name@example.org.
function mentionAt(
  text: string,
  caret: number,
  prefixes: string[],
): Token | undefined {
  const before = text.slice(0, caret)
  // Prefer the longest matching prefix, including punctuation such as ":".
  const match = prefixes
    .flatMap((prefix) => {
      if (typeof prefix !== 'string' || !prefix || /\s/u.test(prefix)) return []
      const start = before.lastIndexOf(prefix)
      if (start < 0 || (start > 0 && !/[\s([{,;:!?]/u.test(before[start - 1])))
        return []
      const query = before.slice(start + prefix.length)
      return /^[\p{L}\p{M}\p{N}_-]*$/u.test(query)
        ? [{ start, prefix, query }]
        : []
    })
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]
  if (!match) return
  const tail = text.slice(caret).match(/^[\p{L}\p{M}\p{N}_-]*/u)?.[0] ?? ''
  return { ...match, end: caret + tail.length }
}

export function suggestionControl(mentions: boolean) {
  const control = defineComponent({
    name: mentions ? 'Mentions' : 'AutoComplete',
    inheritAttrs: false,
    props: {
      value: String,
      fieldPath: String,
      onPick: Function as PropType<(item: SuggestionOption) => void>,
      readPretty: Boolean,
      disabled: Boolean,
      readOnly: Boolean,
      options: {
        type: Array as PropType<SuggestionOption[]>,
        default: () => [],
      },
      prefixes: {
        type: Array as PropType<string[]>,
        default: () => ['@', '#'],
      },
      rows: { type: Number, default: 3 },
      minChars: { type: Number, default: 0 },
      maxResults: { type: Number, default: 10 },
      remote: Boolean,
      connector: String,
      debounce: { type: Number, default: 250 },
      placeholder: String,
      emptyText: { type: String, default: 'No suggestions' },
      loadingText: { type: String, default: 'Loading…' },
      retryText: { type: String, default: 'Retry' },
    },
    emits: ['change', 'focus', 'blur'],
    setup(props, { attrs, emit }) {
      const load = inject(SuggestionLoaderKey, undefined)
      const editor = ref<Editor>()
      const id = useId()
      const token = shallowRef<Token>()
      const active = ref(-1)
      const loading = ref(false)
      const failed = ref(false)
      const remote = shallowRef<readonly SuggestionOption[]>([])
      const retry = ref(0)
      let composing = false
      let inspectedText = ''
      const locked = computed(
        () => props.readOnly || props.disabled || props.readPretty,
      )
      const close = () => {
        token.value = undefined
        active.value = -1
      }
      const inspect = () => {
        const el = editor.value
        if (
          !el ||
          locked.value ||
          composing ||
          el.selectionStart !== el.selectionEnd
        )
          return close()
        const text = el.value
        const next = mentions
          ? mentionAt(text, el.selectionStart ?? text.length, props.prefixes)
          : { start: 0, end: text.length, query: text, prefix: '' }
        if (!next || next.query.length < props.minChars) return close()
        inspectedText = text
        token.value = next
      }
      watch([locked, () => props.fieldPath], close)
      watch(
        () => props.value,
        () => {
          if (token.value && inspectedText !== (props.value ?? '')) close()
        },
      )
      watch(
        [
          () => token.value?.query,
          () => token.value?.prefix,
          () => props.remote,
          () => props.connector,
          retry,
        ],
        ([query, prefix], _, cleanup) => {
          remote.value = []
          failed.value = false
          loading.value = false
          if (query === undefined || !props.remote) return
          if (!load) {
            failed.value = true
            return
          }
          const controller = new AbortController()
          const { signal } = controller
          loading.value = true
          const timer = setTimeout(
            async () => {
              try {
                const items = await load({
                  query,
                  prefix: prefix ?? '',
                  signal,
                  field: props.fieldPath ?? '',
                  connector: props.connector ?? '',
                })
                if (!signal.aborted) remote.value = items
              } catch {
                if (!signal.aborted) failed.value = true
              } finally {
                if (!signal.aborted) loading.value = false
              }
            },
            Math.max(0, props.debounce),
          )
          cleanup(() => {
            clearTimeout(timer)
            controller.abort()
          })
        },
      )
      const results = computed(() => {
        if (!token.value) return []
        const { query, prefix } = token.value
        const needle = normalizeOptionLabel(query)
        const source = props.remote ? remote.value : props.options
        return source
          .filter(
            (item) =>
              (!mentions || !item.prefix || item.prefix === prefix) &&
              (props.remote ||
                [item.label ?? '', item.value].some((text) =>
                  normalizeOptionLabel(String(text)).includes(needle),
                )),
          )
          .slice(0, props.maxResults > 0 ? props.maxResults : undefined)
      })
      watch(
        results,
        () => {
          active.value = -1
        },
        { flush: 'sync' },
      )
      function choose(item: SuggestionOption) {
        const el = editor.value
        const part = token.value
        if (!part || !el || locked.value || item.disabled) return
        const suffix = el.value.slice(part.end)
        const insert = mentions
          ? part.prefix + String(item.value) + (suffix ? '' : ' ')
          : String(item.label ?? item.value)
        const value = el.value.slice(0, part.start) + insert + suffix
        close()
        if (props.onPick) props.onPick(item)
        else emit('change', value)
        nextTick(() => {
          const pos = part.start + insert.length
          el.focus()
          el.setSelectionRange(pos, pos)
        })
      }
      function keydown(event: KeyboardEvent) {
        if (event.isComposing || composing || locked.value) return
        if (event.key === 'Escape' && token.value) {
          event.preventDefault()
          event.stopPropagation()
          close()
          return
        }
        if (event.key === 'Enter' && token.value) {
          if (failed.value) {
            event.preventDefault()
            retry.value++
            return
          }
          const item = results.value[active.value]
          if (item) {
            event.preventDefault()
            choose(item)
          } else close()
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        if (!token.value) inspect()
        if (!token.value) return
        const items = results.value
        const delta = event.key === 'ArrowDown' ? 1 : -1
        let index = active.value < 0 && delta < 0 ? items.length : active.value
        for (let i = 0; i < items.length; i++) {
          index = (index + delta + items.length) % items.length
          if (items[index].disabled) continue
          event.preventDefault()
          active.value = index
          nextTick(() =>
            document
              .getElementById(id + '-' + index)
              ?.scrollIntoView?.({ block: 'nearest' }),
          )
          break
        }
      }
      return () => {
        if (props.readPretty)
          return h(
            'span',
            { class: 'whitespace-pre-wrap wrap-anywhere' },
            props.value || '—',
          )
        const { class: className, style, ...inputAttrs } = attrs
        const expanded = !!token.value && !locked.value
        return h(
          'div',
          { class: ['relative min-w-0 text-sm', className], style },
          [
            h(mentions ? 'textarea' : 'input', {
              ...inputAttrs,
              ref: editor,
              value: props.value ?? '',
              rows: mentions ? props.rows : undefined,
              disabled: props.disabled,
              readonly: props.readOnly,
              placeholder: props.placeholder,
              autocomplete: 'off',
              role: mentions ? 'textbox' : 'combobox',
              'aria-autocomplete': 'list',
              'aria-haspopup': 'listbox',
              'aria-expanded': mentions ? undefined : expanded,
              'aria-controls': expanded ? id : undefined,
              'aria-activedescendant':
                expanded && active.value >= 0
                  ? id + '-' + active.value
                  : undefined,
              class:
                'block w-full rounded-md border border-input bg-background px-3 py-2 shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
              onFocus: (e: FocusEvent) => {
                emit('focus', e)
                inspect()
              },
              onBlur: (e: FocusEvent) => {
                close()
                emit('blur', e)
              },
              onClick: inspect,
              onCompositionstart: () => {
                composing = true
                close()
              },
              onCompositionend: () => {
                composing = false
                inspect()
              },
              onInput: (e: Event) => {
                if (locked.value) return
                emit('change', (e.target as Editor).value)
                inspect()
              },
              onKeydown: keydown,
              onKeyup: (e: KeyboardEvent) => {
                if (
                  mentions &&
                  ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
                )
                  inspect()
              },
            }),
            expanded
              ? h(
                  'div',
                  {
                    class:
                      'mt-1 rounded-md border bg-popover p-1 text-popover-foreground shadow-md',
                    onMousedown: (e: MouseEvent) => e.preventDefault(),
                  },
                  [
                    h(
                      'ul',
                      {
                        id,
                        role: 'listbox',
                        'aria-label': attrs['aria-label'] ?? props.placeholder,
                        'aria-busy': loading.value,
                        class: 'max-h-52 overflow-auto',
                      },
                      results.value.map((item, i) =>
                        h(
                          'li',
                          {
                            id: id + '-' + i,
                            key: i,
                            role: 'option',
                            'aria-selected': active.value === i,
                            'aria-disabled': !!item.disabled,
                            class: [
                              'flex items-center justify-between gap-2 rounded-sm px-2 py-1.5',
                              item.disabled
                                ? 'cursor-not-allowed opacity-50'
                                : 'cursor-pointer hover:bg-accent',
                              active.value === i && 'bg-accent',
                            ],
                            onClick: () => choose(item),
                          },
                          [
                            h(
                              'span',
                              { class: 'wrap-anywhere' },
                              String(item.label ?? item.value),
                            ),
                            mentions
                              ? h(
                                  'span',
                                  { class: 'text-xs text-muted-foreground' },
                                  token.value!.prefix + item.value,
                                )
                              : null,
                          ],
                        ),
                      ),
                    ),
                    failed.value
                      ? h(
                          'button',
                          {
                            type: 'button',
                            tabindex: -1,
                            class:
                              'w-full rounded px-2 py-1 text-left text-destructive hover:bg-accent',
                            onClick: () => retry.value++,
                          },
                          props.retryText,
                        )
                      : loading.value || !results.value.length
                        ? h(
                            'div',
                            {
                              role: 'status',
                              class: 'p-2 text-muted-foreground',
                            },
                            loading.value ? props.loadingText : props.emptyText,
                          )
                        : null,
                  ],
                )
              : null,
          ],
        )
      }
    },
  })
  return control
}

export const AutoCompleteInput = suggestionControl(false)
