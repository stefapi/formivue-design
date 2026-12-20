import {
  type VNode,
  type Ref,
  h,
  onUnmounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { IconWidget } from '@formivue-design/vue'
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
  picker: (
    model: DocumentProject,
    running: boolean,
    open: () => void,
    close: () => void,
  ) => VNode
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
  function picker(
    model: DocumentProject,
    running: boolean,
    open: () => void,
    close: () => void,
  ) {
    const sources = model.previewSources.value
    const selected = active.value
    const current = selected?.id ?? 'canvas'
    const action = running
      ? message([
          'Exit preview',
          'Quitter l’aperçu',
          'Salir de la vista previa',
        ])
      : message(['Preview', 'Prévisualiser', 'Vista previa'])
    const hint = message([
      'Choose a version to open the form preview without changing the designer.',
      'Choisissez une version pour ouvrir son aperçu sans modifier le formulaire du designer.',
      'Elige una versión para abrir la vista previa sin cambiar el formulario del diseñador.',
    ])
    const refresh = message([
      'Reload this source',
      'Actualiser cette source',
      'Actualizar este origen',
    ])
    const available = sources.some((item) => item.id === current)
    function show(id: string) {
      try {
        if (id === 'canvas') canvas()
        else {
          const source = sources.find((item) => item.id === id)
          if (!source) return
          const documents = source.read()
          preview.replace(documents)
          select({ id, kind: source.kind, name: source.name }, documents)
        }
        open()
      } catch (cause) {
        error.value = documentError(cause)
      }
    }
    const group = (kind: Source['kind'], label: string) => {
      const entries = sources.filter((item) => item.kind === kind)
      return entries.length
        ? h(
            'optgroup',
            { label, key: kind },
            entries.map((item) =>
              h('option', { key: item.id, value: item.id }, title(item)),
            ),
          )
        : null
    }
    return h(
      'div',
      {
        class: 'studio-preview-source',
        'data-source': selected?.kind ?? 'canvas',
        'data-running': running,
      },
      [
        h(
          'button',
          {
            type: 'button',
            class: 'studio-preview-toggle',
            'aria-label': action,
            title: running
              ? message([
                  'Return to the designer',
                  'Retour au designer',
                  'Volver al diseñador',
                ])
              : action + ' · ' + sourceLabel(),
            onClick: () => {
              error.value = ''
              if (running) close()
              else open()
            },
          },
          [
            h(IconWidget, {
              infer: running ? 'Close' : 'Play',
              'aria-hidden': true,
            }),
            action,
          ],
        ),
        h('label', [
          h(
            'span',
            running
              ? message([
                  'Now previewing',
                  'Aperçu en cours',
                  'Vista previa activa',
                ])
              : message([
                  'Version to preview',
                  'Version à tester',
                  'Versión para probar',
                ]),
          ),
          h(
            'select',
            {
              title: sourceLabel() + ' — ' + hint,
              value: current,
              onChange: (event: Event) => {
                const input = event.target as HTMLSelectElement
                show(input.value)
                input.value = active.value?.id ?? 'canvas'
              },
            },
            [
              h('option', { value: 'canvas' }, message(labels.canvas)),
              group(
                'variant',
                message([
                  'Saved variants',
                  'Variantes enregistrées',
                  'Variantes guardadas',
                ]),
              ),
              group(
                'draft',
                message([
                  'Unpublished drafts',
                  'Brouillons non publiés',
                  'Borradores sin publicar',
                ]),
              ),
              group(
                'base',
                message([
                  'Original project files',
                  'Fichiers du projet',
                  'Archivos del proyecto',
                ]),
              ),
              group(
                'applied',
                message([
                  'Last applied version',
                  'Dernière version appliquée',
                  'Última versión aplicada',
                ]),
              ),
              selected &&
                !available &&
                h(
                  'option',
                  { value: current, disabled: true },
                  title(selected),
                ),
            ],
          ),
        ]),
        selected &&
          available &&
          h(
            'button',
            {
              type: 'button',
              class: 'studio-preview-refresh',
              title: refresh,
              'aria-label': refresh,
              onClick: () => show(current),
            },
            '↻',
          ),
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
