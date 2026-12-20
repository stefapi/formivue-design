import {
  reactionTriggers,
  reactionContext,
  type ReactionEntry,
  type ReactionEffect,
} from './reaction-structure/sequence'
import {
  compileExpression,
  type Reference,
  type ExpressionType,
} from '@formivue/shared/expressions'

import {
  createVariableCatalog,
  createStructureSession,
  type StructureAdapter,
  type StructureCapability,
  type StructureChild,
  type StructureDescriptor,
  type StructureNode,
  type StructureSessionAdapter,
} from '@formivue-design/structure-editor'
import {
  openReaction,
  targetType,
  type ReactionDocument,
  type ReactionContext,
  type ReactionNodeValue,
  type Row,
} from './reaction-structure/model'
import {
  reactionSources,
  caption,
  validateReaction,
} from './reaction-structure/validation'
export {
  actionTypes,
  actionSeed,
  branchSeed,
  conditionSeed,
  dependencySeed,
  item,
  type ReactionDocument,
  type ReactionContext,
  type ReactionAction,
  type ReactionDependency,
  type ReactionNodeValue,
} from './reaction-structure/model'
export { reactionSources }

export interface ReactionDetails {
  expectedType?: ExpressionType
  branch?: 'fulfill' | 'otherwise'
  add?: 'dependency' | 'action' | 'when' | 'otherwise'
}

function describe(
  row: Row,
  ancestors: readonly Row[],
  context: ReactionContext,
): StructureDescriptor<ReactionDetails> {
  const { value, slot } = row
  const capabilities: StructureCapability[] = ['inspect']
  const details: ReactionDetails = {}
  const parent = ancestors[ancestors.length - 1]
  const t = (key: Parameters<typeof caption>[0]) => caption(key, context.locale)
  const has = (node: Row, name: string) =>
    node.children.some(
      (child) => child.slot.kind === 'fixed' && child.slot.name === name,
    )
  let label: string
  switch (value.kind) {
    case 'reaction':
      label = t('reaction')
      capabilities.push('expand')
      if (!has(row, 'otherwise'))
        details.add = has(row, 'when') ? 'otherwise' : 'when'
      break
    case 'dependencies':
      label = t('dependencies')
      capabilities.push('expand')
      details.add = 'dependency'
      break
    case 'dependency':
      label = value.dependency.name || t('dependency')
      capabilities.push('edit', 'duplicate', 'remove', 'reorder')
      break
    case 'condition':
      label = t('when')
      details.expectedType = 'boolean'
      capabilities.push('edit')
      if (!has(parent, 'otherwise')) capabilities.push('remove')
      break
    case 'branch':
      details.branch =
        slot.kind === 'fixed' && slot.name === 'otherwise'
          ? 'otherwise'
          : 'fulfill'
      label = t(details.branch)
      details.add = 'action'
      capabilities.push('expand')
      if (details.branch === 'otherwise') capabilities.push('remove')
      break
    case 'action':
      label = value.property
      details.expectedType = targetType(value.property, context)
      capabilities.push('expand', 'edit', 'duplicate', 'remove', 'reorder')
      if (has(ancestors[0], 'otherwise')) capabilities.push('move')
      break
    case 'expression':
      label = t('expression')
      capabilities.push('edit')
      if (parent.value.kind === 'action')
        details.expectedType = targetType(parent.value.property, context)
      break
  }
  if (details.add) capabilities.push('add')
  return { kind: value.kind, label, details, capabilities }
}

export const reactionSessionAdapter: StructureSessionAdapter<
  ReactionDocument,
  ReactionNodeValue,
  ReactionContext,
  ReactionDetails
> = {
  open: openReaction,
  // Reconcile by slot after applying the command so moves keep the entire
  // subtree's IDs, even when a fixed branch was inserted out of order.
  reopenOnCommit: true,
  describeNode: describe,
  validate(root, _previous, _command, context) {
    return validateReaction(root, context)
  },
}

export function createReactionSession(
  document: ReactionDocument,
  context: ReactionContext,
  options: { readOnly?: boolean } = {},
) {
  const session = createStructureSession(
    reactionSessionAdapter,
    document,
    context,
    options,
  )
  session.refresh()
  // The host catalog can change between edits, including while discarding.
  const { discard, replace } = session
  session.discard = () => {
    discard()
    session.refresh()
  }
  session.replace = (next) => {
    const incoming = createStructureSession(
      reactionSessionAdapter,
      next,
      context,
    )
    if (incoming.refresh().status !== 'valid')
      throw new TypeError('Invalid reaction replacement')
    replace(incoming.document)
  }
  return session
}

function descriptor(
  node: StructureNode<ReactionDetails>,
): StructureDescriptor<ReactionDetails> {
  const { kind, label, details, diagnostics, capabilities } = node
  return {
    kind,
    label,
    details,
    diagnostics,
    capabilities,
    children: node.children.map((child): StructureChild<ReactionDetails> => {
      if (child.slot.kind === 'root') throw new Error('Invalid reaction child')
      return { ...descriptor(child), slot: child.slot }
    }),
  }
}

export const reactionAdapter: StructureAdapter<
  ReactionDocument,
  ReactionContext,
  ReactionDetails
> = {
  id: 'reaction',
  describe(document, context) {
    return descriptor(createReactionSession(document, context).root)
  },
}

export * from './reaction-structure/sequence'
// Resolve one event against a snapshot. No subscriptions or field writes.
export function planReactionEvent(
  entries: readonly ReactionEntry[],
  event: ReactionEffect | 'observe',
  context: ReactionContext,
  read: (source: Reference, property: string) => unknown,
) {
  const checked = entries.map(
    ({ reaction, target, effects, request, mode }, index) => {
      const triggers = reactionTriggers({ target, effects, mode })
      const local = reactionContext(context, target)
      if (!local) throw new TypeError('Unavailable reaction target')
      const session = createReactionSession(reaction, local)
      if (
        !session.valid ||
        !(request || reaction.fulfill.length || reaction.otherwise?.length)
      )
        throw new TypeError('Invalid reaction')
      return { index, target, triggers, request, document: session.document }
    },
  )
  return checked.flatMap(({ index, target, triggers, request, document }) => {
    if (!triggers.includes(event)) return []
    const { when, dependencies } = document
    const branch: 'fulfill' | 'otherwise' =
      !when ||
      compileExpression(when, {
        expectedType: 'boolean',
        typeOf: createVariableCatalog(reactionSources(dependencies, context))
          .typeOf,
      }).evaluate((ref) => {
        if (ref.scope !== 'dependency') return read(ref, 'value')
        const dep = dependencies.find((d) => d.name === ref.path)!
        return read(dep.source, dep.property ?? 'value')
      })
        ? 'fulfill'
        : 'otherwise'
    const actions = document[branch]
    const remote =
      branch === 'fulfill' && request?.mode === 'auto' ? request : undefined
    return actions?.length || remote
      ? [
          {
            index,
            target,
            branch,
            actions: actions ?? [],
            ...(remote ? { request: remote } : {}),
          },
        ]
      : []
  })
}
