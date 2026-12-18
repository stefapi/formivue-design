import { defineComponent, h, type PropType } from 'vue'
import { connect } from '@formivue/vue'
import { SliderRoot, SliderTrack, SliderRange, SliderThumb } from 'reka-ui'
import { labelFromField } from './fields'
import { pattern, state } from './picker-state'
const range = defineComponent({
  name: 'RangeSlider',
  props: {
    ...state,
    value: Array as PropType<number[]>,
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    minDistance: { type: Number, default: 0 },
    handles: Number,
    vertical: Boolean,
    showValue: { type: Boolean, default: true },
    showTooltip: { type: Boolean, default: true },
    marks: Array as PropType<number[]>,
    unit: String,
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    return () => {
      const { min, max, step, vertical } = props
      const input = props.value ?? []
      const count = Math.trunc(
        props.handles ?? (input.length >= 2 ? input.length : 2),
      )
      // Allow for decimal rounding when comparing two positions just one step apart.
      const gap = Math.max(0, Math.ceil(props.minDistance / step - 1e-10))
      const steps = Math.floor((max - min) / step + 1e-10)
      const valid =
        Number.isFinite(max - min) &&
        max > min &&
        Number.isFinite(step) &&
        step > 0 &&
        count >= 2 &&
        count <= 20 &&
        steps >= Math.max(1, gap * (count - 1))
      const format = (value: number) =>
        String(value) + (props.unit ? ' ' + props.unit : '')
      const summary = (values: number[]) =>
        values.map(format).join(values.length === 2 ? ' – ' : ' · ')
      if (props.readPretty) return h('span', summary(input) || '—')
      if (!valid) return h('span', { 'aria-invalid': true, role: 'alert' }, '—')
      const sorted = input.slice().sort((a, b) => a - b)
      const usable =
        sorted.length === count &&
        sorted.every(
          (v, i) =>
            Number.isFinite(v) &&
            v >= min &&
            v <= max &&
            (!i || v - sorted[i - 1] >= gap * step - 1e-10),
        )
      const values = usable
        ? sorted
        : Array.from({ length: count }, (_, i) =>
            Number(
              (min + Math.round((i * steps) / (count - 1)) * step).toPrecision(
                14,
              ),
            ),
          )
      const disabled = props.disabled || props.readOnly
      const marks = Array.from(new Set(props.marks ?? [])).filter(
        (n) => Number.isFinite(n) && n >= min && n <= max,
      )
      return h('div', { role: 'group', class: 'min-w-0 space-y-2 text-sm' }, [
        props.showValue
          ? h(
              'div',
              {
                class: 'font-medium tabular-nums',
                'data-slot': 'range-values',
              },
              summary(values),
            )
          : null,
        h(
          SliderRoot,
          {
            min,
            max,
            step,
            modelValue: values,
            minStepsBetweenThumbs: Math.max(0, gap - 1e-10),
            disabled,
            orientation: vertical ? 'vertical' : 'horizontal',
            class: [
              'relative flex touch-none items-center select-none data-[disabled]:opacity-50',
              vertical ? 'ml-2 h-48 w-6 flex-col' : 'mx-2 h-6',
              marks.length && !vertical && 'mb-6',
            ],
            'onUpdate:modelValue': (next?: number[]) => {
              if (!disabled && next?.length === count) emit('change', next)
            },
          },
          () => [
            h(
              SliderTrack,
              {
                class: [
                  'relative grow overflow-hidden rounded-full bg-muted',
                  vertical ? 'w-1.5' : 'h-1.5',
                ],
              },
              () =>
                h(SliderRange, {
                  class: [
                    'absolute bg-primary',
                    vertical ? 'w-full' : 'h-full',
                  ],
                }),
            ),
            ...marks.map((mark) => {
              const offset = ((mark - min) / (max - min)) * 100 + '%'
              return h(
                'span',
                {
                  key: 'mark' + mark,
                  'aria-hidden': true,
                  class: [
                    'pointer-events-none absolute text-xs text-muted-foreground',
                    vertical
                      ? 'left-7 translate-y-1/2'
                      : 'top-6 -translate-x-1/2',
                  ],
                  style: vertical ? { bottom: offset } : { left: offset },
                },
                String(mark),
              )
            }),
            ...values.map((v, i) =>
              h(
                SliderThumb,
                {
                  key: i,
                  'aria-label':
                    (attrs['aria-label'] || 'Slider') + ' ' + (i + 1),
                  'aria-valuetext': format(v),
                  'aria-disabled': disabled,
                  class:
                    'group size-4 rounded-full border border-primary bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring',
                },
                () =>
                  props.showTooltip
                    ? h(
                        'span',
                        {
                          'aria-hidden': true,
                          class:
                            'pointer-events-none absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 rounded bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background group-hover:block group-focus-visible:block group-active:block',
                        },
                        format(v),
                      )
                    : null,
              ),
            ),
          ],
        ),
      ])
    }
  },
})
export const RangeSlider = connect(range, labelFromField, pattern)
