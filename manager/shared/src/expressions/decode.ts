import { numberAggregates, type NumberAggregate } from '../number-summary'
import { maxDecimals, roundingModes, type RoundingMode } from './model'
import {
  arithmetic,
  check,
  comparisons,
  scopes,
  scalarType,
  ExpressionError,
  type Expression,
  type Scalar,
  type Reference,
  type Arithmetic,
  type Comparison,
} from './model'

export type Dialect = 'native' | 'rule' | 'formula' | 'body'
type Node = Record<string, unknown>

// Inspect only data properties. Never invoke a getter to discover a node kind.
function object(input: unknown, path: string): Node {
  check(
    input &&
      typeof input === 'object' &&
      !Array.isArray(input) &&
      [Object.prototype, null].includes(Object.getPrototypeOf(input)),
    'shape',
    path,
  )
  const data: Node = Object.create(null)
  const keys = Reflect.ownKeys(input)
  check(keys.length <= 6, 'shape', path)
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(input, key)!
    check(
      typeof key === 'string' && descriptor.enumerable && 'value' in descriptor,
      'shape',
      path,
    )
    data[key] = descriptor.value
  }
  return data
}
function exact(node: Node, keys: string[], path: string) {
  check(
    Object.keys(node).length === keys.length &&
      keys.every((key) => Object.hasOwn(node, key)),
    'shape',
    path,
  )
}
function literal(value: unknown, path: string): Expression {
  check(scalarType(value) !== 'unknown', 'type', path)
  return { kind: 'literal', value: value as Scalar }
}
function reference(
  scope: unknown,
  key: unknown,
  path: string,
  native = false,
): Reference {
  check(
    scopes.some((s) => s === scope) &&
      typeof key === 'string' &&
      key.length <= 1024,
    'reference',
    path,
  )
  const parts = key.split('.')
  if (native && scope === 'row') while (parts[0] === '^') parts.shift()
  check(parts.length, 'reference', path)
  check(
    (scope === 'row' && key === '') ||
      parts.every(
        (part) =>
          /^[\p{L}\p{N}_-]+$/u.test(part) &&
          !['__proto__', 'prototype', 'constructor'].includes(part),
      ),
    'reference',
    path,
  )
  if (scope === 'steps')
    check(
      parts[1] === 'value' ||
        (parts.length === 2 && ['actor', 'status'].includes(parts[1])),
      'reference',
      path,
    )
  return { kind: 'ref', scope: scope as Reference['scope'], path: key }
}
function list(value: unknown, path: string, remaining: number) {
  check(Array.isArray(value) && value.length > 0, 'shape', path)
  check(value.length <= remaining, 'nodes', path)
  return Array.from({ length: value.length }, (_, i) => {
    const property = Object.getOwnPropertyDescriptor(value, i)
    check(property && 'value' in property, 'shape', path + '/' + i)
    return property.value
  })
}

// Translate one node at a time. Children always return through the bounded visitor.
type Child = (input: unknown, key: string, dialect?: Dialect) => Expression
export function decode(
  input: unknown,
  dialect: Dialect,
  path: string,
  remaining: number,
  child: Child,
): Expression {
  if (dialect === 'formula' && typeof input === 'number')
    return literal(input, path)
  const node = object(input, path)
  if (dialect === 'formula') {
    if ('field' in node) {
      exact(node, ['field'], path)
      return reference('field', node.field, path)
    }
    exact(node, ['formula', 'left', 'right'], path)
    check(
      arithmetic.some((op) => op === node.formula),
      'operator',
      path + '/formula',
    )
    return {
      kind: 'binary',
      op: node.formula as Arithmetic,
      left: child(node.left, 'left'),
      right: child(node.right, 'right'),
    }
  }
  if (dialect === 'rule') {
    if (node.always === true) {
      exact(node, ['always'], path)
      return literal(true, path)
    }
    for (const kind of ['all', 'any'] as const)
      if (kind in node) {
        exact(node, [kind], path)
        return {
          kind,
          items: list(node[kind], path + '/' + kind, remaining).map((v, i) =>
            child(v, kind + '/' + i),
          ),
        }
      }
    if ('not' in node) {
      exact(node, ['not'], path)
      return { kind: 'not', value: child(node.not, 'not') }
    }
    exact(node, ['field', 'operator', 'value'], path)
    const left = reference('field', node.field, path + '/field')
    const op = node.operator
    if (op === 'empty') {
      check(node.value === null, 'type', path + '/value')
      return { kind: 'empty', value: left }
    }
    check(
      comparisons.some((k) => k === op),
      'operator',
      path + '/operator',
    )
    const right =
      node.value !== null && typeof node.value === 'object'
        ? child(node.value, 'value', 'formula')
        : literal(node.value, path + '/value')
    check(right.kind !== 'ref', 'unsupported', path + '/value')
    check(
      op === 'eq' ||
        op === 'neq' ||
        (op === 'contains'
          ? typeof node.value === 'string'
          : right.kind === 'binary' || typeof node.value === 'number'),
      'type',
      path + '/value',
    )
    return { kind: 'binary', op: op as Comparison, left, right }
  }
  const { kind, op } = node
  if (kind === 'literal') {
    exact(node, ['kind', 'value'], path)
    return literal(node.value, path + '/value')
  }
  if (dialect === 'body') {
    if (kind === 'field' || kind === 'row') {
      exact(node, ['kind', 'path'], path)
      if (kind === 'field' && typeof node.path === 'string') {
        for (const scope of ['context', 'steps'])
          if (node.path.startsWith('$' + scope + '.'))
            return reference(scope, node.path.slice(scope.length + 2), path)
      }
      return reference(kind, node.path, path)
    }
    if (kind === 'formula') {
      exact(node, ['kind', 'op', 'left', 'right'], path)
      check(
        arithmetic.some((k) => k === op),
        'operator',
        path + '/op',
      )
      return {
        kind: 'binary',
        op: op as Arithmetic,
        left: child(node.left, 'left'),
        right: child(node.right, 'right'),
      }
    }
    check(kind === 'if' && 'else' in node, 'unsupported', path)
    exact(node, ['kind', 'op', 'left', 'right', 'then', 'else'], path)
    check(
      ['eq', 'ne', 'gt', 'gte', 'lt', 'lte'].some((k) => k === op),
      'operator',
      path + '/op',
    )
    return {
      kind: 'if',
      condition: {
        kind: 'binary',
        op: op === 'ne' ? 'neq' : (op as Comparison),
        left: child(node.left, 'left'),
        right: child(node.right, 'right'),
      },
      then: child(node.then, 'then'),
      else: child(node.else, 'else'),
    }
  }
  switch (kind) {
    case 'ref':
      exact(node, ['kind', 'scope', 'path'], path)
      return reference(node.scope, node.path, path, true)
    case 'aggregate': {
      exact(node, ['kind', 'source', 'op'], path)
      check(
        numberAggregates.some((k) => k === op),
        'operator',
        path + '/op',
      )
      const at = path + '/source'
      const source = object(node.source, at)
      exact(source, ['kind', 'scope', 'path'], at)
      const key = source.path
      check(
        source.kind === 'ref' &&
          (source.scope === 'field' || source.scope === 'row') &&
          typeof key === 'string' &&
          key.includes('.*.'),
        'reference',
        at,
      )
      const parts = key.split('.')
      check(
        parts.length <= 64 &&
          parts.every(
            (part, i) =>
              part !== '*' ||
              (i > 0 && i < parts.length - 1 && parts[i - 1] !== '*'),
          ),
        'reference',
        at,
      )
      const ref = reference(
        source.scope,
        parts.map((p) => (p === '*' ? '0' : p)).join('.'),
        at,
      )
      return { kind, op: op as NumberAggregate, source: { ...ref, path: key } }
    }
    case 'round': {
      const keys = ['kind', 'decimals', 'mode', 'value']
      if ('stage' in node) keys.push('stage')
      exact(node, keys, path)
      const value = child(node.value, 'value')
      const stage = node.stage
      check(
        !('stage' in node) ||
          stage === 'final' ||
          (stage === 'row' &&
            value.kind === 'aggregate' &&
            value.op !== 'count'),
        'operator',
        path,
      )
      check(
        typeof node.decimals === 'number' &&
          Number.isInteger(node.decimals) &&
          node.decimals >= 0 &&
          node.decimals <= maxDecimals,
        'type',
        path,
      )
      check(
        roundingModes.some((mode) => mode === node.mode),
        'operator',
        path,
      )
      return {
        kind,
        decimals: node.decimals,
        mode: node.mode as RoundingMode,
        ...(stage === 'row' || stage === 'final' ? { stage } : {}),
        value,
      }
    }
    case 'binary':
      exact(node, ['kind', 'op', 'left', 'right'], path)
      check(
        [...arithmetic, ...comparisons].some((k) => k === op),
        'operator',
        path + '/op',
      )
      return {
        kind,
        op: op as Arithmetic | Comparison,
        left: child(node.left, 'left'),
        right: child(node.right, 'right'),
      }
    case 'all':
    case 'any':
      exact(node, ['kind', 'items'], path)
      return {
        kind,
        items: list(node.items, path + '/items', remaining).map((v, i) =>
          child(v, 'items/' + i),
        ),
      }
    case 'empty':
    case 'not':
      exact(node, ['kind', 'value'], path)
      return { kind, value: child(node.value, 'value') }
    case 'if':
      exact(node, ['kind', 'condition', 'then', 'else'], path)
      return {
        kind,
        condition: child(node.condition, 'condition'),
        then: child(node.then, 'then'),
        else: child(node.else, 'else'),
      }
    default:
      throw new ExpressionError('shape', path)
  }
}
