import {
  computed,
  defineComponent,
  h,
  nextTick,
  ref,
  useId,
  watch,
  type PropType,
} from 'vue'
import {
  createVariableCatalog,
  variablePath,
  type VariableReference,
  type VariableSource,
} from './catalog'
export * from './catalog'

const messages = {
  en: {
    browse: 'Browse variables',
    search: 'Search by name, path or type',
    empty: 'No matching variables',
    missing: 'Unavailable source',
    ambiguous: 'Ambiguous source',
    close: 'Close',
    field: 'Field',
    row: 'Row',
    self: 'Current field',
    dependency: 'Dependency',
    context: 'Context',
    steps: 'Steps',
    results: 'Action results',
    event: 'Event',
    error: 'Caught error',
  },
  fr: {
    browse: 'Parcourir les variables',
    search: 'Rechercher par nom, chemin ou type',
    empty: 'Aucune variable trouvée',
    missing: 'Source indisponible',
    ambiguous: 'Source ambiguë',
    close: 'Fermer',
    field: 'Champ',
    row: 'Ligne',
    self: 'Champ courant',
    dependency: 'Dépendance',
    context: 'Contexte',
    steps: 'Étapes',
    results: 'Résultats des actions',
    event: 'Événement',
    error: 'Erreur interceptée',
  },
  es: {
    browse: 'Explorar variables',
    search: 'Buscar por nombre, ruta o tipo',
    empty: 'Ninguna variable encontrada',
    missing: 'Fuente no disponible',
    ambiguous: 'Fuente ambigua',
    close: 'Cerrar',
    field: 'Campo',
    row: 'Fila',
    self: 'Campo actual',
    dependency: 'Dependencia',
    context: 'Contexto',
    steps: 'Pasos',
    results: 'Resultados de acciones',
    event: 'Evento',
    error: 'Error capturado',
  },
}

export const VariablePicker = defineComponent({
  name: 'VariablePicker',
  inheritAttrs: false,
  props: {
    sources: {
      type: Array as PropType<readonly VariableSource[]>,
      required: true,
    },
    current: Object as PropType<VariableReference>,
    locale: String,
    label: String,
  },
  emits: {
    select: (source: VariableSource) => typeof source.path === 'string',
  },
  setup(props, { emit, attrs }) {
    const id = useId()
    const dialog = ref<HTMLDialogElement>()
    const trigger = ref<HTMLButtonElement>()
    const search = ref<HTMLInputElement>()
    const open = ref(false)
    const query = ref('')
    const active = ref(0)
    const catalog = computed(() => createVariableCatalog(props.sources))
    const selection = computed(() => catalog.value.resolve(props.current))
    const results = computed(() =>
      open.value ? catalog.value.search(query.value) : [],
    )
    watch(
      results,
      () => {
        const match = selection.value
        active.value =
          match.status === 'available'
            ? Math.max(0, results.value.indexOf(match.source))
            : 0
      },
      { flush: 'sync' },
    )
    function scroll() {
      nextTick(() =>
        dialog.value
          ?.querySelector('[data-active]')
          ?.scrollIntoView?.({ block: 'nearest' }),
      )
    }
    async function show() {
      query.value = ''
      open.value = true
      const match = selection.value
      active.value =
        match.status === 'available' ? results.value.indexOf(match.source) : 0
      await nextTick()
      dialog.value?.showModal?.()
      if (!dialog.value?.open) dialog.value?.setAttribute('open', '')
      search.value?.focus()
      scroll()
    }
    function close() {
      dialog.value?.close?.()
      open.value = false
      trigger.value?.focus()
    }
    function choose(source?: VariableSource) {
      if (!source || catalog.value.resolve(source).status !== 'available')
        return
      close()
      emit('select', source)
    }
    function navigate(event: KeyboardEvent) {
      if (event.isComposing) return
      if (event.key === 'Enter') choose(results.value[active.value])
      else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const n = results.value.length
        if (n)
          active.value =
            (active.value + (event.key === 'ArrowDown' ? 1 : -1) + n) % n
        scroll()
      } else return
      event.preventDefault()
    }
    return () => {
      const t = props.locale?.startsWith('fr')
        ? messages.fr
        : props.locale?.startsWith('es')
          ? messages.es
          : messages.en
      const match = selection.value
      const issue =
        match.status === 'missing' || match.status === 'ambiguous'
          ? t[match.status]
          : ''
      const path = props.current && variablePath(props.current)
      const title = [t.browse, props.label, path, issue]
        .filter(Boolean)
        .join(' · ')
      return h('div', { class: 'fv-variables' }, [
        h(
          'button',
          {
            ...attrs,
            ref: trigger,
            type: 'button',
            title,
            value: props.current?.path,
            'aria-label': props.label || title,
            'aria-haspopup': 'dialog',
            'aria-expanded': open.value,
            'aria-invalid': issue ? true : (attrs['aria-invalid'] ?? false),
            onClick: show,
          },
          path || match.source?.label || props.label || t.browse,
        ),
        issue && h('small', { role: 'status', title: issue }, issue),
        open.value &&
          h(
            'dialog',
            {
              ref: dialog,
              'aria-label': title,
              onCancel: close,
              onKeydown: (event: KeyboardEvent) => {
                event.stopPropagation()
                if (event.key === 'Escape') {
                  event.preventDefault()
                  close()
                }
              },
            },
            [
              h('div', { class: 'fv-variable-heading' }, [
                h('strong', t.browse),
                h(
                  'button',
                  { type: 'button', 'aria-label': t.close, onClick: close },
                  '×',
                ),
              ]),
              h('input', {
                ref: search,
                role: 'combobox',
                'aria-label': t.search,
                placeholder: t.search,
                'aria-controls': id,
                'aria-expanded': true,
                'aria-autocomplete': 'list',
                'aria-activedescendant': results.value[active.value]
                  ? id + '-' + active.value
                  : undefined,
                value: query.value,
                onInput: (e: Event) => {
                  query.value = (e.target as HTMLInputElement).value
                  active.value = 0
                  scroll()
                },
                onKeydown: navigate,
              }),
              h(
                'div',
                { role: 'listbox', id, 'aria-label': t.browse },
                results.value.map((source, i) => {
                  const ambiguous =
                    catalog.value.resolve(source).status === 'ambiguous'
                  return h(
                    'div',
                    {
                      role: 'option',
                      'data-path': source.path,
                      id: id + '-' + i,
                      'aria-selected':
                        match.status === 'available' && source === match.source,
                      'aria-disabled': ambiguous,
                      'data-active': active.value === i ? '' : undefined,
                      onClick: () => choose(source),
                    },
                    [
                      h(
                        'strong',
                        source.label || source.path || t[source.scope],
                      ),
                      h(
                        'span',
                        [
                          t[source.scope],
                          source.type,
                          ambiguous ? t.ambiguous : '',
                        ]
                          .filter(Boolean)
                          .join(' · '),
                      ),
                      h(
                        'code',
                        [variablePath(source), source.property, source.alias]
                          .filter(Boolean)
                          .join(' · '),
                      ),
                    ],
                  )
                }),
              ),
              !results.value.length && h('p', { role: 'status' }, t.empty),
            ],
          ),
      ])
    }
  },
})
