import { defineComponent, h, type PropType } from 'vue'
import { useForm } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { formatNumber, numberFormatProps } from '@formivue-design/vue-ui'
import { encode } from 'uqr'

type Path = string | string[]
const pathProp = [String, Array] as PropType<Path>
const common = {
  title: String,
  sourcePath: pathProp,
  emptyText: { type: String, default: '—' },
}
const card =
  'min-w-0 rounded-lg border bg-card p-4 text-card-foreground shadow-sm'
const heading = (title?: string) =>
  title
    ? h(
        'h3',
        { class: 'text-sm font-medium text-muted-foreground wrap-anywhere' },
        title,
      )
    : null

function useSource() {
  const form = useForm()
  return (path: Path | undefined, fixed: unknown) => {
    if (!path) return fixed
    const field = form.value?.query(path).take()
    if (
      field &&
      (!field.visible ||
        field.hidden ||
        ['Password', 'InputOTP'].includes(field.componentType as string))
    )
      return
    return form.value?.getValuesIn(path)
  }
}
export const Statistic = observer(
  defineComponent({
    name: 'Statistic',
    props: {
      ...common,
      ...numberFormatProps,
      amount: Number,
      prefix: String,
      suffix: String,
    },
    setup(props) {
      const read = useSource()
      return () => {
        const text = formatNumber(read(props.sourcePath, props.amount), props)
        return h('section', { class: card }, [
          heading(props.title),
          h(
            'div',
            {
              'data-slot': 'statistic',
              class:
                'flex flex-wrap items-baseline gap-x-1.5 font-semibold tabular-nums wrap-anywhere',
            },
            [
              text && props.prefix
                ? h('span', { class: 'text-base' }, props.prefix)
                : null,
              h(
                'span',
                { class: 'text-3xl tracking-tight' },
                text ?? props.emptyText,
              ),
              text && props.suffix
                ? h('span', { class: 'text-base' }, props.suffix)
                : null,
            ],
          ),
        ])
      }
    },
  }),
)

function number(value: unknown) {
  if (typeof value === 'string' && value.trim()) value = Number(value)
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}
export const Progress = observer(
  defineComponent({
    name: 'Progress',
    props: {
      ...common,
      current: Number,
      goal: { type: Number, default: 100 },
      goalPath: pathProp,
      circular: Boolean,
      showPercent: { type: Boolean, default: true },
      showValues: Boolean,
      locale: String,
    },
    setup(props) {
      const read = useSource()
      return () => {
        const current = number(read(props.sourcePath, props.current))
        const goal = number(read(props.goalPath, props.goal))
        if (current === undefined || goal === undefined || goal <= 0)
          return h('section', { class: card }, [
            heading(props.title),
            h('p', props.emptyText),
          ])
        const ratio = Math.max(0, Math.min(1, current / goal))
        const percent = formatNumber(ratio, {
          format: 'percent',
          precision: 0,
          locale: props.locale,
        })
        const amount = (n: number) =>
          formatNumber(n, { format: 'decimal', locale: props.locale })
        const values = amount(current) + ' / ' + amount(goal)
        const fill =
          ratio === 1
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-primary'
        const label = props.showPercent
          ? h('span', { class: 'font-semibold tabular-nums' }, percent)
          : null
        return h(
          'section',
          { class: [card, 'space-y-3', props.circular && 'text-center'] },
          [
            heading(props.title),
            h(
              'div',
              {
                role: 'progressbar',
                'aria-label': props.title || 'Progress',
                'aria-valuemin': 0,
                'aria-valuemax': goal,
                'aria-valuenow': Math.min(goal, Math.max(0, current)),
                'aria-valuetext': values + ' · ' + percent,
                class: props.circular
                  ? 'relative mx-auto grid size-28 place-items-center'
                  : 'flex items-center gap-3 text-sm',
              },
              [
                props.circular
                  ? h(
                      'svg',
                      {
                        viewBox: '0 0 100 100',
                        class: 'absolute inset-0 size-full -rotate-90',
                        fill: 'none',
                        'stroke-width': 8,
                        'aria-hidden': true,
                      },
                      [
                        h('circle', {
                          cx: 50,
                          cy: 50,
                          r: 44,
                          class: 'stroke-muted',
                        }),
                        h('circle', {
                          cx: 50,
                          cy: 50,
                          r: 44,
                          pathLength: 100,
                          stroke: 'currentColor',
                          'stroke-linecap': ratio ? 'round' : 'butt',
                          'stroke-dasharray': ratio * 100 + ' 100',
                          class: fill,
                        }),
                      ],
                    )
                  : h(
                      'div',
                      {
                        class:
                          'h-2 flex-1 overflow-hidden rounded-full bg-muted',
                      },
                      [
                        h('div', {
                          class: ['h-full rounded-full bg-current', fill],
                          style: { width: ratio * 100 + '%' },
                        }),
                      ],
                    ),
                label,
              ],
            ),
            props.showValues
              ? h(
                  'p',
                  { class: 'text-sm tabular-nums text-muted-foreground' },
                  values,
                )
              : null,
          ],
        )
      }
    },
  }),
)

type Level = 'L' | 'M' | 'Q' | 'H'
function matrix(text: string, ecc: Level) {
  if (text.length > 7089) return
  try {
    const { size, data } = encode(text, { ecc, border: 4 })
    // Combine consecutive dark modules into horizontal runs in one SVG path.
    const paths: string[] = []
    data.forEach((row, y) => {
      for (let x = 0; x < size;) {
        if (!row[x]) {
          x++
          continue
        }
        const start = x
        while (row[x]) x++
        const width = x - start
        paths.push(`M${start} ${y}h${width}v1h-${width}z`)
      }
    })
    return { size, path: paths.join('') }
  } catch {
    return
  }
}

export const QRCode = observer(
  defineComponent({
    name: 'QRCode',
    props: {
      ...common,
      content: String,
      size: { type: Number, default: 160 },
      level: { type: String as PropType<Level>, default: 'M' },
      showText: Boolean,
      errorText: { type: String, default: 'Cannot encode this value' },
    },
    setup(props) {
      const read = useSource()
      // Keep the last matrix local to the field. Unrelated form edits need no encoding.
      let previous: string | undefined
      let code: ReturnType<typeof matrix>
      return () => {
        const raw = read(props.sourcePath, props.content)
        const text =
          typeof raw === 'string' ||
          typeof raw === 'number' ||
          typeof raw === 'boolean'
            ? String(raw)
            : ''
        const key = props.level + ':' + text
        if (key !== previous) {
          previous = key
          code = text ? matrix(text, props.level) : undefined
        }
        const size = Math.max(64, Math.min(1024, props.size))
        return h(
          'figure',
          { class: [card, 'flex flex-col items-center gap-2 text-center'] },
          [
            props.title
              ? h(
                  'figcaption',
                  { class: 'text-sm font-medium wrap-anywhere' },
                  props.title,
                )
              : null,
            code
              ? h(
                  'svg',
                  {
                    xmlns: 'http://www.w3.org/2000/svg',
                    role: 'img',
                    'aria-label': props.title || 'QR Code',
                    viewBox: `0 0 ${code.size} ${code.size}`,
                    width: size,
                    height: size,
                    class: 'max-w-full h-auto',
                    'shape-rendering': 'crispEdges',
                  },
                  [
                    h('rect', {
                      width: code.size,
                      height: code.size,
                      fill: '#fff',
                    }),
                    h('path', { d: code.path, fill: '#000' }),
                  ],
                )
              : h(
                  'span',
                  { role: 'status' },
                  text ? props.errorText : props.emptyText,
                ),
            code && props.showText
              ? h(
                  'span',
                  { class: 'text-xs wrap-anywhere text-muted-foreground' },
                  text,
                )
              : null,
          ],
        )
      }
    },
  }),
)
