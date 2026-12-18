import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue'
import { LifeCycleTypes, type Field } from '@formivue/core'
import { connect, mapProps, useField } from '@formivue/vue'
import { Upload, type IUploadFile } from '@formivue-design/vue-ui'
import { ImageCrop } from './ImageCrop'
import { labelFromField } from './fields'

const messages = {
  en: {
    preview: 'Preview',
    close: 'Close',
    choose: 'Choose files',
    review: 'Review before adding',
    send: 'Upload',
    add: 'Add files',
    discard: 'Discard all',
    remove: 'Remove',
    crop: 'Crop',
    restore: 'Restore original',
    earlier: 'Move earlier',
    later: 'Move later',
    invalid: 'Unsupported file type or size',
    limit: 'Too many files',
    pending: 'Confirm or discard the selection',
    uploading: 'Upload in progress',
    error: 'Upload failed',
    empty: 'No files',
  },
  fr: {
    preview: 'Aperçu',
    close: 'Fermer',
    choose: 'Choisir des fichiers',
    review: 'Vérifier la sélection',
    send: 'Envoyer',
    add: 'Ajouter les fichiers',
    discard: 'Tout annuler',
    remove: 'Retirer',
    crop: 'Recadrer',
    restore: 'Restaurer l’original',
    earlier: 'Avancer',
    later: 'Reculer',
    invalid: 'Format ou taille de fichier non autorisé',
    limit: 'Trop de fichiers',
    pending: 'Validez ou annulez la sélection',
    uploading: 'Envoi en cours',
    error: 'Échec de l’envoi',
    empty: 'Aucun fichier',
  },
  es: {
    preview: 'Vista previa',
    close: 'Cerrar',
    choose: 'Elegir archivos',
    review: 'Revisar la selección',
    send: 'Enviar',
    add: 'Añadir archivos',
    discard: 'Descartar todo',
    remove: 'Quitar',
    crop: 'Recortar',
    restore: 'Restaurar original',
    earlier: 'Adelantar',
    later: 'Retrasar',
    invalid: 'Tipo o tamaño de archivo no permitido',
    limit: 'Demasiados archivos',
    pending: 'Confirme o descarte la selección',
    uploading: 'Envío en curso',
    error: 'Error de envío',
    empty: 'Sin archivos',
  },
}

interface Draft {
  id: number
  original: File
  file: File
  url?: string
  text?: string
}
function accepts(file: File, accept: string) {
  if (!accept?.trim()) return true
  return accept
    .toLowerCase()
    .split(',')
    .some((token) => {
      const rule = token.trim()
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule)
      return rule.endsWith('/*')
        ? file.type.startsWith(rule.slice(0, -1))
        : !!rule && file.type === rule
    })
}
const button = (
  text: string,
  click: () => void,
  disabled = false,
  label = text,
) =>
  h(
    'button',
    {
      type: 'button',
      class: 'rounded border px-2 py-1 text-sm disabled:opacity-40',
      disabled,
      'aria-label': label,
      onClick: click,
    },
    text,
  )
const Control = defineComponent({
  name: 'MediaUpload',
  inheritAttrs: false,
  props: {
    value: { type: Array as PropType<IUploadFile[]>, default: () => [] },
    action: String,
    method: { type: String, default: 'POST' },
    name: { type: String, default: 'file' },
    accept: String,
    headers: Object,
    data: Object,
    withCredentials: Boolean,
    multiple: { type: Boolean, default: true },
    gallery: { type: Boolean, default: true },
    reorderable: { type: Boolean, default: true },
    crop: { type: Boolean, default: true },
    aspectRatio: Number,
    maxCount: Number,
    maxSize: Number,
    disabled: Boolean,
    readOnly: Boolean,
    readPretty: Boolean,
    canvasPreview: Boolean,
    locale: String,
  },
  emits: ['change'],
  setup(props, { attrs, emit }) {
    const field = useField<Field>()
    const uploader = ref<{ addFiles: (files: File[]) => void }>()
    const drafts = ref<Draft[]>([])
    const editing = ref<number>()
    const error = ref('')
    let sequence = 0
    const language = computed(() =>
      props.locale?.startsWith('fr')
        ? 'fr'
        : props.locale?.startsWith('es')
          ? 'es'
          : 'en',
    )
    const labels = computed(() => messages[language.value])
    const locked = computed(
      () =>
        props.disabled ||
        props.readOnly ||
        props.readPretty ||
        props.canvasPreview,
    )
    const invalid = (file: File) =>
      !accepts(file, props.accept) ||
      (props.maxSize > 0 && file.size > props.maxSize * 1024 * 1024)
    const exceeds = (count: number) =>
      props.maxCount > 0 &&
      count + (props.multiple ? props.value?.length || 0 : 0) > props.maxCount
    function release(item: Draft) {
      if (item.url) URL.revokeObjectURL(item.url)
    }
    function discard() {
      drafts.value.forEach(release)
      drafts.value = []
      editing.value = undefined
      error.value = ''
    }
    watch(
      () => [
        locked.value,
        props.multiple,
        props.accept,
        props.action,
        props.crop,
        props.maxCount,
        props.maxSize,
      ],
      discard,
    )
    function select(files: File[]) {
      if (locked.value || !files.length) return
      const chosen = props.multiple ? files : files.slice(0, 1)
      if (exceeds(chosen.length + (props.multiple ? drafts.value.length : 0))) {
        error.value = labels.value.limit
        return
      }
      const bad = chosen.find(invalid)
      if (bad) {
        error.value = labels.value.invalid + ' — ' + bad.name
        return
      }
      if (!props.multiple) discard()
      error.value = ''
      for (const file of chosen) {
        const id = ++sequence
        const image = /^image\/(png|jpeg|webp|gif|avif|bmp)$/.test(file.type)
        drafts.value.push({
          id,
          file,
          original: file,
          url: image ? URL.createObjectURL(file) : undefined,
        })
        if (/^(text\/|application\/json)/.test(file.type)) {
          const sample = file.slice(0, 4096)
          if (sample.text)
            void sample
              .text()
              .then((text) => {
                const item = drafts.value.find((d) => d.id === id)
                if (item) item.text = text
              })
              .catch(() => {})
        }
      }
    }
    function replace(item: Draft, file: File) {
      if (locked.value || !drafts.value.includes(item)) return
      if (invalid(file)) {
        error.value = labels.value.invalid + ' — ' + file.name
        return
      }
      const url = URL.createObjectURL(file)
      release(item)
      item.url = url
      item.file = file
      editing.value = undefined
      error.value = ''
    }
    function confirm() {
      if (
        locked.value ||
        !drafts.value.length ||
        editing.value != null ||
        !uploader.value
      )
        return
      if (exceeds(drafts.value.length)) {
        error.value = labels.value.limit
        return
      }
      const files = drafts.value.map((d) => d.file)
      discard()
      uploader.value.addFiles(files)
    }
    const check = (files: IUploadFile[]) => {
      if (drafts.value.length) return labels.value.pending
      if (files?.some((f) => f.status === 'uploading'))
        return labels.value.uploading
      if (files?.some((f) => f.status === 'error')) return labels.value.error
      return ''
    }
    let subscription: number
    onMounted(() => {
      const target = field.value
      if (!target?.setValidator || props.canvasPreview) return
      const rules = target.validator
      target.setValidator([
        ...(Array.isArray(rules) ? rules : rules ? [rules] : []),
        check,
      ])
      subscription = target.form.subscribe(({ type, payload }) => {
        if (
          type === LifeCycleTypes.ON_FORM_RESET ||
          (type === LifeCycleTypes.ON_FIELD_RESET && payload === target)
        )
          discard()
      })
    })
    onBeforeUnmount(() => {
      discard()
      const target = field.value
      if (subscription != null) target.form.unsubscribe(subscription)
      if (Array.isArray(target?.validator) && target.validator.includes(check))
        target.setValidator(target.validator.filter((rule) => rule !== check))
    })
    function card(item: Draft, index: number) {
      const t = labels.value
      const file = item.file
      const move = (delta: number) => {
        drafts.value.splice(index, 1)
        drafts.value.splice(index + delta, 0, item)
      }
      return h(
        'li',
        { key: item.id, class: 'min-w-0 space-y-2 rounded-md border p-2' },
        [
          item.url &&
            h('div', [
              h(
                'button',
                {
                  type: 'button',
                  class: 'block w-full cursor-zoom-in',
                  'aria-label': t.preview + ' ' + file.name,
                  onClick: (e: MouseEvent) =>
                    (e.currentTarget as HTMLElement).parentElement
                      ?.querySelector('dialog')
                      ?.showModal(),
                },
                [
                  h('img', {
                    src: item.url,
                    alt: file.name,
                    class: 'h-40 w-full rounded object-contain',
                  }),
                ],
              ),
              h(
                'dialog',
                {
                  'aria-label': file.name,
                  class:
                    'm-auto max-w-[90vw] rounded-lg bg-background p-3 backdrop:bg-black/60',
                },
                [
                  h(
                    'button',
                    {
                      type: 'button',
                      onClick: (e: MouseEvent) =>
                        (e.currentTarget as HTMLElement)
                          .closest('dialog')
                          ?.close(),
                    },
                    t.close,
                  ),
                  h('img', {
                    src: item.url,
                    alt: file.name,
                    class: 'max-h-[75vh] max-w-full object-contain',
                  }),
                ],
              ),
            ]),
          h('strong', { class: 'block break-all text-sm' }, file.name),
          h(
            'div',
            { class: 'text-xs text-muted-foreground' },
            [file.type, Math.ceil(file.size / 1024) + ' KiB']
              .filter(Boolean)
              .join(' · '),
          ),
          item.text &&
            h(
              'pre',
              {
                class:
                  'max-h-32 overflow-auto whitespace-pre-wrap break-words text-xs',
              },
              item.text,
            ),
          h('div', { class: 'flex flex-wrap gap-1' }, [
            props.crop &&
              /^image\/(png|jpeg|webp)$/.test(file.type) &&
              button(
                t.crop,
                () => (editing.value = item.id),
                false,
                t.crop + ' ' + file.name,
              ),
            file !== item.original &&
              button(t.restore, () => replace(item, item.original)),
            props.reorderable &&
              drafts.value.length > 1 &&
              button(
                '←',
                () => move(-1),
                index === 0,
                t.earlier + ' ' + file.name,
              ),
            props.reorderable &&
              drafts.value.length > 1 &&
              button(
                '→',
                () => move(1),
                index === drafts.value.length - 1,
                t.later + ' ' + file.name,
              ),
            button(
              t.remove,
              () => {
                release(item)
                drafts.value.splice(index, 1)
                error.value = ''
              },
              false,
              t.remove + ' ' + file.name,
            ),
          ]),
        ],
      )
    }
    return () => {
      const t = labels.value
      const selected = drafts.value.find((item) => item.id === editing.value)
      const editable = !locked.value
      return h('div', { ...attrs, class: ['space-y-3', attrs.class] }, [
        h(Upload, {
          ref: uploader,
          value: props.value,
          manual: true,
          onSelectFiles: select,
          onChange: (files: IUploadFile[]) => emit('change', files),
          textContent: t.choose,
          fileLabels: t,
          action: props.action,
          name: props.name,
          method: props.method,
          headers: props.headers,
          data: props.data,
          withCredentials: props.withCredentials,
          multiple: props.multiple,
          accept: props.accept,
          maxCount: props.maxCount,
          gallery: props.gallery,
          listType: props.gallery ? 'picture' : 'text',
          reorderable: props.reorderable,
          disabled: !editable,
          showPicker: props.canvasPreview || (editable && !selected),
        }),
        !editable &&
          !props.canvasPreview &&
          !props.value?.length &&
          h('span', t.empty),
        error.value &&
          h('div', { role: 'alert', class: 'text-destructive' }, error.value),
        editable &&
          drafts.value.length > 0 &&
          h('section', { 'aria-label': t.review, class: 'space-y-2' }, [
            h(
              'h3',
              { class: 'text-sm font-semibold' },
              t.review + ' (' + drafts.value.length + ')',
            ),
            selected
              ? h(ImageCrop, {
                  key: selected.url,
                  src: selected.url,
                  file: selected.file,
                  locale: language.value,
                  aspect: props.aspectRatio,
                  onApply: (file: File) => replace(selected, file),
                  onCancel: () => {
                    editing.value = undefined
                    error.value = ''
                  },
                })
              : h(
                  'ul',
                  {
                    class: props.gallery
                      ? 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-2'
                      : 'space-y-2',
                  },
                  drafts.value.map(card),
                ),
            !selected &&
              h('div', { class: 'flex flex-wrap gap-2' }, [
                button(t.discard, discard),
                h(
                  'button',
                  {
                    type: 'button',
                    class:
                      'rounded bg-primary px-3 py-1 text-primary-foreground',
                    onClick: confirm,
                  },
                  props.action ? t.send : t.add,
                ),
              ]),
          ]),
      ])
    }
  },
})
export const MediaUpload = connect(
  Control,
  labelFromField,
  mapProps((_, field) => ({ readPretty: field.pattern === 'readPretty' })),
)
