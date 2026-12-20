import type { StepEdit } from './stepTools'
import { ActionCatalog } from './ActionCatalog'
import { quickOptions, quickCommand, scalar, type Kind } from './catalog'
import {
  defineComponent,
  h,
  ref,
  inject,
  nextTick,
  shallowRef,
  toRaw,
  type PropType,
  type VNode,
} from 'vue'
import { overview } from './overview'
import { observer } from '@formivue/reactive-vue'
import { findActionUsages } from './usages'
import {
  parseActionDocument,
  parseActionLibrary,
  type ActionLibrary,
  type ActionDocument,
} from '@formivue/actions'
import { GlobalRegistry } from '@formivue-design/core'
import { useSelectedNode, useTree } from '@formivue-design/vue'
import { SettingsFormContext } from '../../shared/context'
import { Button, Dialog } from '@formivue-design/vue-ui'
import {
  build,
  commands,
  requiresTarget,
  targets,
  flowPages,
  simpleDraft,
  type Draft,
  type Command,
} from './model'

const control =
  'h-9 w-full min-w-0 rounded-lg border border-border bg-background px-2 text-sm font-normal text-foreground focus-visible:outline-2 focus-visible:outline-ring'
type Option = [string, string, string?]

export const ActionSetter = observer(
  defineComponent({
    name: 'ActionSetter',
    inheritAttrs: false,
    props: {
      value: Object as PropType<ActionDocument>,
      preset: { type: Object as PropType<ActionDocument>, required: true },
    },
    emits: ['change'],
    setup(props, { emit }) {
      const tree = useTree()
      const owner = useSelectedNode()
      const settings = inject(SettingsFormContext, null)
      const advanced = shallowRef<ActionDocument>()
      const initialEdit = shallowRef<StepEdit>()
      const newGlobal = ref(false)
      const initialAction = ref<Kind>()
      // The settings panel remounts on idle. Ignore events from the previous selection in the meantime.
      function ownsSelection() {
        const selection = tree?.operation?.selection.selected
        return (
          !owner ||
          !selection ||
          (selection.length === 1 &&
            selection[0] === owner.id &&
            tree.findById(owner.id) === owner)
        )
      }
      const panel = ref<HTMLElement>()
      let origin: string | undefined
      const close = () => {
        const edit = initialEdit.value
        const catalog = !!initialAction.value || newGlobal.value
        const id = origin
        newGlobal.value = false
        initialEdit.value = undefined
        initialAction.value = undefined
        advanced.value = undefined
        nextTick(() => {
          const root = panel.value
          if (!root || advanced.value || !ownsSelection()) return
          const row = Array.from(
            root.querySelectorAll<HTMLElement>('[data-action-step]'),
          ).find((el) => el.dataset.actionStep === id)
          const trigger = edit?.branch
            ? row?.querySelector<HTMLElement>(
                '[data-open-branch="' + edit.branch.name + '"]',
              )
            : row?.querySelector<HTMLElement>('[data-step-operation="edit"]')
          if (trigger) {
            for (
              let parent = trigger.parentElement;
              parent && parent !== root;
              parent = parent.parentElement
            )
              if (parent.tagName === 'DETAILS')
                (parent as HTMLDetailsElement).open = true
          }
          const target =
            trigger ??
            (catalog
              ? root.querySelector<HTMLElement>(
                  '[data-action-picker] > summary',
                )
              : null) ??
            root.querySelector<HTMLElement>('[data-action-advanced]')
          target?.focus()
        })
      }
      const draft = ref<Draft>()
      let base: string
      let libraryBase: string
      const revision = () =>
        JSON.stringify(tree?.props['x-action-library'] ?? null)
      return () => {
        const lang = GlobalRegistry.getDesignerLanguage()
        const i = lang.startsWith('fr') ? 1 : lang.startsWith('es') ? 2 : 0
        const t = (en: string, fr: string, es: string) => [en, fr, es][i]
        const original = props.value === undefined ? props.preset : props.value
        let parsed: ActionDocument
        try {
          parsed = advanced.value ?? parseActionDocument(original)
        } catch {
          return h(
            'p',
            { role: 'alert', 'data-action-readonly': '' },
            t(
              'Invalid actions. Check x-actions in the UI JSON.',
              'Actions invalides. Vérifiez x-actions dans le JSON UI.',
              'Acciones no válidas. Revisa x-actions en el JSON UI.',
            ),
          )
        }
        const source = simpleDraft(parsed)
        const builder = settings?.components?.ActionBuilder
        const actions = tree?.props['x-action-library']?.actions
        const globals = Array.isArray(actions) ? actions : []
        const preview = (doc: ActionDocument) =>
          overview(
            doc,
            i,
            settings,
            globals,
            builder && !draft.value
              ? (edit) => open(undefined, edit)
              : undefined,
          )
        const title = t(
          'Advanced actions',
          'Actions avancées',
          'Acciones avanzadas',
        )
        function open(kind?: Kind, edit?: StepEdit, create = false) {
          origin =
            edit?.branch?.owner ??
            (edit && parsed.events.click?.[edit.index]?.id)
          libraryBase = revision()
          newGlobal.value = create
          initialEdit.value = edit
          base = JSON.stringify(original)
          initialAction.value = kind
          advanced.value = parsed
        }
        const allFields = targets(tree)
        const append = !!(builder && parsed.events.click)
        const catalog =
          !draft.value &&
          (append || source) &&
          h(
            'details',
            {
              'data-action-picker': '',
              class: 'grid min-w-0 gap-2 rounded-lg border p-2',
            },
            [
              h(
                'summary',
                { class: 'cursor-pointer text-xs font-semibold text-primary' },
                append
                  ? t(
                      '+ Add a click action',
                      '+ Ajouter une action au clic',
                      '+ Añadir una acción de clic',
                    )
                  : t(
                      'Replace action',
                      'Remplacer l’action',
                      'Reemplazar la acción',
                    ),
              ),
              append &&
                h(
                  'button',
                  {
                    type: 'button',
                    'data-global-create': '',
                    class: 'text-xs font-medium text-primary',
                    onClick: () => open(undefined, undefined, true),
                  },
                  t(
                    'Create and call a global action',
                    'Créer et appeler une action globale',
                    'Crear y llamar una acción global',
                  ),
                ),
              h(ActionCatalog, {
                locale: lang,
                context: {
                  fields: allFields,
                  rules: settings?.actionRules,
                  connectors: settings?.actionConnectors,
                  globals,
                  host: settings?.actionHost,
                  workflow: settings?.actionWorkflow,
                  pages: flowPages(owner),
                  simpleOnly: !builder,
                  blur: !parsed.events.click,
                },
                onChoose: (kind: Kind) => {
                  if (append) open(kind)
                  else {
                    const command = quickCommand(kind)
                    if (command) edit({ command })
                  }
                },
              }),
            ],
          )
        const launch = (shortcut?: ActionDocument) =>
          builder &&
          parsed.events.click &&
          h(
            Button,
            {
              size: 'small',
              block: true,
              'data-action-advanced': '',
              disabled: !!draft.value && !shortcut?.events.click,
              onClick: () => {
                if (!draft.value) return open()
                if (
                  !shortcut?.events.click ||
                  base !== JSON.stringify(original)
                )
                  return
                open()
                advanced.value = shortcut
                draft.value = undefined
              },
            },
            () =>
              Object.keys(parsed.events).length > 1
                ? t(
                    'Edit click actions',
                    'Modifier les actions au clic',
                    'Editar las acciones de clic',
                  )
                : title,
          )
        if (advanced.value && builder) {
          const fields = allFields
          const conflict =
            base !== JSON.stringify(original) || libraryBase !== revision()
          const inline = !!(
            initialEdit.value ||
            initialAction.value ||
            newGlobal.value
          )
          const editor = () =>
            h(
              toRaw(builder),
              {
                document: advanced.value,
                usages: tree
                  ? conflict
                    ? []
                    : findActionUsages(tree)
                  : undefined,
                createGlobal: newGlobal.value,
                initialAction: initialAction.value,
                fields,
                sources: settings?.actionSources,
                rules: settings?.actionRules ?? [],
                globals,
                host: settings?.actionHost ?? [],
                workflow: settings?.actionWorkflow ?? null,
                pages: flowPages(owner),
                connectors: settings?.actionConnectors ?? [],
                locale: lang,
                conflict,
                onCancel: close,
                onApply: (doc: ActionDocument, library?: ActionLibrary) => {
                  if (
                    !ownsSelection() ||
                    base !== JSON.stringify(props.value ?? props.preset) ||
                    libraryBase !== revision()
                  )
                    return
                  const next = parseActionDocument(doc)
                  const changed = JSON.stringify(next) !== base
                  if (library)
                    tree.setProps({
                      'x-action-library': parseActionLibrary(library),
                    })
                  if (changed) emit('change', next)
                  else if (library)
                    tree.operation?.snapshotNow('update:node:actions')
                  close()
                },
                inline,
                initialEdit: initialEdit.value,
              },
              {
                expanded: ({ content }: { content: VNode }) =>
                  h(
                    Dialog,
                    {
                      open: true,
                      title,
                      style: { width: 'min(69rem,96vw)' },
                      'data-actions-dialog': '',
                      'onUpdate:open': (open: boolean) => {
                        if (!open) close()
                      },
                    },
                    { default: () => content },
                  ),
              },
            )
          return h(
            'div',
            { ref: panel, 'data-action-editor': '', class: 'min-w-0' },
            [editor()],
          )
        }
        const cancel = () => {
          draft.value = undefined
        }
        const discard = () =>
          h(Button, { size: 'small', type: 'text', onClick: cancel }, () =>
            t('Cancel', 'Annuler', 'Cancelar'),
          )
        if (draft.value && base !== JSON.stringify(original))
          return h('div', { role: 'alert' }, [
            t(
              'The action changed. Reload it to continue.',
              'L’action a changé. Rechargez-la pour continuer.',
              'La acción cambió. Vuelve a cargarla para continuar.',
            ),
            h(Button, { size: 'small', onClick: cancel }, () =>
              t('Reload', 'Recharger', 'Recargar'),
            ),
          ])
        if (!source)
          return h(
            'div',
            {
              ref: panel,
              'data-action-editor': '',
              class: 'grid min-w-0 gap-2 py-2',
            },
            [
              preview(parsed),
              catalog,
              launch(),
              !(builder && parsed.events.click) &&
                h(
                  'p',
                  {
                    'data-action-readonly': '',
                    class: 'rounded-lg bg-muted p-3 text-xs',
                  },
                  !builder && parsed.events.click
                    ? t(
                        'Read only. Enable ActionBuilder to edit click actions.',
                        'En lecture seule. Activez ActionBuilder pour modifier les actions au clic.',
                        'Solo lectura. Activa ActionBuilder para editar las acciones de clic.',
                      )
                    : t(
                        'Read only here. Edit this event in the UI JSON.',
                        'En lecture seule ici. Modifiez cet événement dans le JSON UI.',
                        'Solo lectura aquí. Edita este evento en el JSON UI.',
                      ),
                ),
            ],
          )
        const current = draft.value ?? source.draft
        const { event, command, field, value } = current
        const needsField = requiresTarget(command)
        const setValue = command === 'field.setValue'
        const fields = needsField
          ? allFields.filter((item) => !setValue || scalar(item))
          : []
        const target = fields.find((item) => item.path === field)
        const next = build(source, current, target)
        function edit(patch: Partial<Draft>) {
          if (!draft.value) base = JSON.stringify(original)
          draft.value = { ...current, ...patch }
        }
        function select(
          key: string,
          label: string,
          selected: string,
          choices: Option[],
          onChange: (choice: string) => void,
        ) {
          return h(
            'label',
            { class: 'grid min-w-0 gap-1 text-xs font-medium' },
            [
              label,
              h(
                'select',
                {
                  class: control,
                  'data-action-setting': key,
                  value: selected,
                  onChange: (e: Event) =>
                    onChange((e.target as HTMLSelectElement).value),
                },
                choices.map(([id, text, reason]) =>
                  h(
                    'option',
                    { key: id, value: id, disabled: !id || !!reason },
                    reason ? text + ' — ' + reason : text,
                  ),
                ),
              ),
            ],
          )
        }
        const click = t('On click', 'Au clic', 'Al hacer clic')
        const blur = t(
          'On loss of focus',
          'À la perte du focus',
          'Al perder el foco',
        )
        const description = commands[command][i]
        const formattedValue =
          target?.type === 'boolean'
            ? value === 'true'
              ? t('Yes', 'Oui', 'Sí')
              : t('No', 'Non', 'No')
            : target?.type === 'string'
              ? JSON.stringify(value)
              : value
        const summary =
          (event === 'click' ? click : blur) +
          ', ' +
          description[0].toLowerCase() +
          description.slice(1) +
          (target ? ' « ' + target.label + ' »' : '') +
          (setValue ? ' → ' + formattedValue : '') +
          '.'
        const missing = t(
          'Choose an existing field.',
          'Sélectionnez un champ existant.',
          'Selecciona un campo existente.',
        )
        const shortcuts = [
          select(
            'trigger',
            t('Trigger', 'Déclencheur', 'Disparador'),
            event,
            [
              ['click', click],
              ['blur', blur],
            ],
            (choice) =>
              edit(
                choice === 'blur'
                  ? {
                      event: 'blur',
                      command: needsField ? 'field.validate' : 'form.validate',
                    }
                  : { event: 'click' },
              ),
          ),
          event === 'blur' &&
            h(
              'p',
              { class: 'text-xs text-muted-foreground' },
              t(
                'Only validation runs on focus loss.',
                'Seule une validation peut se lancer à la perte du focus.',
                'Al perder el foco solo se puede validar.',
              ),
            ),
          select(
            'command',
            t('Action', 'Action', 'Acción'),
            command,
            quickOptions({ fields: allFields, blur: event === 'blur' }, i),
            (choice) => edit({ command: choice as Command }),
          ),
          needsField &&
            select(
              'field',
              t('Target field', 'Champ cible', 'Campo de destino'),
              target ? field : '',
              [
                [
                  '',
                  field
                    ? field +
                      ' — ' +
                      t('unavailable', 'indisponible', 'no disponible')
                    : t(
                        'Select a field',
                        'Choisir un champ',
                        'Elegir un campo',
                      ),
                ],
                ...fields.map(({ path, label }): Option => [
                  path,
                  label === path ? path : label + ' · ' + path,
                ]),
              ],
              (path) => edit({ field: path, value: '' }),
            ),
          setValue &&
            target &&
            (target.type === 'boolean'
              ? select(
                  'value',
                  t('Value', 'Valeur', 'Valor'),
                  value,
                  [
                    ['', '—'],
                    ['true', t('Yes', 'Oui', 'Sí')],
                    ['false', t('No', 'Non', 'No')],
                  ],
                  (value) => edit({ value }),
                )
              : h('label', { class: 'grid gap-1 text-xs font-medium' }, [
                  t('Value', 'Valeur', 'Valor'),
                  h('input', {
                    class: control,
                    type: target.type === 'string' ? 'text' : 'number',
                    step: target.type === 'integer' ? 1 : 'any',
                    'data-action-setting': 'value',
                    value,
                    onInput: (e: Event) =>
                      edit({ value: (e.target as HTMLInputElement).value }),
                  }),
                ])),
          command === 'field.focus' &&
            h(
              'small',
              t(
                'Requires focus support from the field or host.',
                'Le champ ou l’application doit gérer le focus.',
                'El campo o la aplicación debe gestionar el foco.',
              ),
            ),
          h(
            'p',
            {
              role: 'status',
              class: [
                next && !draft.value
                  ? 'sr-only'
                  : 'rounded-lg p-3 text-xs leading-relaxed break-words',
                next
                  ? 'bg-primary/10 text-foreground'
                  : 'bg-destructive/10 text-destructive',
              ],
            },
            next
              ? summary
              : !target
                ? missing
                : t(
                    'Enter a valid value.',
                    'Saisissez une valeur valide.',
                    'Introduce un valor válido.',
                  ),
          ),
          draft.value &&
            h('div', { class: 'flex flex-wrap justify-end gap-2' }, [
              discard(),
              h(
                Button,
                {
                  type: 'primary',
                  size: 'small',
                  'data-action-apply': '',
                  disabled: !next,
                  onClick: () => {
                    if (
                      !ownsSelection() ||
                      !next ||
                      base !== JSON.stringify(props.value ?? props.preset)
                    )
                      return
                    if (
                      target &&
                      !targets(tree).some(
                        (item) =>
                          item.path === field && item.type === target.type,
                      )
                    )
                      return
                    emit('change', next)
                    cancel()
                  },
                },
                () => t('Apply', 'Appliquer', 'Aplicar'),
              ),
            ]),
        ]
        return h(
          'div',
          {
            ref: panel,
            'data-action-editor': '',
            class: 'grid min-w-0 gap-3 py-2',
          },
          [
            (!draft.value || next) && preview(draft.value ? next : parsed),
            catalog,
            launch(next),
            append
              ? h(
                  'details',
                  {
                    key: 'quick',
                    class: 'grid min-w-0 gap-2',
                    open: !!draft.value,
                  },
                  [
                    h(
                      'summary',
                      { class: 'cursor-pointer text-xs font-medium' },
                      t(
                        'Trigger and shortcuts',
                        'Déclencheur et raccourcis',
                        'Disparador y accesos rápidos',
                      ),
                    ),
                    ...shortcuts,
                  ],
                )
              : shortcuts,
          ],
        )
      }
    },
  }),
)
