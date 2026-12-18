import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { connect, mapProps, useField } from '@formivue/vue'
import { LifeCycleTypes, type Field } from '@formivue/core'
import { labelFromField } from './fields'

const messages = {
  en: {
    draw: 'Draw',
    type: 'Type',
    choose: 'Import',
    undo: 'Undo last stroke',
    clear: 'Clear',
    apply: 'Confirm signature',
    download: 'Download PNG',
    locked: 'Signature locked',
    prompt: 'Sign here',
    placeholder: 'Enter your name',
    accept: 'Choose PNG or JPEG (5 MB max)',
    error: 'Invalid or blank signature',
    pending: 'Confirm or clear the signature',
    empty: 'No signature',
  },
  fr: {
    draw: 'Dessiner',
    type: 'Saisir',
    choose: 'Importer',
    undo: 'Annuler le dernier trait',
    clear: 'Effacer',
    apply: 'Valider la signature',
    download: 'Télécharger le PNG',
    locked: 'Signature verrouillée',
    prompt: 'Signez ici',
    placeholder: 'Saisissez votre nom',
    accept: 'Choisir un PNG ou JPEG (5 Mo max.)',
    error: 'Signature vide ou incorrecte',
    pending: 'Validez ou effacez la signature',
    empty: 'Aucune signature',
  },
  es: {
    draw: 'Dibujar',
    type: 'Escribir',
    choose: 'Importar',
    undo: 'Deshacer el último trazo',
    clear: 'Borrar',
    apply: 'Confirmar firma',
    download: 'Descargar PNG',
    locked: 'Firma bloqueada',
    prompt: 'Firme aquí',
    placeholder: 'Escriba su nombre',
    accept: 'Elegir PNG o JPEG (5 MB máx.)',
    error: 'Firma vacía o incorrecta',
    pending: 'Confirme o borre la firma',
    empty: 'Sin firma',
  },
}
const width = 900
const height = 300
type Point = [number, number]
type Mode = 'draw' | 'type' | 'import'
const png = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length < 2000000 &&
  /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(value)

const SignatureControl = defineComponent({
  name: 'Signature',
  inheritAttrs: false,
  props: {
    value: String,
    disabled: Boolean,
    readOnly: Boolean,
    readPretty: Boolean,
    allowType: { type: Boolean, default: true },
    allowImport: { type: Boolean, default: true },
    allowExport: { type: Boolean, default: true },
    lockOnConfirm: { type: Boolean, default: true },
    inkColor: { type: String, default: '#172554' },
    strokeWidth: { type: Number, default: 3 },
    locale: { type: String, default: 'en' },
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    const field = useField<Field>()
    const canvas = ref<HTMLCanvasElement>()
    const mode = ref<Mode>('draw')
    const text = ref('')
    const ready = ref(false)
    const busy = ref(false)
    const failed = ref(false)
    const strokes: Point[][] = []
    let active: number | undefined
    let revision = 0
    const labels = computed(() => {
      const language = props.locale?.slice(0, 2).toLowerCase()
      return language === 'fr' || language === 'es'
        ? messages[language]
        : messages.en
    })
    const readonly = () => props.disabled || props.readOnly || props.readPretty
    const editable = () => !readonly() && !props.value
    function reset() {
      revision++
      active = undefined
      strokes.length = 0
      text.value = ''
      ready.value = busy.value = failed.value = false
      if (canvas.value) canvas.value.width = width
    }
    watch(
      () => [
        props.value,
        props.allowType,
        props.allowImport,
        readonly(),
        props.inkColor,
        props.strokeWidth,
      ],
      () => {
        reset()
        mode.value = 'draw'
      },
    )
    const check = (value: unknown) =>
      value
        ? png(value)
          ? ''
          : labels.value.error
        : ready.value || busy.value || active !== undefined
          ? labels.value.pending
          : ''
    let subscription: number
    onMounted(() => {
      const target = field.value
      if (!target?.setValidator) return
      const existing = target.validator
      target.setValidator([
        ...(Array.isArray(existing) ? existing : existing ? [existing] : []),
        check,
      ])
      subscription = target.form.subscribe(({ type, payload }) => {
        if (
          type === LifeCycleTypes.ON_FORM_RESET ||
          (type === LifeCycleTypes.ON_FIELD_RESET && payload === target)
        )
          reset()
      })
    })
    onBeforeUnmount(() => {
      revision++
      const target = field.value
      if (subscription != null) target.form.unsubscribe(subscription)
      if (Array.isArray(target?.validator))
        target.setValidator(target.validator.filter((rule) => rule !== check))
    })
    function context() {
      const ctx = canvas.value.getContext('2d', { willReadFrequently: true })
      if (!ctx) throw new Error('Canvas')
      ctx.strokeStyle = ctx.fillStyle = /^#[\da-f]{6}$/i.test(props.inkColor)
        ? props.inkColor
        : '#172554'
      ctx.lineWidth = Math.max(1, Math.min(12, props.strokeWidth || 3))
      ctx.lineJoin = ctx.lineCap = 'round'
      return ctx
    }
    function line(ctx: CanvasRenderingContext2D, a: Point, b: Point) {
      ctx.beginPath()
      ctx.moveTo(...a)
      ctx.lineTo(...b)
      ctx.stroke()
    }
    function redraw() {
      const ctx = context()
      ctx.clearRect(0, 0, width, height)
      for (const stroke of strokes)
        for (let i = 1; i < stroke.length; i++)
          line(ctx, stroke[i - 1], stroke[i])
      ready.value = strokes.length > 0
      failed.value = false
    }
    function point(e: PointerEvent): Point {
      const rect = canvas.value.getBoundingClientRect()
      return [
        ((e.clientX - rect.left) * width) / rect.width,
        ((e.clientY - rect.top) * height) / rect.height,
      ]
    }
    function start(e: PointerEvent) {
      if (
        !editable() ||
        mode.value !== 'draw' ||
        active !== undefined ||
        e.button !== 0
      )
        return
      canvas.value.setPointerCapture?.(e.pointerId)
      active = e.pointerId
      strokes.push([point(e)])
      failed.value = false
    }
    function move(e: PointerEvent) {
      if (active === undefined || active !== e.pointerId) return
      const stroke = strokes[strokes.length - 1]
      const last = stroke[stroke.length - 1]
      const next = point(e)
      if (last[0] === next[0] && last[1] === next[1]) return
      line(context(), last, next)
      stroke.push(next)
    }
    function end(e: PointerEvent) {
      if (active === undefined || active !== e.pointerId) return
      if (e.type === 'pointerup') move(e)
      active = undefined
      if (e.type !== 'pointerup' || strokes[strokes.length - 1].length < 2)
        strokes.pop()
      redraw()
    }
    function typeName(e: Event) {
      text.value = (e.target as HTMLInputElement).value
      const ctx = context()
      ctx.clearRect(0, 0, width, height)
      ctx.font = 'italic 118px Georgia, serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text.value.trim(), width / 2, height / 2, width - 60)
      ready.value = !!text.value.trim()
      failed.value = false
    }
    async function upload(e: Event) {
      const input = e.target as HTMLInputElement
      const file = input.files?.[0]
      input.value = ''
      if (!file || !editable() || mode.value !== 'import') return
      reset()
      const current = revision
      busy.value = true
      let image: ImageBitmap
      try {
        if (
          !['image/png', 'image/jpeg'].includes(file.type) ||
          file.size > 5000000
        )
          throw new Error('File')
        const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
        const header =
          file.type === 'image/png'
            ? [137, 80, 78, 71, 13, 10, 26, 10]
            : [255, 216, 255]
        if (header.some((byte, i) => bytes[i] !== byte))
          throw new Error('Image')
        if (current !== revision) return
        image = await createImageBitmap(file)
        if (current !== revision || !editable()) return
        const scale = Math.min(width / image.width, height / image.height)
        const w = image.width * scale,
          h = image.height * scale
        context().drawImage(image, (width - w) / 2, (height - h) / 2, w, h)
        ready.value = true
      } catch {
        if (current === revision) failed.value = true
      } finally {
        image?.close()
        if (current === revision) busy.value = false
      }
    }
    function confirm() {
      if (!editable() || !ready.value || active !== undefined) return
      try {
        const pixels = context().getImageData(0, 0, width, height).data
        let ink = 0
        for (let i = 0; i < pixels.length; i += 4) {
          if (
            pixels[i + 3] > 32 &&
            Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) < 235
          )
            ink++
          if (ink >= 12) break
        }
        if (ink < 12) throw new Error('Blank')
        const result = canvas.value.toDataURL('image/png')
        if (!png(result)) throw new Error('PNG')
        emit('change', result)
      } catch {
        failed.value = true
      }
    }
    const button = (
      label: string,
      action: () => void,
      disabled = false,
      selected?: boolean,
    ) =>
      h(
        'button',
        {
          type: 'button',
          class:
            'rounded border px-3 py-1 text-sm aria-pressed:bg-muted disabled:opacity-50',
          disabled,
          'aria-pressed': selected,
          onClick: action,
        },
        label,
      )
    const tab = (option: Mode, label: string) =>
      button(
        label,
        () => {
          if (option === mode.value) return
          reset()
          mode.value = option
        },
        false,
        mode.value === option,
      )
    return () => {
      const {
        draw,
        type,
        choose,
        undo,
        clear,
        apply,
        download,
        locked,
        prompt,
        placeholder,
        accept,
        error,
        empty,
      } = labels.value
      const name = String(attrs['aria-label'] || prompt)
      const valid = png(props.value)
      const bar = 'flex flex-wrap items-center gap-2'
      return h(
        'div',
        {
          ...attrs,
          role: 'group',
          'aria-label': name,
          class: ['space-y-2', attrs.class],
        },
        props.value
          ? [
              valid
                ? h('img', {
                    src: props.value,
                    alt: name,
                    class: 'max-h-52 max-w-full rounded border bg-white',
                  })
                : h('span', { role: 'alert' }, error),
              h('div', { class: bar }, [
                props.lockOnConfirm &&
                  valid &&
                  h('span', { role: 'status' }, locked),
                !readonly() &&
                  (!props.lockOnConfirm || !valid) &&
                  button(clear, () => emit('change', '')),
                props.allowExport &&
                  !props.disabled &&
                  valid &&
                  h(
                    'a',
                    {
                      href: props.value,
                      download: 'signature.png',
                      class: 'underline',
                    },
                    download,
                  ),
              ]),
            ]
          : readonly()
            ? [h('span', empty)]
            : [
                (props.allowType || props.allowImport) &&
                  h('div', { class: bar }, [
                    tab('draw', draw),
                    props.allowType && tab('type', type),
                    props.allowImport && tab('import', choose),
                  ]),
                mode.value === 'type' &&
                  h('input', {
                    type: 'text',
                    value: text.value,
                    placeholder,
                    'aria-label': placeholder,
                    maxlength: 100,
                    class: 'w-full rounded border bg-background p-2',
                    onInput: typeName,
                    onKeydown: (event: KeyboardEvent) => {
                      if (event.key === 'Enter' && !event.isComposing) {
                        event.preventDefault()
                        confirm()
                      }
                    },
                  }),
                mode.value === 'import' &&
                  h(
                    'label',
                    {
                      class:
                        'inline-flex cursor-pointer rounded border px-2 py-1 focus-within:ring-2',
                    },
                    [
                      accept,
                      h('input', {
                        type: 'file',
                        accept: 'image/png,image/jpeg',
                        class: 'sr-only',
                        onChange: upload,
                      }),
                    ],
                  ),
                h('canvas', {
                  ref: canvas,
                  width,
                  height,
                  'aria-label': prompt,
                  'aria-busy': busy.value,
                  class: [
                    'block w-full max-w-[900px] rounded border bg-white',
                    mode.value === 'draw' ? 'touch-none cursor-crosshair' : '',
                  ],
                  onPointerdown: start,
                  onPointermove: move,
                  onPointerup: end,
                  onPointercancel: end,
                  onLostpointercapture: end,
                }),
                failed.value &&
                  h(
                    'span',
                    { role: 'alert', class: 'text-destructive' },
                    error,
                  ),
                h('div', { class: bar }, [
                  mode.value === 'draw' &&
                    button(
                      undo,
                      () => {
                        if (active === undefined) {
                          strokes.pop()
                          redraw()
                        }
                      },
                      !ready.value,
                    ),
                  button(
                    clear,
                    reset,
                    !ready.value && !busy.value && !failed.value,
                  ),
                  button(apply, confirm, !ready.value || busy.value),
                ]),
              ],
      )
    }
  },
})
export const Signature = connect(
  SignatureControl,
  labelFromField,
  mapProps((_, field) => ({ readPretty: field.pattern === 'readPretty' })),
)
