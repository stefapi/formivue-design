import {
  type VNode,
  type Ref,
  h,
  onUnmounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { reaction } from '@formivue/reactive'
import { isEqual } from '@formivue/shared'
import type { Engine } from '@formivue-design/core'
import {
  useDocumentPreview,
  type DocumentProject,
} from '@formivue-design/data-model'
import type {
  CompileFormDocumentOptions,
  FormDocuments,
} from '@formivue-design/formivue-transformer'
import { message } from '../../../shared/language'
import { documentError } from '../document-messages'

type Source = DocumentProject['previewSources']['value'][number]
const labels = {
  canvas: ['Designer', 'Designer', 'Diseñador'],
  base: ['Base JSON', 'JSON de base', 'JSON base'],
  variant: ['Variant', 'Variante', 'Variante'],
  draft: ['Draft', 'Brouillon', 'Borrador'],
  applied: ['Applied JSON', 'JSON appliqué', 'JSON aplicado'],
} as const
function title(source: Pick<Source, 'kind' | 'name'>) {
  return message(labels[source.kind]) + (source.name ? ' · ' + source.name : '')
}

// Project files are persistent. The choice to run a snapshot is session-local.
export function useStudioPreview(options: CompileFormDocumentOptions): {
  document: ReturnType<typeof useDocumentPreview>['document']
  apply: ReturnType<typeof useDocumentPreview>['apply']
  label: () => string
  canvas: () => void
  ui: Ref<FormDocuments['ui'] | undefined>
  revision: Ref<number>
  picker: (model: DocumentProject, open: () => void) => VNode
  connect: (engine: Engine) => () => void
} {
  const preview = useDocumentPreview(options)
  const active = shallowRef<Pick<Source, 'kind' | 'name' | 'id'>>()
  const ui = shallowRef<FormDocuments['ui']>()
  const error = ref('')
  const revision = ref(0)
  function select(source: typeof active.value, documents?: FormDocuments) {
    active.value = source
    ui.value = documents?.ui
    error.value = ''
    revision.value++
  }
  function canvas() {
    preview.clear()
    select(undefined)
  }
  function apply(documents: FormDocuments) {
    const conflicts = preview.apply(documents)
    select({ id: 'applied', kind: 'applied' }, documents)
    return conflicts
  }
  // Observe the canvas while a snapshot is active, or while the live preview
  // is mounted (including localized sessions compiled at mount time).
  function connect(engine: Engine) {
    const tree = engine.getCurrentTree()
    const stop = watch(
      active,
      (source, _, cleanup) => {
        cleanup(
          reaction(
            () =>
              source || engine.workbench.type === 'PREVIEW'
                ? tree.serialize()
                : undefined,
            (next, old) => {
              if (!old || !next) return
              if (source) canvas()
              else revision.value++
            },
            { equals: isEqual },
          ),
        )
      },
      { immediate: true, flush: 'sync' },
    )
    return stop
  }
  onUnmounted(preview.clear)
  function sourceLabel() {
    return active.value ? title(active.value) : message(labels.canvas)
  }
  function picker(model: DocumentProject, open: () => void) {
    const sources = model.previewSources.value
    const selected = active.value
    const current = selected?.id ?? 'canvas'
    const label = message([
      'Preview source',
      'Source de l’aperçu',
      'Origen de la vista previa',
    ])
    const canvasLabel = message(labels.canvas)
    return h(
      'div',
      {
        class: 'studio-preview-source',
        'data-source': selected?.kind ?? 'canvas',
      },
      [
        h('label', [
          h('span', message(['Preview', 'Aperçu', 'Vista previa'])),
          h(
            'select',
            {
              'aria-label': label,
              title: label + ' · ' + sourceLabel(),
              value: current,
              onChange: (event: Event) => {
                const input = event.target as HTMLSelectElement
                const id = input.value === 'refresh' ? current : input.value
                try {
                  if (id === 'canvas') canvas()
                  else {
                    const source = sources.find((item) => item.id === id)
                    if (!source) return
                    const documents = source.read()
                    preview.replace(documents)
                    select(
                      { id, kind: source.kind, name: source.name },
                      documents,
                    )
                  }
                  open()
                } catch (cause) {
                  error.value = documentError(cause)
                } finally {
                  input.value = active.value?.id ?? 'canvas'
                }
              },
            },
            [
              h('option', { value: 'canvas' }, canvasLabel),
              ...sources.map((source) =>
                h(
                  'option',
                  { key: source.id, value: source.id },
                  title(source),
                ),
              ),
              selected &&
                (sources.some((item) => item.id === current)
                  ? h(
                      'option',
                      { value: 'refresh' },
                      message([
                        'Reload this source',
                        'Actualiser cette source',
                        'Actualizar este origen',
                      ]),
                    )
                  : h(
                      'option',
                      { value: current, disabled: true },
                      title(selected),
                    )),
            ],
          ),
        ]),
        error.value &&
          h('div', { role: 'alert' }, [
            error.value,
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  error.value = ''
                },
                'aria-label': message(['Close', 'Fermer', 'Cerrar']),
              },
              '×',
            ),
          ]),
      ],
    )
  }
  return {
    document: preview.document,
    label: sourceLabel,
    apply,
    canvas,
    ui,
    revision,
    picker,
    connect,
  }
}
