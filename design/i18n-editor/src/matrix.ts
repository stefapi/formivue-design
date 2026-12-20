import {
  computed,
  defineComponent,
  h,
  shallowRef,
  ref,
  nextTick,
  useId,
  type PropType,
} from 'vue'
import { Button, Dialog } from '@formivue-design/vue-ui'
import {
  createTranslationPreviews,
  type TranslationTarget,
  type TranslationEditorOptions,
} from '@formivue-design/formivue-transformer'
import { createTranslationDraft, type TranslationMode } from './draft'
import { messages } from './messages'

type Kind = 'oneOf' | 'options' | 'columns'
type Item = Extract<TranslationTarget, { kind: 'option' }>['node']
function object(item: unknown): item is Item {
  return !!item && typeof item === 'object' && !Array.isArray(item)
}

/** A row belongs to its owner in a frozen ordering, never to its label or value. */
export function createChoiceMatrix(
  kind: Kind,
  items: readonly unknown[],
  options: TranslationEditorOptions,
) {
  const snapshot = JSON.stringify([items, options.i18n])
  const resolver = createTranslationPreviews(options)
  function entry(
    target: TranslationTarget,
    value: unknown,
    path: string,
    parents: string[],
  ) {
    const draft = createTranslationDraft(target, options)
    const preview = resolver.preview(target)
    return {
      path,
      parents,
      group:
        target.kind === 'column' &&
        Array.isArray(target.node.children) &&
        target.node.children.length > 0,
      value: JSON.stringify(value) ?? '—',
      draft,
      origins: computed(() => preview(draft.rows)),
    }
  }
  const rows: ReturnType<typeof entry>[] = []
  function visit(
    list: readonly unknown[],
    prefix = '',
    parents: string[] = [],
  ) {
    list.forEach((item, index) => {
      if (!object(item)) return
      const path = prefix + '/' + index
      if (kind === 'oneOf') {
        const schema = resolver.branch(item)
        if (Object.prototype.hasOwnProperty.call(schema, 'const'))
          rows.push(
            entry(
              { kind: 'model', node: item, property: 'title' },
              schema.const,
              path,
              parents,
            ),
          )
      } else {
        const column = kind === 'columns'
        const source = column ? item.title : item.label
        const value = column ? item.key : item.value
        if (
          !column ||
          typeof source === 'string' ||
          typeof value === 'string' ||
          item['x-i18n']
        )
          rows.push(
            entry(
              column
                ? { kind: 'column', node: item, property: 'title' }
                : { kind: 'option', node: item, property: 'label' },
              value,
              path,
              parents,
            ),
          )
        if (Array.isArray(item.children))
          visit(item.children, path + '/children', [
            ...parents,
            String(source ?? value ?? index + 1),
          ])
      }
    })
  }
  visit(items)
  const dirty = computed(() => rows.some(({ draft }) => draft.dirty.value))
  const canApply = computed(
    () =>
      dirty.value &&
      rows.every(({ draft }) => !draft.dirty.value || draft.canApply.value),
  )
  function apply(current = items, config = options.i18n) {
    if (!canApply.value || snapshot !== JSON.stringify([current, config]))
      throw new Error('Choice translations changed')
    const edits = new Map(
      rows
        .filter(({ draft }) => draft.dirty.value)
        .map(({ path, draft }) => [path, draft.apply()]),
    )
    function update(list: readonly unknown[], prefix = ''): unknown[] {
      return list.map((item, index) => {
        const path = prefix + '/' + index
        const next = edits.get(path) ?? item
        return kind !== 'oneOf' && object(next) && Array.isArray(next.children)
          ? { ...next, children: update(next.children, path + '/children') }
          : next
      })
    }
    return update(current)
  }
  return { rows, dirty, canApply, apply }
}

// Keep the cost of typing proportional to the languages on one row.
const MatrixRow = defineComponent({
  props: {
    row: {
      type: Object as PropType<
        ReturnType<typeof createChoiceMatrix>['rows'][number]
      >,
      required: true,
    },
    index: { type: Number, required: true },
    language: { type: String, required: true },
  },
  setup(props) {
    const id = useId()
    return () => {
      const t = messages(props.language)
      const idx = props.index
      const { draft, path, parents, value, origins } = props.row
      const modes = {
        inherit: t('Inherit', 'Hériter', 'Heredar'),
        override: t('Customize', 'Personnaliser', 'Personalizar'),
        hide: t('Hide', 'Masquer', 'Ocultar'),
      }
      const label = draft.source ?? value
      return h('tr', { key: path, 'data-choice-path': path }, [
        h(
          'th',
          {
            scope: 'row',
            class:
              'sticky left-0 z-[1] w-48 min-w-36 max-w-56 border-t border-r bg-background p-3 text-start align-top font-medium break-words',
          },
          [
            parents.length > 0 &&
              h(
                'small',
                {
                  class: 'block break-all text-muted-foreground',
                },
                parents.join(' › '),
              ),
            props.row.group &&
              h(
                'small',
                { class: 'block font-semibold text-primary' },
                t('Group', 'Groupe', 'Grupo'),
              ),
            h('span', { dir: 'auto' }, label),
            draft.source !== undefined &&
              value !== '—' &&
              h(
                'code',
                {
                  class: 'block text-xs text-muted-foreground',
                  dir: 'ltr',
                },
                value,
              ),
          ],
        ),
        ...draft.rows.map(({ locale, mode, text }, i) => {
          const origin = origins.value[i]
          const issue = draft.issues.value[locale]
          const feedback = id + '-' + i
          const name = [idx + 1, label, locale].join(' · ')
          return h(
            'td',
            {
              key: locale,
              'data-translation-mode': mode,
              class: 'min-w-52 border-t p-2 align-top',
            },
            [
              h(
                'select',
                {
                  'aria-label': t('Mode', 'Mode', 'Modo') + ' · ' + name,
                  disabled: !!draft.disabledReason,
                  value: mode,
                  class: 'mb-1 rounded bg-muted px-2 py-1 text-xs',
                  onChange: (e: Event) =>
                    draft.setMode(
                      locale,
                      (e.target as HTMLSelectElement).value as TranslationMode,
                    ),
                },
                Object.entries(modes).map(([key, title]) =>
                  h('option', { value: key }, title),
                ),
              ),
              h('input', {
                'aria-label': name,
                'aria-invalid': !!issue,
                'aria-describedby': issue ? feedback : undefined,
                lang: locale,
                dir: 'auto',
                class:
                  'w-full rounded-md border bg-background px-2 py-1.5 disabled:bg-muted aria-invalid:border-destructive',
                value: mode === 'override' ? text : '',
                disabled: !!draft.disabledReason || mode === 'hide',
                placeholder:
                  mode === 'hide'
                    ? t('Hidden', 'Masqué', 'Oculto')
                    : mode === 'inherit'
                      ? (origin.text ?? '—')
                      : '',
                onInput: (e: Event) =>
                  draft.setText(locale, (e.target as HTMLInputElement).value),
              }),
              issue
                ? h(
                    'small',
                    {
                      role: 'alert',
                      id: feedback,
                      class: 'text-destructive',
                    },
                    issue === 'empty'
                      ? t(
                          'Enter text or inherit',
                          'Saisissez un texte ou héritez',
                          'Escriba texto o herede',
                        )
                      : t(
                          'Expressions are not allowed',
                          'Expressions interdites',
                          'Expresiones no permitidas',
                        ),
                  )
                : draft.disabledReason
                  ? h('small', t('Read only', 'Lecture seule', 'Solo lectura'))
                  : mode === 'inherit' &&
                    h(
                      'small',
                      {
                        class: 'block break-all text-muted-foreground',
                      },
                      [
                        origin.owner === 'model'
                          ? t(
                              'Data model',
                              'Modèle de données',
                              'Modelo de datos',
                            )
                          : 'UI',
                        origin.locale && origin.locale !== locale
                          ? t('Fallback', 'Repli', 'Respaldo') +
                            ' · ' +
                            origin.locale
                          : (origin.locale ?? t('Source', 'Source', 'Origen')),
                        origin.pointer !== undefined &&
                          (origin.external ?? 'data.schema.json') +
                            '#' +
                            origin.pointer,
                        origin.text === ''
                          ? t('Hidden', 'Masqué', 'Oculto')
                          : undefined,
                      ]
                        .filter(Boolean)
                        .join(' · '),
                    ),
            ],
          )
        }),
      ])
    }
  },
})

export const TranslationMatrix = defineComponent({
  name: 'TranslationMatrix',
  props: {
    takeFocus: Function as PropType<() => string | undefined>,
    initialPath: String,
    commit: Function as PropType<(value: unknown[]) => void>,
    kind: { type: String as PropType<Kind>, required: true },
    items: { type: Array as PropType<readonly unknown[]>, required: true },
    options: {
      type: Object as PropType<TranslationEditorOptions>,
      required: true,
    },
    language: { type: String, default: 'en' },
    label: String,
  },
  emits: { apply: (items: unknown[]) => Array.isArray(items) },
  setup(props, { emit }) {
    const session = shallowRef<ReturnType<typeof createChoiceMatrix>>()
    const rejected = ref(false)
    const failed = ref(false)
    const query = ref('')
    const searchInput = ref<HTMLInputElement>()
    const scroller = ref<HTMLElement>()
    const normalize = (text: string) =>
      text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    const visible = computed(() => {
      const filter = normalize(query.value.trim())
      return (session.value?.rows ?? [])
        .map((row, index) => ({ row, index }))
        .filter(
          ({ row }) =>
            !filter ||
            normalize(
              [...row.parents, row.draft.source, row.value].join(' '),
            ).includes(filter),
        )
    })
    const changed = computed(
      () =>
        session.value?.rows.filter(({ draft }) => draft.dirty.value).length ??
        0,
    )
    function jumpToColumn(column: number) {
      const cells = scroller.value?.querySelectorAll<HTMLTableCellElement>(
        'tbody td:nth-child(' + (column + 2) + ')',
      )
      const target = Array.from(cells ?? []).find((cell) =>
        cell.querySelector(':enabled'),
      )
      const control =
        target?.querySelector<HTMLElement>('input:enabled') ??
        target?.querySelector<HTMLElement>('select:enabled')
      control?.focus()
      ;(target ?? cells?.[0])?.scrollIntoView?.({
        block: 'nearest',
        inline: 'start',
      })
    }
    const names =
      typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(props.language, { type: 'language' })
        : undefined
    const trigger = ref<HTMLButtonElement>()
    function close() {
      query.value = ''
      session.value = undefined
      rejected.value = false
      failed.value = false
      nextTick(() => trigger.value?.focus())
    }
    function open() {
      try {
        rejected.value = false
        failed.value = false
        session.value = createChoiceMatrix(
          props.kind,
          props.items,
          props.options,
        )
      } catch {
        failed.value = true
      }
    }
    const locale = props.takeFocus?.()
    if (locale) open()
    function apply() {
      const matrix = session.value
      if (!matrix?.canApply.value || failed.value) return
      try {
        const updated = matrix.apply(props.items, props.options.i18n)
        try {
          props.commit?.(updated)
        } catch {
          rejected.value = true
          return
        }
        emit('apply', updated)
        close()
      } catch {
        failed.value = true
      }
    }
    return () => {
      if (
        !session.value &&
        ((props.options.i18n?.locales.length ?? 0) < 2 || !props.items.length)
      )
        return null
      const t = messages(props.language)
      const title =
        props.label ??
        (props.kind === 'oneOf'
          ? t('Translate choices', 'Traduire les choix', 'Traducir elecciones')
          : props.kind === 'columns'
            ? t(
                'Translate columns',
                'Traduire les colonnes',
                'Traducir columnas',
              )
            : t(
                'Translate options',
                'Traduire les options',
                'Traducir opciones',
              ))
      const matrix = session.value
      if (!matrix)
        return [
          h(
            'button',
            {
              ref: trigger,
              type: 'button',
              'data-translation-matrix': props.kind,
              'aria-haspopup': 'dialog',
              class:
                'rounded-md border bg-background px-3 py-2 text-sm font-medium text-primary hover:bg-muted',
              onClick: open,
            },
            title,
          ),
          failed.value &&
            h(
              'p',
              { role: 'alert' },
              t(
                'Check the translations and language settings.',
                'Vérifiez les traductions et les langues.',
                'Revise las traducciones y los idiomas.',
              ),
            ),
        ]
      const filter = query.value.trim()
      const searchLabel = t(
        'Search sources and values',
        'Rechercher un texte source ou une valeur',
        'Buscar textos originales y valores',
      )
      const languages = matrix.rows[0]?.draft.rows ?? []
      const header =
        'sticky top-0 z-10 bg-muted px-3 py-2 text-start font-semibold'
      return h(
        Dialog,
        {
          'data-translation-dialog': 'matrix',
          open: true,
          title,
          width: 960,
          style: { maxWidth: '95vw', maxHeight: '92dvh', overflowY: 'auto' },
          onCancel: close,
          onOpenAutoFocus: (event: Event) => {
            if (!locale) return
            const row = Array.from(
              (event.target as HTMLElement).querySelectorAll<HTMLElement>(
                '[data-choice-path]',
              ),
            ).find((el) => el.dataset.choicePath === props.initialPath)
            const input = Array.from(row?.querySelectorAll('input') ?? []).find(
              (el) => el.lang === locale,
            )
            if (!input) return
            event.preventDefault()
            const control = input.disabled
              ? input.closest('td')?.querySelector('select')
              : input
            control?.focus()
          },
          onKeydown: (event: KeyboardEvent) => {
            if (
              event.key === 'Enter' &&
              (event.ctrlKey || event.metaKey) &&
              !event.isComposing
            ) {
              event.preventDefault()
              event.stopPropagation()
              apply()
            }
          },
        },
        {
          default: () => [
            matrix.rows.length > 0 &&
              h(
                'div',
                {
                  class: 'flex flex-wrap items-center gap-2 mb-3',
                  'data-matrix-search': '',
                },
                [
                  h('input', {
                    ref: searchInput,
                    type: 'search',
                    class: 'min-w-0 grow rounded-md border px-3 py-2',
                    placeholder: searchLabel,
                    'aria-label': searchLabel,
                    value: query.value,
                    onInput: (event: Event) => {
                      query.value = (event.target as HTMLInputElement).value
                    },
                  }),
                  h('span', { role: 'status', class: 'text-xs' }, [
                    visible.value.length + ' / ' + matrix.rows.length,
                    changed.value
                      ? ' · ' +
                        t('Edited rows', 'Lignes modifiées', 'Filas editadas') +
                        ' ' +
                        changed.value
                      : '',
                  ]),
                  filter &&
                    h(
                      'button',
                      {
                        type: 'button',
                        onClick: () => {
                          query.value = ''
                          searchInput.value?.focus()
                        },
                      },
                      t('Show all', 'Tout afficher', 'Mostrar todo'),
                    ),
                ],
              ),
            visible.value.length > 0 &&
              h(
                'div',
                {
                  'data-matrix-jump': '',
                  class:
                    'flex gap-2 mb-2 overflow-auto ' +
                    (languages.length <= 3 ? 'lg:hidden' : ''),
                },
                languages.map(({ locale }, index) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'px-2 py-1 rounded-md bg-muted text-xs',
                      onClick: () => jumpToColumn(index),
                    },
                    names?.of(new Intl.Locale(locale).baseName) ?? locale,
                  ),
                ),
              ),
            filter &&
              changed.value > 0 &&
              !matrix.canApply.value &&
              h(
                'p',
                { role: 'alert' },
                t(
                  'Check all rows for errors.',
                  'Vérifiez les erreurs sur toutes les lignes.',
                  'Revisa los errores en todas las filas.',
                ),
              ),
            rejected.value &&
              h(
                'p',
                { role: 'alert', class: 'text-destructive' },
                t(
                  'Changes not applied. Resolve pending drafts and check the canvas.',
                  'Modifications non appliquées. Résolvez les brouillons en attente et vérifiez le canevas.',
                  'Cambios sin aplicar. Resuelva los borradores pendientes y revise el lienzo.',
                ),
              ),
            failed.value &&
              h(
                'p',
                { role: 'alert', class: 'text-destructive' },
                t(
                  'The list changed. Reopen the matrix.',
                  'La liste a changé. Rouvrez la matrice.',
                  'La lista cambió. Vuelva a abrir la matriz.',
                ),
              ),
            !visible.value.length && matrix.rows.length
              ? h(
                  'p',
                  { class: 'p-4 text-center' },
                  t(
                    'No matching rows',
                    'Aucune ligne correspondante',
                    'No hay coincidencias',
                  ),
                )
              : !matrix.rows.length
                ? h(
                    'p',
                    t(
                      'No translatable choices.',
                      'Aucun choix traduisible.',
                      'No hay opciones traducibles.',
                    ),
                  )
                : h(
                    'div',
                    {
                      ref: scroller,
                      'data-matrix-scroll': '',
                      class:
                        'max-h-[60dvh] min-w-0 overflow-auto rounded-lg border',
                    },
                    [
                      h(
                        'table',
                        {
                          'aria-label': title,
                          class:
                            'w-full border-separate border-spacing-0 text-sm',
                        },
                        [
                          h(
                            'thead',
                            h('tr', [
                              h(
                                'th',
                                {
                                  scope: 'col',
                                  class: header + ' left-0 z-20',
                                },
                                props.kind === 'columns'
                                  ? t(
                                      'Title · Key',
                                      'Titre · Clé',
                                      'Título · Clave',
                                    )
                                  : t(
                                      'Source · Value',
                                      'Source · Valeur',
                                      'Origen · Valor',
                                    ),
                              ),
                              ...languages.map(({ locale }) =>
                                h('th', { scope: 'col', class: header }, [
                                  names?.of(new Intl.Locale(locale).baseName) ??
                                    locale,
                                  h('code', { class: 'ml-2 text-xs' }, locale),
                                ]),
                              ),
                            ]),
                          ),
                          h(
                            'tbody',
                            visible.value.map(({ row, index }) =>
                              h(MatrixRow, {
                                row,
                                index,
                                key: row.path,
                                language: props.language,
                              }),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
          ],
          footer: () => [
            h(
              Button,
              {
                type: 'text',
                class: 'mr-auto',
                disabled: !matrix.dirty.value,
                onClick: () =>
                  matrix.rows.forEach(({ draft }) => draft.reset()),
              },
              () => t('Reset', 'Réinitialiser', 'Restablecer'),
            ),
            h(Button, { onClick: close }, () =>
              t('Cancel', 'Annuler', 'Cancelar'),
            ),
            h(
              Button,
              {
                type: 'primary',
                'aria-keyshortcuts': 'Control+Enter Meta+Enter',
                disabled: failed.value || !matrix.canApply.value,
                onClick: apply,
              },
              () => t('Apply', 'Appliquer', 'Aplicar'),
            ),
          ],
        },
      )
    }
  },
})
