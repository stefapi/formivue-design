import {
  parseExpression,
  type Expression,
  type ExpressionType,
} from '@formivue/shared/expressions'
import type {
  StructureDraft,
  StructureSeed,
  VariableSource,
} from '@formivue-design/structure-editor'

import {
  actionTypes,
  type ReactionAction,
  type ReactionDependency,
  type ReactionDocument,
} from '@formivue/json-schema'
export {
  actionTypes,
  type ReactionAction,
  type ReactionDependency,
  type ReactionDocument,
}

export interface ReactionContext {
  targets?: readonly VariableSource[]
  sources: readonly VariableSource[]
  valueType?: ExpressionType
  locale?: string
}
export type ReactionNodeValue =
  | { kind: 'reaction' | 'dependencies' | 'branch' }
  | { kind: 'dependency'; dependency: ReactionDependency }
  | { kind: 'condition' | 'expression'; expression: Expression }
  | { kind: 'action'; property: ReactionAction['property'] }

export type Row = StructureDraft<ReactionNodeValue>
export type Seed = StructureSeed<ReactionNodeValue>

export function targetType(
  property: ReactionAction['property'],
  context: ReactionContext,
): ExpressionType {
  return property === 'value' || property === 'initialValue'
    ? (context.valueType ?? 'unknown')
    : actionTypes[property]
}
function requireShape(ok: unknown): asserts ok {
  if (!ok) throw new TypeError('Invalid reaction structure')
}
function keys(value: unknown, allowed: string[]) {
  requireShape(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).every((key) => allowed.includes(key)),
  )
}
function dependency(input: ReactionDependency): ReactionDependency {
  keys(input, ['source', 'name', 'property'])
  requireShape(
    typeof input.name === 'string' &&
      (input.property === undefined || typeof input.property === 'string'),
  )
  const source = parseExpression(input.source)
  requireShape(source.kind === 'ref' && source.scope !== 'dependency')
  return {
    name: input.name,
    source,
    ...(input.property === undefined ? {} : { property: input.property }),
  }
}
function actionProperty(property: ReactionAction['property']) {
  requireShape(
    typeof property === 'string' &&
      Object.prototype.hasOwnProperty.call(actionTypes, property),
  )
  return property
}
const fixed = (name: string, optional = false) => ({
  kind: 'fixed' as const,
  name,
  optional,
})
export const item = (index: number) => ({ kind: 'item' as const, index })

export function dependencySeed(input: ReactionDependency): Seed {
  return { value: { kind: 'dependency', dependency: dependency(input) } }
}
export function actionSeed(input: ReactionAction): Seed {
  keys(input, ['property', 'value'])
  return {
    value: { kind: 'action', property: actionProperty(input.property) },
    children: [
      {
        slot: fixed('value'),
        value: { kind: 'expression', expression: parseExpression(input.value) },
      },
    ],
  }
}
export function conditionSeed(expression: Expression) {
  return {
    slot: fixed('when', true),
    value: {
      kind: 'condition' as const,
      expression: parseExpression(expression),
    },
  }
}
export function branchSeed(
  name: 'fulfill' | 'otherwise',
  actions: ReactionAction[] = [],
) {
  requireShape(Array.isArray(actions))
  return {
    slot: fixed(name, name === 'otherwise'),
    value: { kind: 'branch' as const },
    children: Array.from(actions, (action, i) => ({
      ...actionSeed(action),
      slot: item(i),
    })),
  }
}

export function openReaction(document: ReactionDocument): Seed {
  keys(document, ['dependencies', 'when', 'fulfill', 'otherwise'])
  requireShape(
    Array.isArray(document.dependencies) && Array.isArray(document.fulfill),
  )
  requireShape(document.when !== undefined || document.otherwise === undefined)
  return {
    value: { kind: 'reaction' },
    children: [
      {
        slot: fixed('dependencies'),
        value: { kind: 'dependencies' },
        children: Array.from(document.dependencies, (d, i) => ({
          ...dependencySeed(d),
          slot: item(i),
        })),
      },
      ...(document.when === undefined ? [] : [conditionSeed(document.when)]),
      branchSeed('fulfill', document.fulfill),
      ...(document.otherwise === undefined
        ? []
        : [branchSeed('otherwise', document.otherwise)]),
    ],
  }
}

// Validate slots separately from capabilities. A forged command can supply a
// different seed, optional flag or collection than the UI would generate.
export function decodeReaction(root: Row) {
  function fixedChild(parent: Row, name: string, optional = false) {
    const child = parent.children.find(
      (row) => row.slot.kind === 'fixed' && row.slot.name === name,
    )
    if (!child && optional) return
    requireShape(
      child?.slot.kind === 'fixed' && !!child.slot.optional === optional,
    )
    return child
  }
  function indexed(row: Row) {
    requireShape(row.slot.kind === 'item' && row.slot.collection === undefined)
  }
  function expression(row: Row, kind: 'condition' | 'expression') {
    requireShape(row.value.kind === kind && !row.children.length)
    keys(row.value, ['kind', 'expression'])
    return parseExpression(row.value.expression)
  }
  function branch(row: Row) {
    requireShape(row.value.kind === 'branch')
    keys(row.value, ['kind'])
    return row.children.map((action) => {
      indexed(action)
      requireShape(
        action.value.kind === 'action' && action.children.length === 1,
      )
      keys(action.value, ['kind', 'property'])
      const value = fixedChild(action, 'value')
      return {
        property: actionProperty(action.value.property),
        value: expression(value, 'expression'),
      }
    })
  }
  const list = fixedChild(root, 'dependencies')
  const when = fixedChild(root, 'when', true)
  const fulfill = fixedChild(root, 'fulfill')
  const otherwise = fixedChild(root, 'otherwise', true)
  requireShape(
    root.value.kind === 'reaction' &&
      list.value.kind === 'dependencies' &&
      (!otherwise || when),
  )
  requireShape(
    root.children.length === 2 + Number(!!when) + Number(!!otherwise),
  )
  keys(root.value, ['kind'])
  keys(list.value, ['kind'])
  const document: ReactionDocument = {
    dependencies: list.children.map((row) => {
      indexed(row)
      requireShape(row.value.kind === 'dependency' && !row.children.length)
      keys(row.value, ['kind', 'dependency'])
      return dependency(row.value.dependency)
    }),
    ...(when ? { when: expression(when, 'condition') } : {}),
    fulfill: branch(fulfill),
    ...(otherwise ? { otherwise: branch(otherwise) } : {}),
  }
  return { document, list, when, fulfill, otherwise }
}
