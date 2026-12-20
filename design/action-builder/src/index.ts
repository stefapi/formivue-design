import { isEqual } from '@formivue/shared'
import { useSequence } from './sequence'
import { ActionSimulationPanel } from './Simulation'
import { useActionSource, monacoProp } from './source'
import { useInlineLibrary } from './inlineLibrary'
import { createGlobalActionManager, type GlobalActionUsage } from './manager'
export type { GlobalActionUsage } from './manager'
import { createInspector } from './inspector'
import type { VariableSource } from '@formivue-design/structure-editor'
import {
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  watch,
  type PropType,
} from 'vue'
import {
  StructureTree,
  type TreeCommand,
  type TreeResult,
} from '@formivue-design/structure-editor/vue'
import {
  type StepEdit,
  simpleActions as simple,
} from '@formivue-design/vue-settings-form'
import {
  checkActionCalls,
  ActionDocumentError,
  actionEvents,
  type GlobalAction,
  type HostActionChoice,
  type ActionStep,
  type ActionDocument,
  type ActionLibrary,
  type ActionEvent,
} from '@formivue/actions'
import { createActionSession, type Context, type Kind } from './model'
import { translate } from './labels'
export {
  createActionSession,
  type Context as ActionBuilderContext,
  type Value as ActionNodeValue,
} from './model'

export const ActionBuilder = defineComponent({
  name: 'ActionBuilder',
  props: {
    inline: Boolean,
    usages: Array as PropType<readonly GlobalActionUsage[]>,
    createGlobal: Boolean,
    initialEdit: Object as PropType<StepEdit>,
    initialAction: String as PropType<Kind>,
    loadMonaco: monacoProp,
    document: { type: Object as PropType<ActionDocument>, required: true },
    fields: { type: Array as PropType<simple.Target[]>, required: true },
    locale: { type: String, default: 'en' },
    conflict: Boolean,
    globals: Array as PropType<readonly GlobalAction[]>,
    shared: Boolean,
    excludesCallers: Boolean,
    host: Array as PropType<readonly HostActionChoice[]>,
    workflow: Array as PropType<readonly simple.ApprovalChoice[] | null>,
    pages: Array as PropType<readonly simple.RuleChoice[]>,
    rules: Array as PropType<readonly simple.RuleChoice[]>,
    connectors: Array as PropType<readonly simple.ConnectorChoice[]>,
    sources: Array as PropType<readonly VariableSource[]>,
  },
  emits: {
    apply: (doc: ActionDocument, library?: ActionLibrary) =>
      doc.version === 1 && (!library || library.version === 1),
    cancel: () => true,
  },
  setup(props, { emit, slots }) {
    type View = 'panel' | 'visual' | 'json' | 'simulation'
    const view = ref<View>(props.inline ? 'panel' : 'visual')
    const hasPanel = props.inline || !!slots.expanded
    const button = hasPanel && !props.shared
    let library: ReturnType<typeof useInlineLibrary> | undefined
    const context: Context = {
      protectResults: hasPanel,
      excludesCallers: props.excludesCallers,
      get globals() {
        return library?.pending.value?.actions ?? props.globals
      },
      get host() {
        return props.host
      },
      get workflow() {
        return props.workflow
      },
      get pages() {
        return props.pages
      },
      get rules() {
        return props.rules
      },
      get connectors() {
        return props.connectors
      },
      get sources() {
        return props.sources
      },
      get fields() {
        return props.fields
      },
      get locale() {
        return props.locale
      },
    }
    const scenarios = new Map<ActionEvent, string>()
    const policy = ref(props.document.policy)
    let session = createActionSession(props.document, context)
    const root = shallowRef(session.root)
    const selected = ref(root.value.id)
    const invalid = ref(false)
    const dependent = ref(false)
    const rejected = ref(false)
    const original = JSON.stringify(props.document)
    const conflict = () =>
      props.conflict || JSON.stringify(props.document) !== original
    function update(result: TreeResult) {
      dependent.value =
        result.status === 'rejected' && result.reason === 'dependent-result'
      rejected.value = result.status === 'rejected'
      if (!rejected.value) root.value = session.root
      return result
    }
    function add(parent: string, kind: Kind, globalId?: string) {
      const result = update(session.add(parent, kind, globalId))
      if (result.status === 'rejected') return false
      selected.value = result.id
      return true
    }
    if (button && props.usages) {
      library = useInlineLibrary(
        context,
        props,
        () => invalid.value || conflict(),
        (parent, id) => add(parent, 'action.call', id),
      )
      if (props.createGlobal) library.create(root.value.id)
    }
    if (props.initialAction) add(root.value.id, props.initialAction)
    watch(
      () => [
        props.fields,
        props.locale,
        props.sources,
        props.connectors,
        props.rules,
        context.globals,
        props.host,
        props.workflow,
        props.pages,
      ],
      () => update(session.refresh()),
      { deep: true },
    )
    function dispatch(command: TreeCommand) {
      return update(session.dispatch(command))
    }
    function current() {
      return policy.value
        ? { ...session.document, policy: policy.value }
        : session.document
    }
    type Row = typeof session.draft
    // Tree ids belong to one session. Match the persisted step or its fixed branch.
    function locate(
      row: Row,
      owner: string,
      branch?: string,
    ): string | undefined {
      if (row.value.kind !== 'list' && row.value.id === owner) {
        if (
          !branch ||
          row.value.kind === 'sequence' ||
          row.value.kind === 'parallel'
        )
          return row.id
        return (
          row.children.find(
            (c) => c.value.kind === 'list' && c.value.name === branch,
          )?.id ?? row.id
        )
      }
      for (const child of row.children) {
        const id = locate(child, owner, branch)
        if (id) return id
      }
    }
    function restoreSelection(next: Row, renamed?: string) {
      function match(row: Row, parent?: Row): string | undefined {
        if (row.id === selected.value) {
          if (row.value.kind !== 'list')
            return locate(next, renamed ?? row.value.id)
          if (parent && parent.value.kind !== 'list')
            return locate(next, parent.value.id, row.value.name)
        }
        for (const child of row.children) {
          const id = match(child, row)
          if (id) return id
        }
      }
      return match(session.draft) ?? next.id
    }
    function replace(doc: ActionDocument, renamed?: string) {
      const next = createActionSession(doc, context)
      if (button) {
        for (const event of actionEvents) {
          if (
            event !== 'click' &&
            !isEqual(next.document.events[event], props.document.events[event])
          )
            throw new ActionDocumentError('event', '/events/' + event)
        }
      }
      if (!next.valid) throw new TypeError()
      checkActionCalls(next.document, context.globals ?? [])
      const selection = restoreSelection(next.draft, renamed)
      session = next
      root.value = next.root
      selected.value = selection
      policy.value = next.document.policy
      rejected.value = false
    }
    const source = useActionSource(
      props,
      () => props.locale,
      (value) =>
        replace(
          (props.shared
            ? { version: 1, events: { click: value } }
            : value) as ActionDocument,
        ),
    )
    function apply() {
      if (
        !source.error.value &&
        !invalid.value &&
        !conflict() &&
        update(session.refresh()).status === 'valid'
      ) {
        const pending = library?.pending.value
        if (pending) emit('apply', current(), pending)
        else emit('apply', current())
      }
    }
    const inspector = createInspector(
      context,
      {
        get inline() {
          return view.value === 'panel'
        },
        shared: props.shared,
      },
      {
        session: () => session,
        sharedCall: library?.call,
        invalid,
        rejected,
        selected,
        policy,
        current,
        replace,
        update,
        add,
      },
    )
    function size(list: ActionStep[]): number {
      return list.reduce(
        (n, step) =>
          n +
          1 +
          ('steps' in step ? size(step.steps) : 0) +
          (step.type === 'condition'
            ? size(step.then) + size(step.else ?? [])
            : 0) +
          (step.type === 'try'
            ? size(step.catch ?? []) + size(step.finally ?? [])
            : 0),
        0,
      )
    }
    const sequence =
      hasPanel &&
      useSequence(context, {
        otherSteps: Object.entries(session.document.events).reduce(
          (total, [event, steps]) =>
            event === 'click' ? total : total + size(steps),
          0,
        ),
        root: () => root.value,
        selected: () => selected.value,
        select: (id) => {
          selected.value = id
        },
        dispatch,
        createGlobal: library?.create,
        add,
        locked: () => invalid.value || conflict(),
        inspector: (node) =>
          inspector({
            node,
            field: (name) => ({ 'data-structure-field': name }),
          }),
      })
    if (sequence && props.initialEdit) {
      const { branch } = props.initialEdit
      if (branch) {
        selected.value =
          locate(session.draft, branch.owner, branch.name) ?? root.value.id
      } else sequence.run(root.value, props.initialEdit)
    }
    const area = ref<HTMLElement>()
    if (sequence && (props.initialAction || props.initialEdit?.branch))
      sequence.focus()
    watch(view, () => {
      nextTick(() =>
        area.value
          ?.querySelector<HTMLElement>(
            '.fv-actions-modes [aria-pressed=true]:enabled',
          )
          ?.focus(),
      )
    })
    if (library)
      watch(library.editing, (current, previous) => {
        if (current || !previous) return
        nextTick(() => {
          const target = area.value?.querySelector<HTMLElement>(
            '[data-global-definition]:enabled',
          )
          if (target) target.focus()
          else if (sequence && view.value === 'panel') sequence.focus()
          else
            area.value
              ?.querySelector<HTMLElement>('[data-actions-visual]')
              ?.focus()
        })
      })
    function navigateViews(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return
      const group = event.currentTarget as HTMLElement
      const modes = Array.from(
        group.querySelectorAll<HTMLButtonElement>('button:enabled'),
      )
      const index = modes.indexOf(event.target as HTMLButtonElement)
      if (index < 0) return
      let next: number
      switch (event.key) {
        case 'ArrowRight':
          next = (index + 1) % modes.length
          break
        case 'ArrowLeft':
          next = (index + modes.length - 1) % modes.length
          break
        case 'Home':
          next = 0
          break
        case 'End':
          next = modes.length - 1
          break
        default:
          return
      }
      event.preventDefault()
      modes[next].focus()
    }
    return () => {
      const t = translate(props.locale)
      const panel = view.value === 'panel'
      const present = (content: ReturnType<typeof h>) =>
        !panel && slots.expanded ? slots.expanded({ content }) : content
      const definition = library?.render(GlobalActionManager)
      if (definition) return present(definition)
      const footer = h('footer', [
        library?.pending.value &&
          h('small', { role: 'status' }, t('sharedPending')),
        invalid.value || conflict() || rejected.value || !session.valid
          ? h(
              'span',
              { role: 'alert' },
              t(
                conflict()
                  ? 'conflict'
                  : dependent.value
                    ? 'dependent'
                    : rejected.value
                      ? 'rejected'
                      : 'fix',
              ),
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            onClick: () => emit('cancel'),
            'data-actions-cancel': '',
          },
          t('cancel'),
        ),
        h(
          'button',
          {
            type: 'button',
            disabled:
              !!source.error.value ||
              invalid.value ||
              conflict() ||
              !session.valid,
            onClick: apply,
            'data-actions-apply': '',
          },
          t(props.inline && props.shared ? 'sharedStage' : 'apply'),
        ),
      ])
      const switcher = (mode: View, label: string) =>
        h(
          'button',
          {
            type: 'button',
            ['data-actions-' + mode]: '',
            'aria-pressed': view.value === mode,
            disabled:
              !!source.error.value ||
              invalid.value ||
              ((mode === 'json' || mode === 'simulation') && !session.valid) ||
              (mode === 'simulation' && conflict()),
            onClick: () => {
              if (view.value === mode) return
              if (mode === 'json')
                source.start(props.shared ? current().events.click : current())
              view.value = mode
            },
          },
          label,
        )
      const content = h(
        'div',
        {
          ref: area,
          class: ['fv-actions-builder', panel && 'fv-actions-inline'],
        },
        [
          h(
            'div',
            {
              class: 'fv-actions-modes',
              onKeydown: navigateViews,
              role: 'group',
              'aria-label': t('views'),
            },
            [
              hasPanel && switcher('panel', t('panel')),
              switcher('visual', t('visual')),
              switcher('json', 'JSON'),
              switcher('simulation', t('simulation')),
            ],
          ),
          panel && sequence
            ? sequence.render()
            : view.value === 'simulation'
              ? h(ActionSimulationPanel, {
                  scenarios,
                  onScenario: (event: ActionEvent, text: string) =>
                    scenarios.set(event, text),
                  document: current(),
                  globals: context.globals,
                  clickOnly: button,
                  fields: props.fields.map((f) => f.path),
                  locale: props.locale,
                })
              : view.value === 'json'
                ? [
                    button && h('small', t('clickOnly')),
                    source.render(props.shared ? 'steps' : 'x-actions'),
                  ]
                : [
                    h('p', t('help')),
                    h(
                      StructureTree,
                      {
                        root: root.value,
                        locale: props.locale,
                        properties: true,
                        navigationLocked: invalid.value,
                        dispatch,
                        label: t('click'),
                        selectedId: selected.value,
                        'onUpdate:selectedId': (id) => {
                          selected.value = id
                        },
                      },
                      { properties: inspector },
                    ),
                  ],
          button &&
            panel &&
            h('small', { class: 'fv-actions-hint' }, t('selectionHint')),
          footer,
        ],
      )
      return present(content)
    }
  },
})

export const GlobalActionManager = createGlobalActionManager(ActionBuilder)
