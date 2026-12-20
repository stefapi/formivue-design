import type { ExpressionType, Reference } from '@formivue/shared/expressions'

/** Only structural information is needed, including for incomplete designer drafts. */
export interface ActionFlow {
  id: string
  type: string
  steps?: ActionFlow[]
  then?: ActionFlow[]
  else?: ActionFlow[]
  catch?: ActionFlow[]
  finally?: ActionFlow[]
}
export interface ActionScope {
  readonly previous: readonly string[]
  readonly caught: boolean
}

/** Definite predecessors on normal continuation. Never merge mutually exclusive paths. */
export function actionScopes(steps: readonly ActionFlow[]) {
  const scopes = new Map<string, ActionScope>()
  function visit(
    list: readonly ActionFlow[],
    before: readonly string[],
    caught: boolean,
  ) {
    const done = [...before]
    for (const node of list) {
      scopes.set(node.id, { previous: [...done], caught })
      switch (node.type) {
        case 'sequence':
          done.push(...visit(node.steps, done, caught))
          break
        case 'condition':
          visit(node.then, done, caught)
          visit(node.else ?? [], done, caught)
          break
        case 'parallel': {
          const joined = node.steps.flatMap((child) =>
            visit([child], done, caught),
          )
          done.push(...joined)
          break
        }
        case 'try': {
          const body = visit(node.steps, done, caught)
          visit(node.catch ?? [], done, true)
          const cleanup = visit(node.finally ?? [], done, caught)
          if (!node.catch?.length) done.push(...body)
          done.push(...cleanup)
        }
      }
      done.push(node.id)
    }
    return done.slice(before.length)
  }
  visit(steps, [], false)
  return scopes
}

/** Dotted identifiers are allowed. Never silently choose between two possible producers. */
export function resultReference(path: string, previous: readonly string[]) {
  let result: { id: string; key: string } | undefined
  for (const id of previous) {
    if (!path.startsWith(id + '.')) continue
    const key = path.slice(id.length + 1)
    if (key !== 'status' && key !== 'data' && !key.startsWith('data.')) continue
    if (result) return
    result = { id, key }
  }
  return result
}
export function actionReferenceType(
  ref: Reference,
  scope: ActionScope,
): ExpressionType | undefined {
  switch (ref.scope) {
    case 'results': {
      const result = resultReference(ref.path, scope.previous)
      return result
        ? result.key === 'status'
          ? 'string'
          : 'unknown'
        : undefined
    }
    case 'event':
      if (['name', 'nodeId', 'rowId'].includes(ref.path)) return 'string'
      return ref.path === 'payload' || ref.path.startsWith('payload.')
        ? 'unknown'
        : undefined
    case 'error':
      return scope.caught &&
        ['code', 'field', 'message', 'stepId'].includes(ref.path)
        ? 'string'
        : undefined
    default:
      return 'unknown'
  }
}
