import {
  defineComponent,
  h,
  onBeforeUnmount,
  ref,
  shallowRef,
  type PropType,
} from 'vue'
import {
  createRuleInspector,
  type RuleInspector,
  type RuleEvaluation,
  type Inspection,
} from '@formivue/rules-inspector'
import { labels } from './labels'

const operators: Record<string, string> = {
  eq: '=',
  neq: '≠',
  gt: '>',
  lt: '<',
  gte: '≥',
  lte: '≤',
}
const button = (caption: string, click: () => void, disabled = false) =>
  h('button', { type: 'button', onClick: click, disabled }, caption)

const TracePanel = defineComponent({
  props: {
    inspector: { type: Object as PropType<RuleInspector>, required: true },
    locale: String,
    recording: Boolean,
    traceTools: Boolean,
  },
  emits: ['reset'],
  setup(props, { emit }) {
    const inspector = props.inspector
    const history = shallowRef(inspector.history)
    const selected = shallowRef<Inspection>()
    const filter = ref('')
    const trace = ref<HTMLElement>()
    function disclose(open: boolean) {
      for (const row of trace.value?.querySelectorAll('details') ?? [])
        row.open = open
    }
    onBeforeUnmount(
      inspector.subscribe(() => {
        history.value = inspector.history
        if (selected.value && !history.value.includes(selected.value))
          selected.value = undefined
      }),
    )
    const t = (key: keyof typeof labels) =>
      labels[key][
        props.locale?.startsWith('fr')
          ? 1
          : props.locale?.startsWith('es')
            ? 2
            : 0
      ]
    const format = (value: unknown) =>
      value === undefined
        ? '—'
        : typeof value === 'boolean'
          ? t(value ? 'yes' : 'no')
          : JSON.stringify(value)
    function details(record: RuleEvaluation) {
      return h(
        'details',
        {
          key: JSON.stringify([record.id, record.row]),
          'data-status': record.status,
        },
        [
          h('summary', [
            h('span', { class: 'fv-trace-status' }, t(record.status)),
            h('strong', record.name || record.id),
            record.row && h('code', record.row),
          ]),
          h('div', { class: 'fv-trace-body' }, [
            h(
              'small',
              record.id + ' · ' + t('priority') + ' ' + record.priority,
            ),
            record.conditions.length > 0 && h('h4', t('conditions')),
            ...record.conditions.map((c) => {
              const op = c.field
                ? (operators[c.operator] ??
                  (c.operator === 'empty'
                    ? t('emptyField')
                    : c.operator === 'contains'
                      ? t('contains')
                      : c.operator))
                : t(c.operator as keyof typeof labels)
              const comparison = c.field
                ? [
                    c.field,
                    !c.skipped && 'actual' in c ? format(c.actual) : '',
                    op,
                    c.operator !== 'empty' && 'expected' in c
                      ? format(c.expected)
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')
                : op
              return h(
                'div',
                { style: { paddingInlineStart: c.depth * 12 + 'px' } },
                [
                  h('code', comparison),
                  ' · ',
                  c.skipped
                    ? t('skipped')
                    : c.result === undefined
                      ? '—'
                      : t(c.result ? 'yes' : 'no'),
                ],
              )
            }),
            record.reads.length > 0 && h('h4', t('reads')),
            ...record.reads.map((read) =>
              h('div', [
                h(
                  'code',
                  [
                    read.field,
                    read.aggregate,
                    read.footerId,
                    read.footerValue,
                    read.group !== undefined ? format(read.group) : undefined,
                  ]
                    .filter(Boolean)
                    .join(' · '),
                ),
                ' = ' + format(read.value),
              ]),
            ),
            record.actions.length > 0 &&
              h('h4', t(record.status === 'matched' ? 'then' : 'otherwise')),
            ...record.actions.map((action) =>
              h(
                'div',
                { class: 'fv-trace-action', 'data-action': action.status },
                [
                  h('code', action.target),
                  ' · ',
                  [
                    'setVisible',
                    'setReadOnly',
                    'setValue',
                    'setRequired',
                  ].includes(action.action)
                    ? t(action.action as keyof typeof labels)
                    : action.action,
                  'value' in action ? ' = ' + format(action.value) : '',
                  h(
                    'div',
                    t(action.status) +
                      (action.winner ? ' ' + action.winner : ''),
                  ),
                  action.status === 'applied' &&
                    (action.before !== undefined ||
                      action.after !== undefined) &&
                    h(
                      'small',
                      t('beforeAfter') +
                        ' · ' +
                        format(action.before) +
                        ' → ' +
                        format(action.after),
                    ),
                ],
              ),
            ),
          ]),
        ],
      )
    }
    return () => {
      const events = history.value
      const records = selected.value?.evaluations ?? inspector.current
      const visible = records.filter(
        (record) => !filter.value || record.status === filter.value,
      )
      const error = (selected.value ?? events[0])?.error
      return h(
        'section',
        { ref: trace, class: 'fv-trace', 'aria-label': t('title') },
        [
          h('header', [
            h('strong', t('title')),
            props.traceTools &&
              h(
                'span',
                { class: 'fv-trace-mode', 'data-live': !selected.value },
                selected.value ? '#' + selected.value.sequence : t('live'),
              ),
            button(
              t('reset'),
              () => {
                filter.value = ''
                emit('reset')
              },
              props.recording,
            ),
          ]),
          h('label', [
            t('history'),
            h(
              'select',
              {
                'aria-label': t('history'),
                value: selected.value?.sequence ?? '',
                onChange: (e: Event) => {
                  selected.value = events.find(
                    (event) =>
                      event.sequence ===
                      Number((e.target as HTMLSelectElement).value),
                  )
                },
              },
              [
                h('option', { value: '' }, t('live')),
                ...events.map((entry) =>
                  h(
                    'option',
                    { value: entry.sequence, key: entry.sequence },
                    '#' +
                      entry.sequence +
                      ' · ' +
                      new Date(entry.time).toLocaleTimeString() +
                      ' · ' +
                      t(entry.trigger) +
                      (entry.initializedPath
                        ? ' · ' + entry.initializedPath
                        : ''),
                  ),
                ),
              ],
            ),
          ]),
          h('header', [
            h(
              'select',
              {
                'aria-label': t('filter'),
                value: filter.value,
                onChange: (e: Event) => {
                  filter.value = (e.target as HTMLSelectElement).value
                },
              },
              (
                [
                  '',
                  'matched',
                  'unmatched',
                  'disabled',
                  'empty',
                  'failed',
                ] as const
              ).map((status) =>
                h(
                  'option',
                  { value: status },
                  t(status || 'all') +
                    ' (' +
                    records.filter((r) => !status || status === r.status)
                      .length +
                    ')',
                ),
              ),
            ),
            button(t('clear'), () => inspector.clearHistory(), !events.length),
          ]),
          props.traceTools &&
            selected.value &&
            h('div', { class: 'fv-trace-past' }, [
              h('span', t('past')),
              button(t('resume'), () => {
                selected.value = undefined
              }),
            ]),
          props.traceTools &&
            visible.length > 1 &&
            h('div', { class: 'fv-trace-disclosures' }, [
              button(t('expandAll'), () => disclose(true)),
              button(t('collapseAll'), () => disclose(false)),
            ]),
          error && h('p', { role: 'alert' }, error),
          !records.length && h('p', t('noRules')),
          records.length > 0 && !visible.length && h('p', t('noMatch')),
          ...visible.map(details),
        ],
      )
    }
  },
})

// The host owns the form, registry and schema. Remount only the isolated
// preview on reset. Trace updates rerender the panel, never the form.
export const RuleDebugger = defineComponent({
  name: 'RuleDebugger',
  props: {
    locale: { type: String, default: 'en' },
    limit: { type: Number, default: 50 },
    recording: Boolean,
    traceTools: Boolean,
  },
  setup(props, { slots }) {
    const session = ref(0)
    const inspector = createRuleInspector({ limit: props.limit })
    onBeforeUnmount(() => inspector.reset())
    return () =>
      h('div', { class: 'fv-rule-debugger' }, [
        h(
          'div',
          { key: session.value, class: 'fv-simulation' },
          slots.default?.({ onTrace: inspector.onTrace }),
        ),
        h(TracePanel, {
          inspector,
          locale: props.locale,
          recording: props.recording,
          traceTools: props.traceTools,
          onReset: () => {
            inspector.reset()
            session.value++
          },
        }),
      ])
  },
})
export { ScenarioPanel } from './ScenarioPanel'
export * from './RequestMockEditor'
export * from './http-adapters'
export * from './http-recorder'
export {
  RequestExpectationEditor,
  readRequestExpectations,
  type RequestExpectationDraft,
} from './RequestExpectationEditor'
