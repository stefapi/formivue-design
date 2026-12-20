import type { Reference } from '@formivue/shared/expressions'
import { actionScopes, resultReference } from './scopes'
import {
  ActionDocumentError,
  actionLimits,
  isActionIdentifier,
  readActionDocument,
  snapshot,
  type ActionStep,
  type ActionDocument,
} from './contract'
import type { HostFields } from './host'

export interface GlobalAction {
  id: string
  name: string
  inputs?: HostFields
  steps: ActionStep[]
}
export interface ActionLibrary {
  version: 1
  actions: GlobalAction[]
}
export type GlobalCall = Extract<ActionStep, { type: 'action.call' }>

/** Visit every branch, including recovery and cleanup. Never inspect arbitrary payloads. */
export function actionCalls(steps: readonly ActionStep[]): GlobalCall[] {
  return flatten(steps).filter(
    (step): step is GlobalCall => step.type === 'action.call',
  )
}
function flatten(steps: readonly ActionStep[]) {
  const all: ActionStep[] = []
  function visit(list: readonly ActionStep[]) {
    for (const step of list) {
      all.push(step)
      if ('steps' in step) visit(step.steps)
      if (step.type === 'condition') {
        visit(step.then)
        visit(step.else ?? [])
      }
      if (step.type === 'try') {
        visit(step.catch ?? [])
        visit(step.finally ?? [])
      }
    }
  }
  visit(steps)
  return all
}
export function acceptsActionCall(
  definition: Pick<GlobalAction, 'inputs'>,
  call: GlobalCall,
) {
  const inputs = definition.inputs ?? {}
  return (
    Object.keys(call.input ?? {}).length === Object.keys(inputs).length &&
    Object.entries(inputs).every(([key, type]) => {
      const expr = call.input?.[key]
      return (
        Object.prototype.hasOwnProperty.call(call.input ?? {}, key) &&
        expr &&
        (expr.kind !== 'literal' || typeof expr.value === type)
      )
    })
  )
}
function record(
  value: unknown,
  keys?: string[],
): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    (!keys || Object.keys(value).every((key) => keys.includes(key)))
  )
}
export function parseActionLibrary(input: unknown): ActionLibrary {
  const source = snapshot(input)
  if (
    !record(source, ['version', 'actions']) ||
    source.version !== 1 ||
    !Array.isArray(source.actions)
  )
    throw new ActionDocumentError('shape', '/actions')
  if (source.actions.length > actionLimits.steps)
    throw new ActionDocumentError('limit', '/actions')
  const byId = new Map<string, GlobalAction>()
  const actions = source.actions.map((entry: unknown, index: number) => {
    const at = '/actions/' + index
    if (
      !record(entry, ['id', 'name', 'steps', 'inputs']) ||
      !isActionIdentifier(entry.id) ||
      typeof entry.name !== 'string' ||
      !entry.name.trim()
    )
      throw new ActionDocumentError('shape', at)
    if (byId.has(entry.id))
      throw new ActionDocumentError('duplicate', at + '/id')
    if (
      'inputs' in entry &&
      (!record(entry.inputs) ||
        Object.entries(entry.inputs).some(
          ([name, type]) =>
            !isActionIdentifier(name) ||
            name.includes('.') ||
            typeof type !== 'string' ||
            !['number', 'string', 'boolean'].includes(type),
        ))
    )
      throw new ActionDocumentError('shape', at + '/inputs')
    try {
      readActionDocument(
        { version: 1, events: { click: entry.steps } },
        Object.keys(entry.inputs ?? {}),
      )
    } catch (e) {
      if (e instanceof ActionDocumentError)
        throw new ActionDocumentError(
          e.code,
          at + '/steps' + e.path.replace(/^\/events\/click/, ''),
        )
      throw e
    }
    const action = entry as unknown as GlobalAction
    byId.set(action.id, action)
    return action
  })
  const costs = new Map<string, { depth: number; size: number }>()
  const visiting = new Set<string>()
  function measure(action: GlobalAction): { depth: number; size: number } {
    const path = '/actions/' + actions.indexOf(action) + '/steps'
    const known = costs.get(action.id)
    if (known) return known
    if (visiting.has(action.id)) throw new ActionDocumentError('cycle', path)
    visiting.add(action.id)
    const steps = flatten(action.steps)
    let depth = 1,
      size = steps.length
    for (const step of steps) {
      if (step.type !== 'action.call') continue
      const target = byId.get(step.action)
      if (!target || !acceptsActionCall(target, step))
        throw new ActionDocumentError('reference', path)
      const nested = measure(target)
      depth = Math.max(depth, 1 + nested.depth)
      size += nested.size
    }
    if (depth > actionLimits.depth || size > actionLimits.steps)
      throw new ActionDocumentError('limit', path)
    visiting.delete(action.id)
    costs.set(action.id, { depth, size })
    return { depth, size }
  }
  actions.forEach(measure)
  return { version: 1, actions }
}

/** Resolve calls only when the complete form is available, never on a detached fragment. */
export function checkActionCalls(
  document: ActionDocument,
  actions: readonly GlobalAction[],
) {
  for (const [event, list] of Object.entries(document.events)) {
    for (const call of actionCalls(list)) {
      const target = actions.find((a) => a.id === call.action)
      if (!target || !acceptsActionCall(target, call))
        throw new ActionDocumentError(
          'reference',
          '/events/' + event + '/' + call.id + '/action',
        )
    }
  }
}

/** Rename one producer and only its bound result references. Recheck dotted IDs after the edit. */
export function renameActionStep(
  input: ActionDocument,
  from: string,
  to: string,
): ActionDocument {
  const doc = readActionDocument(input)
  let found = false
  for (const list of Object.values(doc.events)) {
    const scopes = actionScopes(list)
    if (!scopes.has(from)) continue
    found = true
    for (const step of flatten(list)) {
      const scope = scopes.get(step.id)!
      function rewrite(value: unknown) {
        if (!value || typeof value !== 'object') return
        const ref = value as Reference
        if (ref.kind === 'ref' && ref.scope === 'results') {
          const result = resultReference(ref.path, scope.previous)
          if (result?.id === from)
            Object.assign(ref, { path: to + '.' + result.key })
        } else for (const item of Object.values(value)) rewrite(item)
      }
      // Child steps have their own scope.
      for (const value of Object.values(step))
        if (!Array.isArray(value)) rewrite(value)
      if (step.id === from) step.id = to
    }
  }
  if (!found) throw new ActionDocumentError('reference', '/events')
  return readActionDocument(doc)
}
