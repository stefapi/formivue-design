import {
  createVariableCatalog,
  type VariableSource,
} from '@formivue-design/structure-editor'
import { parseExpression, type Reference } from '@formivue/shared/expressions'
import type { ReactionContext } from './model'
export {
  reactionEffects,
  reactionTriggers,
  type ReactionEntry,
  type ReactionEffect,
} from '@formivue/json-schema'

export function reactionTargets({ targets = [] }: ReactionContext) {
  const writable = targets.filter(
    ({ scope, path, property }: VariableSource) => {
      if (
        !path ||
        (scope !== 'field' && scope !== 'row') ||
        (property ?? 'value') !== 'value'
      )
        return false
      try {
        parseExpression({ kind: 'ref', scope, path })
        return true
      } catch {
        return false
      }
    },
  )
  const catalog = createVariableCatalog(writable)
  return writable.filter((s) => catalog.resolve(s).status === 'available')
}

export function reactionContext(
  context: ReactionContext,
  target?: Reference,
): ReactionContext | undefined {
  if (target === undefined) return context
  if (target?.kind !== 'ref') return
  const valueType = createVariableCatalog(reactionTargets(context)).typeOf(
    target,
  )
  if (valueType)
    return {
      ...context,
      valueType,
      sources: [
        ...context.sources.filter((source) => source.scope === 'self'),
        ...context.sources.filter((source) => source.scope !== 'self'),
      ],
    }
}
