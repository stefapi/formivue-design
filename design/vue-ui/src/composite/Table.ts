// @formivue-design/vue-ui — composite — Table (sur le Table shadcn-vue :
// sémantique + classes registry).
// columns {key,title,width?,align?} + dataSource + rowKey ; cellules par slot
// de colonne (scope { record, value, index }) sinon texte brut.
import {
  defineComponent,
  ref,
  h,
  type PropType,
  type VNode,
  type VNodeChild,
} from 'vue'
import {
  UiTable,
  UiTableBody,
  UiTableCell,
  UiTableHead,
  UiTableHeader,
  UiTableRow,
} from '../ui/table'
import { cn } from '../lib/utils'

export interface ITableColumn {
  key: string
  // title : texte ou VNode (les titres éditable in-canvas du designer
  // passent un div data-content-editable — additif phase 4 formivue-vue)
  title: string | VNode
  width?: number | string
  align?: 'left' | 'center' | 'right'
}

export const Table = defineComponent({
  name: 'DTable',
  inheritAttrs: false,
  props: {
    resizable: Boolean,
    groupLabel: Function as PropType<(row: Record<string, any>) => string>,
    columns: { type: Array as PropType<ITableColumn[]>, default: () => [] },
    dataSource: {
      type: Array as PropType<Record<string, any>[]>,
      default: () => [],
    },
    footerRows: Array as PropType<VNodeChild[][]>,
    rowKey: {
      type: [String, Function] as PropType<
        string | ((r: Record<string, any>, index: number) => string)
      >,
      default: 'key',
    },
  },
  emits: ['rowClick', 'resizeColumn'],
  setup(props, { attrs, slots, emit }) {
    const keyOf = (r: Record<string, any>, i: number) =>
      typeof props.rowKey === 'function'
        ? props.rowKey(r, i)
        : String(r?.[props.rowKey] ?? i)
    const widths = ref(new Map<string, number>())
    let origin = 0,
      start = 0
    function handle(c: ITableColumn) {
      function resize(width: number) {
        const next = Math.max(64, Math.round(width))
        widths.value.set(c.key, next)
        emit('resizeColumn', c.key, next)
      }
      return h('span', {
        role: 'separator',
        tabindex: 0,
        'aria-label': typeof c.title === 'string' ? c.title : c.key,
        'aria-orientation': 'vertical',
        'aria-valuemin': 64,
        'aria-valuenow':
          widths.value.get(c.key) ?? (Number.parseInt(String(c.width)) || 128),
        class:
          'absolute inset-y-0 right-0 w-2 cursor-col-resize touch-none border-r-2 hover:border-primary focus:border-primary',
        onPointerdown: (event: PointerEvent) => {
          const el = event.currentTarget as HTMLElement
          origin = event.clientX
          start = el.parentElement!.getBoundingClientRect().width
          el.setPointerCapture(event.pointerId)
          event.stopPropagation()
        },
        onPointermove: (event: PointerEvent) => {
          if (
            (event.currentTarget as HTMLElement).hasPointerCapture(
              event.pointerId,
            )
          )
            resize(start + event.clientX - origin)
        },
        onKeydown: (event: KeyboardEvent) => {
          if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
          event.preventDefault()
          const current =
            widths.value.get(c.key) ??
            ((event.currentTarget as HTMLElement).parentElement!.offsetWidth ||
              Number.parseInt(String(c.width)) ||
              128)
          resize(current + (event.key === 'ArrowRight' ? 8 : -8))
        },
      })
    }
    function rowOrder() {
      const groups = new Map<string, number[]>()
      props.dataSource.forEach((row, index) => {
        const label = props.groupLabel?.(row) ?? ''
        if (!groups.has(label)) groups.set(label, [])
        groups.get(label)!.push(index)
      })
      return Array.from(groups)
    }
    return () =>
      h(
        UiTable,
        { ...attrs, class: cn('text-sm', attrs.class as string) },
        {
          default: () => [
            h(
              UiTableHeader,
              {},
              {
                default: () =>
                  h(
                    UiTableRow,
                    {},
                    {
                      default: () =>
                        props.columns.map((c) =>
                          h(
                            UiTableHead,
                            {
                              key: c.key,
                              scope: 'col',
                              class: cn(
                                'h-9 px-2 font-medium text-muted-foreground',
                                props.resizable && 'relative pr-4',
                                c.align === 'center' && 'text-center',
                                c.align === 'right' && 'text-right',
                              ),
                              style: widths.value.has(c.key)
                                ? {
                                    width: widths.value.get(c.key) + 'px',
                                    minWidth: widths.value.get(c.key) + 'px',
                                  }
                                : c.width
                                  ? {
                                      width:
                                        typeof c.width === 'number'
                                          ? `${c.width}px`
                                          : `${c.width}`,
                                    }
                                  : undefined,
                            },
                            {
                              default: () => [
                                c.title,
                                props.resizable ? handle(c) : null,
                              ],
                            },
                          ),
                        ),
                    },
                  ),
              },
            ),
            h(
              UiTableBody,
              {},
              {
                default: () =>
                  props.dataSource.length === 0 || props.columns.length === 0
                    ? h(
                        UiTableRow,
                        {},
                        {
                          default: () =>
                            h(
                              UiTableCell,
                              {
                                colspan: Math.max(1, props.columns.length),
                                class: 'p-4 text-center text-muted-foreground',
                              },
                              { default: () => slots.empty?.() ?? 'No data' },
                            ),
                        },
                      )
                    : rowOrder().flatMap(([label, indices]) => [
                        props.groupLabel
                          ? h(
                              'tr',
                              { key: 'group-' + label, class: 'bg-muted/50' },
                              [
                                h(
                                  'th',
                                  {
                                    scope: 'rowgroup',
                                    colspan: props.columns.length,
                                    class: 'px-2 py-2 text-left',
                                  },
                                  label,
                                ),
                              ],
                            )
                          : null,
                        ...indices.map((i) => {
                          const r = props.dataSource[i]
                          return h(
                            UiTableRow,
                            {
                              key: keyOf(r, i),
                              class: 'cursor-pointer',
                              onClick: () => emit('rowClick', r),
                            },
                            {
                              default: () =>
                                props.columns.map((c) =>
                                  h(
                                    UiTableCell,
                                    {
                                      key: c.key,
                                      class: cn(
                                        'px-2 py-1.5',
                                        c.align === 'center' && 'text-center',
                                        c.align === 'right' && 'text-right',
                                      ),
                                    },
                                    {
                                      default: () =>
                                        slots[c.key]
                                          ? slots[c.key]?.({
                                              record: r,
                                              value: r?.[c.key],
                                              index: i,
                                            })
                                          : (r?.[c.key] ?? ''),
                                    },
                                  ),
                                ),
                            },
                          )
                        }),
                      ]),
              },
            ),
            props.footerRows?.length
              ? h(
                  'tfoot',
                  {
                    'data-slot': 'table-footer',
                    class: 'border-t bg-muted/40',
                  },
                  props.footerRows.map((row) =>
                    h(
                      'tr',
                      { class: 'border-t last:font-semibold' },
                      props.columns.map((c, index) =>
                        h(
                          index === 0 ? 'th' : 'td',
                          {
                            scope: index === 0 ? 'row' : undefined,
                            key: c.key,
                            class: cn(
                              'px-2 py-2 align-top',
                              c.align === 'center' && 'text-center',
                              c.align === 'right' && 'text-right',
                            ),
                          },
                          [row[index]],
                        ),
                      ),
                    ),
                  ),
                )
              : null,
          ],
        },
      )
  },
})
