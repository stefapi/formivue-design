import { useActionSource, monacoProp } from './source'
import {
  computed,
  nextTick,
  watch,
  defineComponent,
  h,
  ref,
  shallowRef,
  type Component,
  type PropType,
} from 'vue'
import {
  actionCalls,
  parseActionLibrary,
  isActionIdentifier,
  ActionDocumentError,
  type ActionDocument,
  type ActionLibrary,
  type GlobalAction,
  type HostFields,
} from '@formivue/actions'
import { createActionSession, type Context } from './model'
import { language, translate } from './labels'

export interface GlobalActionUsage {
  nodeId: string
  label: string
  event: string
  action: string
}
type Input = { name: string; type: HostFields[string] }
type Draft = {
  id: string
  name: string
  inputs: Input[]
  document: ActionDocument
  base: string
}
export function callers(actions: readonly GlobalAction[], id: string) {
  const ids = new Set([id])
  const edges = actions.map((a) => ({ id: a.id, calls: actionCalls(a.steps) }))
  for (const item of ids)
    for (const edge of edges)
      if (edge.calls.some((c) => c.action === item)) ids.add(edge.id)
  return ids
}
export function createGlobalActionManager(Builder: Component) {
  return defineComponent({
    name: 'GlobalActionManager',
    props: {
      loadMonaco: monacoProp,
      // A focused editor stages one definition inside the button draft.
      focusId: String,
      conflict: Boolean,
      library: { type: Object as PropType<ActionLibrary>, required: true },
      context: { type: Object as PropType<Context>, required: true },
      usages: {
        type: Array as PropType<readonly GlobalActionUsage[]>,
        required: true,
      },
    },
    emits: {
      editing: (value: boolean) => typeof value === 'boolean',
      apply: (library: ActionLibrary) => !!library,
      navigate: (id: string) => !!id,
    },
    setup(props, { emit }) {
      const search = ref('')
      const selected = ref('')
      const draft = shallowRef<Draft>()
      const error = ref('')
      const deleting = ref('')
      const t = (en: string, fr: string, es: string) =>
        [en, fr, es][language(props.context.locale)]
      const revision = () => JSON.stringify(props.library)
      const pending = shallowRef<ActionLibrary>()
      let base = ''
      function lockedInputs(action: GlobalAction) {
        return JSON.stringify(
          Object.entries(action.inputs ?? {}).sort(([a], [b]) =>
            a.localeCompare(b),
          ),
        )
      }
      function checkUses(next: ActionLibrary) {
        for (const usage of props.usages) {
          const old = props.library.actions.find((a) => a.id === usage.action)
          const updated = next.actions.find((a) => a.id === usage.action)
          if (old && (!updated || lockedInputs(old) !== lockedInputs(updated)))
            throw new ActionDocumentError(
              'reference',
              '/actions/' + usage.action,
            )
        }
      }
      function validateLibrary(next: ActionLibrary) {
        checkUses(next)
        next.actions.forEach((action, index) => {
          const session = createActionSession(
            { version: 1, events: { click: action.steps } },
            {
              ...props.context,
              globals: next.actions,
              sources: [
                ...(props.context.sources ?? []),
                ...Object.entries(action.inputs ?? {}).map(([name, type]) => ({
                  scope: 'event' as const,
                  path: 'payload.' + name,
                  label: name,
                  type,
                })),
              ],
            },
          )
          if (!session.valid)
            throw new ActionDocumentError(
              'reference',
              '/actions/' + index + '/steps',
            )
        })
      }
      const invalidLibrary = computed(() => {
        if (!pending.value) return false
        try {
          validateLibrary(pending.value)
          return false
        } catch {
          return true
        }
      })
      const source = useActionSource(
        props,
        () => props.context.locale,
        (value) => {
          const next = parseActionLibrary(value)
          validateLibrary(next)
          pending.value = next
        },
      )
      const area = ref<HTMLElement>()
      function focus(selector: string) {
        nextTick(() =>
          (
            area.value?.querySelector<HTMLElement>(selector) ??
            area.value?.querySelector<HTMLElement>('[data-global=new]')
          )?.focus(),
        )
      }
      watch(
        () => !!draft.value,
        (active) => focus(active ? '[data-global-name]' : '[data-global=edit]'),
      )
      watch(source.open, (active) =>
        focus(active ? 'textarea' : '[data-global=json]'),
      )
      watch(deleting, (id) =>
        focus(id ? '[data-global=cancel]' : '[data-global=delete]:enabled'),
      )
      function closeSource() {
        source.open.value = false
        pending.value = undefined
        emit('editing', false)
      }
      function edit(source?: GlobalAction, copy = false) {
        const ids = new Set(props.library.actions.map((a) => a.id))
        for (const usage of props.usages) ids.add(usage.action)
        let index = 1
        while (ids.has('action_' + index)) index++
        const id = source && !copy ? source.id : 'action_' + index
        emit('editing', true)
        draft.value = {
          id,
          name: source
            ? source.name + (copy ? t(' (copy)', ' (copie)', ' (copia)') : '')
            : '',
          base: revision(),
          inputs: Object.entries(source?.inputs ?? {}).map(([name, type]) => ({
            name,
            type,
          })),
          document: {
            version: 1,
            events: {
              click: source?.steps ?? [
                { type: 'form.validate', id: 'validate' },
              ],
            },
          },
        }
        error.value = ''
        deleting.value = ''
      }
      if (props.focusId !== undefined)
        edit(props.library.actions.find((a) => a.id === props.focusId))
      function save(doc: ActionDocument) {
        const d = draft.value
        if (!d || props.conflict || d.base !== revision()) return
        const original = props.library.actions.find((a) => a.id === d.id)
        if (
          original &&
          props.usages.some((u) => u.action === d.id) &&
          JSON.stringify(original.inputs ?? {}) !==
            JSON.stringify(
              Object.fromEntries(d.inputs.map((v) => [v.name, v.type])),
            )
        ) {
          error.value = t(
            'Inputs are in use.',
            'Les paramètres sont utilisés.',
            'Los parámetros están en uso.',
          )
          return
        }
        if (!d.name.trim()) {
          error.value = t(
            'Enter a name.',
            'Saisissez un nom.',
            'Escribe un nombre.',
          )
          return
        }
        const inputs = Object.fromEntries(d.inputs.map((v) => [v.name, v.type]))
        if (
          new Set(d.inputs.map((v) => v.name)).size !== d.inputs.length ||
          d.inputs.some(
            (v) => !isActionIdentifier(v.name) || v.name.includes('.'),
          )
        ) {
          error.value = t(
            'Use unique parameter identifiers.',
            'Utilisez des identifiants de paramètres uniques.',
            'Usa identificadores de parámetros únicos.',
          )
          return
        }
        const next: GlobalAction = {
          id: d.id,
          name: d.name.trim(),
          steps: doc.events.click,
          ...(d.inputs.length ? { inputs } : {}),
        }
        const actions = props.library.actions.slice()
        const index = actions.findIndex((a) => a.id === d.id)
        if (index === -1) actions.push(next)
        else actions[index] = next
        let library: ActionLibrary
        try {
          library = parseActionLibrary({ version: 1, actions })
        } catch (e) {
          error.value =
            e instanceof ActionDocumentError && e.code === 'cycle'
              ? t('Circular call.', 'Appel circulaire.', 'Llamada circular.')
              : t(
                  'Check the calls, inputs and size of the sequence.',
                  'Vérifiez les appels, les paramètres et la taille de la séquence.',
                  'Revisa las llamadas, parámetros y tamaño de la secuencia.',
                )
          return
        }
        emit('apply', library)
        selected.value = d.id
        search.value = ''
        draft.value = undefined
        emit('editing', false)
      }
      const button = (
        key: string,
        label: string,
        click: () => void,
        disabled = false,
      ) =>
        h(
          'button',
          { type: 'button', 'data-global': key, onClick: click, disabled },
          label,
        )
      return () => {
        const actions = props.library.actions
        const d = draft.value
        const uses = (ids: Set<string>) =>
          props.usages.filter((u) => ids.has(u.action))
        if (source.open.value) {
          const label = translate(props.context.locale)
          const conflict = base !== revision()
          return h('div', { ref: area, class: 'fv-actions-builder' }, [
            source.render('x-action-library'),
            h('footer', [
              (conflict || invalidLibrary.value) &&
                h(
                  'span',
                  { role: 'alert' },
                  label(conflict ? 'conflict' : 'invalidSource'),
                ),
              button('cancel', label('cancel'), closeSource),
              button(
                'apply',
                label('apply'),
                () => {
                  if (
                    base !== revision() ||
                    source.error.value ||
                    invalidLibrary.value
                  )
                    return
                  emit('apply', pending.value!)
                  closeSource()
                  search.value = ''
                },
                conflict || !!source.error.value || invalidLibrary.value,
              ),
            ]),
          ])
        }
        if (d) {
          const related = callers(actions, d.id)
          const locked = related.size > 1 || uses(related).length > 0
          const update = (patch: Partial<Draft>) => {
            error.value = ''
            draft.value = { ...d, ...patch }
          }
          const param = (i: number, patch: Partial<Input>) =>
            update({
              inputs: d.inputs.map((v, j) =>
                j === i ? { ...v, ...patch } : v,
              ),
            })
          return h('div', { ref: area, class: 'fv-global-editor' }, [
            h('div', { class: 'fv-global-head' }, [
              h('label', [
                t('Action name', 'Nom de l’action', 'Nombre de la acción'),
                h('input', {
                  'data-global-name': '',
                  value: d.name,
                  onInput: (e: Event) =>
                    update({ name: (e.target as HTMLInputElement).value }),
                }),
              ]),
              h('code', d.id),
              button(
                'parameter',
                t('Add input', 'Ajouter un paramètre', 'Añadir parámetro'),
                () =>
                  update({
                    inputs: [
                      ...d.inputs,
                      { name: 'param' + (d.inputs.length + 1), type: 'string' },
                    ],
                  }),
                locked,
              ),
            ]),
            locked &&
              h(
                'small',
                t(
                  'Inputs are locked while this action is in use.',
                  'Les paramètres sont verrouillés tant que cette action est utilisée.',
                  'Los parámetros están bloqueados mientras se usa la acción.',
                ),
              ),
            ...d.inputs.map((input, i) =>
              h(
                'div',
                {
                  class: 'fv-global-head',
                  key: i,
                  role: 'group',
                  'aria-label':
                    t('Input', 'Paramètre', 'Parámetro') + ' ' + (i + 1),
                },
                [
                  h('input', {
                    'aria-label': t(
                      'Input name',
                      'Nom du paramètre',
                      'Nombre del parámetro',
                    ),
                    value: input.name,
                    disabled: locked,
                    onInput: (e: Event) =>
                      param(i, { name: (e.target as HTMLInputElement).value }),
                  }),
                  h(
                    'select',
                    {
                      'aria-label': t('Type', 'Type', 'Tipo'),
                      disabled: locked,
                      value: input.type,
                      onChange: (e: Event) =>
                        param(i, {
                          type: (e.target as HTMLSelectElement)
                            .value as Input['type'],
                        }),
                    },
                    ['string', 'number', 'boolean'].map((type) =>
                      h('option', { value: type }, type),
                    ),
                  ),
                  h('code', 'event.payload.' + input.name),
                  button(
                    'remove-input',
                    t('Remove', 'Retirer', 'Quitar'),
                    () =>
                      update({ inputs: d.inputs.filter((_, j) => j !== i) }),
                    locked,
                  ),
                ],
              ),
            ),
            error.value && h('p', { role: 'alert' }, error.value),
            h(Builder, {
              ...props.context,
              loadMonaco: props.loadMonaco,
              shared: true,
              excludesCallers: actions.some((a) => related.has(a.id)),
              inline: props.focusId !== undefined,
              document: d.document,
              globals: actions.filter((a) => !related.has(a.id)),
              conflict: props.conflict || d.base !== revision(),
              sources: [
                ...(props.context.sources ?? []),
                ...d.inputs.map((input) => ({
                  scope: 'event',
                  path: 'payload.' + input.name,
                  label: input.name,
                  type: input.type,
                })),
              ],
              onApply: save,
              onCancel: () => {
                draft.value = undefined
                emit('editing', false)
              },
            }),
          ])
        }
        const matches = actions.filter((a) =>
          (a.name + ' ' + a.id)
            .toLowerCase()
            .includes(search.value.trim().toLowerCase()),
        )
        const current =
          matches.find((a) => a.id === selected.value) ?? matches[0]
        const related = current
          ? callers(actions, current.id)
          : new Set<string>()
        const buttons = uses(related)
        const parents = actions.filter(
          (a) => related.has(a.id) && a.id !== current?.id,
        )
        const used = !!(buttons.length || parents.length)
        return h('div', { ref: area, class: 'fv-global-library' }, [
          h('div', { class: 'fv-global-head' }, [
            button('json', 'JSON', () => {
              base = revision()
              deleting.value = ''
              pending.value = props.library
              source.start(props.library, true)
              emit('editing', true)
            }),
            h('input', {
              type: 'search',
              placeholder: t(
                'Search actions',
                'Rechercher une action',
                'Buscar acciones',
              ),
              'aria-label': t(
                'Search actions',
                'Rechercher une action',
                'Buscar acciones',
              ),
              value: search.value,
              onInput: (e: Event) => {
                search.value = (e.target as HTMLInputElement).value
                deleting.value = ''
              },
            }),
            button(
              'new',
              t('New action', 'Nouvelle action', 'Nueva acción'),
              () => edit(),
            ),
          ]),
          !current
            ? h(
                'p',
                actions.length
                  ? t('No matches', 'Aucun résultat', 'Sin resultados')
                  : t(
                      'Create a sequence to reuse across buttons.',
                      'Créez une séquence à réutiliser sur plusieurs boutons.',
                      'Crea una secuencia reutilizable en varios botones.',
                    ),
              )
            : h('div', { class: 'fv-global-grid' }, [
                h(
                  'nav',
                  {
                    'aria-label': t(
                      'Global actions',
                      'Actions globales',
                      'Acciones globales',
                    ),
                  },
                  matches.map((a) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        key: a.id,
                        'aria-pressed': a === current,
                        onClick: () => {
                          selected.value = a.id
                          deleting.value = ''
                        },
                      },
                      [h('strong', a.name), h('code', a.id)],
                    ),
                  ),
                ),
                h('section', [
                  h('h3', current.name),
                  h('code', current.id),
                  h('div', { class: 'fv-global-head' }, [
                    button('edit', t('Edit', 'Modifier', 'Editar'), () =>
                      edit(current),
                    ),
                    button(
                      'duplicate',
                      t('Duplicate', 'Dupliquer', 'Duplicar'),
                      () => edit(current, true),
                    ),
                    button(
                      'delete',
                      t('Delete', 'Supprimer', 'Eliminar'),
                      () => {
                        deleting.value = current.id
                      },
                      used,
                    ),
                  ]),
                  deleting.value === current.id &&
                    !used &&
                    h('div', { class: 'fv-global-head' }, [
                      button(
                        'confirm',
                        t(
                          'Confirm deletion',
                          'Confirmer la suppression',
                          'Confirmar eliminación',
                        ),
                        () => {
                          emit('apply', {
                            version: 1,
                            actions: actions.filter((a) => a.id !== current.id),
                          })
                          deleting.value = ''
                        },
                      ),
                      button(
                        'cancel',
                        t('Cancel', 'Annuler', 'Cancelar'),
                        () => {
                          deleting.value = ''
                        },
                      ),
                    ]),
                  h(
                    'ol',
                    current.steps.map((step) =>
                      h('li', { key: step.id }, [
                        step.id,
                        ' · ',
                        h('code', step.type),
                      ]),
                    ),
                  ),
                  h(
                    'h4',
                    t('Used by', 'Utilisations', 'Usos') +
                      ' · ' +
                      (buttons.length + parents.length),
                  ),
                  !used &&
                    h(
                      'p',
                      t(
                        'No callers yet.',
                        'Aucun appel pour le moment.',
                        'Sin llamadas.',
                      ),
                    ),
                  ...parents.map((a) =>
                    button('caller', a.name + ' · ' + a.id, () => {
                      search.value = ''
                      selected.value = a.id
                      deleting.value = ''
                    }),
                  ),
                  ...buttons.map((u) =>
                    button(
                      'navigate',
                      u.label +
                        ' · ' +
                        u.event +
                        (u.action === current.id ? '' : ' → ' + u.action),
                      () => emit('navigate', u.nodeId),
                    ),
                  ),
                ]),
              ]),
        ])
      }
    },
  })
}
