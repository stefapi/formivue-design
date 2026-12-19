// @formivue-design/vue-ui — composite — Upload / UploadDragger (maison, V3 backlog
// levé) : input file natif. Valeur = liste de fichiers au format antd
// (`{ uid, name, size, type, status, percent, url, response }`).
// Avec `action` : envoi XHR (multipart, `name`, `data`, `headers`,
// `withCredentials`, `method`) avec progression ; sans `action` : fichier
// gardé localement (URL blob) — utile en conception / aperçu.
// `listType` : text | picture | picture-card. `maxCount` garde les N derniers.
// a11y : déclencheur bouton natif, zone de dépôt focusable (Entrée/Espace
// ouvre le sélecteur), liste de fichiers avec boutons « Remove » nommés.
import {
  defineComponent,
  h,
  ref,
  watch,
  onBeforeUnmount,
  type PropType,
} from 'vue'
import {
  CloudUpload,
  FileText,
  Loader2,
  Paperclip,
  Plus,
  Trash2,
  Upload as UploadIcon,
} from '@lucide/vue'
import { UiButton } from '../ui/button'
import { cn } from '../lib/utils'
import { useHttpTransport } from '../http'

export type UploadStatus = 'uploading' | 'done' | 'error' | 'removed'

export interface IUploadFile {
  uid: string
  name: string
  size?: number
  type?: string
  status?: UploadStatus
  percent?: number
  url?: string
  response?: any
  error?: string
}

let uidSeed = 0
const createUid = () => `dn-upload-${Date.now()}-${++uidSeed}`

const isImage = (file: IUploadFile) =>
  /^image\//.test(file.type ?? '') ||
  /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(file.url ?? file.name)

const uploadProps = {
  value: { type: Array as PropType<IUploadFile[]>, default: undefined },
  onChange: {
    type: Function as PropType<(files: IUploadFile[]) => void>,
    default: undefined,
  },
  action: { type: String, default: undefined },
  method: { type: String, default: 'POST' },
  name: { type: String, default: 'file' },
  data: { type: Object as PropType<Record<string, any>>, default: undefined },
  headers: {
    type: Object as PropType<Record<string, string>>,
    default: undefined,
  },
  withCredentials: { type: Boolean, default: false },
  accept: { type: String, default: undefined },
  multiple: { type: Boolean, default: false },
  directory: { type: Boolean, default: false },
  maxCount: { type: Number, default: undefined },
  listType: {
    type: String as PropType<'text' | 'picture' | 'picture-card'>,
    default: 'text',
  },
  reorderable: Boolean,
  gallery: Boolean,
  fileLabels: Object as PropType<
    Partial<
      Record<'preview' | 'close' | 'earlier' | 'later' | 'remove', string>
    >
  >,
  showUploadList: { type: Boolean, default: true },
  textContent: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
}

// logique commune : file d'envoi, mises à jour immuables de la liste
const useUploader = (props: any, emit: (e: 'update:value', v: any) => void) => {
  const transport = useHttpTransport()
  const input = ref<HTMLInputElement>()
  // la liste vivante (les XHR la modifient après le premier rendu)
  let files: IUploadFile[] = []
  const requests = new Map<string, XMLHttpRequest>()
  const localUrls = new Map<string, string>()
  function release(uid: string) {
    const xhr = requests.get(uid)
    requests.delete(uid)
    xhr?.abort?.()
    const url = localUrls.get(uid)
    if (url) URL.revokeObjectURL(url)
    localUrls.delete(uid)
  }
  watch(
    () => props.value?.map((file: IUploadFile) => file.uid),
    (ids) => {
      files = [...(props.value ?? [])]
      for (const uid of localUrls.keys()) if (!ids?.includes(uid)) release(uid)
    },
  )
  onBeforeUnmount(() => {
    if (!requests.size) return
    const interrupted = files.map((file) =>
      requests.has(file.uid)
        ? {
            ...file,
            status: 'error' as const,
            error: 'Upload interrupted',
            url: undefined,
          }
        : file,
    )
    for (const uid of requests.keys()) release(uid)
    commit(interrupted)
  })

  const sync = () => {
    files = [...(props.value ?? [])]
  }
  const commit = (next: IUploadFile[]) => {
    files = next
    emit('update:value', next)
    props.onChange?.(next)
  }
  const patch = (uid: string, changes: Partial<IUploadFile>) => {
    if (!requests.has(uid)) return
    if (changes.status) {
      requests.delete(uid)
      if (changes.url && changes.url !== localUrls.get(uid)) release(uid)
    }
    commit(
      files.map((file) => (file.uid === uid ? { ...file, ...changes } : file)),
    )
  }

  const send = (entry: IUploadFile, raw: File) => {
    const xhr = new (transport?.XMLHttpRequest ?? XMLHttpRequest)()
    requests.set(entry.uid, xhr)
    const form = new FormData()
    Object.entries(props.data ?? {}).forEach(([key, val]) =>
      form.append(key, val as any),
    )
    form.append(props.name, raw)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        patch(entry.uid, { percent: Math.round((e.loaded / e.total) * 100) })
    }
    xhr.onload = () => {
      let response: any = xhr.responseText
      try {
        response = JSON.parse(xhr.responseText)
      } catch {
        // réponse texte conservée telle quelle
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        patch(entry.uid, {
          status: 'done',
          percent: 100,
          response,
          url: response?.url ?? entry.url,
        })
      } else {
        patch(entry.uid, {
          status: 'error',
          response,
          error: `${xhr.status} ${xhr.statusText}`.trim(),
        })
      }
    }
    xhr.onabort =
      xhr.ontimeout =
      xhr.onerror =
        () => patch(entry.uid, { status: 'error', error: 'Network error' })
    xhr.open(props.method || 'POST', props.action, true)
    xhr.withCredentials = !!props.withCredentials
    Object.entries(props.headers ?? {}).forEach(([key, val]) =>
      xhr.setRequestHeader(key, val as string),
    )
    xhr.send(form)
  }

  const addFiles = (list: FileList | File[] | null | undefined) => {
    if (!list?.length || props.disabled) return
    sync()
    const accepted = props.multiple ? Array.from(list) : [list[0]]
    const entries = accepted.map<IUploadFile>((raw) => ({
      // Retain the local file across progress updates, outside the JSON document.
      [Symbol.for('formivue.upload.file')]: raw,
      uid: createUid(),
      name: raw.name,
      size: raw.size,
      type: raw.type,
      status: props.action ? 'uploading' : 'done',
      percent: props.action ? 0 : 100,
      url: URL.createObjectURL(raw),
    }))
    let next = props.multiple ? [...files, ...entries] : entries
    if (props.maxCount) next = next.slice(-props.maxCount)
    for (const entry of entries) localUrls.set(entry.uid, entry.url!)
    for (const uid of localUrls.keys())
      if (!next.some((file) => file.uid === uid)) release(uid)
    commit(next)
    if (props.action)
      entries.forEach((entry, i) => {
        if (!localUrls.has(entry.uid)) return
        try {
          send(entry, accepted[i])
        } catch {
          patch(entry.uid, { status: 'error', error: 'Upload failed' })
        }
      })
  }

  const remove = (uid: string) => {
    sync()
    const target = files.find((file) => file.uid === uid)
    if (localUrls.has(uid)) release(uid)
    else if (target?.url?.startsWith('blob:')) URL.revokeObjectURL(target.url)
    commit(files.filter((file) => file.uid !== uid))
  }

  const openDialog = () => {
    if (!props.disabled) input.value?.click()
  }

  const renderInput = () =>
    h('input', {
      ref: input,
      type: 'file',
      class: 'hidden',
      disabled: props.disabled,
      tabindex: -1,
      'aria-hidden': 'true',
      accept: props.accept,
      multiple: props.multiple,
      ...(props.directory ? { webkitdirectory: '', directory: '' } : {}),
      onChange: (e: Event) => {
        const target = e.target as HTMLInputElement
        if (!props.disabled && target.files?.length) {
          if (props.manual) props.onSelectFiles?.(Array.from(target.files))
          else addFiles(target.files)
        }
        target.value = ''
      },
    })

  function move(uid: string, offset: number) {
    if (props.disabled) return
    sync()
    const index = files.findIndex((file) => file.uid === uid)
    const to = index + offset
    if (index < 0 || to < 0 || to >= files.length) return
    files.splice(to, 0, ...files.splice(index, 1))
    commit(files)
  }
  return { addFiles, remove, openDialog, renderInput, move }
}

const renderFileList = (
  props: any,
  remove: (uid: string) => void,
  move: (uid: string, offset: number) => void,
  trigger?: any,
) => {
  const files: IUploadFile[] = props.value ?? []
  const labels = {
    preview: 'Preview',
    close: 'Close',
    earlier: 'Move earlier',
    later: 'Move later',
    remove: 'Remove',
    ...props.fileLabels,
  }
  function controls(file: IUploadFile, index: number) {
    const preview = props.gallery && file.url && isImage(file)
    if (!preview && (!props.reorderable || props.disabled)) return null
    return h(
      'div',
      {
        class: cn(
          'flex gap-1 rounded bg-background/90 text-sm',
          props.listType === 'picture-card' && 'absolute bottom-1',
        ),
      },
      [
        preview
          ? h(
              'button',
              {
                type: 'button',
                'aria-label': labels.preview + ' ' + file.name,
                onClick: (event: MouseEvent) =>
                  (event.currentTarget as HTMLElement).parentElement
                    ?.querySelector('dialog')
                    ?.showModal(),
              },
              '⤢',
            )
          : null,
        preview
          ? h(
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
                    'aria-label': labels.close,
                    onClick: (event: MouseEvent) =>
                      (event.currentTarget as HTMLElement)
                        .closest('dialog')
                        ?.close(),
                  },
                  '×',
                ),
                h('img', {
                  src: file.url,
                  alt: file.name,
                  class: 'max-h-[75vh] max-w-full object-contain',
                }),
                h('p', file.name),
              ],
            )
          : null,
        ...(props.reorderable && !props.disabled
          ? [-1, 1].map((offset) =>
              h(
                'button',
                {
                  type: 'button',
                  class: 'px-1 disabled:opacity-30',
                  disabled:
                    index + offset < 0 || index + offset >= files.length,
                  'aria-label':
                    (offset < 0 ? labels.earlier : labels.later) +
                    ' ' +
                    file.name,
                  onClick: () => move(file.uid, offset),
                },
                offset < 0 ? '←' : '→',
              ),
            )
          : []),
      ],
    )
  }
  if (props.listType === 'picture-card') {
    return h('ul', { class: 'flex flex-wrap gap-2' }, [
      ...files.map((file, index) =>
        h(
          'li',
          {
            key: file.uid,
            class: cn(
              'group/file relative flex size-24 items-center justify-center overflow-hidden rounded-md border border-input p-1',
              file.status === 'error' && 'border-destructive',
            ),
            title: file.error ?? file.name,
          },
          [
            isImage(file) && file.url
              ? h('img', {
                  src: file.url,
                  alt: file.name,
                  class: 'size-full rounded-sm object-cover',
                })
              : h(
                  'span',
                  {
                    class:
                      'flex flex-col items-center gap-1 text-center text-xs text-muted-foreground',
                  },
                  [
                    h(FileText, { class: 'size-6' }),
                    h('span', { class: 'line-clamp-2 break-all' }, file.name),
                  ],
                ),
            file.status === 'uploading'
              ? h(
                  'span',
                  {
                    class:
                      'absolute inset-0 flex items-center justify-center bg-background/70 text-xs',
                  },
                  `${file.percent ?? 0}%`,
                )
              : null,
            controls(file, index),
            props.disabled
              ? null
              : h(
                  UiButton,
                  {
                    variant: 'secondary',
                    size: 'icon-xs',
                    'aria-label': labels.remove + ' ' + file.name,
                    class:
                      'absolute right-1 top-1 hidden shadow-xs group-hover/file:inline-flex hover:text-destructive focus-visible:inline-flex',
                    onClick: () => remove(file.uid),
                  },
                  { default: () => h(Trash2) },
                ),
          ],
        ),
      ),
      trigger,
    ])
  }
  if (!props.showUploadList || !files.length) return null
  return h(
    'ul',
    {
      class: props.gallery
        ? 'mt-2 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-2'
        : 'mt-2 flex flex-col gap-1',
    },
    files.map((file, index) =>
      h(
        'li',
        {
          key: file.uid,
          class: cn(
            'group/file flex items-center gap-2 rounded-sm px-1.5 py-1 text-sm hover:bg-accent',
            props.listType === 'picture' && 'border border-input p-1.5',
            file.status === 'error' && 'text-destructive',
          ),
          title: file.error,
        },
        [
          props.gallery || props.listType === 'picture'
            ? isImage(file) && file.url
              ? h('img', {
                  src: file.url,
                  alt: '',
                  class: 'size-10 shrink-0 rounded-sm object-cover',
                })
              : h(FileText, { class: 'size-10 shrink-0 p-2 opacity-60' })
            : file.status === 'uploading'
              ? h(Loader2, { class: 'size-3.5 shrink-0 animate-spin' })
              : h(Paperclip, { class: 'size-3.5 shrink-0 opacity-60' }),
          h('span', { class: 'flex min-w-0 flex-1 flex-col' }, [
            file.url && file.status !== 'error'
              ? h(
                  'a',
                  {
                    href: file.url,
                    download: file.url.startsWith('blob:')
                      ? file.name
                      : undefined,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    class: 'truncate hover:text-primary',
                  },
                  file.name,
                )
              : h('span', { class: 'truncate' }, file.name),
            file.status === 'uploading'
              ? h('span', { class: 'mt-1 h-0.5 w-full rounded bg-muted' }, [
                  h('span', {
                    class: 'block h-full rounded bg-primary transition-all',
                    style: { width: `${file.percent ?? 0}%` },
                  }),
                ])
              : null,
          ]),
          controls(file, index),
          props.disabled
            ? null
            : h(
                UiButton,
                {
                  variant: 'ghost',
                  size: 'icon-xs',
                  'aria-label': labels.remove + ' ' + file.name,
                  class:
                    'text-muted-foreground opacity-0 group-hover/file:opacity-100 hover:text-destructive focus-visible:opacity-100',
                  onClick: () => remove(file.uid),
                },
                { default: () => h(Trash2) },
              ),
        ],
      ),
    ),
  )
}

export const Upload = defineComponent({
  name: 'DUpload',
  inheritAttrs: false,
  props: {
    ...uploadProps,
    manual: Boolean,
    onSelectFiles: Function as PropType<(files: File[]) => void>,
    showPicker: { type: Boolean, default: true },
  },
  emits: ['update:value'],
  setup(props, { attrs, emit, slots, expose }) {
    const { addFiles, remove, openDialog, renderInput, move } = useUploader(
      props,
      emit,
    )
    expose({ addFiles })
    return () => {
      const text = props.textContent ?? 'Upload'
      const reachedMax =
        !!props.maxCount && (props.value?.length ?? 0) >= props.maxCount
      const trigger = !props.showPicker
        ? null
        : props.listType === 'picture-card'
          ? reachedMax && props.multiple
            ? null
            : h(
                UiButton,
                {
                  variant: 'outline',
                  disabled: props.disabled,
                  // carte de dépôt : Button outline en pointillés
                  class:
                    'size-24 flex-col gap-1 border-dashed bg-muted/40 text-xs font-normal text-muted-foreground hover:border-primary hover:text-primary',
                  onClick: openDialog,
                },
                {
                  default: () =>
                    slots.default?.() ?? [
                      h(Plus, { class: 'size-5' }),
                      h('span', {}, text),
                    ],
                },
              )
          : h(
              UiButton,
              {
                variant: 'outline',
                size: 'sm',
                disabled: props.disabled,
                onClick: openDialog,
              },
              {
                default: () =>
                  slots.default?.() ?? [h(UploadIcon), h('span', {}, text)],
              },
            )
      return h(
        'div',
        {
          ...attrs,
          'data-slot': 'upload',
          class: cn('w-full', attrs.class as string),
        },
        [
          props.showPicker && renderInput(),
          props.listType === 'picture-card'
            ? renderFileList(props, remove, move, trigger)
            : [trigger, renderFileList(props, remove, move)],
        ],
      )
    }
  },
})

export const UploadDragger = defineComponent({
  name: 'DUploadDragger',
  inheritAttrs: false,
  props: uploadProps,
  emits: ['update:value'],
  setup(props, { attrs, emit, slots }) {
    const { addFiles, remove, openDialog, renderInput, move } = useUploader(
      props,
      emit,
    )
    const over = ref(false)
    return () =>
      h(
        'div',
        {
          ...attrs,
          'data-slot': 'upload',
          class: cn('w-full', attrs.class as string),
        },
        [
          renderInput(),
          h(
            'div',
            {
              role: 'button',
              tabindex: props.disabled ? -1 : 0,
              'aria-disabled': props.disabled || undefined,
              'aria-label': props.textContent ?? 'Upload',
              class: cn(
                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/40 px-4 py-6 text-center transition-colors outline-none',
                'hover:border-primary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/50',
                over.value && 'border-primary bg-primary/5',
                props.disabled && 'pointer-events-none opacity-50',
              ),
              onClick: openDialog,
              onKeydown: (e: KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openDialog()
                }
              },
              onDragover: (e: DragEvent) => {
                e.preventDefault()
                over.value = true
              },
              onDragleave: () => (over.value = false),
              onDrop: (e: DragEvent) => {
                e.preventDefault()
                over.value = false
                addFiles(e.dataTransfer?.files)
              },
            },
            slots.default?.() ?? [
              h(CloudUpload, { class: 'size-10 text-primary' }),
              h(
                'p',
                { class: 'text-sm text-foreground' },
                props.textContent ??
                  'Click or drag file to this area to upload',
              ),
            ],
          ),
          renderFileList(props, remove, move),
        ],
      )
  },
})
