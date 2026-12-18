import { defineComponent, h, ref, type PropType } from 'vue'
import {
  getDayOfWeek,
  getLocalTimeZone,
  parseDate,
  today,
  type CalendarDate,
} from '@internationalized/date'

const names = {
  en: ['Today', 'This week', 'This month', 'This quarter', 'This year'],
  fr: [
    'Aujourd’hui',
    'Cette semaine',
    'Ce mois',
    'Ce trimestre',
    'Cette année',
  ],
  es: ['Hoy', 'Esta semana', 'Este mes', 'Este trimestre', 'Este año'],
}
const units = ['date', 'week', 'month', 'quarter', 'year'] as const
type Unit = (typeof units)[number]
export const periodProps = {
  picker: { type: String as PropType<Unit>, default: 'date' },
  presets: Boolean,
}
function bounds(date: CalendarDate, unit: Unit) {
  if (unit === 'week') {
    const start = date.subtract({ days: getDayOfWeek(date, 'en-GB') })
    return [start, start.add({ days: 6 })]
  }
  if (unit === 'date') return [date, date]
  const months = unit === 'year' ? 12 : unit === 'quarter' ? 3 : 1
  const first = date.set({
    month: Math.floor((date.month - 1) / months) * months + 1,
    day: 1,
  })
  return [first, first.add({ months }).subtract({ days: 1 })]
}

export const PeriodMenu = defineComponent({
  props: {
    ...periodProps,
    locale: { type: String, required: true },
    selected: String,
    min: String,
    max: String,
    range: Boolean,
  },
  emits: ['select'],
  setup(props, { emit }) {
    const now = today(getLocalTimeZone())
    const year = ref(Number(props.selected?.match(/^\d{4}/)?.[0]) || now.year)
    if (
      props.picker === 'week' &&
      props.selected?.startsWith(year.value + '-12-')
    ) {
      const day = Number(props.selected.slice(8, 10))
      if (day >= 29 && day <= 31) year.value++
    }
    return () => {
      const labels =
        names[props.locale.split('-')[0] as keyof typeof names] ?? names.en
      const button = (date: CalendarDate, unit: Unit, label: string) => {
        const [start, end] = bounds(date, unit).map((d) => d.toString())
        const disabled = !!(
          (props.min && start < props.min) ||
          (props.max && (props.range ? end : start) > props.max)
        )
        return h(
          'button',
          {
            type: 'button',
            disabled,
            'data-period': start,
            'aria-pressed': props.selected === start,
            class:
              'rounded border px-2 py-1 text-sm hover:bg-muted aria-pressed:bg-accent disabled:opacity-40',
            onClick: () => emit('select', start, end),
          },
          label,
        )
      }
      const first = parseDate(String(year.value).padStart(4, '0') + '-01-01')
      const unit = props.picker
      const monthName = new Intl.DateTimeFormat(props.locale, {
        month: 'short',
      })
      const count =
        unit === 'year'
          ? 12
          : unit === 'quarter'
            ? 4
            : unit === 'month'
              ? 12
              : 53
      const monday = bounds(first.set({ day: 4 }), 'week')[0]
      return h('div', { class: 'w-72 space-y-2 p-2' }, [
        props.presets
          ? h(
              'div',
              { class: 'flex flex-wrap gap-1' },
              units.map((u, i) => button(now, u, labels[i])),
            )
          : null,
        unit === 'date'
          ? null
          : h('div', { class: 'space-y-2' }, [
              h(
                'div',
                { class: 'flex items-center justify-between' },
                [-1, 0, 1].map((n) =>
                  n
                    ? h(
                        'button',
                        {
                          type: 'button',
                          class: 'rounded border px-3',
                          disabled:
                            n < 0 ? year.value <= 12 : year.value >= 9987,
                          onClick: () => {
                            year.value += n * (unit === 'year' ? 12 : 1)
                          },
                        },
                        n < 0 ? '‹' : '›',
                      )
                    : h('strong', String(year.value)),
                ),
              ),
              h(
                'div',
                { class: 'grid max-h-64 grid-cols-3 gap-1 overflow-auto' },
                Array.from({ length: count }, (_, i) => {
                  const d =
                    unit === 'week'
                      ? monday.add({ weeks: i })
                      : unit === 'year'
                        ? first.add({ years: i - 5 })
                        : first.add({
                            months: i * (unit === 'quarter' ? 3 : 1),
                          })
                  if (unit === 'week' && d.add({ days: 3 }).year !== year.value)
                    return null
                  const label =
                    unit === 'year'
                      ? String(d.year)
                      : unit === 'quarter'
                        ? 'Q' + (i + 1)
                        : unit === 'week'
                          ? 'W' + String(i + 1).padStart(2, '0')
                          : monthName.format(d.toDate(getLocalTimeZone()))
                  return button(d, unit, label)
                }),
              ),
            ]),
      ])
    }
  },
})
