import {
  computed,
  defineComponent,
  h,
  nextTick,
  ref,
  useId,
  watch,
  type PropType,
  type SlotsType,
} from 'vue'
import { useInspector, type StructurePropertyContext } from './inspector'
export type { StructurePropertyContext } from './inspector'
import { useInteractions } from './interactions'
import type { TreeCommand, TreeResult } from './actions'
export type { TreeCommand, TreeResult } from './actions'
import type { StructureNode } from './projection'

const messages = {
  en: {
    title: 'Structure',
    search: 'Search the tree',
    clear: 'Clear search',
    open: 'Expand all',
    close: 'Collapse all',
    empty: 'No results',
    matches: 'Matches',
    help: 'Use ↑ and ↓ to navigate, → and ← to expand or collapse, Home and End to jump, and Escape to clear search.',
    readonly: 'Read only',
  },
  fr: {
    title: 'Structure',
    search: 'Rechercher dans l’arbre',
    clear: 'Effacer la recherche',
    open: 'Tout déplier',
    close: 'Tout replier',
    empty: 'Aucun résultat',
    matches: 'Résultats',
    help: 'Utilisez ↑ et ↓ pour naviguer, → et ← pour déplier ou replier, Début et Fin pour aller aux extrémités, Échap pour effacer la recherche.',
    readonly: 'Lecture seule',
  },
  es: {
    title: 'Estructura',
    search: 'Buscar en el árbol',
    clear: 'Borrar búsqueda',
    open: 'Expandir todo',
    close: 'Contraer todo',
    empty: 'Sin resultados',
    matches: 'Resultados',
    help: 'Use ↑ y ↓ para navegar, → y ← para expandir o contraer, Inicio y Fin para ir a los extremos y Escape para borrar la búsqueda.',
    readonly: 'Solo lectura',
  },
}
const fold = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
function caption(node: StructureNode, title: string) {
  const slot = node.slot
  const name =
    slot.kind === 'root'
      ? title
      : slot.kind === 'item'
        ? '[' + slot.index + ']'
        : slot.name || '""'
  return node.label && node.label !== name
    ? slot.kind === 'root'
      ? node.label
      : name + ' · ' + node.label
    : name
}
interface Entry {
  node: StructureNode
  text: string
  parent?: Entry
  children: Entry[]
  level: number
}
interface Row extends Entry {
  match: boolean
  position: number
  size: number
  expanded?: boolean
}

export interface StructureTreeHandle {
  focusFirstError(): boolean
}

export const StructureTree = defineComponent({
  name: 'StructureTree',
  slots: Object as SlotsType<{
    properties: StructurePropertyContext
    badge: { node: StructureNode }
  }>,
  props: {
    root: { type: Object as PropType<StructureNode>, required: true },
    selectedId: String,
    filterNode: Function as PropType<(node: StructureNode) => boolean>,
    // Keep an inspector mounted while its text draft needs correction.
    navigationLocked: Boolean,
    label: String,
    locale: { type: String, default: 'en' },
    readOnly: Boolean,
    properties: Boolean,
    searchable: { type: Boolean, default: true },
    dispatch: Function as PropType<(command: TreeCommand) => TreeResult>,
  },
  emits: {
    'update:selectedId': (id: string) => typeof id === 'string',
    select: (node: StructureNode) => !!node,
    command: (command: TreeCommand, result: TreeResult) =>
      !!command && !!result,
  },
  setup(props, { emit, slots, expose }) {
    const uid = useId()
    const t = computed(() =>
      props.locale.startsWith('fr')
        ? messages.fr
        : props.locale.startsWith('es')
          ? messages.es
          : messages.en,
    )
    const title = computed(() => props.label || t.value.title)
    const tree = ref<HTMLElement>()
    const input = ref<HTMLInputElement>()
    const query = ref('')
    const term = computed(() => fold(query.value.trim()))
    const filtering = computed(() => !!term.value || !!props.filterNode)
    const selected = ref(props.selectedId ?? props.root.id)
    const open = ref(new Set([props.root.id]))
    const foldedMatches = ref(new Set<string>())
    const index = computed(() => {
      const entries = new Map<string, Entry>()
      function visit(node: StructureNode, parent?: Entry): Entry {
        const entry: Entry = {
          node,
          parent,
          level: (parent?.level ?? 0) + 1,
          text: caption(node, title.value),
          children: [],
        }
        entries.set(node.id, entry)
        if (node.capabilities.includes('expand'))
          entry.children = node.children.map((child) => visit(child, entry))
        return entry
      }
      return { root: visit(props.root), entries }
    })
    const filtered = computed(() => {
      const included = new Set<string>()
      const matches = new Set<string>()
      const needle = term.value
      if (filtering.value) {
        for (const entry of index.value.entries.values()) {
          const { node, text } = entry
          if (props.filterNode && !props.filterNode(node)) continue
          if (
            !fold([text, node.kind, node.path.join('.')].join(' ')).includes(
              needle,
            )
          )
            continue
          matches.add(node.id)
          for (
            let e: Entry | undefined = entry;
            e && !included.has(e.node.id);
            e = e.parent
          )
            included.add(e.node.id)
        }
      }
      return { included, matches, count: matches.size }
    })
    const rows = computed(() => {
      const visible: Row[] = []
      function append(children: Entry[]) {
        const items = filtering.value
          ? children.filter((e) => filtered.value.included.has(e.node.id))
          : children
        items.forEach((entry, i) => {
          const id = entry.node.id
          const branch = entry.children.some(
            (child) =>
              !filtering.value || filtered.value.included.has(child.node.id),
          )
          const expanded = branch
            ? filtering.value
              ? !foldedMatches.value.has(id)
              : open.value.has(id)
            : undefined
          visible.push({
            ...entry,
            match: filtered.value.matches.has(id),
            position: i + 1,
            size: items.length,
            expanded,
          })
          if (expanded) append(entry.children)
        })
      }
      append([index.value.root])
      return visible
    })
    const current = computed(
      () =>
        rows.value.find((r) => r.node.id === selected.value) ??
        rows.value.find((r) => r.match) ??
        rows.value[0],
    )
    function reveal(id: string) {
      for (let e = index.value.entries.get(id)?.parent; e; e = e.parent) {
        open.value.add(e.node.id)
        foldedMatches.value.delete(e.node.id)
      }
    }
    function focusCurrent() {
      nextTick(() =>
        tree.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(),
      )
    }
    function select(id: string, focus = true) {
      if (props.navigationLocked && index.value.entries.has(selected.value))
        return
      const entry = index.value.entries.get(id)
      if (!entry) return
      if (id !== selected.value) {
        selected.value = id
        emit('update:selectedId', id)
      }
      emit('select', entry.node)
      if (focus) focusCurrent()
    }
    function hasFocus() {
      return tree.value?.contains(tree.value.ownerDocument.activeElement)
    }
    if (!index.value.entries.has(selected.value)) selected.value = props.root.id
    reveal(selected.value)
    watch(
      () => props.selectedId,
      (id) => {
        if (!id || !index.value.entries.has(id) || selected.value === id) return
        selected.value = id
        if (term.value && !filtered.value.included.has(id)) query.value = ''
        reveal(id)
        if (hasFocus()) focusCurrent()
      },
    )
    watch(index, (next, old) => {
      const focused = hasFocus()
      const currentEntry = next.entries.get(selected.value)
      if (
        currentEntry?.children.length &&
        !old.entries.get(selected.value)?.children.length
      )
        open.value.add(selected.value)
      for (const id of open.value)
        if (!next.entries.has(id)) open.value.delete(id)
      let previous = old.entries.get(selected.value)
      while (previous && !next.entries.has(previous.node.id))
        previous = previous.parent
      if (!next.entries.has(selected.value))
        select(previous?.node.id ?? next.root.node.id, false)
      reveal(selected.value)
      if (focused) {
        if (rows.value.length) focusCurrent()
        else nextTick(() => input.value?.focus())
      }
    })
    watch(
      () => props.searchable,
      (enabled) => {
        if (!enabled) query.value = ''
      },
    )
    watch([term, () => props.filterNode], () => {
      foldedMatches.value.clear()
      if (!filtering.value) reveal(selected.value)
    })
    function toggle(row: Row) {
      if (row.expanded === undefined) return
      const id = row.node.id
      if (filtering.value) {
        if (row.expanded) foldedMatches.value.add(id)
        else foldedMatches.value.delete(id)
      } else if (row.expanded) open.value.delete(id)
      else open.value.add(id)
    }
    function clear() {
      query.value = ''
      input.value?.focus()
    }
    const interactions = useInteractions(
      props,
      tree,
      (id) => index.value.entries.get(id),
      select,
      focusCurrent,
      (id) => {
        query.value = ''
        nextTick(() => {
          if (index.value.entries.has(id)) {
            reveal(id)
            select(id)
          } else focusCurrent()
        })
      },
      (command, result) => emit('command', command, result),
    )
    const inspector = useInspector(
      props,
      () => index.value.root,
      () => index.value.entries.get(selected.value),
      (id) => {
        interactions.reset()
        query.value = ''
        reveal(id)
        select(id, false)
      },
      focusCurrent,
      slots,
    )
    expose({ focusFirstError: inspector.focusFirstError })
    let prefix = ''
    let lastKey = 0
    function keydown(event: KeyboardEvent, row: Row, i: number) {
      if (interactions.key(event, row)) return
      if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing)
        return
      if (event.key.length !== 1 || event.key === ' ') prefix = ''
      const list = rows.value
      let target: Entry | undefined
      switch (event.key) {
        case 'ArrowDown':
          target = list[i + 1]
          break
        case 'ArrowUp':
          target = list[i - 1]
          break
        case 'Home':
          target = list[0]
          break
        case 'End':
          target = list[list.length - 1]
          break
        case 'ArrowRight':
          if (row.expanded === false) toggle(row)
          else if (row.expanded) target = list[i + 1]
          break
        case 'ArrowLeft':
          if (row.expanded) toggle(row)
          else target = row.parent
          break
        case 'Enter':
        case ' ':
          target = row
          break
        case 'Escape':
          if (!query.value) return
          clear()
          break
        default: {
          if (event.key.length !== 1) return
          const now = Date.now()
          prefix = (now - lastKey < 600 ? prefix : '') + fold(event.key)
          lastKey = now
          target = [...list.slice(i + 1), ...list.slice(0, i + 1)].find((r) =>
            fold(r.text).startsWith(prefix),
          )
        }
      }
      event.preventDefault()
      event.stopPropagation()
      if (target) select(target.node.id)
    }
    function renderRow(row: Row, i: number) {
      const { node, text, expanded } = row
      const active = node.id === current.value?.node.id
      return h(
        'div',
        {
          ...interactions.bindings(row),
          key: node.id,
          role: 'treeitem',
          class: 'fv-structure-row',
          tabindex: active ? 0 : -1,
          'aria-selected': node.id === selected.value,
          'aria-invalid':
            node.diagnostics.some((d) => d.severity === 'error') || undefined,
          'aria-expanded': expanded,
          'aria-level': row.level,
          'aria-posinset': row.position,
          'aria-setsize': row.size,
          'data-match': row.match || undefined,
          style: { '--depth': row.level - 1 },
          onKeydown: (event: KeyboardEvent) => keydown(event, row, i),
          onClick: () => select(node.id),
        },
        [
          h(
            'span',
            {
              class: 'fv-structure-toggle',
              'aria-hidden': 'true',
              onClick: (e: MouseEvent) => {
                if (expanded === undefined) return
                e.stopPropagation()
                toggle(row)
                select(node.id)
              },
            },
            expanded === undefined ? '' : '›',
          ),
          h('span', { class: 'fv-structure-name' }, text),
          slots.badge?.({ node }),
          inspector.badge(node, expanded === false),
          h('span', { class: 'fv-structure-kind' }, node.kind),
          interactions.trigger(row, text),
        ],
      )
    }
    return () =>
      h('section', { class: 'fv-structure' }, [
        h(
          'div',
          { class: 'fv-structure-tools', inert: props.navigationLocked },
          [
            props.searchable &&
              h('div', { class: 'fv-structure-search' }, [
                h('input', {
                  ref: input,
                  type: 'search',
                  value: query.value,
                  placeholder: t.value.search,
                  'aria-label': t.value.search,
                  'aria-controls': uid,
                  onInput: (e: Event) => {
                    query.value = (e.target as HTMLInputElement).value
                  },
                  onKeydown: (e: KeyboardEvent) => {
                    if (e.isComposing) return
                    if (e.key === 'Escape' && query.value) {
                      e.preventDefault()
                      e.stopPropagation()
                      clear()
                    }
                    if (['Enter', 'ArrowDown'].includes(e.key)) {
                      e.preventDefault()
                      e.stopPropagation()
                      const first =
                        rows.value.find((r) => r.match) ?? rows.value[0]
                      if (first) select(first.node.id)
                    }
                  },
                }),
                query.value
                  ? h(
                      'button',
                      {
                        type: 'button',
                        'aria-label': t.value.clear,
                        onClick: clear,
                      },
                      '×',
                    )
                  : null,
              ]),
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  if (filtering.value) foldedMatches.value.clear()
                  else open.value = new Set(index.value.entries.keys())
                },
              },
              t.value.open,
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  if (filtering.value)
                    foldedMatches.value = new Set(index.value.entries.keys())
                  else open.value.clear()
                  select(props.root.id, false)
                },
              },
              t.value.close,
            ),
          ],
        ),
        h(
          'span',
          { class: 'fv-structure-help', id: uid + '-help' },
          [t.value.help, interactions.help.value].join(' '),
        ),
        h(
          'div',
          {
            class: 'fv-structure-status',
            role: 'status',
          },
          [
            interactions.status.value,
            props.readOnly ? t.value.readonly : '',
            filtering.value
              ? filtered.value.count
                ? t.value.matches + ' · ' + filtered.value.count
                : t.value.empty
              : '',
          ]
            .filter(Boolean)
            .join(' · '),
        ),
        inspector.renderSummary(),
        h('div', { class: 'fv-structure-layout' }, [
          h(
            'div',
            { class: 'fv-structure-browser', inert: props.navigationLocked },
            [
              h(
                'div',
                {
                  ref: tree,
                  role: 'tree',
                  id: uid,
                  'aria-label': title.value,
                  'aria-describedby': uid + '-help',
                  hidden: !rows.value.length,
                },
                rows.value.map(renderRow),
              ),
              interactions.renderMenu(),
            ],
          ),
          inspector.renderPanel(),
        ]),
      ])
  },
})
export {
  StructureSource,
  useSourceEditor,
  type LoadMonaco,
} from './SourceEditor'
