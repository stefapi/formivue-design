import type {
  ActionRegistry,
  ActionTarget,
  ActionOutcome,
} from '@formivue/actions'
import {
  validFooterReference,
  footerIndex,
  type FooterDefinition,
  type FooterValueMode,
} from './footers'
export type { FooterDefinition, FooterValueMode } from './footers'
import { validRounding, type Rounding } from './rounding'
export {
  canRound,
  maxDecimals,
  roundingModes,
  type Rounding,
  type RoundingMode,
} from './rounding'
import {
  readValue,
  type Reader,
  calculate,
  isFormula,
  validCalculation,
  type Formula,
} from './formulas'
export {
  isFormula,
  operations,
  maxFormulaDepth,
  type Formula,
  type Operation,
  type Operand,
} from './formulas'
import {
  aggregateReader,
  aggregateKinds,
  canAggregate,
  type Aggregate,
  type AggregateValue,
} from './aggregates'
export {
  aggregateKinds,
  canAggregate,
  type Aggregate,
  type AggregateValue,
} from './aggregates'
import { batch, untracked } from '@formivue/reactive'
import {
  evaluation,
  traceValue,
  actionState,
  type RuleTrace,
  type ActionTrace,
  type ConditionTrace,
} from './trace'
export type {
  RuleTrace,
  RuleEvaluation,
  RuleRead,
  ConditionTrace,
  ActionTrace,
} from './trace'
import { canReadRulePath, forEachRuleRow, ruleScope } from './rows'
export { canReadRulePath, ruleScope } from './rows'
import { isRulePath } from './paths'
export {
  isRulePath,
  mapRulePaths,
  remapRulePath,
  upgradeLegacySubtotalValues,
} from './paths'
import {
  isField,
  LifeCycleTypes,
  isDataField,
  type Form,
  type GeneralField,
} from '@formivue/core'

import {
  createConditionOperators,
  type Definition,
  type Literal,
  type Operator,
} from './conditions'
export type { Literal, Operator } from './conditions'
export type FooterValue = AggregateValue & {
  aggregate: 'footerTotal' | 'footerSubtotal'
}
export type Condition =
  | {
      field: string
      rounding?: Rounding
      footerId?: string
      footerValue?: FooterValueMode
      group?: Literal
      aggregate?: Aggregate
      operator: string
      value: Literal | Formula | FooterValue
    }
  | { always: true }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
export function isAggregateValue(
  value: Literal | AggregateValue | Formula,
): value is AggregateValue {
  return typeof value === 'object' && value !== null && 'aggregate' in value
}
export interface RuleAction {
  action: string
  target: string
  value: Literal | AggregateValue | Formula
}
export interface Rule {
  id: string
  name: string
  enabled?: boolean
  mode?: 'manual'
  priority?: number
  when: Condition
  then: RuleAction[]
  else?: RuleAction[]
}
export interface RuleDocument {
  version: '1.0'
  rules: Rule[]
}

export interface Action extends Definition {
  apply(field: GeneralField, value: Literal): void
}
export interface RuleExtension {
  operators?: Record<string, Operator>
  actions?: Record<string, Action>
}
const actions: Record<string, Action> = {
  setVisible: {
    kind: 'boolean',
    apply(field, v) {
      field.hidden = !v
    },
  },
  setRequired: {
    kind: 'boolean',
    apply(field, v) {
      if (isDataField(field)) field.required = Boolean(v)
    },
  },
  setReadOnly: {
    kind: 'boolean',
    apply(field, v) {
      field.readOnly = Boolean(v)
    },
  },
  setValue: {
    kind: 'literal',
    apply(field, v) {
      if (isField(field) && field.value !== v) field.value = v
    },
  },
}

export function createRuleRegistry(extensions: RuleExtension[] = []) {
  const registry = {
    operators: createConditionOperators(),
    actions: new Map(Object.entries(actions)),
  }
  function register<T>(map: Map<string, T>, entries: Record<string, T> = {}) {
    for (const [key, value] of Object.entries(entries)) {
      if (map.has(key)) throw new Error('Duplicate rule definition: ' + key)
      map.set(key, value)
    }
  }
  for (const extension of extensions) {
    register(registry.operators, extension.operators)
    register(registry.actions, extension.actions)
  }
  return registry
}
type Registry = ReturnType<typeof createRuleRegistry>
function valid(value: unknown, kind: Definition['kind']) {
  if (kind === 'none') return value === null
  if (typeof value === 'number' && !Number.isFinite(value)) return false
  return kind === 'literal'
    ? value === null || ['boolean', 'string', 'number'].includes(typeof value)
    : typeof value === kind
}
function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
function keys(value: Record<string, unknown>, allowed: string[]) {
  for (const key of Object.keys(value))
    check(allowed.includes(key), 'unknown property ' + key)
}
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error('Invalid rule document: ' + message)
}

export function validateRuleDocument(
  input: unknown,
  registry = createRuleRegistry(),
): asserts input is RuleDocument {
  check(
    object(input) && input.version === '1.0' && Array.isArray(input.rules),
    'version or rules',
  )
  keys(input, ['version', 'rules'])
  const ids = new Set<string>()
  function condition(node: unknown, scope: string, depth = 0) {
    check(object(node) && depth < 32, 'condition or nesting depth')
    if (node.always === true) {
      keys(node, ['always'])
      return
    }
    check(
      ['all', 'any', 'not', 'field'].filter((k) => Object.hasOwn(node, k))
        .length === 1,
      'ambiguous condition',
    )
    keys(
      node,
      'field' in node
        ? [
            'field',
            'aggregate',
            'operator',
            'value',
            'rounding',
            'group',
            'footerId',
            'footerValue',
          ]
        : ['all', 'any', 'not'],
    )
    if ('not' in node) return condition(node.not, scope, depth + 1)
    if ('any' in node || 'all' in node) {
      const children = 'any' in node ? node.any : node.all
      check(Array.isArray(children) && children.length, 'empty group')
      for (const child of children) condition(child, scope, depth + 1)
      return
    }
    check(
      isRulePath(node.field) && typeof node.operator === 'string',
      'field or operator',
    )
    check(
      validFooterReference(
        node.field,
        scope,
        node.aggregate,
        node.group,
        node.footerId,
        node.footerValue,
      ),
      'subtotal group',
    )
    check(validRounding(node.rounding, node.aggregate), 'aggregate rounding')
    const op = registry.operators.get(node.operator)
    if (object(node.value)) {
      check(
        op &&
          (op.kind === 'number' || op.kind === 'literal') &&
          validCalculation(node.value, scope),
        'comparison calculation',
      )
      check(
        node.aggregate === undefined
          ? canReadRulePath(scope, node.field)
          : canAggregate(scope, node.field, node.aggregate) &&
              aggregateKinds[node.aggregate] === 'number',
        'numeric comparison source',
      )
      return
    }
    if (node.aggregate !== undefined) {
      check(
        canAggregate(scope, node.field, node.aggregate),
        'aggregate or scope',
      )
      const result = aggregateKinds[node.aggregate]
      check(
        op &&
          (op.kind === 'literal' || op.kind === 'none' || op.kind === result),
        'aggregate operator',
      )
      if (node.operator === 'eq' || node.operator === 'neq')
        check(
          node.value === null || typeof node.value === result,
          'aggregate comparison',
        )
    } else
      check(canReadRulePath(scope, node.field), 'condition outside row scope')
    check(
      op && valid(node.value, op.kind),
      'operator or operand ' + node.operator,
    )
  }
  for (const rule of input.rules) {
    check(
      object(rule) &&
        typeof rule.id === 'string' &&
        rule.id &&
        !ids.has(rule.id) &&
        typeof rule.name === 'string',
      'name or duplicate id',
    )
    keys(rule, [
      'id',
      'name',
      'enabled',
      'mode',
      'priority',
      'when',
      'then',
      'else',
    ])
    ids.add(rule.id)
    check(
      (rule.mode === undefined || rule.mode === 'manual') &&
        (rule.enabled === undefined || typeof rule.enabled === 'boolean') &&
        (rule.priority === undefined || Number.isFinite(rule.priority)),
      rule.id,
    )
    check(
      Array.isArray(rule.then) &&
        rule.then.length &&
        (rule.else === undefined || Array.isArray(rule.else)),
      'branches',
    )
    let scope: string | undefined
    for (const item of [
      ...rule.then,
      ...(Array.isArray(rule.else) ? rule.else : []),
    ]) {
      check(
        object(item) &&
          isRulePath(item.target) &&
          typeof item.action === 'string',
        'target or action',
      )
      scope ??= ruleScope(item.target)
      check(ruleScope(item.target) === scope, 'actions in different row scopes')
      keys(item, ['action', 'target', 'value'])
      const action = registry.actions.get(item.action)
      if (object(item.value) && 'formula' in item.value) {
        check(
          item.action === 'setValue' &&
            validCalculation(item.value, scope, item.target),
          'formula or scope',
        )
      } else if (object(item.value)) {
        keys(item.value, [
          'aggregate',
          'field',
          'rounding',
          'group',
          'footerId',
          'footerValue',
        ])
        check(
          validRounding(item.value.rounding, item.value.aggregate),
          'aggregate rounding',
        )
        const { field, aggregate } = item.value
        check(
          isRulePath(field) &&
            canAggregate(scope, field, aggregate) &&
            validFooterReference(
              field,
              scope,
              aggregate,
              item.value.group,
              item.value.footerId,
              item.value.footerValue,
            ),
          'aggregate source',
        )
        check(
          action &&
            (action.kind === 'literal' ||
              (action.kind === 'boolean' &&
                aggregateKinds[aggregate] === 'boolean')),
          'aggregate action',
        )
        check(
          item.action !== 'setValue' || item.target !== field,
          'self-referencing aggregate',
        )
      } else
        check(
          action && valid(item.value, action.kind),
          'action or operand ' + item.action,
        )
    }
    condition(rule.when, scope)
  }
}

function matches(
  registry: Registry,
  node: Condition,
  read: Reader,
  trace?: ConditionTrace[],
  depth = 0,
  skipped = false,
): boolean {
  const entry: ConditionTrace | undefined = trace && {
    depth,
    operator:
      'field' in node
        ? node.operator
        : 'all' in node
          ? 'all'
          : 'any' in node
            ? 'any'
            : 'not' in node
              ? 'not'
              : 'always',
  }
  if (entry) {
    if ('field' in node) entry.field = node.field
    if (skipped) entry.skipped = true
    trace.push(entry)
  }
  const done = (result: boolean) => {
    if (entry && !skipped) entry.result = result
    return result
  }
  if ('always' in node) return done(true)
  if ('not' in node)
    return done(!matches(registry, node.not, read, trace, depth + 1, skipped))
  if ('all' in node || 'any' in node) {
    const all = 'all' in node
    let result = all
    for (const child of all ? node.all : node.any) {
      // Preserve short-circuit evaluation, including for custom operators.
      if (skipped || result !== all) {
        if (!trace) break
        matches(registry, child, read, trace, depth + 1, true)
      } else result = matches(registry, child, read, trace, depth + 1)
    }
    return done(result)
  }
  if (skipped) return false
  const expected = isFormula(node.value)
    ? calculate(node.value, read)
    : isAggregateValue(node.value)
      ? (readValue(read, node.value) as Literal)
      : node.value
  if (entry) entry.expected = expected
  if (expected === null && node.value !== null) return done(false)
  const actual = readValue(read, node)
  if (entry) entry.actual = traceValue(actual)
  return done(registry.operators.get(node.operator)!.test(actual, expected))
}

export function createRuleEngine({
  form,
  rules,
  extensions,
  onError,
  onTrace,
  restoreStateOnStop = false,
  footers: definitions = [],
}: {
  form: Form
  rules: RuleDocument
  extensions?: RuleExtension[]
  onError?: (error: unknown) => void
  onTrace?: (trace: RuleTrace) => void
  restoreStateOnStop?: boolean
  footers?: readonly FooterDefinition[]
}) {
  const registry = createRuleRegistry(extensions)
  validateRuleDocument(rules, registry)
  const footers = footerIndex(definitions)
  const ordered: Rule[] = JSON.parse(JSON.stringify(rules.rules))
  ordered.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
  let subscription: number | undefined
  let running = false
  let pending = false
  // Mounting fields in an unchanged table can reuse the previous summaries.
  let aggregate = aggregateReader(form, footers)
  // Retained previews reuse field instances when the rule document changes.
  // Restore only the UI properties this session wrote. Values are form data.
  // Array mutations relocate the same field instance to a new address.
  const undo = new Map<GeneralField, Map<string, () => void>>()
  const attached = (field: GeneralField) =>
    form.fields[field.address.toString()] === field
  function remember(field: GeneralField, action: string) {
    const previous = undo.get(field) ?? new Map<string, () => void>()
    if (previous.has(action)) return
    if (action === 'setVisible') {
      const display = field.selfDisplay
      previous.set(action, () => {
        field.selfDisplay = display
      })
    } else if (action === 'setReadOnly') {
      const pattern = field.selfPattern
      previous.set(action, () => {
        field.selfPattern = pattern
      })
    } else if (action === 'setRequired' && isDataField(field)) {
      const required = field.required
      previous.set(action, () => {
        field.required = required
      })
    } else return
    undo.set(field, previous)
  }
  function stop() {
    if (subscription !== undefined) form.unsubscribe(subscription)
    subscription = undefined
    aggregate = aggregateReader(form, footers)
    for (const [field, actions] of undo)
      if (attached(field)) for (const restore of actions.values()) restore()
    undo.clear()
  }
  function publish(trace: RuleTrace) {
    // An inspector failure must never stop the rule engine.
    try {
      untracked(() => onTrace(trace))
    } catch {
      /* diagnostic subscriber */
    }
  }
  function run(
    trigger: RuleTrace['trigger'],
    initializedPath?: string,
    selection?: { id: string; apply: boolean; current: () => boolean },
  ) {
    const result = {
      matched: false,
      matches: 0,
      evaluated: 0,
      planned: 0,
      applied: 0,
    }

    if (running) {
      if (selection) throw new Error('Recursive rule action')
      pending = true
      return
    }
    running = true
    let trace: RuleTrace | undefined
    let passes = 0
    try {
      do {
        pending = false
        passes++
        const selected = passes === 1 ? selection : undefined
        if (onTrace)
          trace = {
            trigger: passes === 1 ? trigger : 'cascade',
            pass: passes,
            initializedPath,
            evaluations: [],
          }
        if (passes > 64)
          throw new Error('Rules did not stabilize after 64 passes')
        // Select all winners before mutating the form to avoid transient conflicts.
        const winners = new Map<
          string,
          Omit<RuleAction, 'value'> & {
            value: Literal
            detail?: ActionTrace
            owner?: string
          }
        >()
        if (initializedPath === undefined)
          aggregate = aggregateReader(form, footers)
        for (const rule of ordered) {
          if (selected ? rule.id !== selected.id : rule.mode === 'manual')
            continue
          if (rule.enabled === false) {
            trace?.evaluations.push(evaluation(rule, 'disabled'))
            continue
          }
          const start = trace?.evaluations.length
          const scope = ruleScope(rule.then[0].target)
          forEachRuleRow(
            form,
            scope,
            (resolve) => {
              const record =
                trace &&
                evaluation(rule, 'failed', scope ? resolve(scope) : undefined)
              if (record) trace.evaluations.push(record)
              const read: Reader = (
                { field, aggregate: op, group, footerId, footerValue },
                precise,
              ) => {
                const value = op
                  ? aggregate(
                      op,
                      field,
                      scope,
                      resolve,
                      precise,
                      group,
                      footerId,
                      footerValue,
                    )
                  : form.getValuesIn(resolve(field))
                record?.reads.push({
                  field: op ? field : resolve(field),
                  aggregate: op,
                  group,
                  footerId,
                  footerValue,
                  value: traceValue(value),
                })
                return value
              }
              const matched = matches(
                registry,
                rule.when,
                read,
                record?.conditions,
              )
              if (selected) {
                result.evaluated++
                if (matched) {
                  result.matches++
                  result.matched = true
                }
              }
              if (record) record.status = matched ? 'matched' : 'unmatched'
              const branch = matched ? rule.then : rule.else
              for (const item of branch ?? []) {
                const target = resolve(item.target)
                const key = JSON.stringify([target, item.action])
                const previous = winners.get(key)
                const detail: ActionTrace | undefined = record && {
                  target,
                  action: item.action,
                  status: previous ? 'overridden' : 'pending',
                  winner: previous?.owner,
                }
                if (detail) record.actions.push(detail)
                if (previous) continue
                const value = isFormula(item.value)
                  ? calculate(item.value, read)
                  : isAggregateValue(item.value)
                    ? (readValue(read, item.value) as Literal)
                    : item.value
                if (detail) detail.value = value
                winners.set(key, {
                  ...item,
                  target,
                  value,
                  detail,
                  owner: rule.id,
                })
              }
            },
            initializedPath,
          )
          if (
            trace &&
            initializedPath === undefined &&
            start === trace.evaluations.length
          )
            trace.evaluations.push(evaluation(rule, 'empty'))
        }
        if (selected) {
          result.planned = winners.size
          if (!selected.apply) {
            for (const item of winners.values())
              if (item.detail) item.detail.status = 'planned'
            if (trace) publish(trace)
            return result
          }
          // Check every resolved destination before the first explicit write.
          for (const item of winners.values()) {
            const field = form.query(item.target).take()
            if (
              !field ||
              field.destroyed ||
              (item.action === 'setValue' && !isField(field)) ||
              (item.action === 'setRequired' && !isDataField(field))
            )
              throw new Error('Unavailable rule target')
          }
        }
        if (initializedPath === undefined)
          for (const field of undo.keys())
            if (!attached(field)) undo.delete(field)
        for (const item of winners.values()) {
          const field = form.query(item.target).take()
          const detail = item.detail
          if (!field) {
            if (detail) detail.status = 'missing'
            continue
          }
          if (selection && !selection.current()) throw new Error('Stale action')
          if (restoreStateOnStop) remember(field, item.action)
          if (detail) {
            detail.status = 'failed'
            detail.before = untracked(() => actionState(field, item.action))
          }
          registry.actions.get(item.action)!.apply(field, item.value)
          if (selected) result.applied++
          if (detail) {
            detail.status = 'applied'
            detail.after = untracked(() => actionState(field, item.action))
          }
        }
        if (trace) publish(trace)
        initializedPath = undefined
      } while (pending)
      return result
    } catch (error) {
      if (trace) publish({ ...trace, error: String(error) })
      if (selection && passes === 1) throw error
      stop()
      if (onError) onError(error)
      else throw error
    } finally {
      running = false
    }
  }
  function evaluate() {
    run('manual')
  }
  function flush() {
    if (subscription !== undefined) run('values')
  }
  function start() {
    if (subscription !== undefined) return
    subscription = form.subscribe(({ type, payload }) => {
      if (type === LifeCycleTypes.ON_FORM_UNMOUNT) stop()
      else if (
        type === LifeCycleTypes.ON_FORM_VALUES_CHANGE ||
        type === LifeCycleTypes.ON_FIELD_INIT ||
        type === LifeCycleTypes.ON_FIELD_MOUNT
      ) {
        // Wait until ArrayField has updated both its values and field graph.
        if (running) pending = true
        else if (type === LifeCycleTypes.ON_FORM_VALUES_CHANGE) {
          // A field may initialize before this batch flushes.
          aggregate = aggregateReader(form, footers)
          batch.endpoint(flush)
        } else run('field', payload?.path?.toString())
      }
    })
    run('start')
  }
  const available = (id: string) =>
    ordered.some((rule) => rule.id === id && rule.enabled !== false)
  function select(id: string, apply: boolean, current = () => true) {
    if (!available(id)) throw new Error('Unavailable rule')
    const result = run('manual', undefined, { id, apply, current })
    if (!result) throw new Error('Rule execution failed')
    return result
  }
  return {
    start,
    stop,
    evaluate,
    available,
    evaluateRule: (id: string) => select(id, false),
    applyRule: (id: string, current?: () => boolean) =>
      select(id, true, current),
  }
}

export function registerRuleActions(
  registry: ActionRegistry,
  engine: ReturnType<typeof createRuleEngine>,
  allow?: (id: string, apply: boolean, target: ActionTarget) => boolean,
) {
  function register(type: 'rules.evaluate' | 'rules.apply') {
    const apply = type === 'rules.apply'
    return registry.register(
      type,
      (step, ctx): ActionOutcome => {
        try {
          const data = apply
            ? engine.applyRule(step.rule, ctx.isCurrent)
            : engine.evaluateRule(step.rule)
          return { status: 'success', data }
        } catch {
          return { status: 'failed', error: { code: 'rule_failed' } }
        }
      },
      (step, target) =>
        engine.available(step.rule) &&
        (!allow || allow(step.rule, apply, target)),
    )
  }
  const remove = register('rules.evaluate')
  try {
    const undo = register('rules.apply')
    return () => {
      remove()
      undo()
    }
  } catch (error) {
    remove()
    throw error
  }
}
