import { hostChoice } from './host'
import {
  actionScopes,
  actionStateType,
  allowedState,
  validStateValue,
  actionReferenceType,
  resultReference,
  type ActionScope,
  type ActionFlow,
  type ActionStep,
} from '@formivue/actions'
import {
  compileExpression,
  type Expression,
  type ExpressionType,
  type Reference,
} from '@formivue/shared/expressions'
import {
  createVariableCatalog,
  type VariableSource,
  type StructureDraft,
} from '@formivue-design/structure-editor'
import type { Context, Value } from './model'

type Row = StructureDraft<Value>
type ResultContext = Context & { hostResults?: ReadonlySet<string> }
export function scopesFor(root: Row) {
  function list(row: Row): ActionFlow[] {
    return row.children.map((child) => {
      const v = child.value
      if (v.kind === 'list') throw new Error('Invalid branch')
      const node: ActionFlow = { id: v.id, type: v.kind }
      if (v.kind === 'condition') {
        node.then = list(child.children[0])
        node.else = list(child.children[1])
      } else if (v.kind === 'try') {
        node.steps = list(child.children[0])
        node.catch = list(child.children[1])
        node.finally = list(child.children[2])
      } else if (v.kind === 'parallel' || v.kind === 'sequence')
        node.steps = list(child)
      return node
    })
  }
  return actionScopes(list(root))
}
// Add mapped scalar outputs to the same catalog used by validation and the picker.
// sourcesFor filters them again for the selected step's control-flow scope.
export function withResultSources(root: Row, ctx: Context): ResultContext {
  const sources: VariableSource[] = []
  const hostResults = new Set<string>()
  function visit(row: Row) {
    const v = row.value
    if (
      ctx.host &&
      v.kind === 'opaque' &&
      (v.step.type === 'host.emit' || v.step.type === 'host.call')
    )
      hostResults.add(v.id)
    if (v.kind === 'opaque' && v.step.type === 'action.call' && ctx.globals)
      hostResults.add(v.id)
    if (v.kind === 'opaque' && v.step.type === 'host.call') {
      const choice = hostChoice(v.step, ctx.host)
      for (const [key, type] of Object.entries(choice?.outputs ?? {}))
        sources.push({
          scope: 'results',
          path: v.id + '.data.' + key,
          label: choice.name + ' · ' + key,
          type,
        })
    }
    if (v.kind === 'opaque' && v.step.type === 'connector.run') {
      const id = v.step.connector
      const item = ctx.connectors?.find((c) => c.id === id)
      if (item) {
        const path = v.id + '.data.'
        sources.push({ scope: 'results', path: path + 'kind', type: 'string' })
        if (item.kind === 'value')
          sources.push({
            scope: 'results',
            path: path + 'value',
            label: item.name + ' · ' + item.field,
            type: targetType(item.field, ctx) ?? 'unknown',
          })
      }
    }
    if (
      v.kind === 'opaque' &&
      ['reaction.run', 'rules.evaluate', 'rules.apply'].includes(v.step.type)
    ) {
      const path = v.id + '.data.'
      sources.push(
        { scope: 'results', path: path + 'matched', type: 'boolean' },
        { scope: 'results', path: path + 'applied', type: 'number' },
      )
      if (v.step.type === 'reaction.run')
        sources.push({
          scope: 'results',
          path: path + 'branch',
          type: 'string',
        })
      else
        for (const key of ['evaluated', 'matches', 'planned'])
          sources.push({ scope: 'results', path: path + key, type: 'number' })
    }
    if (v.kind === 'opaque') {
      const path = v.id + '.data.'
      if (v.step.type.startsWith('workflow.')) {
        sources.push(
          { scope: 'results', path: path + 'status', type: 'string' },
          { scope: 'results', path: path + 'stepId', type: 'unknown' },
        )
      } else if (v.step.type.startsWith('flow.')) {
        for (const key of ['step', 'previous', 'index'])
          sources.push({
            scope: 'results',
            path: path + key,
            type: key === 'index' ? 'number' : 'string',
          })
      }
    }
    row.children.forEach(visit)
  }
  visit(root)
  // The host declaration owns the output names even when a generic source catalog is supplied.
  const ids = [...hostResults]
  const external = (ctx.sources ?? []).filter(
    (source) =>
      source.scope !== 'results' || !resultReference(source.path, ids),
  )
  return { ...ctx, sources: [...external, ...sources], hostResults }
}
export function sourcesFor(
  scope: ActionScope,
  ctx: ResultContext,
): VariableSource[] {
  const sources: VariableSource[] = ctx.fields.map((f) => ({
    ...f,
    scope: 'field',
    type: f.type === 'integer' ? 'number' : f.type,
  }))
  for (const path of ['name', 'nodeId', 'rowId'])
    sources.push({ scope: 'event', path, type: 'string' })
  sources.push({ scope: 'event', path: 'payload', type: 'unknown' })
  if (scope.caught)
    for (const path of ['code', 'message', 'field', 'stepId'])
      sources.push({ scope: 'error', path, type: 'string' })
  for (const id of scope.previous) {
    sources.push({ scope: 'results', path: id + '.status', type: 'string' })
    if (!ctx.hostResults?.has(id))
      sources.push({ scope: 'results', path: id + '.data', type: 'unknown' })
  }
  for (const source of ctx.sources ?? []) {
    const type = actionReferenceType(
      { kind: 'ref', scope: source.scope, path: source.path },
      scope,
    )
    if (!type) continue
    const existing = sources.find(
      (item) => item.scope === source.scope && item.path === source.path,
    )
    if (existing) {
      if (existing.type === 'unknown') Object.assign(existing, source)
    } else
      sources.push({ ...source, type: type === 'unknown' ? source.type : type })
  }
  return sources.filter(
    (source) =>
      source.scope !== 'results' ||
      !!resultReference(source.path, scope.previous),
  )
}
export function targetType(path: string, ctx: Context): ExpressionType {
  const type = ctx.fields.find((field) => field.path === path)?.type
  return type === 'integer'
    ? 'number'
    : type === 'number' || type === 'boolean' || type === 'string'
      ? type
      : undefined
}
export type Param = { key: string; expr: Expression; expected: ExpressionType }
export function parameters(step: ActionStep, ctx: Context): Param[] {
  const arg = (
    key: string,
    expr: Expression,
    expected: ExpressionType = 'unknown',
  ) => ({ key, expr, expected })
  switch (step.type) {
    case 'action.call':
    case 'host.emit':
    case 'host.call': {
      const schema =
        step.type === 'action.call'
          ? ctx.globals?.find((a) => a.id === step.action)?.inputs
          : hostChoice(step, ctx.host)?.inputs
      return Object.entries(step.input ?? {}).map(([key, expr]) =>
        arg(key, expr, schema?.[key]),
      )
    }
    case 'condition':
      return [arg('when', step.when, 'boolean')]
    case 'field.setValue':
      return [
        {
          key: 'value',
          expr: step.value,
          expected: targetType(step.field, ctx),
        },
      ]
    case 'field.setState':
      return Object.entries(step.state).map(([key, expr]) =>
        arg(key, expr, actionStateType(key)),
      )
    case 'form.patch':
      return Object.entries(step.values).map(([key, expr]) => ({
        key,
        expr,
        expected: targetType(key, ctx),
      }))
    case 'workflow.approve':
    case 'workflow.return':
    case 'workflow.reject':
      return step.comment ? [arg('comment', step.comment, 'string')] : []
    default:
      return 'input' in step
        ? Object.entries(step.input ?? {}).map(([key, expr]) => arg(key, expr))
        : []
  }
}
export function validParameters(
  step: ActionStep,
  scope: ActionScope,
  ctx: ResultContext,
) {
  if (
    step.type === 'field.setState' &&
    (!ctx.fields.some((f) => f.path === step.field) ||
      !allowedState(step.state) ||
      Object.entries(step.state).some(
        ([key, expr]) =>
          expr.kind === 'literal' && !validStateValue(key, expr.value),
      ))
  )
    return false
  const params = parameters(step, ctx)
  if (!params.length)
    return step.type !== 'form.patch' && step.type !== 'field.setState'
  const catalog = createVariableCatalog(sourcesFor(scope, ctx))
  function typeOf(ref: Reference) {
    const local = actionReferenceType(ref, scope)
    if (!local) return
    if (
      ref.scope === 'results' &&
      ctx.hostResults?.has(resultReference(ref.path, scope.previous)?.id)
    )
      return catalog.typeOf(ref)
    return (
      catalog.typeOf(ref) ??
      (ref.scope === 'results' || ref.scope === 'event' ? local : undefined)
    )
  }
  try {
    for (const { expr, expected } of params) {
      if (!expected) return false
      compileExpression(expr, { typeOf, expectedType: expected })
    }
    return true
  } catch {
    return false
  }
}

// Remap only references bound inside the copied subtree. External producers stay shared.
export function rebind(
  value: Value,
  ids: Map<string, string>,
  scope: ActionScope,
) {
  function walk(node: unknown) {
    if (!node || typeof node !== 'object') return
    const ref = node as Reference
    if (ref.kind === 'ref' && ref.scope === 'results') {
      const source = resultReference(ref.path, scope.previous)
      if (source && ids.has(source.id))
        Object.assign(node, { path: ids.get(source.id) + '.' + source.key })
    }
    for (const child of Object.values(node)) walk(child)
  }
  walk(value)
}

// Compare bindings, not just paths: a qualified result could otherwise silently
// resolve to a different producer when a preceding step disappears.
export function losesResult(
  before: Row,
  after: Row,
  scopes: ReturnType<typeof scopesFor>,
) {
  const previous = scopesFor(before)
  function visit(row: Row): boolean {
    const value = row.value
    if (value.kind !== 'list') {
      const old = previous.get(value.id)
      const next = scopes.get(value.id)
      function changed(node: unknown): boolean {
        if (!node || typeof node !== 'object') return false
        const ref = node as Reference
        if (
          ref.kind === 'ref' &&
          ref.scope === 'results' &&
          typeof ref.path === 'string'
        ) {
          const source = resultReference(ref.path, old.previous)
          return (
            !!source &&
            resultReference(ref.path, next.previous)?.id !== source.id
          )
        }
        return Object.values(node).some(changed)
      }
      if (old && next && changed(value)) return true
    }
    return row.children.some(visit)
  }
  return visit(after)
}
