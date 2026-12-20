import { defineComponent, h, ref, useId, type PropType } from 'vue'
import { translate } from './labels'

export type Choice = readonly [id: string, label: string, reason?: string]
const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

// Keep a missing ID visible until the author explicitly chooses a replacement.
export const TargetPicker = defineComponent({
  name: 'ActionTargetPicker',
  inheritAttrs: false,
  props: {
    control: { type: String, required: true },
    label: { type: String, required: true },
    current: { type: String, required: true },
    choices: { type: Array as PropType<readonly Choice[]>, required: true },
    locale: { type: String, required: true },
    disabled: Boolean,
  },
  emits: { choose: (id: string) => !!id },
  setup(props, { emit, attrs }) {
    const search = ref('')
    const uid = useId()
    return () => {
      const t = translate(props.locale)
      const missing =
        props.current && !props.choices.some(([id]) => id === props.current)
      const selectedLabel = props.choices.find(
        ([id]) => props.current && id === props.current,
      )?.[1]
      const searchable = props.choices.length > 6
      const terms = searchable ? normalize(search.value).split(/\s+/) : []
      const matches = new Set(
        props.choices.filter(([id, text]) => {
          if (!id) return false
          if (!terms.length) return true
          const title = normalize(id + ' ' + text)
          return terms.every((term) => title.includes(term))
        }),
      )
      return h(
        'div',
        { class: 'fv-action-target', 'data-action-target': props.control },
        [
          h('label', { for: uid }, props.label),
          searchable &&
            h('input', {
              type: 'search',
              'aria-label': t('filter') + ' · ' + props.label,
              placeholder: t('filter'),
              disabled: props.disabled,
              value: search.value,
              onInput: (e: Event) => {
                search.value = (e.target as HTMLInputElement).value
              },
              onKeydown: (e: KeyboardEvent) => {
                if (e.key === 'Enter') e.preventDefault()
              },
            }),
          h(
            'select',
            {
              ...attrs,
              id: uid,
              'data-action-control': props.control,
              disabled: props.disabled,
              ...(missing
                ? {
                    'aria-invalid': 'true',
                    'aria-describedby': uid + '-missing',
                  }
                : {}),
              value: props.current,
              onChange: (event: Event) => {
                const id = (event.target as HTMLSelectElement).value
                if (
                  !props.disabled &&
                  id &&
                  props.choices.some(([key, , reason]) => key === id && !reason)
                ) {
                  search.value = ''
                  if (id !== props.current) emit('choose', id)
                }
              },
            },
            [
              missing &&
                h(
                  'option',
                  { value: props.current, disabled: true },
                  props.current,
                ),
              ...props.choices
                .filter(
                  (choice) =>
                    !choice[0] ||
                    choice[0] === props.current ||
                    matches.has(choice),
                )
                .map(([id, text, reason]) =>
                  h(
                    'option',
                    { key: id, value: id, disabled: !id || !!reason },
                    reason ? text + ' — ' + reason : text,
                  ),
                ),
            ],
          ),
          selectedLabel &&
            selectedLabel.length > 24 &&
            h(
              'small',
              { class: 'fv-target-caption', 'aria-hidden': 'true' },
              selectedLabel,
            ),
          missing &&
            h(
              'small',
              { id: uid + '-missing', class: 'fv-step-error', role: 'alert' },
              t('missingTarget') + ' · ' + props.current,
            ),
          searchable &&
            !!search.value &&
            h('small', { role: 'status' }, t('matches') + ' · ' + matches.size),
        ],
      )
    }
  },
})
