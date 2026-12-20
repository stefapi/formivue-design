import { defineComponent, h, inject, type PropType } from 'vue'
import { WorkflowDisplayKey } from './context'
import { useForm } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import {
  CircleCheck,
  CircleX,
  Ban,
  Info,
  Clock,
  TriangleAlert,
} from '@lucide/vue'

const icons = {
  success: CircleCheck,
  error: CircleX,
  rejected: Ban,
  info: Info,
  pending: Clock,
  warning: TriangleAlert,
}
type Status = keyof typeof icons
const colors: Record<Status, string> = {
  success: 'text-emerald-700 dark:text-emerald-400',
  error: 'text-destructive',
  rejected: 'text-destructive',
  info: 'text-primary',
  pending: 'text-muted-foreground',
  warning: 'text-amber-700 dark:text-amber-400',
}
export interface TimelineEvent {
  title: string
  description?: string
  date?: string
  status?: Status
}
export interface WorkflowDisplay {
  title: string
  status: Status
  events: TimelineEvent[]
}
const card =
  'min-w-0 rounded-lg border bg-card p-4 text-sm text-card-foreground shadow-sm wrap-anywhere'
const heading = (title?: string) =>
  title ? h('h3', { class: 'mb-3 text-base font-semibold' }, title) : null
function icon(status: Status = 'info', large = false) {
  const key = Object.prototype.hasOwnProperty.call(icons, status)
    ? status
    : 'info'
  return h(icons[key], {
    class: [large ? 'size-12' : 'size-5', colors[key]],
    'aria-hidden': true,
  })
}

type Path = string | string[]
interface Option {
  value?: unknown
  label?: unknown
  children?: Option[]
}
function optionLabel(options: Option[], value: unknown): string | undefined {
  for (const item of options) {
    if (item.value === value && typeof item.label === 'string')
      return item.label
    const nested = item.children && optionLabel(item.children, value)
    if (nested !== undefined) return nested
  }
}
function format(value: unknown, options: Option[]): string {
  if (Array.isArray(value))
    return value
      .map((item) => format(item, options))
      .filter(Boolean)
      .join(', ')
  if (value == null || typeof value === 'object') return ''
  return optionLabel(options, value) ?? String(value)
}

export const Descriptions = observer(
  defineComponent({
    name: 'Descriptions',
    props: {
      title: String,
      staticItems: Array as PropType<{ label: string; value: string }[]>,
      fields: { type: Array as PropType<Path[]>, default: () => [] },
      columns: { type: Number, default: 2 },
      bordered: Boolean,
      emptyText: { type: String, default: '—' },
    },
    setup(props) {
      const form = useForm()
      const renderRows = () => {
        const row = (title: string, text: string, key: string) =>
          h(
            'div',
            {
              key,
              class: ['min-w-0 p-3', props.bordered && 'rounded-md border'],
            },
            [
              h(
                'dt',
                { class: 'text-xs font-medium text-muted-foreground' },
                title,
              ),
              h(
                'dd',
                { class: 'mt-1 whitespace-pre-wrap' },
                text || props.emptyText,
              ),
            ],
          )
        const paths = Array.isArray(props.fields) ? props.fields : []
        // Never fill in missing or hidden fields with unrelated static values.
        if (!paths.length && Array.isArray(props.staticItems)) {
          return props.staticItems.flatMap((item, index) =>
            typeof item?.label === 'string' && typeof item.value === 'string'
              ? [row(item.label, item.value, String(index))]
              : [],
          )
        }
        return paths.flatMap((path) => {
          if (!path || (typeof path !== 'string' && !Array.isArray(path)))
            return []
          const field = form.value?.query(path).take()
          if (
            field &&
            (!field.visible ||
              field.hidden ||
              ['Password', 'InputOTP'].includes(field.componentType as string))
          )
            return []
          const name = Array.isArray(path) ? path.join('.') : path
          const title = typeof field?.title === 'string' ? field.title : name
          const options =
            field && 'dataSource' in field ? field.dataSource : undefined
          const text = format(form.value?.getValuesIn(path), options ?? [])
          return [row(title, text, name)]
        })
      }
      return () => {
        const rows = renderRows()
        const columns = Math.max(1, Math.min(4, Math.floor(props.columns || 1)))
        return h('section', { class: card }, [
          heading(props.title),
          rows.length
            ? h(
                'dl',
                {
                  class: 'grid gap-2',
                  style: {
                    gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, max(10rem, calc((100% - ${(columns - 1) * 0.5}rem) / ${columns}))), 1fr))`,
                  },
                },
                rows,
              )
            : h('p', { class: 'text-muted-foreground' }, props.emptyText),
        ])
      }
    },
  }),
)

export const Timeline = defineComponent({
  name: 'Timeline',
  props: {
    title: String,
    workflow: Boolean,
    reverse: Boolean,
    events: { type: Array as PropType<TimelineEvent[]>, default: () => [] },
    emptyText: { type: String, default: 'No events' },
  },
  setup(props) {
    const live = inject(WorkflowDisplayKey, undefined)
    return () => {
      const source = props.workflow ? live?.value?.events : props.events
      const events = Array.isArray(source)
        ? source.filter((event) => typeof event?.title === 'string')
        : []
      const ordered = props.reverse ? [...events].reverse() : events
      return h('section', { class: card }, [
        heading(props.title),
        ordered.length
          ? h(
              'ol',
              ordered.map((event, index) =>
                h('li', { class: 'relative flex gap-3 pb-5 last:pb-0' }, [
                  index + 1 < ordered.length
                    ? h('span', {
                        class: 'absolute top-6 bottom-1 left-2.5 border-l',
                      })
                    : null,
                  h('span', { class: 'shrink-0' }, [icon(event.status)]),
                  h('div', { class: 'min-w-0 flex-1' }, [
                    h(
                      'div',
                      { class: 'flex flex-wrap justify-between gap-x-3' },
                      [
                        h('strong', { class: 'font-medium' }, event.title),
                        event.date
                          ? h(
                              'span',
                              { class: 'text-xs text-muted-foreground' },
                              event.date,
                            )
                          : null,
                      ],
                    ),
                    event.description
                      ? h(
                          'p',
                          {
                            class:
                              'mt-1 whitespace-pre-wrap text-muted-foreground',
                          },
                          event.description,
                        )
                      : null,
                  ]),
                ]),
              ),
            )
          : h('p', { class: 'text-muted-foreground' }, props.emptyText),
      ])
    }
  },
})

export const Result = defineComponent({
  name: 'Result',
  props: {
    workflow: Boolean,
    status: { type: String as PropType<Status>, default: 'success' },
    title: String,
    description: String,
  },
  setup(props) {
    const live = inject(WorkflowDisplayKey, undefined)
    return () => {
      const state = props.workflow ? live?.value : undefined
      const status =
        state?.status ?? (props.workflow ? 'pending' : props.status)
      return h(
        'section',
        {
          class: [card, 'flex flex-col items-center gap-2 py-6 text-center'],
          role: 'status',
          'data-status': status,
        },
        [
          icon(status, true),
          h(
            'h3',
            { class: 'text-lg font-semibold' },
            state?.title || props.title || status,
          ),
          props.description
            ? h(
                'p',
                {
                  class:
                    'max-w-prose whitespace-pre-wrap text-muted-foreground',
                },
                props.description,
              )
            : null,
        ],
      )
    }
  },
})
