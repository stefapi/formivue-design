import { actionScopes, actionReferenceType, type ActionScope } from './scopes'
import {
  compileExpression,
  type Expression,
} from '@formivue/shared/expressions'

export const actionEvents = Object.freeze([
  'click',
  'change',
  'select',
  'blur',
  'submit',
  'reset',
] as const)
export const actionPolicies = Object.freeze([
  'drop',
  'restart',
  'queue',
  'parallel',
] as const)
export type ActionEvent = (typeof actionEvents)[number]
export type ActionPolicy = (typeof actionPolicies)[number]
export const actionLimits = Object.freeze({
  steps: 100,
  depth: 8,
  jsonDepth: 64,
  nodes: 10000,
  textUnits: 1048576,
})
type Input = Record<string, Expression>
export const notificationLevels = Object.freeze([
  'info',
  'success',
  'warning',
  'error',
] as const)
export type NotificationLevel = (typeof notificationLevels)[number]
type Params = {
  level: NotificationLevel
  id: string
  path: string
  text: string
  value: Expression
  input: Input
  condition: Expression
  steps: ActionStep[]
}
type Param = keyof Params
type Spec = Record<string, Param | `?${Param}`>

// The same descriptors drive the public discriminated union and the JSON reader.
export const catalog = {
  'form.validate': {},
  'form.submit': {},
  'form.reset': {},
  'form.clearErrors': {},
  'form.patch': { values: 'input' },
  'field.validate': { field: 'path' },
  'field.setValue': { field: 'path', value: 'value' },
  'field.setState': { field: 'path', state: 'input' },
  'field.reset': { field: 'path' },
  'field.focus': { field: 'path' },
  'connector.run': { connector: 'id', input: '?input' },
  'connector.cancel': { connector: 'id' },
  'connector.refresh': { connector: 'id' },
  'workflow.submit': {},
  'workflow.approve': { step: 'text', comment: '?value' },
  'workflow.return': { step: 'text', comment: '?value' },
  'workflow.reject': { step: 'text', comment: '?value' },
  'workflow.resubmit': {},
  'workflow.refresh': {},
  'flow.next': {},
  'flow.previous': {},
  'flow.goTo': { step: 'path' },
  'reaction.run': { field: 'path', reaction: 'id' },
  'rules.evaluate': { rule: 'id' },
  'rules.apply': { rule: 'id' },
  'host.emit': { event: 'id', input: '?input' },
  'host.call': { handler: 'id', input: '?input' },
  'ui.confirm': { message: 'text' },
  'ui.notify': { message: 'text', level: '?level' },
  'action.call': { action: 'id', input: '?input' },
  sequence: { steps: 'steps' },
  parallel: { steps: 'steps' },
  condition: { when: 'condition', then: 'steps', else: '?steps' },
  try: { steps: 'steps', catch: '?steps', finally: '?steps' },
  stop: {},
} as const satisfies Record<string, Spec>
type Arguments<S extends Spec> = {
  [K in keyof S as S[K] extends Param ? K : never]: Params[S[K] & Param]
} & {
  [
    K in keyof S as S[K] extends Param ? never : K
  ]?: S[K] extends `?${infer P extends Param}` ? Params[P] : never
}
export type ActionType = keyof typeof catalog
export type ActionStep = {
  [T in ActionType]: { id: string; type: T } & Arguments<(typeof catalog)[T]>
}[ActionType]
export type ActionDocument = {
  version: 1
  policy?: ActionPolicy
  events: Partial<Record<ActionEvent, ActionStep[]>>
}

export class ActionDocumentError extends Error {
  constructor(
    readonly code:
      | 'shape'
      | 'version'
      | 'event'
      | 'policy'
      | 'type'
      | 'duplicate'
      | 'cycle'
      | 'reference'
      | 'expression'
      | 'limit'
      | 'json',
    readonly path: string,
  ) {
    super(`Invalid x-actions (${code}) at ${path || '/'}`)
    this.name = 'ActionDocumentError'
  }
}

function check(
  ok: unknown,
  path: string,
  code: ActionDocumentError['code'] = 'shape',
): asserts ok {
  if (!ok) throw new ActionDocumentError(code, path)
}
const pointer = (base: string, key: string) =>
  base + '/' + key.replace(/~/g, '~0').replace(/\//g, '~1')
const own = (value: object, key: string) =>
  Object.prototype.hasOwnProperty.call(value, key)
const forbidden = new Set(['__proto__', 'prototype', 'constructor'])
const identifier = /^[a-zA-Z_][\w-]*$/u
// Unnamed fields use designer-generated base-36 keys, including digit prefixes.
const generatedKey = /^\d+[a-z][a-z0-9]*$/u
const validPath = (value: string, numeric: boolean, field = false) =>
  value.length <= 256 &&
  value
    .split('.')
    .every(
      (key, index) =>
        !forbidden.has(key) &&
        (identifier.test(key) ||
          (field && generatedKey.test(key)) ||
          (numeric && index > 0 && /^(0|[1-9]\d*)$/u.test(key))),
    )

export const isActionIdentifier = (value: unknown): value is string =>
  typeof value === 'string' && validPath(value, false)
export const isActionFieldPath = (path: string) => validPath(path, true, true)

function object(
  value: unknown,
  path: string,
  keys?: string[],
): asserts value is Record<string, unknown> {
  check(value && typeof value === 'object' && !Array.isArray(value), path)
  if (keys)
    for (const key of Object.keys(value))
      check(keys.includes(key), pointer(path, key))
}

// Copy data descriptors only. No toJSON, accessors or schema interpolation.
export function snapshot(input: unknown, document = true) {
  let textBudget: number = actionLimits.textUnits
  let remaining: number = actionLimits.nodes
  function visit(value: unknown, path: string, depth: number): unknown {
    check(--remaining >= 0 && depth <= actionLimits.jsonDepth, path, 'limit')
    if (value === null || typeof value === 'boolean' || Number.isFinite(value))
      return value
    if (typeof value === 'string') {
      if (document) check((textBudget -= value.length) >= 0, path, 'limit')
      check(!document || !value.includes('{{'), path, 'json')
      return value
    }
    check(value && typeof value === 'object', path, 'json')
    const array = Array.isArray(value)
    const proto = Object.getPrototypeOf(value)
    check(
      array
        ? proto === Array.prototype
        : proto === Object.prototype || proto === null,
      path,
      'json',
    )
    const keys = Reflect.ownKeys(value)
    check(keys.length <= remaining + Number(array), path, 'limit')
    if (array) check(keys.length === value.length + 1, path, 'json')
    const result: Record<string, unknown> = {}
    const items: unknown[] = []
    for (const key of keys) {
      if (array && key === 'length') continue
      check(typeof key === 'string' && !forbidden.has(key), path, 'json')
      if (document) check((textBudget -= key.length) >= 0, path, 'limit')
      const at = pointer(path, key)
      const desc = Object.getOwnPropertyDescriptor(value, key)
      check(desc?.enumerable && 'value' in desc, at, 'json')
      const child = visit(desc.value, at, depth + 1)
      if (array) {
        check(key === String(items.length), at, 'json')
        items.push(child)
      } else result[key] = child
    }
    return array ? items : result
  }
  return visit(input, '', 0)
}

function expression(
  value: unknown,
  path: string,
  scope: ActionScope,
  expectedType?: 'string' | 'boolean',
) {
  try {
    return compileExpression(value, {
      expectedType,
      typeOf: scope ? (ref) => actionReferenceType(ref, scope) : undefined,
    })
  } catch {
    throw new ActionDocumentError('expression', path)
  }
}

/** Structural validation only. Never resolves references or invokes a handler. */
export function parseActionDocument(input: unknown): ActionDocument {
  return readActionDocument(input)
}
export function readActionDocument(
  input: unknown,
  parameters?: readonly string[],
): ActionDocument {
  const doc = snapshot(input)
  object(doc, '', ['version', 'policy', 'events'])
  check(doc.version === 1, '/version', 'version')
  if (own(doc, 'policy'))
    check(
      actionPolicies.includes(doc.policy as ActionPolicy),
      '/policy',
      'policy',
    )
  object(doc.events, '/events')
  check(Object.keys(doc.events).length, '/events')
  const ids = new Set<string>()
  const pending: Array<(scopes: Map<string, ActionScope>) => void> = []
  function validateExpression(
    id: string,
    value: unknown,
    path: string,
    expectedType?: 'string' | 'boolean',
  ) {
    const checked = expression(value, path, undefined, expectedType)
    if (parameters)
      for (const ref of checked.references) {
        if (
          ref.scope === 'event' &&
          (ref.path === 'payload' || ref.path.startsWith('payload.'))
        )
          check(
            parameters.some((name) => ref.path === 'payload.' + name),
            path,
            'reference',
          )
      }
    if (
      checked.references.some((ref) =>
        ['results', 'event', 'error'].includes(ref.scope),
      )
    )
      pending.push((scopes) =>
        expression(value, path, scopes.get(id), expectedType),
      )
  }
  function steps(list: unknown, path: string, depth: number) {
    check(Array.isArray(list) && list.length, path)
    check(depth <= actionLimits.depth, path, 'limit')
    list.forEach((step: unknown, index) => {
      const at = path + '/' + index
      object(step, at)
      check(isActionIdentifier(step.id), at + '/id')
      check(!ids.has(step.id), at + '/id', 'duplicate')
      const stepId = step.id
      ids.add(stepId)
      check(ids.size <= actionLimits.steps, at, 'limit')
      check(
        typeof step.type === 'string' && own(catalog, step.type),
        at + '/type',
        'type',
      )
      const spec: Spec = catalog[step.type as ActionType]
      object(step, at, ['id', 'type', ...Object.keys(spec)])
      if (step.type === 'try')
        check(own(step, 'catch') || own(step, 'finally'), at)
      for (const [key, descriptor] of Object.entries(spec)) {
        if (descriptor.startsWith('?') && !own(step, key)) continue
        const kind = descriptor.replace(/^\?/, '')
        const value = step[key]
        const location = at + '/' + key
        if (kind === 'level')
          check(
            notificationLevels.includes(value as NotificationLevel),
            location,
          )
        else if (kind === 'steps') steps(value, location, depth + 1)
        else if (kind === 'input') {
          object(value, location)
          for (const [name, arg] of Object.entries(value)) {
            const target = pointer(location, name)
            check(
              step.type === 'form.patch'
                ? isActionFieldPath(name)
                : validPath(name, true),
              target,
            )
            validateExpression(stepId, arg, target)
          }
        } else if (kind === 'value' || kind === 'condition')
          validateExpression(
            stepId,
            value,
            location,
            kind === 'condition'
              ? 'boolean'
              : key === 'comment'
                ? 'string'
                : undefined,
          )
        else
          check(
            typeof value === 'string' &&
              (kind === 'text'
                ? value.trim()
                : kind === 'path'
                  ? isActionFieldPath(value)
                  : validPath(value, false)),
            location,
          )
      }
    })
  }
  for (const [name, list] of Object.entries(doc.events)) {
    const path = pointer('/events', name)
    check(actionEvents.includes(name as ActionEvent), path, 'event')
    steps(list, path, 1)
    if (!pending.length) continue
    const scopes = actionScopes(list as ActionStep[])
    for (const validate of pending) validate(scopes)
    pending.length = 0
  }
  return doc as ActionDocument
}

export function knownAction(type: string): type is ActionType {
  return own(catalog, type)
}
