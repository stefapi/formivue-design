import { monacoProp, useReactionText } from './reaction-editor/source'
import {
  defineComponent,
  h,
  reactive,
  ref,
  shallowReactive,
  computed,
  watch,
  type PropType,
  type VNode,
} from 'vue'
import {
  compileExpression,
  arithmetic,
  numberAggregates,
  maxDecimals,
  roundingModes,
  comparisons,
  expressionLimits,
  type ExpressionError,
  type Expression,
  type ExpressionType,
  type ExpressionReader,
  type Reference,
  type Scalar,
} from '@formivue/shared/expressions'
import {
  VariablePicker,
  createVariableCatalog,
  variablePath,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import {
  choices,
  choice,
  literal,
  seed,
  reference,
  checkedTree,
  previewExpression,
  type Choice,
} from './expressions/model'
import { messages } from './expressions/messages'
export { previewExpression, type Preview } from './expressions/model'
export type { Expression, ExpressionType } from '@formivue/shared/expressions'

const symbols = {
  eq: '=',
  neq: '≠',
  gt: '>',
  lt: '<',
  gte: '≥',
  lte: '≤',
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
}
const key = (r: Reference) => r.scope + ':' + r.path
const valueOf = (e: Event) => (e.target as HTMLInputElement).value
function button(label: string, run: () => void, disabled = false) {
  return h('button', { type: 'button', disabled, onClick: run }, label)
}
function select<T extends string>(
  label: string,
  value: T,
  options: readonly T[],
  text: (item: T) => string,
  set: (item: T) => void,
) {
  return h(
    'select',
    {
      'aria-label': label,
      value,
      onChange: (e: Event) => set(valueOf(e) as T),
    },
    options.map((item) => h('option', { value: item }, text(item))),
  )
}

export const ExpressionBuilder = defineComponent({
  name: 'ExpressionBuilder',
  props: {
    loadMonaco: monacoProp,
    modelValue: { type: Object as PropType<Expression>, required: true },
    sources: {
      type: Array as PropType<readonly VariableSource[]>,
      default: () => [],
    },
    expectedType: {
      type: String as PropType<ExpressionType>,
      default: 'unknown',
    },
    read: Function as PropType<ExpressionReader>,
    locale: String,
  },
  emits: {
    'source-invalid': (invalid: boolean) => typeof invalid === 'boolean',
    'update:modelValue': (value: Expression) => !!value,
  },
  setup(props, { emit }) {
    const samples = reactive(new Map<string, Scalar | Scalar[]>())
    const columns = computed(() =>
      props.sources.filter(
        (source) =>
          source.path.includes('.*.') &&
          catalog.value.typeOf(source) !== undefined &&
          checkedTree({
            kind: 'aggregate',
            op: 'count',
            source: reference(source),
          }).tree,
      ),
    )
    const catalog = computed(() => createVariableCatalog(props.sources))
    const draft = computed(() => checkedTree(props.modelValue))
    const preview = computed(() =>
      previewExpression(
        props.modelValue,
        props.sources,
        props.read ?? ((r) => samples.get(key(r))),
        props.expectedType,
      ),
    )
    const rejected = ref<ExpressionError>()
    const update = (value: Expression) => {
      // Keep the editable tree intact when an insertion would exceed a limit.
      const next = checkedTree(value)
      rejected.value = next.error
      if (next.tree) emit('update:modelValue', next.tree)
    }
    const source = useReactionText<Expression>(
      props,
      () => draft.value.tree,
      (value) => {
        compileExpression(value, {
          typeOf: catalog.value.typeOf,
          expectedType: props.expectedType,
        })
        if (source.error.value) source.error.value = undefined
        update(value)
      },
      () => preview.value.type !== undefined,
    )
    watch(
      source.error,
      (error) => {
        emit('source-invalid', !!error)
      },
      { flush: 'sync' },
    )
    const available = computed(() => {
      const all = props.sources.filter(
        (source) =>
          catalog.value.typeOf(source) !== undefined &&
          checkedTree(reference(source)).tree,
      )
      const byType = new Map<ExpressionType, VariableSource[]>()
      return (type: ExpressionType) => {
        if (type === 'unknown') return all
        if (!byType.has(type))
          byType.set(
            type,
            all.filter((source) => {
              const actual = catalog.value.typeOf(source)
              return actual === type || actual === 'unknown'
            }),
          )
        return byType.get(type)
      }
    })
    const sampleTypes = reactive(new Map<string, ExpressionType>())

    return () => {
      const t = messages(props.locale)
      const result = preview.value
      const error = rejected.value ?? draft.value.error ?? result.error
      const tree = draft.value.tree
      const problem = error ? t(error.code) + ' · ' + (error.path || '/') : ''
      const render = (
        node: Expression,
        expected: ExpressionType,
        label: string,
        path: string,
        depth: number,
        replace: (value: Expression) => void,
      ): VNode => {
        const kind = choice(node)
        const sources = available.value(expected)
        const options = choices(expected, sources.length > 0)
        if (
          columns.value.length &&
          (expected === 'number' || expected === 'unknown')
        )
          options.push('aggregate')
        if (!options.includes(kind)) options.unshift(kind)
        const changeKind = (next: Choice) => {
          if (
            (node.kind === 'all' || node.kind === 'any') &&
            (next === 'all' || next === 'any')
          )
            replace({ ...node, kind: next })
          else if (
            next === 'round' &&
            ['number', 'formula', 'aggregate', 'ref', 'if'].includes(kind)
          )
            replace({ kind: 'round', mode: 'halfUp', decimals: 2, value: node })
          else
            replace(
              seed(
                next,
                expected,
                next === 'aggregate' ? columns.value[0] : sources[0],
              ),
            )
        }
        const child = (
          name: 'value' | 'left' | 'right' | 'condition' | 'then' | 'else',
          value: Expression,
          type: ExpressionType,
        ) =>
          render(value, type, t(name), path + '/' + name, depth + 1, (next) => {
            if (
              node.kind === 'round' &&
              node.stage === 'row' &&
              (next.kind !== 'aggregate' || next.op === 'count')
            )
              replace({ ...node, stage: 'final', value: next })
            else replace({ ...node, [name]: next })
          })
        const content: VNode[] = []
        if (node.kind === 'literal') {
          if (typeof node.value === 'boolean')
            content.push(
              select(
                t('value'),
                node.value ? 'true' : 'false',
                ['true', 'false'] as const,
                t,
                (v) => replace({ kind: 'literal', value: v === 'true' }),
              ),
            )
          else if (node.value !== null) {
            const number = typeof node.value === 'number'
            content.push(
              h('input', {
                type: number ? 'number' : 'text',
                step: number ? 'any' : undefined,
                'aria-label': t('value'),
                value: node.value,
                onInput: (e: Event) => {
                  const input = e.target as HTMLInputElement
                  if (number && !Number.isFinite(input.valueAsNumber)) return
                  replace({
                    kind: 'literal',
                    value: number ? input.valueAsNumber : input.value,
                  })
                },
                onBlur: (e: Event) => {
                  if (number && !valueOf(e))
                    (e.target as HTMLInputElement).value = String(node.value)
                },
              }),
            )
          }
        } else if (node.kind === 'round') {
          content.push(
            h('label', [
              t('decimals'),
              h('input', {
                type: 'number',
                min: 0,
                max: maxDecimals,
                step: 1,
                value: node.decimals,
                onChange: (e: Event) => {
                  const input = e.target as HTMLInputElement
                  if (input.value && input.validity.valid)
                    replace({ ...node, decimals: input.valueAsNumber })
                  else input.value = String(node.decimals)
                },
              }),
            ]),
            select<typeof node.mode>(
              t('mode'),
              node.mode,
              roundingModes,
              t,
              (mode) => replace({ ...node, mode }),
            ),
            ...(node.value.kind === 'aggregate' && node.value.op !== 'count'
              ? [
                  select<'row' | 'final'>(
                    t('stage'),
                    node.stage ?? 'final',
                    ['final', 'row'],
                    t,
                    (stage) => replace({ ...node, stage }),
                  ),
                ]
              : []),
            button(t('unround'), () => replace(node.value)),
            child('value', node.value, 'number'),
          )
        } else if (node.kind === 'aggregate') {
          const numeric = columns.value.filter(
            (s) => s.type === 'number' || s.type === 'unknown',
          )
          content.push(
            select<typeof node.op>(
              t('op'),
              node.op,
              numeric.length ? numberAggregates : (['count'] as const),
              t,
              (op) =>
                replace({
                  ...node,
                  op,
                  source:
                    op !== 'count' &&
                    catalog.value.typeOf(node.source) !== 'number'
                      ? reference(numeric[0])
                      : node.source,
                }),
            ),
            h(VariablePicker, {
              label: t('column'),
              current: node.source,
              sources: node.op === 'count' ? columns.value : numeric,
              locale: props.locale,
              onSelect: (v: VariableSource) =>
                replace({ ...node, source: reference(v) }),
            }),
          )
        } else if (node.kind === 'ref') {
          content.push(
            h(VariablePicker, {
              current: node,
              sources,
              locale: props.locale,
              label: t('ref'),
              onSelect: (source: VariableSource) => replace(reference(source)),
            }),
          )
        } else if (node.kind === 'binary') {
          const operand = (op: typeof node.op): ExpressionType =>
            op === 'eq' || op === 'neq'
              ? 'unknown'
              : op === 'contains'
                ? 'string'
                : 'number'
          const type = operand(node.op)
          content.push(
            select<typeof node.op>(
              t('op'),
              node.op,
              kind === 'formula' ? arithmetic : comparisons,
              (op) => (op === 'contains' ? t('contains') : symbols[op]),
              (op) => {
                const target = operand(op)
                const adapt = (value: Expression) => {
                  if (type === target || target === 'unknown') return value
                  const current = choice(value)
                  if (
                    current === target ||
                    (target === 'number' && current === 'formula')
                  )
                    return value
                  if (
                    value.kind === 'ref' &&
                    catalog.value.typeOf(value) === target
                  )
                    return value
                  return literal(target)
                }
                replace({
                  ...node,
                  op,
                  left: adapt(node.left),
                  right: adapt(node.right),
                })
              },
            ),
            child('left', node.left, type),
            child('right', node.right, type),
          )
        } else if (node.kind === 'all' || node.kind === 'any') {
          node.items.forEach((item, index) => {
            const items = node.items
            content.push(
              h('div', { class: 'fv-ex-item' }, [
                render(
                  item,
                  'boolean',
                  String(index + 1),
                  path + '/items/' + index,
                  depth + 1,
                  (next) =>
                    replace({
                      ...node,
                      items: items.map((v, i) => (i === index ? next : v)),
                    }),
                ),
                button(
                  t('remove'),
                  () =>
                    replace({
                      ...node,
                      items: items.filter((_, i) => i !== index),
                    }),
                  items.length === 1,
                ),
              ]),
            )
          })
          const append = (kind: Choice) =>
            replace({ ...node, items: [...node.items, seed(kind, 'boolean')] })
          content.push(
            button(
              t('add'),
              () => append('binary'),
              depth + 2 > expressionLimits.depth,
            ),
            button(
              t('group'),
              () => append(node.kind === 'all' ? 'any' : 'all'),
              depth + 3 > expressionLimits.depth,
            ),
          )
        } else if (node.kind === 'if') {
          content.push(
            child('condition', node.condition, 'boolean'),
            child('then', node.then, expected),
            child('else', node.else, expected),
          )
        } else if ('value' in node)
          content.push(
            child(
              'value',
              node.value,
              node.kind === 'not' ? 'boolean' : 'unknown',
            ),
          )
        return h(
          'fieldset',
          { 'data-path': path, 'aria-invalid': error?.path === path },
          [
            h('legend', label),
            select(t('root') + ' · ' + label, kind, options, t, changeKind),
            ...content,
            error?.path === path && h('small', t(error.code)),
          ],
        )
      }
      const sample = (r: Reference) => {
        const id = key(r),
          value = samples.get(id)
        const declared = catalog.value.typeOf(r)
        const type =
          declared === 'unknown' ? (sampleTypes.get(id) ?? 'string') : declared
        const label = r.scope + ' · ' + variablePath(r)
        if (r.path.includes('.*.'))
          return h('label', { key: id }, [
            label,
            h('input', {
              'aria-label': label,
              placeholder: '[12.50, 20, 7.25]',
              onInput: (e: Event) => {
                try {
                  const values = JSON.parse(valueOf(e))
                  if (
                    Array.isArray(values) &&
                    values.every(
                      (v) =>
                        v === null ||
                        ['number', 'boolean', 'string'].includes(typeof v),
                    )
                  ) {
                    samples.set(id, values)
                    return
                  }
                } catch {}
                samples.delete(id)
              },
            }),
          ])
        const set = (v: Scalar) => samples.set(id, v)
        return h('div', { key: id }, [
          h('span', label),
          declared === 'unknown' &&
            select<ExpressionType>(
              t('sampleType') + ' · ' + label,
              type,
              ['string', 'number', 'boolean', 'null'] as ExpressionType[],
              t,
              (next) => {
                sampleTypes.set(id, next)
                samples.delete(id)
              },
            ),
          type === 'boolean' || type === 'null'
            ? select(
                label,
                value === undefined
                  ? 'unset'
                  : (String(value) as 'true' | 'false' | 'null'),
                type === 'null'
                  ? (['unset', 'null'] as const)
                  : (['unset', 'true', 'false'] as const),
                t,
                (v) =>
                  v === 'unset'
                    ? samples.delete(id)
                    : set(v === 'null' ? null : v === 'true'),
              )
            : h('input', {
                'aria-label': label,
                type: type === 'number' ? 'number' : 'text',
                step: type === 'number' ? 'any' : undefined,
                placeholder: t('unset'),
                value: value ?? '',
                onInput: (e: Event) => {
                  const input = e.target as HTMLInputElement
                  if (
                    type === 'number' &&
                    !Number.isFinite(input.valueAsNumber)
                  )
                    samples.delete(id)
                  else
                    set(type === 'number' ? input.valueAsNumber : input.value)
                },
              }),
        ])
      }
      return h('div', { class: 'fv-expression' }, [
        tree
          ? h('div', { inert: !!source.error.value, class: 'fv-ex-visual' }, [
              render(tree, props.expectedType, t('root'), '', 0, update),
            ])
          : button(t('reset'), () => update(literal(props.expectedType))),
        !props.read &&
          result.references.length > 0 &&
          h('fieldset', { class: 'fv-ex-samples' }, [
            h('legend', t('samples')),
            ...result.references.map(sample),
          ]),
        h(
          'output',
          { 'aria-live': 'polite', 'data-type': result.type },
          [
            t('preview'),
            result.type && t(result.type),
            problem || JSON.stringify(result.value),
          ]
            .filter(Boolean)
            .join(' · '),
        ),
        tree && source.render(tree),
      ])
    }
  },
})

export const ReactionExpressionDraft = defineComponent({
  props: {
    property: { type: String, required: true },
    type: String,
    locale: String,
    sources: Array as PropType<VariableSource[]>,
  },
  setup(props) {
    const drafts = shallowReactive(new Map<string, Expression>())
    const open = ref(false)
    return () => {
      const t = messages(props.locale)
      if (
        ['componentProps', 'decoratorProps', 'dataSource'].includes(
          props.property,
        )
      )
        return null
      const type = ['pattern', 'display'].includes(props.property)
        ? 'string'
        : props.type === 'boolean' ||
            props.type === 'string' ||
            props.type === 'number'
          ? props.type
          : 'unknown'
      return h(
        'details',
        {
          class: 'fv-ex-draft',
          onToggle: (e: Event) => {
            open.value = (e.target as HTMLDetailsElement).open
          },
        },
        [
          h('summary', t('draft')),
          open.value &&
            h('div', [
              h('p', t('note')),
              h(ExpressionBuilder, {
                key: props.property,
                locale: props.locale,
                expectedType: type,
                sources: props.sources,
                modelValue: drafts.get(props.property) ?? literal(type),
                'onUpdate:modelValue': (value: Expression) =>
                  drafts.set(props.property, value),
              }),
            ]),
        ],
      )
    }
  },
})
