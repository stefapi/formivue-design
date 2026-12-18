// @formivue-design/vue-ui — composite — TreeSelect (maison, V3 backlog levé) :
// sélection dans un arbre d'options déroulé dans un Popover. Simple
// (valeur scalaire, fermeture au choix) ou `multiple` (treeCheckable antd :
// cases à cocher, valeur tableau, cocher un parent coche sa descendance).
// Recherche optionnelle (filtre les branches dont un nœud correspond).
// a11y : role=tree / treeitem (aria-level, aria-expanded, aria-selected),
// clavier ↑/↓, → déplie, ← replie, Entrée / Espace sélectionne.
import {
  computed,
  inject,
  watch,
  shallowRef,
  type InjectionKey,
  defineComponent,
  h,
  nextTick,
  ref,
  type PropType,
} from 'vue'
import { normalizeLabel, treeSelection } from './treeSelection'
import { ChevronRight, Minus, X } from '@lucide/vue'
import { UiButton } from '../ui/button'
import { UiCheckbox } from '../ui/checkbox'
import { UiInput } from '../ui/input'
import { UiPopover } from '../ui/tooltip'
import { cn } from '../lib/utils'
import {
  findOptionPath,
  flattenOptions,
  renderTriggerContent,
  comboboxTriggerClass,
  type ITreeOption,
} from './shared'

export type ITreeSelectOption = ITreeOption

export type TreeBranchLoader = (
  option: ITreeSelectOption,
) => Promise<ITreeSelectOption[]>
export const TreeBranchLoaderKey: InjectionKey<TreeBranchLoader> =
  Symbol('TreeBranchLoader')
type TValue = string | number

const filterTree = (
  options: ITreeSelectOption[],
  keyword: string,
): ITreeSelectOption[] =>
  options.flatMap((option) => {
    const children = filterTree(option.children ?? [], keyword)
    const matched = normalizeLabel(option.label).includes(keyword)
    if (matched) return [option]
    return children.length ? [{ ...option, children }] : []
  })

export const TreeSelect = defineComponent({
  name: 'DTreeSelect',
  inheritAttrs: false,
  props: {
    options: {
      type: Array as PropType<ITreeSelectOption[]>,
      default: () => [],
    },
    value: {
      type: [String, Number, Array] as PropType<TValue | TValue[]>,
      default: undefined,
    },
    onChange: {
      type: Function as PropType<(value: TValue | TValue[]) => void>,
      default: undefined,
    },
    independent: Boolean,
    leavesOnly: Boolean,
    virtual: Boolean,
    lazy: Boolean,
    loadBranch: Function as PropType<TreeBranchLoader>,
    showTags: Boolean,
    allowCreate: Boolean,
    maxCount: Number,
    multiple: { type: Boolean, default: false },
    placeholder: { type: String, default: undefined },
    allowClear: { type: Boolean, default: true },
    showSearch: { type: Boolean, default: false },
    treeDefaultExpandAll: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:value'],
  setup(props, { attrs, emit }) {
    const provider = inject(TreeBranchLoaderKey, undefined)
    const loaded = shallowRef(new Map<TValue, ITreeSelectOption[]>())
    const pending = ref(new Set<TValue>())
    const failed = ref(new Set<TValue>())
    const scroll = ref(0)
    const tree = ref<HTMLElement>()
    let generation = 0
    watch(
      () => [props.options, props.loadBranch, props.lazy],
      () => {
        generation++
        loaded.value = new Map()
        pending.value.clear()
        failed.value.clear()
      },
    )
    const options = computed(() => {
      function merge(items: ITreeSelectOption[]): ITreeSelectOption[] {
        return items.map((item) => {
          const children = loaded.value.get(item.value) ?? item.children
          return children ? { ...item, children: merge(children) } : item
        })
      }
      return loaded.value.size ? merge(props.options) : props.options
    })
    const needsLoad = (item: ITreeSelectOption) =>
      props.lazy &&
      item.lazy &&
      !loaded.value.has(item.value) &&
      !item.children?.length
    async function load(item: ITreeSelectOption) {
      const id = item.value
      if (pending.value.has(id)) return
      const version = generation
      pending.value.add(id)
      failed.value.delete(id)
      try {
        const loader = props.loadBranch ?? provider
        if (!loader) throw new Error('Missing TreeBranchLoader')
        const children = await loader(item)
        if (!Array.isArray(children)) throw new Error('Invalid branch')
        const seen = new Set(state.value.nodes.keys())
        for (const child of flattenOptions(children)) {
          if (seen.has(child.value)) throw new Error('Duplicate tree value')
          seen.add(child.value)
        }
        if (version === generation)
          loaded.value = new Map(loaded.value).set(id, children)
      } catch {
        if (version === generation) {
          failed.value.add(id)
          expanded.value.delete(id)
        }
      } finally {
        if (version === generation) pending.value.delete(id)
      }
    }
    const open = ref(false)
    const keyword = ref('')
    const expanded = ref<Set<TValue>>(new Set())
    const panel = ref<HTMLElement>()

    const values = computed<TValue[]>(() => {
      const value = props.value
      if (value === undefined || value === null || value === '') return []
      return Array.isArray(value) ? value : [value]
    })

    const state = computed(() => treeSelection(options.value, values.value))
    const countOf = (ids: TValue[]) =>
      props.independent ? ids.length : state.value.leaves(ids).length
    const toggle = (id: TValue) =>
      props.independent
        ? values.value.includes(id)
          ? values.value.filter((v) => v !== id)
          : [...values.value, id]
        : state.value.toggle(id)
    const limitReached = ref(false)
    const commit = (next: TValue | TValue[]) => {
      if (Array.isArray(next) && props.maxCount && props.maxCount > 0) {
        const count = countOf(next)
        if (count > props.maxCount && count > countOf(values.value)) {
          limitReached.value = true
          return
        }
      }
      limitReached.value = false
      emit('update:value', next)
      props.onChange?.(next)
    }

    const setOpen = (next: boolean) => {
      open.value = next
      if (!next) return
      limitReached.value = false
      keyword.value = ''
      scroll.value = 0
      // déplie tout (option) ou les ancêtres des valeurs sélectionnées
      expanded.value = new Set(
        props.treeDefaultExpandAll
          ? flattenOptions(options.value)
              .filter((option) => option.children?.length)
              .map((option) => option.value)
          : values.value.flatMap(
              (value) =>
                findOptionPath(options.value, value)
                  ?.slice(0, -1)
                  .map((option) => option.value) ?? [],
            ),
      )
      nextTick(() =>
        panel.value
          ?.querySelector<HTMLElement>(
            '[role="treeitem"][aria-selected="true"], [role="treeitem"]',
          )
          ?.focus(),
      )
    }

    const toggleExpand = (option: ITreeSelectOption, force?: boolean) => {
      const next = new Set(expanded.value)
      const shouldOpen = force ?? !next.has(option.value)
      if (shouldOpen && needsLoad(option)) void load(option)
      if (shouldOpen) next.add(option.value)
      else next.delete(option.value)
      expanded.value = next
    }

    const select = (option: ITreeSelectOption) => {
      if (props.disabled || option.disabled) return
      if (needsLoad(option) && !props.independent) {
        toggleExpand(option, true)
        return
      }
      if (!props.multiple) {
        commit(option.value)
        open.value = false
        return
      }
      commit(toggle(option.value))
    }

    const onItemKeydown = (option: ITreeSelectOption) => (e: KeyboardEvent) => {
      const items = Array.from(
        panel.value?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [],
      )
      const index = items.indexOf(e.currentTarget as HTMLElement)
      if (
        props.virtual &&
        tree.value &&
        ((e.key === 'ArrowDown' && index === items.length - 1) ||
          (e.key === 'ArrowUp' && index === 0))
      ) {
        e.preventDefault()
        const i =
          visible.value.findIndex((row) => row.option.value === option.value) +
          (e.key === 'ArrowUp' ? -1 : 1)
        if (i >= 0 && i < visible.value.length) {
          tree.value.scrollTop = Math.max(0, (i - 3) * 32)
          scroll.value = tree.value.scrollTop
          nextTick(() =>
            tree.value
              ?.querySelectorAll<HTMLElement>('[role=treeitem]')
              [i - Math.max(0, Math.floor(scroll.value / 32) - 4)]?.focus(),
          )
        }
        return
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        items[Math.min(items.length - 1, index + 1)]?.focus()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        items[Math.max(0, index - 1)]?.focus()
      } else if (
        e.key === 'ArrowRight' &&
        (option.children?.length || needsLoad(option))
      ) {
        e.preventDefault()
        toggleExpand(option, true)
      } else if (
        e.key === 'ArrowLeft' &&
        (option.children?.length || needsLoad(option))
      ) {
        e.preventDefault()
        toggleExpand(option, false)
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        select(option)
      }
    }

    const visible = computed(() => {
      const search = normalizeLabel(keyword.value)
      const rows: { option: ITreeSelectOption; level: number }[] = []
      function visit(items: ITreeSelectOption[], level: number) {
        for (const option of items) {
          rows.push({ option, level })
          if (option.children && (search || expanded.value.has(option.value)))
            visit(option.children, level + 1)
        }
      }
      visit(search ? filterTree(options.value, search) : options.value, 1)
      return rows
    })
    watch(keyword, () => {
      scroll.value = 0
      if (tree.value) tree.value.scrollTop = 0
    })
    const renderNodes = () => {
      const rows = visible.value
      const first = props.virtual
        ? Math.min(
            Math.max(0, rows.length - 8),
            Math.max(0, Math.floor(scroll.value / 32) - 4),
          )
        : 0
      const last = props.virtual
        ? Math.min(rows.length, first + 16)
        : rows.length
      const spacer = (n: number) =>
        h('li', { 'aria-hidden': true, style: { height: n * 32 + 'px' } })
      return [
        first ? spacer(first) : null,
        ...rows.slice(first, last).map(({ option, level }) => {
          const hasChildren = !!option.children?.length || needsLoad(option)
          const isOpen =
            !!normalizeLabel(keyword.value) || expanded.value.has(option.value)
          const checked =
            props.multiple && !props.independent
              ? state.value.selected.has(option.value)
              : values.value.includes(option.value)
          const mixed =
            !props.independent &&
            props.multiple &&
            state.value.partial.has(option.value)
          const row = h(
            'li',
            {
              key: option.value,
              role: 'treeitem',
              tabindex: -1,
              'aria-level': level,
              'aria-busy': pending.value.has(option.value) || undefined,
              'aria-expanded': hasChildren ? isOpen : undefined,
              'aria-selected': checked,
              'aria-checked': props.multiple
                ? mixed
                  ? 'mixed'
                  : checked
                : undefined,
              'aria-disabled': option.disabled || undefined,
              class: cn(
                'flex cursor-pointer items-center gap-1 rounded-sm py-1 pr-2 text-sm outline-none select-none',
                'hover:bg-accent focus-visible:bg-accent',
                checked && !props.multiple && 'bg-primary/10 text-primary',
                option.disabled && 'cursor-not-allowed opacity-50',
              ),
              style: {
                height: props.virtual ? '32px' : undefined,
                paddingLeft: `${(level - 1) * 16 + 4}px`,
              },
              onClick: () => select(option),
              onKeydown: onItemKeydown(option),
            },
            [
              h(
                'span',
                {
                  class: cn(
                    'inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground',
                    !hasChildren && 'invisible',
                  ),
                  onClick: (e: Event) => {
                    e.stopPropagation()
                    toggleExpand(option)
                  },
                },
                [
                  h(ChevronRight, {
                    class: cn(
                      'size-3.5 transition-transform',
                      isOpen && 'rotate-90',
                    ),
                  }),
                ],
              ),
              props.multiple
                ? // case shadcn (reka Checkbox) : reflet visuel de l'état —
                  // la sélection passe par la ligne treeitem (aria-selected),
                  // la case n'est ni tabulable ni cliquable en propre
                  h(
                    UiCheckbox,
                    {
                      modelValue: mixed ? 'indeterminate' : checked,
                      tabindex: -1,
                      'aria-hidden': 'true',
                      class: 'pointer-events-none mr-1',
                    },
                    mixed
                      ? { default: () => h(Minus, { class: 'size-3.5' }) }
                      : {},
                  )
                : null,
              h('span', { class: 'truncate' }, option.label),
              pending.value.has(option.value)
                ? '…'
                : failed.value.has(option.value)
                  ? h('span', { role: 'alert' }, '↻')
                  : null,
            ],
          )
          return row
        }),
        last < rows.length ? spacer(rows.length - last) : null,
      ]
    }

    return () => {
      const shown =
        props.multiple && props.leavesOnly
          ? values.value.filter(
              (id) => !state.value.nodes.get(id)?.children?.length,
            )
          : values.value
      const labels = shown.map((value) => {
        return state.value.nodes.get(value)?.label ?? String(value)
      })
      const label = labels.join(', ')
      const search = normalizeLabel(keyword.value)
      const candidate = keyword.value.trim()
      const canCreate =
        props.multiple &&
        props.allowCreate &&
        search &&
        !state.value.selected.has(candidate) &&
        !state.value.nodes.has(candidate) &&
        !Array.from(state.value.nodes.values()).some(
          (node) => normalizeLabel(node.label) === search,
        )
      const create = () => {
        if (!canCreate || props.disabled) return
        commit([...values.value, candidate])
        if (!limitReached.value) keyword.value = ''
      }

      return h(
        UiPopover,
        {
          open: open.value,
          'onUpdate:open': setOpen,
          align: 'start',
          class: 'w-(--reka-popover-trigger-width) min-w-56 p-1',
        },
        {
          default: () =>
            h(
              UiButton,
              {
                ...attrs,
                // recette Combobox de shadcn-vue : Button outline + role=combobox
                variant: 'outline',
                role: 'combobox',
                'data-slot': 'tree-select',
                disabled: props.disabled,
                'aria-haspopup': 'tree',
                'aria-expanded': open.value,
                class: comboboxTriggerClass(!label, attrs.class),
              },
              {
                default: () =>
                  renderTriggerContent({
                    label,
                    tags: props.multiple && props.showTags ? labels : undefined,
                    placeholder: props.placeholder,
                    clearable: props.allowClear && !props.disabled,
                    onClear: () =>
                      commit(props.multiple ? [] : (undefined as any)),
                  }),
              },
            ),
          content: () =>
            h('div', { ref: panel }, [
              props.multiple &&
              (props.showTags || props.allowCreate) &&
              values.value.length
                ? h(
                    'div',
                    {
                      class: 'flex flex-wrap gap-1 p-1 max-h-24 overflow-auto',
                    },
                    shown.map((id, index) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          key: id,
                          disabled:
                            props.disabled ||
                            state.value.nodes.get(id)?.disabled,
                          class:
                            'inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-xs disabled:opacity-50',
                          onClick: () =>
                            commit(
                              props.independent
                                ? toggle(id)
                                : state.value.toggle(id, true),
                            ),
                        },
                        [labels[index], h(X, { class: 'size-3' })],
                      ),
                    ),
                  )
                : null,
              props.showSearch || (props.multiple && props.allowCreate)
                ? h(UiInput, {
                    type: 'search',
                    'aria-label': 'Search',
                    placeholder: 'Search',
                    value: keyword.value,
                    class: 'mb-1 h-7',
                    onKeydown: (e: KeyboardEvent) => {
                      if (e.isComposing) return
                      if (e.key === 'ArrowDown') {
                        e.preventDefault()
                        panel.value
                          ?.querySelector<HTMLElement>('[role="treeitem"]')
                          ?.focus()
                      } else if (e.key === 'Enter') {
                        e.preventDefault()
                        create()
                      }
                    },
                    onInput: (e: Event) => {
                      keyword.value = (e.target as HTMLInputElement).value
                    },
                  })
                : null,
              limitReached.value
                ? h(
                    'div',
                    { role: 'alert', class: 'p-2 text-sm text-destructive' },
                    'Max. ' + props.maxCount,
                  )
                : null,
              canCreate
                ? h(
                    'button',
                    {
                      type: 'button',
                      class:
                        'w-full rounded-sm p-2 text-left text-sm hover:bg-accent',
                      onClick: create,
                    },
                    '+ ' + candidate,
                  )
                : null,
              visible.value.length
                ? h(
                    'ul',
                    {
                      role: 'tree',
                      ref: tree,
                      onScroll: (e: Event) => {
                        if (props.virtual)
                          scroll.value = (e.target as HTMLElement).scrollTop
                      },
                      'aria-multiselectable': props.multiple || undefined,
                      class: 'max-h-64 overflow-y-auto',
                    },
                    renderNodes(),
                  )
                : canCreate
                  ? null
                  : h(
                      'div',
                      {
                        class: 'py-4 text-center text-sm text-muted-foreground',
                      },
                      'No data',
                    ),
            ]),
        },
      )
    }
  },
})
