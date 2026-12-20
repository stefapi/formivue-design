import { isActionIdentifier } from '@formivue/actions'
import {
  ExpressionError,
  compileExpression,
  parseExpression,
  type Expression,
  type ExpressionType,
  type Reference,
  type Scalar,
} from '@formivue/shared/expressions'
import { isJsonObject } from './document-json'
import type { SchemaEffectTypes } from './types'

export const reactionEffects = Object.freeze([
  'onFieldInit',
  'onFieldMount',
  'onFieldUnmount',
  'onFieldValueChange',
  'onFieldInputValueChange',
  'onFieldInitialValueChange',
  'onFieldValidateStart',
  'onFieldValidateEnd',
  'onFieldValidateFailed',
  'onFieldValidateSuccess',
] as const satisfies readonly SchemaEffectTypes[])
export const actionTypes = Object.freeze({
  visible: 'boolean',
  hidden: 'boolean',
  required: 'boolean',
  title: 'string',
  description: 'string',
  display: 'string',
  pattern: 'string',
  value: 'unknown',
  initialValue: 'unknown',
} as const)
export interface ReactionDependency {
  name: string
  source: Reference
  property?: string
}
export interface ReactionAction {
  property: keyof typeof actionTypes
  value: Expression
}
export interface ReactionDocument {
  dependencies: ReactionDependency[]
  when?: Expression
  fulfill: ReactionAction[]
  otherwise?: ReactionAction[]
}
export type ReactionEffect = (typeof reactionEffects)[number]
export interface ReactionRequest {
  connector: string
  mode: 'auto' | 'manual'
  debounceMs: number
}
export const isReactionId = isActionIdentifier
export interface ReactionEntry {
  /** Without a mode, this entry is automatic and cannot be called by an action. */
  id?: string
  mode?: 'manual' | 'mixed'
  request?: ReactionRequest
  target?: Reference
  effects?: ReactionEffect[]
  reaction: ReactionDocument
}
export interface DeclarativeReactions {
  version: 1
  entries: ReactionEntry[]
}

function requireValid(ok: unknown): asserts ok {
  if (!ok) throw new TypeError('Invalid declarative reactions')
}
function shape(input: unknown, keys: string[]) {
  requireValid(
    isJsonObject(input) && Object.keys(input).every((k) => keys.includes(k)),
  )
}
function list(input: unknown) {
  requireValid(Array.isArray(input) && input.length <= 64)
}
// Bound the entire document, including inactive branches, before compilation.
function checkData(input: unknown) {
  let remaining = 16384
  function visit(value: unknown, depth: number) {
    requireValid(depth <= 80 && --remaining >= 0)
    if (typeof value === 'string')
      requireValid(
        value.length <= 16384 && !/^\s*\{\{[\s\S]*\}\}\s*$/u.test(value),
      )
    else if (value !== null && typeof value === 'object') {
      const array = Array.isArray(value)
      requireValid(array || isJsonObject(value))
      const keys = Reflect.ownKeys(value).filter(
        (key) => !array || key !== 'length',
      )
      if (array) requireValid(keys.length === value.length)
      keys.forEach((key, i) => {
        requireValid(typeof key === 'string' && (!array || key === String(i)))
        const desc = Object.getOwnPropertyDescriptor(value, key)
        requireValid(desc?.enumerable && 'value' in desc)
        visit(desc.value, depth + 1)
      })
    } else
      requireValid(
        value === null || typeof value === 'boolean' || Number.isFinite(value),
      )
  }
  visit(input, 0)
}

export function reactionTriggers({
  target,
  effects,
  mode,
}: Pick<ReactionEntry, 'target' | 'effects' | 'mode'>): readonly (
  ReactionEffect | 'observe'
)[] {
  if (effects !== undefined)
    requireValid(
      Array.isArray(effects) &&
        new Set(effects).size === effects.length &&
        Array.from(effects).every((e) => reactionEffects.includes(e)),
    )
  if (mode === 'manual') return []
  if (target && !effects?.length) return ['onFieldInit', 'onFieldValueChange']
  return effects ?? ['observe']
}

function fieldReference(
  input: unknown,
  allowSelf: boolean,
  property = 'value',
) {
  const ref = parseExpression(input)
  requireValid(
    ref.kind === 'ref' &&
      ref.path &&
      (ref.scope === 'row' ||
        ref.scope === 'field' ||
        (allowSelf &&
          property === 'value' &&
          (ref.scope === 'context' || ref.scope === 'steps')) ||
        (allowSelf && ref.scope === 'self' && ref.path === 'value')),
  )
  return ref
}
const readable = new Set([
  'value',
  'initialValue',
  'title',
  'description',
  'modified',
  'initialized',
  'mounted',
  'unmounted',
  'active',
  'visited',
  'loading',
  'valid',
  'invalid',
  'disabled',
  'readOnly',
  'readPretty',
  'visible',
  'hidden',
  'editable',
  'validating',
  'required',
  'pattern',
  'display',
])
const enums = {
  display: ['visible', 'hidden', 'none'],
  pattern: ['editable', 'disabled', 'readOnly', 'readPretty'],
}
type Reader = (ref: Reference, property: string) => unknown
export function compileDeclarativeReactions(input: unknown) {
  checkData(input)
  shape(input, ['version', 'entries'])
  const { version, entries } = input as DeclarativeReactions
  requireValid(version === 1)
  list(entries)
  const ids = new Set<string>()
  const requests = new Set<string>()
  return entries.map((entry) => {
    shape(entry, ['id', 'mode', 'target', 'effects', 'reaction', 'request'])
    if (entry.mode !== undefined || entry.id !== undefined) {
      requireValid(
        (entry.mode === 'manual' || entry.mode === 'mixed') &&
          isActionIdentifier(entry.id) &&
          !ids.has(entry.id) &&
          entry.request === undefined,
      )
      ids.add(entry.id)
    }
    const request = entry.request
    if (request !== undefined) {
      shape(request, ['connector', 'mode', 'debounceMs'])
      requireValid(
        entry.target === undefined &&
          entry.effects === undefined &&
          typeof request.connector === 'string' &&
          request.connector.trim() &&
          !requests.has(request.connector) &&
          (request.mode === 'auto' || request.mode === 'manual') &&
          Number.isInteger(request.debounceMs) &&
          request.debounceMs >= 0 &&
          request.debounceMs <= 60000 &&
          (request.mode !== 'manual' || request.debounceMs === 0),
      )
      requests.add(request.connector)
    }
    const target =
      entry.target === undefined
        ? undefined
        : fieldReference(entry.target, false)
    const triggers = reactionTriggers(entry).slice()
    requireValid(entry.mode !== 'mixed' || triggers.length > 0)
    const body = entry.reaction
    shape(body, ['dependencies', 'when', 'fulfill', 'otherwise'])
    list(body.dependencies)
    const aliases = new Map<string, ReactionDependency>()
    for (const dep of body.dependencies) {
      shape(dep, ['name', 'source', 'property'])
      const { name, property = 'value' } = dep
      requireValid(
        typeof name === 'string' &&
          /^[\p{L}_][\p{L}\p{N}_-]*$/u.test(name) &&
          name.length <= 1024 &&
          !['constructor', 'prototype', '__proto__'].includes(name) &&
          !aliases.has(name) &&
          readable.has(property),
      )
      aliases.set(name, {
        name,
        property,
        source: fieldReference(dep.source, true, property),
      })
    }
    function expression(value: Expression, expectedType: ExpressionType) {
      const compiled = compileExpression(value, {
        expectedType,
        typeOf(ref) {
          if (ref.scope === 'dependency') {
            const alias = aliases.get(ref.path)
            requireValid(alias)
            if (
              alias.property === 'title' ||
              alias.property === 'description' ||
              alias.property === 'display' ||
              alias.property === 'pattern'
            )
              return 'string'
            if (alias.property !== 'value' && alias.property !== 'initialValue')
              return 'boolean'
          } else if (!ref.path.includes('.*.')) fieldReference(ref, true)
          // Only the aggregate decoder can produce a column reference.
          return 'unknown'
        },
      })
      return (read: Reader) =>
        compiled.evaluate((ref) => {
          if (ref.scope !== 'dependency') return read(ref, 'value')
          const alias = aliases.get(ref.path)!
          return read(alias.source, alias.property!)
        })
    }
    const when =
      body.when === undefined ? undefined : expression(body.when, 'boolean')
    requireValid(when || body.otherwise === undefined)
    function actions(items: ReactionAction[]) {
      list(items)
      return items.map((action) => {
        shape(action, ['property', 'value'])
        const { property, value } = action
        requireValid(
          typeof property === 'string' &&
            Object.prototype.hasOwnProperty.call(actionTypes, property),
        )
        const run = expression(value, actionTypes[property])
        const allowed =
          property === 'display' || property === 'pattern'
            ? enums[property]
            : undefined
        if (allowed && value.kind === 'literal')
          requireValid(allowed.includes(value.value as string))
        return { property, run, allowed }
      })
    }
    const yes = actions(body.fulfill),
      no = actions(body.otherwise === undefined ? [] : body.otherwise)
    requireValid(request || yes.length || no.length)
    return {
      id: entry.id,
      target,
      triggers,
      request: request && { ...request },
      matches: (read: Reader) => !when || when(read) === true,
      evaluate(
        read: Reader,
        trace?: (branch: 'fulfill' | 'otherwise') => void,
      ) {
        const selected = !when || when(read) ? yes : no
        trace?.(selected === yes ? 'fulfill' : 'otherwise')
        const patch: Partial<Record<ReactionAction['property'], Scalar>> = {}
        for (const { property, run, allowed } of selected) {
          const value = run(read)
          if (allowed && !allowed.includes(value as string))
            throw new ExpressionError('type', '')
          patch[property] = value
        }
        return patch
      },
    }
  })
}
