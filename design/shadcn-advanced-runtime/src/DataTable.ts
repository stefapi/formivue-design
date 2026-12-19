import { computed, defineComponent, h, ref, type PropType } from 'vue'
import { columnLeaves, headerRows, type ColumnTree } from './column-headers'
import { Button } from '@formivue-design/vue-ui'
export type DataTableRow = Record<string, string | number | boolean | null>
export type DataTableColumnTree = ColumnTree<DataTableColumn>
export interface DataTableColumn {
  key: string
  title: string
  sortable?: boolean
  filterable?: boolean
  fixed?: 'left' | 'right'
  detail?: boolean
}

export const DataTable = defineComponent({
  name: 'DataTable',
  props: {
    columns: {
      type: Array as PropType<DataTableColumnTree[]>,
      default: () => [],
    },
    rows: { type: Array as PropType<DataTableRow[]>, default: () => [] },
    rowKey: { type: String, default: 'id' },
    pageSize: { type: Number, default: 10 },
    multiSort: Boolean,
    detailsText: { type: String, default: 'Details' },
    searchable: { type: Boolean, default: true },
    searchLabel: { type: String, default: 'Search table' },
    emptyText: { type: String, default: 'No results' },
    previousText: { type: String, default: 'Previous' },
    nextText: { type: String, default: 'Next' },
    label: { type: String, default: 'Data table' },
  },
  setup(props) {
    const query = ref('')
    const sort = ref<{ key: string; ascending: boolean }[]>([])
    const filters = ref(new Map<string, string>())
    const expanded = ref(new Set<string | number>())
    const leaves = computed(() => columnLeaves<DataTableColumn>(props.columns))
    const visibleLeaves = computed(() => {
      const visible = leaves.value.filter(({ column }) => !column.detail)
      const rank = (c: DataTableColumn) =>
        c.fixed === 'left' ? -1 : c.fixed === 'right' ? 1 : 0
      return visible.sort((a, b) => rank(a.column) - rank(b.column))
    })
    const columns = computed(() =>
      visibleLeaves.value.map((leaf) => leaf.column),
    )
    const details = computed(() =>
      leaves.value
        .filter(({ column }) => column.detail)
        .map((leaf) => leaf.column),
    )
    const activeSort = computed(() =>
      sort.value
        .filter((entry) =>
          columns.value.some(
            (c) => c.key === entry.key && c.sortable !== false,
          ),
        )
        .slice(0, props.multiSort ? undefined : 1),
    )
    const position = (column: DataTableColumn) => {
      if (column.fixed !== 'left' && column.fixed !== 'right') return
      const group = columns.value.filter((c) => c.fixed === column.fixed)
      const index = group.indexOf(column)
      const offset = column.fixed === 'left' ? index : group.length - index - 1
      return {
        position: 'sticky',
        [column.fixed]: offset * 12 + 'rem',
        minWidth: '12rem',
        maxWidth: '12rem',
        width: '12rem',
        zIndex: 1,
      }
    }
    const page = ref(1)
    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: 'base',
    })
    const display = (value: DataTableRow[string]) => String(value ?? '')
    const filtered = computed(() => {
      const term = props.searchable
        ? query.value.trim().toLocaleLowerCase()
        : ''
      const constraints = columns.value.flatMap(({ key, filterable }) => {
        const text = filters.value.get(key)?.trim().toLocaleLowerCase()
        return filterable && text ? [{ key, text }] : []
      })
      const rows = props.rows
        .map((row, index) => ({ row, index }))
        .filter(({ row }) => {
          const matches = (key: string, text: string) =>
            display(row[key]).toLocaleLowerCase().includes(text)
          return (
            (!term ||
              leaves.value.some(({ column }) => matches(column.key, term))) &&
            constraints.every(({ key, text }) => matches(key, text))
          )
        })
      const ordering = activeSort.value
      if (!ordering.length) return rows
      return rows.sort((a, b) => {
        for (const column of ordering) {
          const first = a.row[column.key],
            second = b.row[column.key]
          const order =
            typeof first === 'number' && typeof second === 'number'
              ? first - second
              : collator.compare(display(first), display(second))
          if (order) return column.ascending ? order : -order
        }
        return a.index - b.index
      })
    })
    const size = computed(() => Math.max(1, Math.trunc(props.pageSize) || 10))
    const pages = computed(() =>
      Math.max(1, Math.ceil(filtered.value.length / size.value)),
    )
    const current = computed(() => Math.min(page.value, pages.value))
    function renderHeader(column: DataTableColumn, rowspan: number) {
      const priority = activeSort.value.findIndex(
        (entry) => entry.key === column.key,
      )
      const active = activeSort.value[priority]
      const direction = active
        ? active.ascending
          ? 'ascending'
          : 'descending'
        : undefined
      return h(
        'th',
        {
          key: column.key,
          scope: 'col',
          rowspan,
          'aria-sort': priority === 0 ? direction : undefined,
          style: position(column),
          class:
            'min-w-28 bg-muted px-3 py-2 text-left font-medium wrap-anywhere',
        },
        [
          column.sortable === false
            ? column.title
            : h(
                'button',
                {
                  type: 'button',
                  'aria-label': column.title ? undefined : column.key,
                  class:
                    'inline-flex items-center gap-1 rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring',
                  onClick: () => {
                    const next = props.multiSort ? [...activeSort.value] : []
                    const entry = {
                      key: column.key,
                      ascending: !active?.ascending,
                    }
                    if (!props.multiSort || !active) next.push(entry)
                    else if (active.ascending) next[priority] = entry
                    else next.splice(priority, 1)
                    sort.value = next
                    page.value = 1
                  },
                },
                [
                  column.title,
                  props.multiSort && active ? String(priority + 1) : null,
                  h(
                    'span',
                    { 'aria-hidden': true },
                    direction === 'ascending'
                      ? '↑'
                      : direction === 'descending'
                        ? '↓'
                        : '↕',
                  ),
                ],
              ),
          column.filterable
            ? h('input', {
                type: 'search',
                class:
                  'block mt-1 w-full min-w-16 rounded border bg-background px-2 py-1 font-normal',
                placeholder: column.title,
                'aria-label':
                  props.searchLabel + ' · ' + (column.title || column.key),
                value: filters.value.get(column.key) ?? '',
                onInput: (event: Event) => {
                  filters.value.set(
                    column.key,
                    (event.target as HTMLInputElement).value,
                  )
                  page.value = 1
                },
              })
            : null,
        ],
      )
    }
    function renderRow({ row, index }: { row: DataTableRow; index: number }) {
      const id = row[props.rowKey] == null ? index : String(row[props.rowKey])
      const open = expanded.value.has(id)
      const main = h(
        'tr',
        {
          key: id,
          class: 'border-b last:border-0 hover:bg-muted/50',
        },
        columns.value.map((column, i) =>
          h(
            'td',
            {
              key: column.key,
              style: position(column),
              class: [
                'max-w-72 px-3 py-2 wrap-anywhere',
                column.fixed && 'bg-background',
              ],
            },
            [
              !i && details.value.length
                ? h(
                    'button',
                    {
                      type: 'button',
                      class: 'mr-2 rounded border px-1.5',
                      'aria-expanded': open,
                      'aria-label':
                        props.detailsText + ' · ' + display(row[column.key]),
                      onClick: () => {
                        if (open) expanded.value.delete(id)
                        else expanded.value.add(id)
                      },
                    },
                    open ? '−' : '+',
                  )
                : null,
              display(row[column.key]),
            ],
          ),
        ),
      )
      if (!open || !details.value.length) return [main]
      return [
        main,
        h(
          'tr',
          {
            key: JSON.stringify(['detail', id]),
            class: 'border-b bg-muted/30',
          },
          [
            h(
              'td',
              {
                colspan: columns.value.length,
                class: 'p-4',
              },
              [
                h(
                  'dl',
                  { class: 'grid gap-2' },
                  details.value.map((c) =>
                    h('div', { key: c.key }, [
                      h('dt', { class: 'font-medium' }, c.title),
                      h('dd', { class: 'wrap-anywhere' }, display(row[c.key])),
                    ]),
                  ),
                ),
              ],
            ),
          ],
        ),
      ]
    }
    return () =>
      h(
        'div',
        { class: 'grid min-w-0 max-w-full grid-cols-[minmax(0,1fr)] gap-3' },
        [
          props.searchable
            ? h('input', {
                type: 'search',
                'aria-label': props.searchLabel,
                placeholder: props.searchLabel,
                value: query.value,
                class:
                  'h-9 w-full max-w-xs rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring',
                onInput: (event: Event) => {
                  query.value = (event.target as HTMLInputElement).value
                  page.value = 1
                },
              })
            : null,
          h(
            'div',
            {
              tabindex: 0,
              role: 'region',
              'aria-label': props.label,
              class:
                'min-w-0 overflow-x-auto rounded-md border focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
            },
            [
              h(
                'table',
                { class: 'w-full text-sm', 'aria-label': props.label },
                [
                  h(
                    'thead',
                    { class: 'border-b bg-muted/50' },
                    headerRows(visibleLeaves.value, renderHeader),
                  ),
                  h(
                    'tbody',
                    filtered.value.length && columns.value.length
                      ? filtered.value
                          .slice(
                            (current.value - 1) * size.value,
                            current.value * size.value,
                          )
                          .flatMap(renderRow)
                      : [
                          h('tr', [
                            h(
                              'td',
                              {
                                colspan: Math.max(1, columns.value.length),
                                class: 'p-4 text-center text-muted-foreground',
                              },
                              props.emptyText,
                            ),
                          ]),
                        ],
                  ),
                ],
              ),
            ],
          ),
          pages.value > 1
            ? h(
                'div',
                { class: 'flex flex-wrap items-center justify-end gap-2' },
                [
                  h(
                    'span',
                    { class: 'text-sm text-muted-foreground', role: 'status' },
                    `${current.value} / ${pages.value}`,
                  ),
                  h(
                    Button,
                    {
                      size: 'small',
                      disabled: current.value === 1,
                      onClick: () => {
                        page.value = current.value - 1
                      },
                    },
                    () => props.previousText,
                  ),
                  h(
                    Button,
                    {
                      size: 'small',
                      disabled: current.value === pages.value,
                      onClick: () => {
                        page.value = current.value + 1
                      },
                    },
                    () => props.nextText,
                  ),
                ],
              )
            : null,
        ],
      )
  },
})
