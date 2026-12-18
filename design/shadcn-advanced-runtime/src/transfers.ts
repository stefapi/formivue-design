import { defineComponent, h, ref, type PropType, type VNode } from 'vue'
import { connect, mapReadPretty } from '@formivue/vue'
import { normalizeOptionLabel } from '@formivue-design/vue-ui'
import { ChevronRight, ArrowRight, ArrowLeft } from '@lucide/vue'
import { labelFromField, optionsFromField, type AdvancedOption } from './fields'
import type { DataTableColumn } from './DataTable'

type Key = AdvancedOption['value']
export interface TransferOption extends AdvancedOption {
  children?: TransferOption[]
  [column: string]: unknown
}
type Column = Pick<DataTableColumn, 'key' | 'title'>
const dataProps = {
  options: { type: Array as PropType<TransferOption[]>, default: () => [] },
  value: { type: Array as PropType<Key[]>, default: () => [] },
}
const label = (item: TransferOption) => String(item.label ?? item.value)
const cell = (item: TransferOption, column: Column) =>
  column.key === 'label' ? label(item) : String(item[column.key] ?? '')

function indexOptions(items: TransferOption[], tree: boolean) {
  const index = new Map<Key, TransferOption>()
  function visit(item: TransferOption) {
    index.set(item.value, item)
    if (tree) item.children?.forEach(visit)
  }
  items.forEach(visit)
  return index
}

interface Row {
  item: TransferOption
  children: Row[]
  keys: Key[]
  count: number
}

// Project each side independently. Only eligible leaves contribute to a checkbox.
function project(
  items: TransferOption[],
  target: Set<Key>,
  right: boolean,
  query: string,
  columns: Column[],
  tree: boolean,
  locked = false,
): Row[] {
  return items.flatMap((item) => {
    const disabled = locked || !!item.disabled
    const match =
      !query ||
      [label(item), ...columns.map((column) => cell(item, column))].some(
        (text) => normalizeOptionLabel(text).includes(query),
      )
    if (tree && item.children?.length) {
      const children = project(
        item.children,
        target,
        right,
        match ? '' : query,
        columns,
        tree,
        disabled,
      )
      return children.length
        ? [
            {
              item,
              children,
              keys: children.flatMap((child) => child.keys),
              count: children.reduce((n, child) => n + child.count, 0),
            },
          ]
        : []
    }
    if (!match || target.has(item.value) !== right) return []
    return [
      { item, children: [], keys: disabled ? [] : [item.value], count: 1 },
    ]
  })
}

const buttonClass =
  'inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-sm hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed'
function panelState() {
  return {
    query: '',
    page: 0,
    checked: new Set<Key>(),
    collapsed: new Set<Key>(),
  }
}

function transfer(tree: boolean) {
  const Pretty = defineComponent({
    props: dataProps,
    setup(props) {
      return () => {
        const index = indexOptions(props.options, tree)
        return h(
          'span',
          (props.value ?? [])
            .map((id) => label(index.get(id) ?? { value: id }))
            .join(', ') || '—',
        )
      }
    },
  })
  const Control = defineComponent({
    name: tree ? 'TreeTransfer' : 'TableTransfer',
    props: {
      ...dataProps,
      columns: { type: Array as PropType<Column[]>, default: () => [] },
      pageSize: { type: Number, default: 10 },
      searchable: { type: Boolean, default: true },
      disabled: Boolean,
      readOnly: Boolean,
      sourceTitle: { type: String, default: 'Available' },
      targetTitle: { type: String, default: 'Selected' },
      searchLabel: { type: String, default: 'Search' },
      emptyText: { type: String, default: 'No results' },
      addText: { type: String, default: 'Add' },
      removeText: { type: String, default: 'Remove' },
    },
    emits: ['change'],
    setup(props, { emit }) {
      const sides = ref([panelState(), panelState()])
      return () => {
        const locked = props.disabled || props.readOnly
        const target = new Set(props.value ?? [])
        const index = indexOptions(props.options, tree)
        // Keep values from earlier pages visible even if the source was refreshed.
        const items = [
          ...props.options,
          ...Array.from(target)
            .filter((id) => !index.has(id))
            .map((value) => ({ value })),
        ]
        const columns = tree
          ? []
          : props.columns?.length
            ? props.columns
            : [{ key: 'label', title: '' }]
        const panels = sides.value.map((side, i) => {
          const title = i ? props.targetTitle : props.sourceTitle
          const query = props.searchable ? normalizeOptionLabel(side.query) : ''
          const allRows = project(items, target, !!i, '', columns, tree)
          const moving = allRows
            .flatMap((row) => row.keys)
            .filter((id) => side.checked.has(id))
          const rows = query
            ? project(items, target, !!i, query, columns, tree)
            : allRows
          const size = Math.max(1, Math.floor(props.pageSize || 10))
          const pages = tree ? 1 : Math.ceil(rows.length / size)
          const page = Math.max(0, Math.min(side.page, pages - 1))
          const visible = tree
            ? rows
            : rows.slice(page * size, (page + 1) * size)
          const checkbox = (keys: Key[], name: string) => {
            const count = keys.filter((key) => side.checked.has(key)).length
            return h('input', {
              type: 'checkbox',
              'aria-label': name,
              class: 'shrink-0 accent-primary',
              disabled: locked || !keys.length,
              checked: count > 0 && count === keys.length,
              indeterminate: count > 0 && count < keys.length,
              onChange: (event: Event) => {
                const checked = (event.target as HTMLInputElement).checked
                for (const key of keys) {
                  if (checked) side.checked.add(key)
                  else side.checked.delete(key)
                }
              },
            })
          }
          function branch(row: Row): VNode {
            const id = row.item.value
            const open = !!query || !side.collapsed.has(id)
            return h('li', { key: id }, [
              h('div', { class: 'flex items-center gap-1 py-1' }, [
                row.children.length
                  ? h(
                      'button',
                      {
                        type: 'button',
                        'aria-expanded': open,
                        'aria-label': label(row.item),
                        disabled: !!query,
                        onClick: () => {
                          if (open) side.collapsed.add(id)
                          else side.collapsed.delete(id)
                        },
                      },
                      [
                        h(ChevronRight, {
                          class: ['size-4', open && 'rotate-90'],
                        }),
                      ],
                    )
                  : h('span', { class: 'w-4' }),
                h(
                  'label',
                  {
                    class: [
                      'flex items-center gap-2 wrap-anywhere',
                      !row.keys.length && 'opacity-50',
                    ],
                  },
                  [checkbox(row.keys, label(row.item)), label(row.item)],
                ),
              ]),
              open && row.children.length
                ? h(
                    'ul',
                    { class: 'ml-2 border-l pl-2' },
                    row.children.map(branch),
                  )
                : null,
            ])
          }
          const all = checkbox(
            visible.flatMap((row) => row.keys),
            title,
          )
          const panel = h(
            'section',
            {
              'aria-label': title,
              class:
                'min-w-0 flex flex-col gap-2 rounded-lg border bg-background p-3',
            },
            [
              h('div', { class: 'flex items-center gap-2 font-medium' }, [
                tree ? all : null,
                title,
                h(
                  'span',
                  { class: 'ml-auto rounded bg-muted px-2 text-xs' },
                  rows.reduce((n, row) => n + row.count, 0),
                ),
              ]),
              props.searchable
                ? h('input', {
                    type: 'search',
                    placeholder: props.searchLabel,
                    'aria-label': props.searchLabel + ' · ' + title,
                    value: side.query,
                    disabled: props.disabled,
                    class: 'w-full rounded-md border bg-transparent px-2 py-1',
                    onInput: (event: Event) => {
                      side.query = (event.target as HTMLInputElement).value
                      side.page = 0
                    },
                  })
                : null,
              h('div', { class: 'max-h-64 min-h-24 overflow-auto' }, [
                !visible.length
                  ? h(
                      'p',
                      { class: 'py-4 text-center text-muted-foreground' },
                      props.emptyText,
                    )
                  : tree
                    ? h('ul', visible.map(branch))
                    : h(
                        'table',
                        { class: 'w-full text-left', 'aria-label': title },
                        [
                          h('thead', [
                            h(
                              'tr',
                              {
                                class: 'border-b text-xs text-muted-foreground',
                              },
                              [
                                h('th', { class: 'p-2' }, [all]),
                                ...columns.map((col) =>
                                  h(
                                    'th',
                                    { scope: 'col', class: 'p-2' },
                                    col.title,
                                  ),
                                ),
                              ],
                            ),
                          ]),
                          h(
                            'tbody',
                            visible.map(({ item, keys }) =>
                              h(
                                'tr',
                                {
                                  key: item.value,
                                  class: [
                                    'border-b hover:bg-muted/50',
                                    !keys.length && 'opacity-50',
                                  ],
                                },
                                [
                                  h('td', { class: 'p-2' }, [
                                    checkbox(keys, label(item)),
                                  ]),
                                  ...columns.map((col) =>
                                    h('td', { class: 'p-2' }, cell(item, col)),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
              ]),
              pages > 1
                ? h(
                    'div',
                    {
                      class:
                        'mt-auto flex items-center justify-end gap-2 text-xs',
                    },
                    [
                      h(
                        'button',
                        {
                          type: 'button',
                          class: buttonClass,
                          'aria-label': title + ' ‹ ' + Math.max(1, page),
                          disabled: props.disabled || page === 0,
                          onClick: () => (side.page = page - 1),
                        },
                        '‹',
                      ),
                      page + 1 + ' / ' + pages,
                      h(
                        'button',
                        {
                          type: 'button',
                          class: buttonClass,
                          'aria-label':
                            title + ' › ' + Math.min(pages, page + 2),
                          disabled: props.disabled || page + 1 >= pages,
                          onClick: () => (side.page = page + 1),
                        },
                        '›',
                      ),
                    ],
                  )
                : null,
            ],
          )
          const action = h(
            'button',
            {
              type: 'button',
              class: buttonClass,
              disabled: locked || !moving.length,
              onClick: () => {
                const next = new Set(target)
                for (const id of moving) {
                  if (i) next.delete(id)
                  else next.add(id)
                }
                side.checked.clear()
                side.page = 0
                emit('change', [...next])
              },
            },
            [
              h(i ? ArrowLeft : ArrowRight, {
                class: 'size-4 rotate-90 @2xl:rotate-0',
              }),
              i ? props.removeText : props.addText,
              moving.length ? ' (' + moving.length + ')' : '',
            ],
          )
          return { panel, action }
        })
        return h(
          'div',
          { class: '@container w-full min-w-0 text-sm', role: 'group' },
          [
            h(
              'div',
              {
                class:
                  'grid grid-cols-1 gap-2 @2xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]',
              },
              [
                panels[0].panel,
                h(
                  'div',
                  {
                    class:
                      'flex items-center justify-center gap-2 @2xl:flex-col',
                  },
                  panels.map(({ action }) => action),
                ),
                panels[1].panel,
              ],
            ),
          ],
        )
      }
    },
  })
  return connect(
    Control,
    mapReadPretty(Pretty),
    labelFromField,
    optionsFromField,
  )
}

export const TreeTransfer = transfer(true)
export const TableTransfer = transfer(false)
