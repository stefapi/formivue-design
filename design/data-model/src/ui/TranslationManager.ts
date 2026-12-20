import { computed, defineComponent, h, ref, watch, type PropType } from 'vue'
import { useTranslationBatch } from './translation-batch'
import { Dialog } from '@formivue-design/vue-ui'
import type { TreeNode } from '@formivue-design/core'
import type {
  TranslationRecord,
  TranslationSource,
  TranslationState,
} from '@formivue-design/formivue-transformer'
import type { DocumentProject } from '../document-project'
import { createDocumentMessages, type Message } from './document-messages'

const states = {
  explicit: ['Translated', 'Traduit', 'Traducido'],
  hidden: ['Hidden', 'Masqué', 'Oculto'],
  inherited: ['Inherited', 'Hérité', 'Heredado'],
  fallback: ['Fallback', 'Repli', 'Respaldo'],
  missing: ['Missing', 'Manquant', 'Falta'],
} satisfies Record<TranslationState, Message>
const origins = {
  model: ['Data model', 'Modèle de données', 'Modelo de datos'],
  ui: ['Component', 'Composant', 'Componente'],
  column: ['Column', 'Colonne', 'Columna'],
  option: ['Option', 'Option', 'Opción'],
  reference: ['Reference', 'Référence', 'Referencia'],
  allOf: ['Composition (allOf)', 'Composition (allOf)', 'Composición (allOf)'],
  source: ['Source text', 'Texte source', 'Texto original'],
} satisfies Record<TranslationSource, Message>
const tones = {
  explicit: 'bg-emerald-100 text-emerald-900',
  hidden: 'bg-slate-100 text-slate-800',
  inherited: 'bg-sky-100 text-sky-900',
  fallback: 'bg-violet-100 text-violet-900',
  missing: 'bg-amber-100 text-amber-900',
}
const field =
  'rounded-lg border border-input bg-background px-3 py-2 text-sm min-w-0 focus-visible:outline-2 focus-visible:outline-ring'
const button =
  'rounded-md border px-3 py-1.5 font-medium hover:bg-muted disabled:opacity-40'
const pageSize = 30
const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export const TranslationManager = defineComponent({
  name: 'TranslationManager',
  props: {
    model: { type: Object as PropType<DocumentProject>, required: true },
    tree: { type: Object as PropType<TreeNode>, required: true },
    locale: String,
    onNavigate: {
      type: Function as PropType<(record: TranslationRecord) => void>,
      required: true,
    },
    onConfigure: { type: Function as PropType<() => void>, required: true },
    onJson: { type: Function as PropType<() => void>, required: true },
  },
  setup(props, { expose }) {
    const messages = createDocumentMessages(() => props.locale)
    const { message: t, documentError } = messages
    const names = computed(() =>
      typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(props.locale || 'en', { type: 'language' })
        : undefined,
    )
    const languageName = (locale: string) =>
      names.value?.of(new Intl.Locale(locale).baseName) ?? locale
    const open = ref(false)
    const language = ref('')
    const state = ref('')
    const origin = ref('')
    const search = ref('')
    const searchInput = ref<HTMLInputElement>()
    watch(
      searchInput,
      (input) => {
        input?.focus()
      },
      { flush: 'post' },
    )
    const page = ref(0)
    const report = computed(() => {
      if (!open.value) return
      try {
        return { value: props.model.translationReport(props.tree) }
      } catch (error) {
        return { error: documentError(error) }
      }
    })
    const coverage = computed(() => report.value?.value?.coverage ?? [])
    watch(coverage, (items) => {
      if (open.value && !items.some((item) => item.locale === language.value))
        language.value = ''
    })
    const matching = computed(() => {
      const query = normalize(search.value.trim())
      return (report.value?.value?.records ?? []).filter(
        (row) =>
          (!language.value || row.locale === language.value) &&
          (!origin.value || row.from === origin.value) &&
          (!query ||
            normalize(
              [
                row.label,
                row.pointer,
                row.componentId,
                row.setting,
                row.source,
                row.property,
                row.origin.text,
                row.origin.pointer,
                t(origins[row.kind]),
              ].join(' '),
            ).includes(query)),
      )
    })
    const filtered = computed(() =>
      matching.value.filter((row) => !state.value || row.state === state.value),
    )
    watch(
      filtered,
      () => {
        page.value = 0
      },
      { flush: 'sync' },
    )
    const batch = useTranslationBatch(
      props.model,
      () => filtered.value,
      messages,
    )
    expose({
      openReport(
        languageCode: string,
        filter: TranslationState | '',
        componentId: string,
      ) {
        if (batch.active()) return
        reset()
        batch.reset()
        language.value = languageCode
        state.value = filter
        search.value = componentId
        open.value = true
      },
    })
    function reset() {
      language.value = state.value = origin.value = search.value = ''
    }
    function select(
      label: string,
      value: typeof language,
      items: Record<string, string>,
    ) {
      return h(
        'select',
        {
          'aria-label': label,
          class: field,
          value: value.value,
          onChange: (event: Event) => {
            value.value = (event.target as HTMLSelectElement).value
          },
        },
        [
          h('option', { value: '' }, label),
          ...Object.entries(items).map(([key, name]) =>
            h('option', { value: key }, name),
          ),
        ],
      )
    }
    function go(callback: () => void) {
      open.value = false
      callback()
    }
    const definitions = computed(
      () =>
        new Map(
          report.value?.value?.records
            .filter((row) => row.kind === 'model')
            .map((row) => [
              JSON.stringify([row.pointer, row.property, row.locale]),
              row,
            ]),
        ),
    )
    function resultRow(row: TranslationRecord) {
      const property =
        row.kind === 'option' ? 'title' : row.property.replace(/^field\./, '')
      const origin = row.origin
      const definition =
        origin.pointer !== undefined &&
        !origin.external &&
        definitions.value.get(
          JSON.stringify([
            origin.pointer,
            property,
            origin.locale ?? row.locale,
          ]),
        )
      const action = h(
        'button',
        {
          type: 'button',
          class:
            'grid w-full min-w-0 grid-cols-[1fr_auto] items-center gap-2 px-4 py-3 text-left hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:grid-cols-[1fr_1fr_7rem_1rem]',
          'data-translation-result': row.pointer,
          'data-state': row.state,
          title: row.pointer,
          onClick: () => go(() => props.onNavigate(row)),
        },
        [
          h('span', { class: 'grid min-w-0 gap-1' }, [
            h(
              'span',
              {
                class: 'text-xs text-muted-foreground wrap-anywhere',
              },
              t(origins[row.kind]) + ' · ' + row.label + ' · ' + row.property,
            ),
            h(
              'span',
              { dir: 'auto', class: 'font-medium wrap-anywhere' },
              row.source || '—',
            ),
          ]),
          h('span', { class: 'grid min-w-0 gap-1 max-md:row-start-2' }, [
            h(
              'span',
              {
                class: 'text-xs text-muted-foreground wrap-anywhere',
              },
              [
                row.locale,
                t(origins[row.from]),
                row.origin.locale !== row.locale ? row.origin.locale : '',
                row.origin.external,
                row.origin.pointer,
              ]
                .filter(Boolean)
                .join(' · '),
            ),
            h(
              'span',
              {
                dir: 'auto',
                lang: row.origin.locale ?? row.locale,
                class: 'wrap-anywhere',
              },
              row.origin.text || '—',
            ),
          ]),
          h(
            'span',
            {
              class:
                'justify-self-end rounded-full px-2 py-1 text-xs font-medium ' +
                tones[row.state],
            },
            t(states[row.state]),
          ),
          h(
            'span',
            {
              'aria-hidden': true,
              class: 'text-primary justify-self-end',
            },
            '→',
          ),
        ],
      )
      if (!definition || definition === row) return action
      return h('div', [
        action,
        h(
          'button',
          {
            type: 'button',
            'data-translation-definition': definition.pointer,
            class:
              'mx-4 mb-3 text-xs font-medium text-primary underline underline-offset-2',
            onClick: () => go(() => props.onNavigate(definition)),
          },
          t(['Open definition', 'Ouvrir la définition', 'Abrir definición']) +
            ' · ' +
            (definition.pointer || '/') +
            ' · ' +
            definition.locale,
        ),
      ])
    }
    function results() {
      if (batch.editing()) return batch.panel()
      const error = report.value?.error
      if (error || coverage.value.length < 2)
        return h('div', { class: 'grid justify-items-start gap-4 py-6' }, [
          h(
            'p',
            { role: error ? 'alert' : 'status' },
            error ||
              t([
                'Add at least two form languages to compare translations.',
                'Ajoutez au moins deux langues au formulaire pour comparer les traductions.',
                'Añada al menos dos idiomas al formulario para comparar las traducciones.',
              ]),
          ),
          h(
            'button',
            {
              class: button,
              type: 'button',
              onClick: () => go(error ? props.onJson : props.onConfigure),
            },
            error
              ? t(['Open JSON', 'Ouvrir le JSON', 'Abrir JSON'])
              : t([
                  'Form languages',
                  'Langues du formulaire',
                  'Idiomas del formulario',
                ]),
          ),
        ])
      const total = filtered.value.length
      const start = page.value * pageSize
      const labels = (items: Record<string, Message>) =>
        Object.fromEntries(
          Object.entries(items).map(([key, label]) => [key, t(label)]),
        )
      const query = t([
        'Search texts and paths',
        'Rechercher un texte ou chemin',
        'Buscar textos y rutas',
      ])
      return h(
        'div',
        { 'data-translation-report': '', class: 'grid min-w-0 gap-3 pt-2' },
        [
          h(
            'div',
            {
              'data-coverage-list': '',
              class: 'flex gap-2 overflow-x-auto py-1',
            },
            coverage.value.map((item) => {
              const percent = item.total
                ? Math.floor((item.covered * 100) / item.total)
                : 0
              return h(
                'button',
                {
                  key: item.locale,
                  title: (Object.keys(states) as TranslationState[])
                    .map((key) => t(states[key]) + ' ' + item[key])
                    .join(' · '),
                  type: 'button',
                  'data-coverage': item.locale,
                  'aria-pressed': language.value === item.locale,
                  class:
                    'grid min-w-40 grow gap-2 rounded-xl border p-3 text-left hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary/5',
                  onClick: () => {
                    language.value =
                      language.value === item.locale ? '' : item.locale
                  },
                },
                [
                  h(
                    'span',
                    {
                      class: 'flex items-center justify-between font-semibold',
                    },
                    [
                      h('span', { class: 'flex items-center gap-2 min-w-0' }, [
                        h('code', item.locale),
                        h(
                          'span',
                          { class: 'truncate' },
                          languageName(item.locale),
                        ),
                      ]),
                      h(
                        'span',
                        { class: 'shrink-0' },
                        item.total ? percent + ' %' : '—',
                      ),
                    ],
                  ),
                  h(
                    'span',
                    { class: 'h-1.5 overflow-hidden rounded-full bg-muted' },
                    [
                      h('span', {
                        class: 'block h-full rounded-full bg-primary',
                        style: { width: percent + '%' },
                      }),
                    ],
                  ),
                  h(
                    'span',
                    { class: 'text-xs text-muted-foreground' },
                    item.covered +
                      ' / ' +
                      item.total +
                      ' · ' +
                      item.missing +
                      ' ' +
                      t(['missing', 'sans traduction', 'sin traducción']),
                  ),
                ],
              )
            }),
          ),
          h(
            'p',
            { class: 'text-xs text-muted-foreground' },
            t([
              'Coverage counts local translations and explicit hides. Inherited and fallback texts are shown separately.',
              'La couverture compte les traductions locales et les masquages explicites. Les héritages et les replis sont indiqués séparément.',
              'La cobertura incluye traducciones locales y ocultaciones explícitas. Las herencias y los respaldos se indican por separado.',
            ]),
          ),
          props.model.hasDraft.value &&
            h(
              'p',
              {
                class:
                  'rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950',
              },
              t([
                'Showing the draft. Component links open the UI JSON until the draft is applied.',
                'Brouillon affiché. Les liens des composants ouvrent le JSON de la UI jusqu’à l’application du brouillon.',
                'Borrador visible. Los enlaces de componentes abren el JSON de la interfaz hasta aplicar el borrador.',
              ]),
            ),
          h(
            'div',
            {
              'data-translation-filters': '',
              class: 'grid grid-cols-2 gap-2 md:flex',
            },
            [
              h('input', {
                type: 'search',
                ref: searchInput,
                class: field + ' grow col-span-2',
                placeholder: query,
                'aria-label': query,
                value: search.value,
                onInput: (event: Event) => {
                  search.value = (event.target as HTMLInputElement).value
                },
              }),
              select(
                t(['All languages', 'Toutes les langues', 'Todos los idiomas']),
                language,
                Object.fromEntries(
                  coverage.value.map((item) => [
                    item.locale,
                    languageName(item.locale) + ' · ' + item.locale,
                  ]),
                ),
              ),
              select(
                t(['All origins', 'Toutes les origines', 'Todos los orígenes']),
                origin,
                labels(origins),
              ),
              select(
                t(['All states', 'Tous les états', 'Todos los estados']),
                state,
                Object.fromEntries(
                  Object.entries(labels(states)).map(([key, text]) => [
                    key,
                    text +
                      ' (' +
                      matching.value.filter((row) => row.state === key).length +
                      ')',
                  ]),
                ),
              ),
              h(
                'button',
                {
                  class: button,
                  type: 'button',
                  disabled: !(
                    origin.value ||
                    language.value ||
                    state.value ||
                    search.value
                  ),
                  onClick: () => {
                    reset()
                    searchInput.value?.focus()
                  },
                },
                t(['Reset', 'Réinitialiser', 'Restablecer']),
              ),
            ],
          ),
          h(
            'div',
            {
              'data-report-actions': '',
              class: 'flex flex-wrap items-center justify-between gap-2',
            },
            [
              batch.toolbar(),
              h(
                'div',
                {
                  class:
                    'flex justify-between items-center gap-2 text-xs text-muted-foreground',
                },
                [
                  h(
                    'span',
                    { role: 'status' },
                    (total
                      ? start +
                        1 +
                        '–' +
                        Math.min(start + pageSize, total) +
                        ' / '
                      : '') +
                      total +
                      ' ' +
                      t(['results', 'résultats', 'resultados']),
                  ),
                  total > pageSize &&
                    h('div', { class: 'flex gap-2' }, [
                      h(
                        'button',
                        {
                          class: button,
                          type: 'button',
                          disabled: !start,
                          onClick: () => page.value--,
                        },
                        t(['Previous', 'Précédent', 'Anterior']),
                      ),
                      h(
                        'button',
                        {
                          class: button,
                          type: 'button',
                          disabled: start + pageSize >= total,
                          onClick: () => page.value++,
                        },
                        t(['Next', 'Suivant', 'Siguiente']),
                      ),
                    ]),
                ],
              ),
            ],
          ),
          total > 0 &&
            h(
              'div',
              {
                class:
                  'hidden md:grid grid-cols-[1fr_1fr_8rem] px-4 font-medium text-xs text-muted-foreground',
              },
              [
                h(
                  'span',
                  t([
                    'Property and source',
                    'Propriété et source',
                    'Propiedad y origen',
                  ]),
                ),
                h(
                  'span',
                  t(['Displayed text', 'Texte affiché', 'Texto mostrado']),
                ),
                h(
                  'span',
                  { class: 'text-right' },
                  t(['State', 'État', 'Estado']),
                ),
              ],
            ),
          total
            ? h(
                'div',
                {
                  'data-translation-results': '',
                  key: page.value,
                  class:
                    'max-h-[45dvh] overflow-auto rounded-xl border divide-y',
                },
                filtered.value.slice(start, start + pageSize).map(resultRow),
              )
            : h(
                'p',
                { class: 'text-center text-muted-foreground py-8' },
                t([
                  'No matching text',
                  'Aucun texte correspondant',
                  'Ningún texto coincide',
                ]),
              ),
        ],
      )
    }
    return () => {
      const title = t(['Translations', 'Traductions', 'Traducciones'])
      return h(
        Dialog,
        {
          'data-translation-dialog': 'manager',
          open: open.value,
          closable: !batch.active(),
          'onUpdate:open': (value: boolean) => {
            if (!value && batch.active()) return
            if (value) batch.reset()
            open.value = value
          },
          title,
          width: 1040,
          style: { maxWidth: '96vw', maxHeight: '94dvh', overflowY: 'auto' },
          description: [
            props.model.selected.value ||
              t(['Base model', 'Modèle de base', 'Modelo base']),
            props.model.hasDraft.value
              ? t(['Draft', 'Brouillon', 'Borrador'])
              : '',
          ]
            .filter(Boolean)
            .join(' · '),
        },
        {
          trigger: () =>
            h(
              'button',
              {
                class:
                  'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium hover:bg-muted',
                type: 'button',
                title,
                'aria-label': title,
                'data-translation-manager': '',
              },
              [
                h(
                  'svg',
                  {
                    width: 16,
                    height: 16,
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': 1.7,
                    'aria-hidden': true,
                  },
                  [
                    h('circle', { cx: 12, cy: 12, r: 9 }),
                    h('path', { d: 'M3 12h18M12 3q-8 9 0 18q8-9 0-18Z' }),
                  ],
                ),
                h('span', { class: 'hidden xl:inline' }, title),
              ],
            ),
          default: () => (open.value ? results() : null),
        },
      )
    }
  },
})
