import { nextTick, h, ref, shallowRef } from 'vue'
import type { TranslationRecord } from '@formivue-design/formivue-transformer'
import type { DocumentProject } from '../document-project'
import type { TranslationChange } from '../translation-batch'
import {
  parseTranslationCsv,
  stringifyTranslationCsv,
  translationRows,
  TranslationCsvError,
  type TranslationRow,
} from '../translation-csv'
import type { Message, createDocumentMessages } from './document-messages'
import { downloadText } from './download-json'

const reasons = {
  duplicate: ['Duplicate target', 'Cible en double', 'Destino duplicado'],
  missing: [
    'Unknown target or language',
    'Cible ou langue introuvable',
    'Destino o idioma desconocido',
  ],
  stale: [
    'Source or translation changed',
    'Source ou traduction modifiée',
    'Origen o traducción modificados',
  ],
  variant: ['Different variant', 'Variante différente', 'Variante distinta'],
  protected: [
    'Controlled property',
    'Propriété pilotée',
    'Propiedad controlada',
  ],
  action: ['Invalid action', 'Action invalide', 'Acción no válida'],
  invalid: [
    'Enter literal text or choose Inherit',
    'Saisissez un texte littéral ou choisissez Hériter',
    'Escriba texto literal o seleccione Heredar',
  ],
  header: [
    'Invalid CSV header',
    'En-tête CSV invalide',
    'Cabecera CSV no válida',
  ],
  columns: [
    'Invalid number of columns',
    'Nombre de colonnes invalide',
    'Número de columnas no válido',
  ],
  quotes: [
    'Invalid CSV quotes',
    'Guillemets CSV invalides',
    'Comillas CSV no válidas',
  ],
  empty: ['Empty CSV', 'CSV vide', 'CSV vacío'],
} satisfies Record<string, Message>

const modes = {
  '': ['Automatic', 'Automatique', 'Automático'],
  override: ['Translate', 'Traduire', 'Traducir'],
  inherit: ['Inherit', 'Hériter', 'Heredar'],
  hide: ['Hide', 'Masquer', 'Ocultar'],
} satisfies Record<string, Message>
type Session = ReturnType<DocumentProject['beginTranslationBatch']>
type Review = ReturnType<Session['review']>
const control =
  'min-w-0 rounded-lg border bg-background px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-ring'
const pageSize = 25

export function useTranslationBatch(
  model: DocumentProject,
  filtered: () => readonly TranslationRecord[],
  { message: t, documentError }: ReturnType<typeof createDocumentMessages>,
) {
  const heading = ref<HTMLElement>()
  const editButton = ref<HTMLButtonElement>()
  const importButton = ref<HTMLButtonElement>()
  let imported = false
  function focusStep() {
    void nextTick(() => heading.value?.focus())
  }
  function finish() {
    reset()
    void nextTick(() => {
      const trigger =
        imported || editButton.value?.disabled ? importButton : editButton
      trigger.value?.focus()
    })
  }
  const input = ref<HTMLInputElement>()
  const rows = ref<TranslationRow[]>([])
  const session = shallowRef<Session>()
  const review = shallowRef<Review>()
  const error = ref('')
  const status = ref('')
  const page = ref(0)
  const common = ref('')
  const busy = ref(false)
  const active = () => !!session.value || busy.value
  const button = (
    label: string,
    click: () => void,
    disabled = false,
    primary = false,
    target?: typeof editButton,
  ) =>
    h(
      'button',
      {
        'data-batch-action': primary ? 'primary' : 'secondary',
        ref: target,
        type: 'button',
        disabled: disabled || busy.value,
        onClick: click,
        class:
          'rounded-lg px-3 py-1.5 font-medium disabled:opacity-50 ' +
          (primary
            ? 'bg-primary text-primary-foreground hover:opacity-90'
            : 'border hover:bg-muted'),
      },
      label,
    )
  const diagnostics = () =>
    error.value
      ? h(
          'p',
          { role: 'alert', class: 'text-destructive whitespace-pre-wrap' },
          error.value,
        )
      : status.value
        ? h(
            'p',
            { role: 'status', class: 'text-sm font-medium text-emerald-700' },
            status.value,
          )
        : null
  const line = (n: number) => t(['Row', 'Ligne', 'Fila']) + ' ' + n + ' · '
  function reset() {
    common.value = ''
    rows.value = []
    session.value = review.value = undefined
    error.value = status.value = ''
    page.value = 0
  }
  function fail(cause: unknown) {
    error.value =
      cause instanceof TranslationCsvError
        ? line(cause.row) + t(reasons[cause.code])
        : documentError(cause)
  }
  function edit() {
    reset()
    try {
      session.value = model.beginTranslationBatch()
      rows.value = translationRows(filtered(), model.selected.value)
      imported = false
      focusStep()
    } catch (cause) {
      fail(cause)
    }
  }
  function preview() {
    error.value = ''
    try {
      review.value = session.value.review(rows.value)
      focusStep()
      page.value = 0
    } catch (cause) {
      fail(cause)
    }
  }
  function apply() {
    try {
      const count = review.value.count
      review.value.apply()
      finish()
      status.value =
        t([
          'Changes applied',
          'Modifications appliquées',
          'Cambios aplicados',
        ]) +
        ' · ' +
        count
    } catch (cause) {
      fail(cause)
    }
  }
  function download() {
    error.value = status.value = ''
    try {
      downloadText(
        'translations.csv',
        stringifyTranslationCsv(
          translationRows(filtered(), model.selected.value),
        ),
        'text/csv;charset=utf-8',
      )
    } catch (cause) {
      fail(cause)
    }
  }
  async function load() {
    const file = input.value.files?.[0]
    if (!file) return
    input.value.value = ''
    reset()
    busy.value = true
    try {
      const batch = model.beginTranslationBatch()
      const source = new TextDecoder('utf-8', { fatal: true }).decode(
        await file.arrayBuffer(),
      )
      rows.value = parseTranslationCsv(source)
      imported = true
      session.value = batch
      preview()
    } catch (cause) {
      fail(cause)
    } finally {
      busy.value = false
    }
  }
  function toolbar() {
    const empty = !filtered().length
    return h('div', { class: 'grid gap-1' }, [
      h('div', { class: 'flex flex-wrap gap-2' }, [
        button(
          t(['Bulk edit', 'Édition en masse', 'Edición masiva']),
          edit,
          empty,
          true,
          editButton,
        ),
        button(
          t(['Export CSV', 'Exporter CSV', 'Exportar CSV']),
          download,
          empty,
        ),
        button(
          t(['Import CSV', 'Importer CSV', 'Importar CSV']),
          () => input.value?.click(),
          false,
          false,
          importButton,
        ),
        h('input', {
          ref: input,
          hidden: true,
          type: 'file',
          accept: '.csv,text/csv',
          onChange: load,
        }),
        busy.value &&
          h(
            'span',
            { role: 'status' },
            t(['Reading…', 'Lecture…', 'Leyendo…']),
          ),
      ]),
      diagnostics(),
    ])
  }
  function label(row: TranslationRow | TranslationRecord) {
    return h('span', { class: 'grid min-w-0 gap-1 wrap-anywhere' }, [
      h(
        'strong',
        { class: 'text-xs text-primary' },
        row.locale + ' · ' + row.property,
      ),
      h(
        'small',
        { class: 'text-muted-foreground' },
        row.kind + ' · ' + (row.pointer || '/'),
      ),
      h(
        'span',
        { dir: 'auto', class: 'whitespace-pre-wrap' },
        row.source || '—',
      ),
    ])
  }
  function editRow(row: TranslationRow, index: number) {
    const name = row.locale + ' · ' + row.pointer + ' · ' + row.property
    const locked = row.action === 'hide' || row.action === 'inherit'
    return h(
      'div',
      {
        key: index,
        class: 'grid items-center gap-2 p-3 md:grid-cols-[1fr_9rem_1.5fr]',
      },
      [
        label(row),
        h(
          'select',
          {
            class: control,
            'aria-label': t(['Action', 'Action', 'Acción']) + ' · ' + name,
            value: row.action,
            onChange: (e: Event) => {
              row.action = (e.target as HTMLSelectElement).value
            },
          },
          Object.entries(modes).map(([value, title]) =>
            h('option', { value }, t(title)),
          ),
        ),
        h('textarea', {
          rows: 2,
          dir: 'auto',
          lang: row.locale,
          'aria-label': name,
          class: control + ' disabled:bg-muted',
          disabled: locked,
          value: locked ? '' : row.text,
          placeholder: locked ? t(modes[row.action]) : row.current,
          onInput: (e: Event) => {
            row.text = (e.target as HTMLTextAreaElement).value
            row.action = 'override'
          },
        }),
      ],
    )
  }
  function changeRow(change: TranslationChange) {
    const text = (row?: TranslationRecord) =>
      row?.origin.text === ''
        ? t(['Hidden', 'Masqué', 'Oculto'])
        : (row?.origin.text ?? '—')
    const action = change.direct
      ? t(modes[change.edit.mode])
      : t(['Indirect change', 'Effet indirect', 'Cambio indirecto'])
    return h(
      'div',
      {
        class:
          'grid items-center gap-3 p-3 wrap-anywhere md:grid-cols-[1fr_1fr_auto_1fr]',
      },
      [
        label(change.before ?? change.after),
        h(
          'span',
          { dir: 'auto', class: 'whitespace-pre-wrap text-muted-foreground' },
          [
            h(
              'small',
              { class: 'block font-semibold' },
              t(['Before', 'Avant', 'Antes']),
            ),
            text(change.before),
          ],
        ),
        h('span', { class: 'text-xs font-medium text-primary' }, action + ' →'),
        h('strong', { dir: 'auto', class: 'whitespace-pre-wrap' }, [
          h(
            'small',
            { class: 'block font-semibold text-primary' },
            t(['After', 'Après', 'Después']),
          ),
          text(change.after),
        ]),
      ],
    )
  }
  function panel() {
    const result = review.value
    const start = page.value * pageSize
    const items = result
      ? result.issues.length
        ? result.issues
        : result.changes
      : rows.value
    const total = items.length
    return h(
      'div',
      {
        class: 'grid min-w-0 gap-3 pt-2',
        'data-translation-batch': result ? 'preview' : 'edit',
      },
      [
        h('div', { class: 'flex flex-wrap gap-2 items-center' }, [
          h(
            'h2',
            { ref: heading, tabindex: -1, class: 'grow font-semibold' },
            result
              ? t(['Preview changes', 'Aperçu des changements', 'Vista previa'])
              : t(['Bulk edit', 'Édition en masse', 'Edición masiva']) +
                  ' · ' +
                  total,
          ),
          button(t(['Cancel', 'Annuler', 'Cancelar']), finish),
          result &&
            button(
              t(['Back to editing', 'Revenir à la saisie', 'Volver a editar']),
              () => {
                review.value = undefined
                focusStep()
                page.value = 0
                error.value = ''
              },
            ),
          result
            ? button(
                t(['Apply', 'Appliquer', 'Aplicar']) + ' · ' + result.count,
                apply,
                !result.count || !!error.value,
                true,
              )
            : button(
                t(['Preview', 'Prévisualiser', 'Vista previa']),
                preview,
                false,
                true,
              ),
        ]),
        !result &&
          h('div', { class: 'grid gap-2' }, [
            h(
              'p',
              { class: 'text-muted-foreground' },
              t([
                'Enter translations or choose a mode. Group actions affect all rows on every page.',
                'Saisissez les traductions ou choisissez un mode. Les actions groupées concernent toutes les pages.',
                'Escriba traducciones o elija un modo. Las acciones afectan a todas las páginas.',
              ]),
            ),
            h('div', { class: 'flex flex-wrap gap-2' }, [
              h('input', {
                class: control + ' grow',
                type: 'text',
                value: common.value,
                'aria-label': t(['Shared text', 'Texte commun', 'Texto común']),
                placeholder: t(['Shared text', 'Texte commun', 'Texto común']),
                onInput: (e: Event) => {
                  common.value = (e.target as HTMLInputElement).value
                },
              }),
              button(
                t(['Fill all', 'Remplir tout', 'Rellenar todo']),
                () => {
                  for (const row of rows.value) {
                    row.text = common.value
                    row.action = 'override'
                  }
                },
                !common.value,
              ),
              button(
                t(['Copy sources', 'Copier les sources', 'Copiar originales']),
                () => {
                  for (const row of rows.value)
                    if (row.source) {
                      row.text = row.source
                      row.action = 'override'
                    }
                },
              ),
              button(t(['Inherit all', 'Tout hériter', 'Heredar todo']), () => {
                for (const row of rows.value) row.action = 'inherit'
              }),
              button(t(['Hide all', 'Tout masquer', 'Ocultar todo']), () => {
                for (const row of rows.value) row.action = 'hide'
              }),
            ]),
          ]),
        result?.issues.length
          ? h(
              'p',
              { role: 'alert', class: 'text-destructive' },
              t([
                'Fix all errors before applying',
                'Corrigez toutes les erreurs avant application',
                'Corrija todos los errores antes de aplicar',
              ]) +
                ' · ' +
                total,
            )
          : null,
        result &&
          !total &&
          h(
            'p',
            { role: 'status' },
            t(['No changes', 'Aucun changement', 'Sin cambios']),
          ),
        diagnostics(),
        total > pageSize &&
          h('div', { class: 'flex items-center justify-between' }, [
            button(
              t(['Previous', 'Précédent', 'Anterior']),
              () => page.value--,
              !start,
            ),
            start + 1 + '–' + Math.min(start + pageSize, total) + ' / ' + total,
            button(
              t(['Next', 'Suivant', 'Siguiente']),
              () => page.value++,
              start + pageSize >= total,
            ),
          ]),
        total > 0 &&
          h(
            'div',
            {
              key: String(!!result) + page.value,
              'data-batch-rows': '',
              class: 'max-h-[55dvh] divide-y overflow-auto rounded-xl border',
            },
            items
              .slice(start, start + pageSize)
              .map((item, i) =>
                'code' in item
                  ? h(
                      'p',
                      { class: 'p-3' },
                      line(item.row) +
                        t(reasons[item.code]) +
                        ' · ' +
                        rows.value[item.row - 2].pointer,
                    )
                  : 'before' in item
                    ? changeRow(item)
                    : editRow(item, start + i),
              ),
          ),
      ],
    )
  }
  return { toolbar, panel, active, editing: () => !!session.value, reset }
}
