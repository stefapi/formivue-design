import {
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  Teleport,
  watch,
  type PropType,
} from 'vue'
import { useForm } from '@formivue/vue'

export interface TourStep {
  title: string
  description?: string
  path?: string | string[]
}
const button =
  'rounded-md border px-3 py-1.5 hover:bg-muted focus-visible:ring-2'
export const Tour = defineComponent({
  name: 'Tour',
  props: {
    steps: { type: Array as PropType<TourStep[]>, default: () => [] },
    startText: { type: String, default: 'Start tour' },
    previousText: { type: String, default: 'Previous' },
    nextText: { type: String, default: 'Next' },
    finishText: { type: String, default: 'Finish' },
    closeText: { type: String, default: 'Close' },
  },
  setup(props) {
    const form = useForm()
    const index = ref(-1)
    const trigger = ref<HTMLButtonElement>()
    const panel = ref<HTMLElement>()
    const target = shallowRef<HTMLElement>()
    function close() {
      index.value = -1
      target.value = undefined
      nextTick(() => trigger.value?.focus())
    }
    function move(i: number) {
      const step = props.steps[i]
      if (!step) return close()
      index.value = i
      target.value = undefined
      const field = step.path && form.value?.query(step.path).take()
      if (field && field.visible && !field.hidden) {
        const address = field.address.toString()
        // Match the exact FormItem control id within the nearest shared container.
        for (
          let root = trigger.value?.parentElement;
          root && root.tagName !== 'BODY';
          root = root.parentElement
        ) {
          const control = Array.from(
            root.querySelectorAll<HTMLElement>('[id]'),
          ).find((el) => el.id === address)
          if (!control) continue
          target.value =
            control.closest<HTMLElement>('[data-slot="form-item-control"]') ??
            undefined
          break
        }
      }
      nextTick(() => {
        panel.value?.scrollIntoView?.({ block: 'nearest' })
        panel.value?.focus()
      })
    }
    watch(
      () => props.steps,
      () => {
        if (index.value >= 0) close()
      },
      { deep: true },
    )
    watch(target, (node, _, cleanup) => {
      if (!node) return
      const observer = new MutationObserver(() => {
        if (!node.isConnected) close()
      })
      observer.observe(node.ownerDocument.body, {
        subtree: true,
        childList: true,
      })
      cleanup(() => observer.disconnect())
    })
    return () => {
      const step = props.steps[index.value]
      const last = index.value === props.steps.length - 1
      const card = step
        ? h(
            'section',
            {
              ref: panel,
              role: 'region',
              'aria-label': step.title,
              tabindex: -1,
              'data-slot': 'tour-step',
              class:
                'my-2 space-y-2 rounded-lg border border-primary bg-card p-4 text-sm text-card-foreground shadow-md focus:outline-none',
              onKeydown: (event: KeyboardEvent) => {
                if (event.key === 'Escape') {
                  event.stopPropagation()
                  close()
                }
              },
            },
            [
              h('div', { class: 'flex items-center justify-between gap-3' }, [
                h('strong', step.title),
                h(
                  'span',
                  { class: 'text-muted-foreground' },
                  index.value + 1 + ' / ' + props.steps.length,
                ),
              ]),
              step.description
                ? h('p', { class: 'wrap-anywhere' }, step.description)
                : null,
              h('div', { class: 'flex flex-wrap gap-2' }, [
                h(
                  'button',
                  {
                    type: 'button',
                    class: button + ' mr-auto',
                    onClick: close,
                  },
                  props.closeText,
                ),
                index.value
                  ? h(
                      'button',
                      {
                        type: 'button',
                        class: button,
                        onClick: () => move(index.value - 1),
                      },
                      props.previousText,
                    )
                  : null,
                h(
                  'button',
                  {
                    type: 'button',
                    class:
                      'rounded-md bg-primary px-3 py-1.5 text-primary-foreground',
                    onClick: () => move(index.value + 1),
                  },
                  last ? props.finishText : props.nextText,
                ),
              ]),
            ],
          )
        : null
      return h('div', { 'data-slot': 'tour' }, [
        h(
          'button',
          {
            ref: trigger,
            type: 'button',
            class: button,
            hidden: !!step && !target.value,
            disabled: !props.steps.length,
            'aria-expanded': !!step,
            onClick: () => (step ? close() : move(0)),
          },
          step ? props.closeText : props.startText,
        ),
        target.value ? h(Teleport, { to: target.value }, [card]) : card,
      ])
    }
  },
})
