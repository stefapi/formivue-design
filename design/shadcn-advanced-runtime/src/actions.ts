import { defineComponent, h, nextTick, ref, useId, watch } from 'vue'
import { ChevronDownIcon } from '@lucide/vue'
import { Button } from '@formivue-design/vue-ui'

export function actionLayout(
  align: unknown,
  vertical: boolean,
  compact: boolean,
) {
  const position = vertical
    ? align === 'end'
      ? 'items-end'
      : align === 'center'
        ? 'items-center'
        : 'items-start'
    : align === 'start'
      ? 'justify-start'
      : align === 'center'
        ? 'justify-center'
        : 'justify-end'
  return [
    'flex min-w-0',
    vertical ? 'flex-col' : 'flex-wrap items-center',
    position,
    compact ? 'gap-1' : 'gap-2',
  ].join(' ')
}

const groupProps = {
  label: String,
  align: String,
  compact: Boolean,
}
export const ButtonGroup = defineComponent({
  name: 'ButtonGroup',
  inheritAttrs: false,
  props: { ...groupProps, direction: String },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        'div',
        {
          role: 'group',
          'aria-label':
            (typeof props.label === 'string' && props.label.trim()) ||
            'Actions',
          'data-action-group': '',
          style: attrs.style,
          class: [
            actionLayout(
              props.align ?? 'start',
              props.direction === 'vertical',
              props.compact,
            ),
            attrs.class,
          ],
        },
        slots.default?.(),
      )
  },
})

export const ActionBar = defineComponent({
  name: 'ActionBar',
  inheritAttrs: false,
  props: { ...groupProps, sticky: Boolean },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        'div',
        {
          role: 'group',
          'aria-label':
            (typeof props.label === 'string' && props.label.trim()) ||
            'Actions',
          'data-action-bar': '',
          style: attrs.style,
          class: [
            'flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-sm',
            props.sticky && 'sticky bottom-0 z-10',
            attrs.class,
          ],
        },
        [
          props.label &&
            h('strong', { class: 'text-sm font-semibold' }, props.label),
          h(
            'div',
            {
              class: ['grow', actionLayout(props.align, false, props.compact)],
            },
            slots.default?.(),
          ),
        ],
      )
  },
})

export const DropdownButton = defineComponent({
  name: 'DropdownButton',
  inheritAttrs: false,
  props: { label: String, align: String, disabled: Boolean },
  setup(props, { attrs, slots }) {
    const id = useId()
    const root = ref<HTMLElement>()
    const panel = ref<HTMLElement>()
    const open = ref(false)
    const above = ref(false)
    const offset = ref(0)
    const maxHeight = ref('')
    function place() {
      const anchor = root.value.getBoundingClientRect()
      const viewport = root.value.ownerDocument.defaultView
      const below = viewport.innerHeight - anchor.bottom
      above.value = below < panel.value.scrollHeight + 16 && anchor.top > below
      maxHeight.value =
        Math.max(0, (above.value ? anchor.top : below) - 16) + 'px'
      const rect = panel.value.getBoundingClientRect()
      const left = rect.left - offset.value
      offset.value = Math.max(
        8 - left,
        Math.min(0, viewport.innerWidth - 8 - left - rect.width),
      )
    }
    function close(restore = false) {
      open.value = false
      if (restore) root.value?.querySelector('button')?.focus()
    }
    function dismiss(event: Event) {
      if (!root.value?.contains(event.target as Node)) close()
    }
    watch(
      () => props.disabled,
      (disabled) => {
        if (disabled) close()
      },
    )
    watch(
      open,
      (visible, _, cleanup) => {
        if (!visible) return
        const doc = root.value.ownerDocument
        place()
        doc.defaultView.addEventListener('resize', place)
        doc.addEventListener('pointerdown', dismiss, true)
        doc.addEventListener('focusin', dismiss, true)
        cleanup(() => {
          doc.defaultView.removeEventListener('resize', place)
          doc.removeEventListener('pointerdown', dismiss, true)
          doc.removeEventListener('focusin', dismiss, true)
        })
      },
      { flush: 'post' },
    )
    function focusCommand(key: string, target?: EventTarget) {
      if (!panel.value || !open.value) return
      const commands = Array.from(
        panel.value.querySelectorAll<HTMLButtonElement>(
          '[data-action-button]:not(:disabled)',
        ),
      )
      if (!commands.length) return
      const current = commands.indexOf(target as HTMLButtonElement)
      const last = commands.length - 1
      const next =
        key === 'Home'
          ? 0
          : key === 'End'
            ? last
            : key === 'ArrowUp'
              ? current <= 0
                ? last
                : current - 1
              : (current + 1) % commands.length
      commands[next].focus()
    }
    async function navigate(event: KeyboardEvent) {
      if (event.key === 'Escape' && open.value) {
        event.preventDefault()
        event.stopPropagation()
        close(true)
        return
      }
      if (
        props.disabled ||
        !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
      )
        return
      event.preventDefault()
      open.value = true
      await nextTick()
      focusCommand(event.key, event.target)
    }
    return () =>
      h(
        'div',
        {
          ref: root,
          class: ['relative inline-flex max-w-full', attrs.class],
          style: attrs.style,
          'data-action-dropdown': '',
          onKeydown: navigate,
        },
        [
          h(
            Button,
            {
              htmlType: 'button',
              type: 'default',
              disabled: props.disabled,
              'aria-expanded': open.value,
              'aria-controls': id,
              'aria-keyshortcuts': 'ArrowDown ArrowUp',
              onClick: (event: MouseEvent) => {
                open.value = !open.value
                if (open.value && event.detail === 0)
                  nextTick(() => focusCommand('Home'))
              },
            },
            () => [
              (typeof props.label === 'string' && props.label.trim()) ||
                'Actions',
              h(ChevronDownIcon, {
                'aria-hidden': true,
                class: [
                  'size-4 motion-safe:transition-transform',
                  open.value && 'rotate-180',
                ],
              }),
            ],
          ),
          // Keep fields mounted so closing the disclosure cannot cancel a running action.
          h(
            'div',
            {
              id,
              ref: panel,
              role: 'group',
              'aria-label':
                (typeof props.label === 'string' && props.label.trim()) ||
                'Actions',
              hidden: !open.value,
              style: open.value
                ? {
                    maxHeight: maxHeight.value,
                    transform: 'translateX(' + offset.value + 'px)',
                  }
                : { display: 'none' },
              class: [
                above.value ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
                'absolute z-50 overflow-y-auto grid w-max max-w-[85vw] min-w-full gap-1 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg [&_button]:w-full [&_button]:justify-start',
                props.align === 'end' ? 'end-0' : 'start-0',
              ],
              onClick: (event: MouseEvent) => {
                if (
                  (event.target as Element).closest(
                    '[data-action-button]:not(:disabled)',
                  )
                )
                  close(true)
              },
            },
            slots.default?.(),
          ),
        ],
      )
  },
})
