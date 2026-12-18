import {
  defineComponent,
  h,
  ref,
  computed,
  onBeforeUnmount,
  type PropType,
} from 'vue'

const labels = {
  en: {
    zoom: 'Zoom',
    ratio: 'Aspect ratio',
    original: 'Original',
    x: 'Horizontal position',
    y: 'Vertical position',
    apply: 'Apply crop',
    cancel: 'Cancel',
    error: 'Cannot crop this image',
  },
  fr: {
    zoom: 'Zoom',
    ratio: 'Format',
    original: 'Original',
    x: 'Position horizontale',
    y: 'Position verticale',
    apply: 'Appliquer le recadrage',
    cancel: 'Annuler',
    error: 'Recadrage impossible',
  },
  es: {
    zoom: 'Zoom',
    ratio: 'Proporción',
    original: 'Original',
    x: 'Posición horizontal',
    y: 'Posición vertical',
    apply: 'Aplicar recorte',
    cancel: 'Cancelar',
    error: 'No se puede recortar la imagen',
  },
}

export function cropRect(
  width: number,
  height: number,
  aspect: number,
  zoom: number,
  x: number,
  y: number,
) {
  const ratio = aspect > 0 ? aspect : width / height
  const w = Math.max(1, Math.round(Math.min(width, height * ratio) / zoom))
  const h = Math.max(1, Math.round(Math.min(height, width / ratio) / zoom))
  return {
    x: Math.round(((width - w) * x) / 100),
    y: Math.round(((height - h) * y) / 100),
    w,
    h,
  }
}

export const ImageCrop = defineComponent({
  name: 'ImageCrop',
  props: {
    src: String,
    file: { type: Object as PropType<File>, required: true },
    locale: String,
    aspect: Number,
  },
  emits: ['apply', 'cancel'],
  setup(props, { emit }) {
    const image = ref<HTMLImageElement>()
    const size = ref({ width: 0, height: 0 })
    const ratio = ref(0)
    const zoom = ref(1),
      x = ref(50),
      y = ref(50)
    const busy = ref(false),
      failed = ref(false)
    let disposed = false
    onBeforeUnmount(() => {
      disposed = true
    })
    const rect = computed(() =>
      cropRect(
        size.value.width,
        size.value.height,
        props.aspect || ratio.value,
        zoom.value,
        x.value,
        y.value,
      ),
    )
    function apply() {
      if (busy.value || !size.value.width) return
      busy.value = true
      try {
        const { x, y, w, h } = rect.value
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas')
        context.drawImage(image.value, x, y, w, h, 0, 0, w, h)
        canvas.toBlob(
          (blob) => {
            if (disposed) return
            busy.value = false
            if (!blob || blob.type !== props.file.type) {
              failed.value = true
              return
            }
            emit(
              'apply',
              new File([blob], props.file.name, { type: blob.type }),
            )
          },
          props.file.type,
          0.92,
        )
      } catch {
        busy.value = false
        failed.value = true
      }
    }
    let drag: { id: number; left: number; top: number } | undefined
    return () => {
      const t =
        props.locale === 'fr'
          ? labels.fr
          : props.locale === 'es'
            ? labels.es
            : labels.en
      const { width, height } = size.value
      const box = rect.value
      return h('div', { class: 'space-y-2 rounded border p-3' }, [
        h(
          'div',
          { class: 'relative mx-auto w-fit max-w-full overflow-hidden' },
          [
            h('img', {
              src: props.src,
              alt: props.file.name,
              ref: image,
              draggable: false,
              class: 'block max-h-80 max-w-full',
              onLoad: () => {
                size.value = {
                  width: image.value.naturalWidth,
                  height: image.value.naturalHeight,
                }
              },
              onError: () => (failed.value = true),
            }),
            width > 0 &&
              h('div', {
                class: 'absolute cursor-move touch-none border-2 border-white',
                style: {
                  boxShadow: '0 0 0 9999px rgb(0 0 0 / 55%)',
                  left: (box.x / width) * 100 + '%',
                  top: (box.y / height) * 100 + '%',
                  width: (box.w / width) * 100 + '%',
                  height: (box.h / height) * 100 + '%',
                },
                onPointerdown: (e: PointerEvent) => {
                  const el = e.currentTarget as HTMLElement
                  el.setPointerCapture(e.pointerId)
                  drag = {
                    id: e.pointerId,
                    left: e.clientX - el.getBoundingClientRect().left,
                    top: e.clientY - el.getBoundingClientRect().top,
                  }
                },
                onPointermove: (e: PointerEvent) => {
                  if (!drag || drag.id !== e.pointerId || busy.value) return
                  const bounds = image.value.getBoundingClientRect()
                  const clamp = (v: number) =>
                    Math.min(100, Math.max(0, Math.round(v)))
                  if (width > box.w)
                    x.value = clamp(
                      (((100 * (e.clientX - drag.left - bounds.left)) /
                        bounds.width) *
                        width) /
                        (width - box.w),
                    )
                  if (height > box.h)
                    y.value = clamp(
                      (((100 * (e.clientY - drag.top - bounds.top)) /
                        bounds.height) *
                        height) /
                        (height - box.h),
                    )
                },
                onLostpointercapture: () => (drag = undefined),
              }),
          ],
        ),
        !props.aspect &&
          h(
            'label',
            { class: 'flex items-center justify-between gap-2 text-sm' },
            [
              t.ratio,
              h(
                'select',
                {
                  value: ratio.value,
                  disabled: busy.value,
                  class: 'rounded border bg-background px-2',
                  onChange: (event: Event) =>
                    (ratio.value = Number(
                      (event.target as HTMLSelectElement).value,
                    )),
                },
                [
                  h('option', { value: 0 }, t.original),
                  ...[
                    [1, 1],
                    [4, 3],
                    [3, 4],
                    [16, 9],
                    [9, 16],
                  ].map(([w, hgt]) =>
                    h('option', { value: w / hgt }, w + ' : ' + hgt),
                  ),
                ],
              ),
            ],
          ),
        ...(['zoom', 'x', 'y'] as const).map((key) => {
          const state = { zoom, x, y }[key]
          return h(
            'label',
            { class: 'flex items-center justify-between gap-2 text-sm' },
            [
              t[key],
              h('input', {
                type: 'range',
                'aria-label': t[key],
                min: key === 'zoom' ? 1 : 0,
                max: key === 'zoom' ? 5 : 100,
                step: key === 'zoom' ? 0.05 : 1,
                value: state.value,
                disabled:
                  busy.value ||
                  !width ||
                  (key === 'x' && width === box.w) ||
                  (key === 'y' && height === box.h),
                onInput: (e: Event) =>
                  (state.value = (e.target as HTMLInputElement).valueAsNumber),
              }),
            ],
          )
        }),
        width > 0 && h('output', box.w + ' × ' + box.h + ' px'),
        failed.value && h('div', { role: 'alert' }, t.error),
        h('div', { class: 'flex gap-3' }, [
          h(
            'button',
            { type: 'button', onClick: () => emit('cancel') },
            t.cancel,
          ),
          h(
            'button',
            {
              type: 'button',
              disabled: busy.value || !width,
              class: 'rounded bg-primary px-3 py-1 text-primary-foreground',
              onClick: apply,
            },
            t.apply,
          ),
        ]),
      ])
    }
  },
})
