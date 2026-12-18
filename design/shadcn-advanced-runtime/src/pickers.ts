import { defineComponent, h, ref, watch, type PropType } from 'vue'
import { connect } from '@formivue/vue'
import { Check, X } from '@lucide/vue'
import { MultiDatePicker as DateControl } from '@formivue-design/vue-ui'
import { labelFromField } from './fields'
import { useAdvancedOverlayTarget } from './overlay'

import { pattern, state } from './picker-state'
export const MultiDatePicker = connect(
  defineComponent({
    name: 'MultiDatePicker',
    inheritAttrs: false,
    setup(_, { attrs }) {
      const target = useAdvancedOverlayTarget()
      return () => h(DateControl, { ...attrs, portalTarget: target?.value })
    },
  }),
  labelFromField,
  pattern,
)

function hex(value: string, alpha: boolean) {
  const text = String(value ?? '')
    .trim()
    .replace(/^#/, '')
  if (
    !/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(text) &&
    !(alpha && /^(?:[\da-f]{4}|[\da-f]{8})$/i.test(text))
  )
    return ''
  return (
    '#' +
    (text.length < 5
      ? text
          .split('')
          .map((c) => c + c)
          .join('')
      : text
    ).toUpperCase()
  )
}
const swatch =
  'size-6 shrink-0 rounded-full border shadow-xs focus-visible:ring-2 focus-visible:ring-ring'
const color = defineComponent({
  name: 'ColorPicker',
  props: {
    ...state,
    value: String,
    alpha: Boolean,
    presets: {
      type: Array as PropType<string[]>,
      default: () => [
        '#DC2626',
        '#F97316',
        '#EAB308',
        '#16A34A',
        '#0284C7',
        '#4F46E5',
        '#9333EA',
        '#111827',
      ],
    },
    allowClear: { type: Boolean, default: true },
    opacityLabel: { type: String, default: 'Opacity' },
    clearLabel: { type: String, default: 'Clear' },
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    const draft = ref('')
    watch(
      () => props.value,
      (v) => {
        draft.value = v ?? ''
      },
      { immediate: true },
    )
    return () => {
      const current = hex(props.value ?? '', true)
      const rgb = current.slice(0, 7) || '#000000'
      const alpha = props.alpha ? current.slice(7) || 'FF' : ''
      const disabled = props.disabled || props.readOnly
      const commit = (next: string) => {
        if (disabled) return
        draft.value = next
        emit('change', next)
      }
      const name = String(attrs['aria-label'] || 'Color')
      if (props.readPretty)
        return h('span', { class: 'inline-flex items-center gap-2' }, [
          current
            ? h('span', { class: swatch, style: { backgroundColor: current } })
            : null,
          current || '—',
        ])
      const applyText = () => {
        const next = hex(draft.value, props.alpha)
        if (next || (!draft.value && props.allowClear)) {
          if (next !== props.value) commit(next)
          else draft.value = next
        } else draft.value = props.value ?? ''
      }
      const palette = Array.from(
        new Set(
          (props.presets ?? []).map((v) => hex(v, props.alpha)).filter(Boolean),
        ),
      )
      return h(
        'div',
        { role: 'group', class: 'flex min-w-0 flex-col gap-2 text-sm' },
        [
          h('div', { class: 'flex items-center gap-2' }, [
            h('input', {
              type: 'color',
              value: rgb,
              disabled,
              'aria-label': name,
              class:
                'size-9 shrink-0 cursor-pointer rounded-md border bg-background p-0.5',
              onInput: (e: Event) =>
                commit(
                  (e.target as HTMLInputElement).value.toUpperCase() + alpha,
                ),
            }),
            h('input', {
              type: 'text',
              'aria-label': name + ' HEX',
              value: draft.value,
              disabled,
              placeholder: props.alpha ? '#RRGGBBAA' : '#RRGGBB',
              maxlength: props.alpha ? 9 : 7,
              class:
                'h-9 min-w-0 flex-1 rounded-md border bg-background px-2 font-mono aria-invalid:border-destructive',
              'aria-invalid': !!draft.value && !hex(draft.value, props.alpha),
              onInput: (e: Event) => {
                draft.value = (e.target as HTMLInputElement).value
              },
              onChange: applyText,
              onKeydown: (event: KeyboardEvent) => {
                if (event.key === 'Escape') draft.value = props.value ?? ''
                if (event.key === 'Enter') {
                  event.preventDefault()
                  applyText()
                }
              },
            }),
            props.allowClear
              ? h(
                  'button',
                  {
                    type: 'button',
                    disabled: disabled || !current,
                    'aria-label': props.clearLabel,
                    class: 'rounded p-1 hover:bg-muted disabled:opacity-40',
                    onClick: () => commit(''),
                  },
                  [h(X, { class: 'size-4' })],
                )
              : null,
          ]),
          props.alpha
            ? h(
                'label',
                {
                  class:
                    'flex items-center gap-2 text-xs text-muted-foreground',
                },
                [
                  props.opacityLabel,
                  h('input', {
                    type: 'range',
                    min: 0,
                    max: 255,
                    value: parseInt(alpha, 16),
                    disabled,
                    class: 'min-w-0 flex-1 accent-primary',
                    onInput: (e: Event) =>
                      commit(
                        rgb +
                          Number((e.target as HTMLInputElement).value)
                            .toString(16)
                            .padStart(2, '0')
                            .toUpperCase(),
                      ),
                  }),
                  Math.round((parseInt(alpha, 16) * 100) / 255) + '%',
                  h('span', {
                    class: swatch,
                    style: { backgroundColor: current },
                  }),
                ],
              )
            : null,
          palette.length
            ? h(
                'div',
                { class: 'flex flex-wrap gap-2' },
                palette.map((value) =>
                  h(
                    'button',
                    {
                      key: value,
                      type: 'button',
                      title: value,
                      'aria-label': value,
                      'aria-pressed': value === current,
                      disabled,
                      class: [
                        swatch,
                        'grid place-items-center disabled:opacity-50',
                      ],
                      style: { backgroundColor: value },
                      onClick: () => commit(value),
                    },
                    value === current
                      ? [
                          h(Check, {
                            class: 'size-4 text-white drop-shadow-md',
                          }),
                        ]
                      : [],
                  ),
                ),
              )
            : null,
        ],
      )
    }
  },
})
export const ColorPicker = connect(color, labelFromField, pattern)
