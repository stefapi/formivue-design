import {
  monacoProp,
  SourceProblem,
  useReactionText,
} from './reaction-editor/source'
import { useCodeEditor } from '@formivue-design/vue-settings-form'
import {
  ReactionReplay,
  replayFields,
  writerProp,
} from './reaction-editor/replay'
export { ReactionReplay, replayFields } from './reaction-editor/replay'
import {
  compileDeclarativeReactions,
  isReactionId,
  type DeclarativeReactions,
  type ReactionRequest,
} from '@formivue/json-schema'
import { toJS } from '@formivue/reactive'
import {
  defineComponent,
  h,
  computed,
  nextTick,
  shallowRef,
  toRaw,
  useId,
  type PropType,
} from 'vue'
import { observer } from '@formivue/reactive-vue'
import type { TreeNode } from '@formivue-design/core'
import { Dialog } from '@formivue-design/vue-ui'
import {
  VariablePicker,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import {
  createReactionSession,
  reactionTargets,
  reactionContext,
  reactionEffects,
  reactionTriggers,
  type ReactionContext,
  type ReactionEntry,
  type ReactionDocument,
} from './reaction-structure'
import { reference } from './expressions/model'
import { translate } from './reaction-editor/labels'
import { ReactionEditor, fieldContext, button } from './reaction-editor/single'
export {
  ReactionEditor,
  fieldContext,
  reactionTemplate,
  type Template,
} from './reaction-editor/single'

export interface ReactionConnectorChoice {
  id: string
  name: string
  method: 'GET' | 'POST'
  inputs: readonly string[]
  body?: string
  output: { field: string; path: string; kind: 'value' | 'options' }
}
const connectorProp = {
  type: Array as PropType<readonly ReactionConnectorChoice[]>,
  default: () => [],
}
interface SingleEditor {
  snapshot(): ReactionDocument | undefined
  review(): void
  replace(value: ReactionDocument): void
}

export const ReactionSequenceEditor = defineComponent({
  name: 'ReactionSequenceEditor',
  props: {
    initial: Array as PropType<ReactionEntry[]>,
    loadMonaco: monacoProp,
    owner: Object as PropType<TreeNode>,
    writers: writerProp,
    projectConnectors: connectorProp,
    connectors: connectorProp,
    context: { type: Object as PropType<ReactionContext>, required: true },
  },
  emits: {
    confirm: (entries: ReactionEntry[]) => !!entries,
    cancel: () => true,
  },
  setup(props, { emit }) {
    let serial = 0
    const targets = computed(() => reactionTargets(props.context))
    function create(entry?: ReactionEntry) {
      if (entry) reactionTriggers(entry)
      const id = ++serial
      const mode = shallowRef(entry?.mode)
      const identifier = shallowRef(entry?.id ?? '')
      const editor = shallowRef<SingleEditor>()
      const target = shallowRef(
        entry?.target ? reference(entry.target) : undefined,
      )
      const effects = shallowRef(entry?.effects?.slice())
      const request = shallowRef<ReactionRequest>(
        entry?.request ? { ...entry.request } : undefined,
      )
      const connector = computed(() =>
        props.connectors.find((c) => c.id === request.value?.connector),
      )
      const automatic = computed(
        () =>
          connector.value?.method === 'GET' &&
          !(
            connector.value.output.kind === 'value' &&
            connector.value.inputs.includes(connector.value.output.field)
          ),
      )
      const unavailable = computed(
        () =>
          request.value &&
          (!connector.value ||
            (request.value.mode === 'auto' && !automatic.value)),
      )
      const context = computed(() =>
        reactionContext(props.context, target.value),
      )
      const triggers = computed(() =>
        reactionTriggers({
          target: target.value,
          effects: effects.value,
          mode: mode.value,
        }),
      )
      const snapshot = computed<ReactionEntry | undefined>(() => {
        const reaction = editor.value?.snapshot()
        if (!reaction || !context.value || unavailable.value) return
        return {
          ...(mode.value ? { id: identifier.value, mode: mode.value } : {}),
          ...(request.value ? { request: request.value } : {}),
          ...(target.value ? { target: target.value } : {}),
          ...(effects.value ? { effects: effects.value } : {}),
          reaction,
        }
      })
      return {
        id,
        mode,
        identifier,
        request,
        connector,
        automatic,
        unavailable,
        editor,
        target,
        effects,
        context,
        triggers,
        snapshot,
        initial: entry?.reaction,
      }
    }
    const rows = shallowRef(
      props.initial ? toRaw(props.initial).map(create) : [create()],
    )
    const active = shallowRef(rows.value[0])
    const shortcuts = useId()
    const orderBar = shallowRef<HTMLElement>()
    function focusSelection() {
      nextTick(() =>
        orderBar.value
          ?.querySelector<HTMLButtonElement>(
            '[aria-pressed=true], button:not([aria-pressed])',
          )
          ?.focus(),
      )
    }
    function navigate(event: KeyboardEvent, i: number) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      const last = rows.value.length - 1
      const next =
        event.key === 'ArrowLeft'
          ? i - 1
          : event.key === 'ArrowRight'
            ? i + 1
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? last
                : undefined
      if (next === undefined) return
      event.preventDefault()
      event.stopPropagation()
      if (next < 0 || next > last || next === i) return
      if (event.altKey) {
        active.value = rows.value[i]
        move(next - i)
      } else {
        active.value = rows.value[next]
        focusSelection()
      }
    }
    const drafts = computed(() => rows.value.map((row) => row.snapshot.value))
    const document = computed(() => {
      if (!drafts.value.every(Boolean)) return
      const value: DeclarativeReactions = {
        version: 1,
        entries: drafts.value as ReactionEntry[],
      }
      try {
        compileDeclarativeReactions(value)
        return value
      } catch {
        return
      }
    })
    const text = useReactionText<DeclarativeReactions>(
      {
        get locale() {
          return props.context.locale
        },
        get loadMonaco() {
          return props.loadMonaco
        },
      },
      () => document.value,
      (value) => {
        const t = translate(props.context.locale)
        compileDeclarativeReactions(value)
        // Validate every row against the host catalog before touching any live editor.
        const staged = value.entries.map((entry, i) => {
          const row = create(entry)
          const context = row.context.value
          const path = '/entries/' + i
          if (!context)
            throw new SourceProblem(path + '/target · ' + t('missing'))
          if (row.unavailable.value)
            throw new SourceProblem(
              path + '/request · ' + t('missingConnector'),
            )
          const candidate = createReactionSession(entry.reaction, context)
          if (!candidate.valid) {
            const queue = [candidate.root]
            for (const node of queue) {
              const issue = node.diagnostics.find((d) => d.severity === 'error')
              if (issue) throw new SourceProblem(path + ' · ' + issue.message)
              queue.push(...node.children)
            }
            throw new SourceProblem(path + ' · ' + t('unsupported'))
          }
          return row
        })
        const index = rows.value.indexOf(active.value)
        rows.value = staged.map((row, i) => {
          const previous = rows.value[i]
          if (
            !previous?.snapshot.value ||
            JSON.stringify(previous.target.value) !==
              JSON.stringify(row.target.value)
          )
            return row
          previous.editor.value.replace(row.initial)
          previous.mode.value = row.mode.value
          previous.identifier.value = row.identifier.value
          previous.request.value = row.request.value
          previous.effects.value = row.effects.value
          return previous
        })
        active.value =
          rows.value[Math.min(Math.max(0, index), rows.value.length - 1)]
      },
    )
    const simulating = shallowRef(false)
    const fields = computed(() => {
      if (!document.value) return []
      if (!props.owner)
        return [
          {
            path: 'self',
            document: document.value,
            connectors: props.connectors,
          },
        ]
      let root = props.owner
      while (root.parent && root.componentName !== 'Form') root = root.parent
      return replayFields(root, props.projectConnectors, {
        node: props.owner,
        document: document.value,
      })
    })
    function freshId() {
      let i = 1
      while (rows.value.some((r) => r.identifier.value === 'reaction_' + i)) i++
      return 'reaction_' + i
    }
    function add(copy?: ReactionEntry) {
      const next = create(copy?.id ? { ...copy, id: freshId() } : copy)
      const list = rows.value.slice()
      list.splice(list.indexOf(active.value) + 1, 0, next)
      rows.value = list
      active.value = next
      focusSelection()
    }
    function move(offset: number) {
      const list = rows.value.slice()
      const i = list.indexOf(active.value)
      list.splice(i, 1)
      if (offset) list.splice(i + offset, 0, active.value)
      else active.value = list[i] ?? list[i - 1]
      rows.value = list
      focusSelection()
    }
    async function confirm() {
      await nextTick()
      if (text.error.value) return
      const invalid = rows.value.find((row) => !row.snapshot.value)
      if (invalid) {
        active.value = invalid
        focusSelection()
        await nextTick()
        if (invalid.context.value) invalid.editor.value?.review()
        return
      }
      if (document.value)
        emit('confirm', structuredClone(document.value.entries))
    }
    return () => {
      const { locale } = props.context
      const t = translate(locale)
      const row = active.value
      const index = rows.value.indexOf(row)
      const list = rows.value
      const target = row?.target.value
      const effects = row?.effects.value
      const request = row?.request.value
      const connector = row?.connector.value
      const valid = drafts.value.every(Boolean)
      return h('section', { class: 'fv-rx', 'aria-label': t('order') }, [
        h('p', { class: 'fv-rx-note' }, t('runtime')),
        props.owner &&
          'x-reactions' in props.owner.props &&
          h('small', t('preserved')),
        h(
          'div',
          {
            ref: orderBar,
            class: 'fv-rx-order',
            role: 'group',
            'aria-label': t('order'),
            inert: !!text.error.value,
          },
          [
            h('div', { class: 'fv-rx-heading' }, [
              h('strong', t('order')),
              h(
                'span',
                { 'aria-live': 'polite', 'aria-atomic': 'true' },
                row ? index + 1 + ' / ' + list.length : t('empty'),
              ),
              list.length > 1 && h('small', { id: shortcuts }, t('shortcuts')),
            ]),
            ...list.map((item, i) =>
              h(
                'button',
                {
                  key: item.id,
                  type: 'button',
                  'aria-pressed': item === row,
                  'aria-describedby': list.length > 1 ? shortcuts : undefined,
                  'aria-invalid': !item.snapshot.value,
                  tabindex: item === row ? 0 : -1,
                  onKeydown: (event: KeyboardEvent) => navigate(event, i),
                  onClick: () => (active.value = item),
                },
                [
                  i +
                    1 +
                    ' · ' +
                    (item.mode.value
                      ? item.identifier.value
                      : (item.connector.value?.name ??
                        item.target.value?.path ??
                        t('self'))),
                  !item.snapshot.value &&
                    h('span', { 'aria-label': t('invalid') }, ' !'),
                ],
              ),
            ),
            h('div', { class: 'fv-rx-actions' }, [
              button(t('add'), () => add(), list.length >= 64),
              row &&
                button(
                  t('duplicate'),
                  () => add(row.snapshot.value),
                  !row.snapshot.value || list.length >= 64,
                ),
              row && button(t('up'), () => move(-1), !index),
              row &&
                button(t('down'), () => move(1), index === list.length - 1),
              row && button(t('delete'), () => move(0)),
            ]),
          ],
        ),
        row &&
          h(
            'div',
            { class: 'fv-rx-config', key: row.id, inert: !!text.error.value },
            [
              h('label', [
                h('input', {
                  type: 'checkbox',
                  checked: !!target,
                  disabled: !!request || (!target && !targets.value.length),
                  onChange: () =>
                    (row.target.value = target
                      ? undefined
                      : reference(targets.value[0])),
                }),
                t('other'),
              ]),
              target &&
                h(VariablePicker, {
                  label: t('target'),
                  locale,
                  current: target,
                  sources: targets.value,
                  onSelect: (v: VariableSource) =>
                    (row.target.value = reference(v)),
                }),
              !row.context.value &&
                h('strong', { role: 'alert' }, t('missing')),
              h('label', [
                h('input', {
                  type: 'checkbox',
                  checked: !!effects,
                  disabled: !!request || row.mode.value === 'manual',
                  onChange: () =>
                    (row.effects.value = effects ? undefined : []),
                }),
                t('explicit'),
              ]),
              (props.connectors.length > 0 || request) &&
                h('label', [
                  t('connector'),
                  h(
                    'select',
                    {
                      value: request?.connector ?? '',
                      disabled: !!target || !!effects || !!row.mode.value,
                      onChange: (e: Event) => {
                        const id = (e.target as HTMLSelectElement).value
                        const choice = props.connectors.find((c) => c.id === id)
                        row.request.value = choice
                          ? { connector: id, mode: 'manual', debounceMs: 0 }
                          : undefined
                      },
                    },
                    [
                      h('option', { value: '' }, t('local')),
                      request &&
                        !connector &&
                        h(
                          'option',
                          { value: request.connector },
                          request.connector,
                        ),
                      ...props.connectors.map((c) =>
                        h('option', { value: c.id }, c.method + ' · ' + c.name),
                      ),
                    ],
                  ),
                ]),
              row.unavailable.value &&
                h('strong', { role: 'alert' }, t('missingConnector')),
              request &&
                connector &&
                h('fieldset', { class: 'fv-rx-remote' }, [
                  h('legend', connector.name),
                  h(
                    'code',
                    [
                      connector.method,
                      connector.body,
                      connector.inputs.join(', '),
                    ]
                      .filter(Boolean)
                      .join(' · ') +
                      ' → ' +
                      (connector.output.path || '$') +
                      ' → ' +
                      connector.output.field +
                      ' (' +
                      t(connector.output.kind) +
                      ')',
                  ),
                  row.automatic.value &&
                    h('label', [
                      h('input', {
                        type: 'checkbox',
                        checked: request.mode === 'auto',
                        onChange: () =>
                          (row.request.value =
                            request.mode === 'auto'
                              ? { ...request, mode: 'manual', debounceMs: 0 }
                              : { ...request, mode: 'auto', debounceMs: 300 }),
                      }),
                      t('automatic'),
                    ]),
                  request.mode === 'auto' &&
                    row.automatic.value &&
                    h('label', [
                      t('delay'),
                      h('input', {
                        type: 'number',
                        min: 0,
                        max: 60000,
                        value: request.debounceMs,
                        onChange: (e: Event) => {
                          const input = e.target as HTMLInputElement
                          if (input.value && input.validity.valid)
                            row.request.value = {
                              ...request,
                              debounceMs: input.valueAsNumber,
                            }
                          else input.value = String(request.debounceMs)
                        },
                      }),
                    ]),
                  h(
                    'small',
                    request.mode === 'auto' ? t('readHint') : t('manualHint'),
                  ),
                ]),
              !request &&
                h('label', [
                  t('runMode'),
                  h(
                    'select',
                    {
                      'data-reaction-mode': '',
                      value: row.mode.value ?? 'auto',
                      onChange: (event: Event) => {
                        const mode = (event.target as HTMLSelectElement).value
                        row.mode.value =
                          mode === 'manual' || mode === 'mixed'
                            ? mode
                            : undefined
                        if (row.mode.value && !row.identifier.value)
                          row.identifier.value = freshId()
                      },
                    },
                    [
                      h('option', { value: 'auto' }, t('byEvent')),
                      h('option', { value: 'manual' }, t('byAction')),
                      h('option', { value: 'mixed' }, t('mixed')),
                    ],
                  ),
                ]),
              row.mode.value &&
                h('label', [
                  t('reactionId'),
                  h('input', {
                    'data-reaction-id': '',
                    type: 'text',
                    value: row.identifier.value,
                    onInput: (event: Event) =>
                      (row.identifier.value = (
                        event.target as HTMLInputElement
                      ).value.trim()),
                  }),
                ]),
              row.mode.value &&
                (!isReactionId(row.identifier.value) ||
                  list.some(
                    (other) =>
                      other !== row &&
                      other.mode.value &&
                      other.identifier.value === row.identifier.value,
                  )) &&
                h('small', { role: 'alert' }, t('idIssue')),
              !request &&
                h(
                  'small',
                  { role: 'status' },
                  t('trigger') +
                    ' · ' +
                    ([
                      ...(row.mode.value ? [t('commandTrigger')] : []),
                      ...row.triggers.value.map((e) => t(e)),
                    ].join(', ') || t('none')),
                ),
              effects &&
                row.mode.value !== 'manual' &&
                h('fieldset', [
                  h('legend', t('events')),
                  ...reactionEffects.map((e) =>
                    h('label', { key: e }, [
                      h('input', {
                        type: 'checkbox',
                        checked: effects.includes(e),
                        onChange: () =>
                          (row.effects.value = effects.includes(e)
                            ? effects.filter((v) => v !== e)
                            : [...effects, e]),
                      }),
                      t(e),
                    ]),
                  ),
                ]),
            ],
          ),
        ...list.map((item) =>
          h(
            'div',
            {
              key: 'body' + item.id,
              hidden: item !== row,
              inert: !!text.error.value,
            },
            [
              h(ReactionEditor, {
                embedded: true,
                loadMonaco: props.loadMonaco,
                remote: !!item.request.value,
                ref: item.editor,
                initial: item.initial,
                context: item.context.value ?? props.context,
              }),
            ],
          ),
        ),
        simulating.value &&
          document.value &&
          h(ReactionReplay, {
            fields: fields.value,
            writers: props.writers,
            locale,
          }),
        h('div', { class: 'fv-rx-footer' }, [
          document.value &&
            h(
              'button',
              {
                type: 'button',
                'aria-expanded': simulating.value,
                onClick: () => (simulating.value = !simulating.value),
              },
              t('offline'),
            ),
          valid &&
            !document.value &&
            h('strong', { role: 'alert' }, t('unsupported')),
          text.render(document.value, { version: 1, entries: [] }),
          button(t('cancel'), () => emit('cancel')),
          button(
            valid ? t('save') : t('invalid'),
            confirm,
            !!text.error.value || (valid && !document.value),
            true,
          ),
        ]),
      ])
    }
  },
})
export const DesignerReactionEditor = observer(
  defineComponent({
    props: {
      loadMonaco: monacoProp,
      target: { type: Object as PropType<TreeNode>, required: true },
      locale: String,
      writers: writerProp,
      published: Array as PropType<readonly VariableSource[]>,
      connectors: connectorProp,
    },
    emits: ['close'],
    setup(props, { emit }) {
      const loader = useCodeEditor()?.loader
      const loadMonaco = loader ? () => loader.init() : undefined
      const close = () => emit('close')
      const initial: DeclarativeReactions | undefined = toJS(
        props.target.props['x-declarative-reactions'],
      )
      if (initial !== undefined) compileDeclarativeReactions(initial)
      return () => {
        const context = fieldContext(props.target, props.locale)
        context.sources = context.sources.concat(
          (props.published ?? [])
            .filter(({ scope }) => scope === 'context' || scope === 'steps')
            .map((source) => ({ ...source, property: 'value' })),
        )
        const parts: string[] = []
        for (
          let node = props.target;
          node?.parent && node.componentName !== 'Form';
          node = node.parent
        ) {
          if (node.props.type !== 'void')
            parts.unshift(node.props.name || node.id)
        }
        const connectors = props.connectors.filter(
          (c) => c.output.field === parts.join('.'),
        )
        return h(
          Dialog,
          {
            open: true,
            'data-reaction-dialog': 'visual',
            title: [
              translate(props.locale)('title'),
              props.target.props.title || props.target.props.name,
            ]
              .filter(Boolean)
              .join(' · '),
            style: { width: 'min(70rem,96vw)', maxWidth: '96vw' },
            onCancel: close,
          },
          {
            default: () =>
              h(ReactionSequenceEditor, {
                context,
                connectors,
                owner: props.target,
                loadMonaco: props.loadMonaco ?? loadMonaco,
                projectConnectors: props.connectors,
                writers: props.writers,
                initial: initial?.entries,
                onCancel: close,
                onConfirm: (draft: ReactionEntry[]) => {
                  props.target.setProps({
                    'x-declarative-reactions': { version: 1, entries: draft },
                  })
                  close()
                },
              }),
          },
        )
      }
    },
  }),
)
