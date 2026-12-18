import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  type PropType,
} from 'vue'
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui'
import { useAdvancedOverlayTarget } from './overlay'

export const Badge = defineComponent({
  name: 'Badge',
  props: {
    text: String,
    variant: {
      type: String as PropType<
        'default' | 'secondary' | 'outline' | 'destructive'
      >,
      default: 'default',
    },
  },
  setup(props, { slots }) {
    const variants = {
      default: 'border-transparent bg-primary text-primary-foreground',
      secondary: 'border-transparent bg-secondary text-secondary-foreground',
      outline: 'text-foreground',
      destructive: 'border-transparent bg-destructive text-white',
    }
    return () => {
      const content = slots.default?.()
      return h(
        'span',
        {
          class: [
            'inline-flex w-fit min-w-0 max-w-full items-center rounded-full border px-2 py-0.5 text-xs font-medium wrap-anywhere',
            variants[props.variant],
          ],
        },
        content?.length ? content : props.text,
      )
    }
  },
})

export const Avatar = defineComponent({
  name: 'Avatar',
  props: {
    src: String,
    alt: String,
    fallback: { type: String, default: '' },
    size: { type: Number, default: 40 },
  },
  setup(props) {
    return () =>
      h(
        AvatarRoot,
        {
          role: props.alt ? 'img' : undefined,
          'aria-label': props.alt,
          class:
            'relative inline-flex shrink-0 overflow-hidden rounded-full align-middle',
          style: {
            width: Math.max(1, props.size) + 'px',
            height: Math.max(1, props.size) + 'px',
          },
        },
        () => [
          props.src
            ? h(AvatarImage, {
                key: props.src,
                src: props.src,
                alt: '',
                class: 'aspect-square size-full object-cover',
              })
            : null,
          h(
            AvatarFallback,
            {
              class:
                'flex size-full items-center justify-center bg-muted text-sm font-medium',
              'aria-hidden': true,
            },
            () => props.fallback,
          ),
        ],
      )
  },
})

export const HoverCard = defineComponent({
  name: 'HoverCard',
  inheritAttrs: false,
  props: {
    triggerText: { type: String, default: 'More information' },
    href: String,
    title: String,
    message: String,
  },
  setup(props, { attrs, slots }) {
    const overlayTarget = useAdvancedOverlayTarget()
    const touch = ref(false)
    let pointer: MediaQueryList | undefined
    const updatePointer = () => {
      touch.value = pointer?.matches ?? false
    }
    onMounted(() => {
      pointer = window.matchMedia('(pointer: coarse)')
      updatePointer()
      pointer.addEventListener('change', updatePointer)
    })
    onBeforeUnmount(() => pointer?.removeEventListener('change', updatePointer))
    const href = computed(() => {
      if (!props.href) return undefined
      try {
        const url = new URL(props.href, 'https://formivue.invalid')
        return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol)
          ? props.href
          : undefined
      } catch {
        return undefined
      }
    })
    const triggerClass =
      'rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring'
    const contentClass =
      'pointer-events-auto z-50 w-64 max-w-[min(calc(100vw-2rem),var(--reka-popper-available-width,100vw))] space-y-1 rounded-md border bg-popover p-4 text-sm text-popover-foreground shadow-md'
    const content = () => [
      props.title ? h('p', { class: 'font-medium' }, props.title) : null,
      props.message
        ? h(
            'p',
            {
              class: 'whitespace-pre-wrap wrap-anywhere text-muted-foreground',
            },
            props.message,
          )
        : null,
      slots.default?.(),
    ]
    return () =>
      h('div', attrs, [
        touch.value && href.value && !slots.trigger
          ? h(PopoverRoot, null, () => [
              h(
                PopoverTrigger,
                { class: triggerClass },
                () => props.triggerText,
              ),
              h(PopoverPortal, { to: overlayTarget?.value }, () =>
                h(
                  PopoverContent,
                  {
                    sideOffset: 8,
                    align: 'start',
                    'aria-label': props.title || props.triggerText,
                    class: contentClass,
                  },
                  () => [
                    ...content(),
                    h(
                      'a',
                      { href: href.value, class: triggerClass },
                      props.triggerText,
                    ),
                  ],
                ),
              ),
            ])
          : h(
              HoverCardRoot,
              { openDelay: 150, closeDelay: 150, enableTouch: !href.value },
              () => [
                h(
                  HoverCardTrigger,
                  { asChild: true },
                  () =>
                    slots.trigger?.() ??
                    h(
                      href.value ? 'a' : 'button',
                      {
                        href: href.value,
                        type: href.value ? undefined : 'button',
                        class: triggerClass,
                      },
                      props.triggerText,
                    ),
                ),
                h(HoverCardPortal, { to: overlayTarget?.value }, () =>
                  h(
                    HoverCardContent,
                    {
                      sideOffset: 8,
                      align: 'start',
                      class: contentClass,
                    },
                    content,
                  ),
                ),
              ],
            ),
      ])
  },
})
