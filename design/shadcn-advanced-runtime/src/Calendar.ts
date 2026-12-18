import { defineComponent, h, nextTick, ref, watch, type PropType } from 'vue'

export interface CalendarEvent {
  date: string
  title: string
  status?: 'available' | 'busy' | 'event'
}
const pad = (n: number) => String(n).padStart(2, '0')
const iso = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, '0'),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-')
function initial(value?: string) {
  const date = new Date(value + 'T12:00:00')
  return value && iso(date) === value ? date : new Date()
}
const button = 'rounded-md border px-3 py-1 hover:bg-muted focus-visible:ring-2'
export const Calendar = defineComponent({
  name: 'Calendar',
  props: {
    events: { type: Array as PropType<CalendarEvent[]>, default: () => [] },
    initialDate: String,
    locale: String,
    sundayFirst: Boolean,
    todayText: { type: String, default: 'Today' },
    previousText: { type: String, default: 'Previous month' },
    nextText: { type: String, default: 'Next month' },
    emptyText: { type: String, default: 'No events' },
    availableText: { type: String, default: 'Available' },
    busyText: { type: String, default: 'Busy' },
  },
  setup(props) {
    const selected = ref(initial(props.initialDate))
    watch(
      () => props.initialDate,
      (value) => {
        selected.value = initial(value)
      },
    )
    return () => {
      const date = selected.value
      const local = (day: number, offset = 0) =>
        new Date(date.getFullYear(), date.getMonth() + offset, day, 12)
      const start = (local(1).getDay() + (props.sundayFirst ? 0 : 6)) % 7
      let locale: string | undefined
      try {
        locale = Intl.DateTimeFormat.supportedLocalesOf(props.locale || [])[0]
      } catch {
        /* Incomplete language tag in the editor. */
      }
      const month = new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
      })
      const full = new Intl.DateTimeFormat(locale, { dateStyle: 'long' })
      const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
      const byDay = new Map<string, CalendarEvent[]>()
      for (const event of props.events) {
        if (!event?.date || !event.title) continue
        if (!byDay.has(event.date)) byDay.set(event.date, [])
        byDay.get(event.date)!.push(event)
      }
      const events = byDay.get(iso(date)) ?? []
      const today = iso(new Date())
      const status = (event: CalendarEvent) =>
        event.status === 'busy'
          ? props.busyText
          : event.status === 'available'
            ? props.availableText
            : ''
      const color = (event: CalendarEvent) =>
        event.status === 'busy'
          ? 'bg-rose-500'
          : event.status === 'available'
            ? 'bg-emerald-500'
            : 'bg-primary'
      const dot = (event: CalendarEvent) =>
        h('span', {
          class: ['inline-block size-1.5 shrink-0 rounded-full', color(event)],
        })
      const change = (offset: number) => {
        selected.value = local(
          Math.min(date.getDate(), local(0, offset + 1).getDate()),
          offset,
        )
      }
      return h(
        'section',
        {
          'data-slot': 'calendar',
          class: 'min-w-0 space-y-3 rounded-lg border bg-card p-3 text-sm',
        },
        [
          h('div', { class: 'flex flex-wrap items-center gap-2' }, [
            h(
              'h3',
              { class: 'mr-auto font-semibold', 'aria-live': 'polite' },
              month.format(date),
            ),
            h(
              'button',
              {
                type: 'button',
                class: button,
                onClick: () => {
                  selected.value = new Date()
                },
              },
              props.todayText,
            ),
            h(
              'button',
              {
                type: 'button',
                class: button,
                'aria-label': props.previousText,
                onClick: () => change(-1),
              },
              '‹',
            ),
            h(
              'button',
              {
                type: 'button',
                class: button,
                'aria-label': props.nextText,
                onClick: () => change(1),
              },
              '›',
            ),
          ]),
          h('div', { class: 'grid grid-cols-7 gap-1 text-center' }, [
            ...Array.from({ length: 7 }, (_, i) =>
              h(
                'span',
                { class: 'truncate text-xs text-muted-foreground' },
                short.format(local(1 - start + i)),
              ),
            ),
            ...Array.from({ length: start }, () => h('span')),
            ...Array.from({ length: local(0, 1).getDate() }, (_, i) => {
              const day = local(i + 1),
                key = iso(day),
                items = byDay.get(key) ?? []
              return h(
                'button',
                {
                  key,
                  type: 'button',
                  'data-date': key,
                  tabindex: i + 1 === date.getDate() ? 0 : -1,
                  onKeydown: (event: KeyboardEvent) => {
                    const offset = new Map([
                      ['ArrowLeft', -1],
                      ['ArrowRight', 1],
                      ['ArrowUp', -7],
                      ['ArrowDown', 7],
                    ]).get(event.key)
                    if (!offset) return
                    event.preventDefault()
                    const grid = (event.currentTarget as HTMLElement)
                      .parentElement
                    selected.value = local(i + 1 + offset)
                    nextTick(() =>
                      grid
                        ?.querySelector<HTMLElement>('[aria-pressed=true]')
                        ?.focus(),
                    )
                  },
                  'aria-current': today === key ? 'date' : undefined,
                  'aria-pressed': i + 1 === date.getDate(),
                  'aria-label': [
                    full.format(day),
                    ...items.map((item) =>
                      [status(item), item.title].filter(Boolean).join(' '),
                    ),
                  ].join(', '),
                  class: [
                    'flex min-h-11 flex-col items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2',
                    i + 1 === date.getDate()
                      ? 'bg-primary/10 font-semibold ring-1 ring-primary'
                      : today === key
                        ? 'border border-primary'
                        : '',
                  ],
                  onClick: () => {
                    selected.value = day
                  },
                },
                [
                  String(i + 1),
                  h(
                    'span',
                    { class: 'flex h-2 gap-0.5' },
                    items.slice(0, 3).map(dot),
                  ),
                ],
              )
            }),
          ]),
          h(
            'div',
            { 'aria-live': 'polite', class: 'space-y-2 border-t pt-3' },
            [
              h(
                'time',
                { datetime: iso(date), class: 'font-medium' },
                full.format(date),
              ),
              events.length
                ? h(
                    'ul',
                    { class: 'space-y-1' },
                    events.map((item) =>
                      h(
                        'li',
                        { class: 'flex items-center gap-2 wrap-anywhere' },
                        [
                          dot(item),
                          status(item)
                            ? h('strong', { class: 'text-xs' }, status(item))
                            : null,
                          item.title,
                        ],
                      ),
                    ),
                  )
                : h('p', { class: 'text-muted-foreground' }, props.emptyText),
            ],
          ),
        ],
      )
    }
  },
})
