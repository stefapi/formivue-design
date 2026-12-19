import { createNumberSummary } from '../number-summary'
import { createRoundedFooterSummary } from '../rounded-footer'
import { decimal as parts, rounded } from '../decimal'
import {
  arithmetic,
  check,
  keyOf,
  numericResult,
  scalarType,
  type Expression,
  type ExpressionReader,
  type ExpressionType,
  type Scalar,
} from './model'
import type { Dialect } from './decode'

export function evaluate(
  root: Expression,
  dialect: Dialect,
  limit: number,
  types: ReadonlyMap<string, ExpressionType>,
  read: ExpressionReader,
): Scalar {
  const rules = dialect === 'rule' || dialect === 'formula'
  const body = dialect === 'body'
  let steps = limit
  const values = new Map<string, unknown>()
  function column(
    node: Extract<Expression, { kind: 'aggregate' }>,
    path: string,
  ) {
    const values = read(node.source)
    check(Array.isArray(values), 'missing', path)
    check((steps -= values.length) >= 0, 'steps', path)
    return values
  }
  // Keep the numerator and divisor exact until the explicit rounding boundary.
  // Limit intermediate growth even for deeply nested products and quotients.
  function decimal(node: Expression, path: string): [bigint, bigint] {
    if (node.kind === 'aggregate' && node.op !== 'count') {
      check(--steps >= 0, 'steps', path)
      const summary = createRoundedFooterSummary(node.op, { decimals: 0 })
      let count = 0
      for (const value of column(node, path)) {
        if (Number.isFinite(value)) count++
        summary.add(value)
      }
      const result = summary.sumParts()
      check(result || node.op === 'sum', 'missing', path)
      if (!result) return [0n, 1n]
      return [
        result.units,
        10n ** BigInt(result.scale) * BigInt(node.op === 'average' ? count : 1),
      ]
    }
    if (node.kind === 'binary' && arithmetic.some((op) => op === node.op)) {
      check(--steps >= 0, 'steps', path)
      const [a, b] = decimal(node.left, path + '/left'),
        [c, d] = decimal(node.right, path + '/right')
      if (node.op === 'divide') check(c !== 0n, 'division-by-zero', path)
      const n =
        node.op === 'add'
          ? a * d + c * b
          : node.op === 'subtract'
            ? a * d - c * b
            : node.op === 'multiply'
              ? a * c
              : a * d
      const divisor = node.op === 'divide' ? b * c : b * d
      const limit = 1n << 8192n
      check(
        n < limit && n > -limit && divisor < limit && divisor > -limit,
        'non-finite',
        path,
      )
      return divisor < 0n ? [-n, -divisor] : [n, divisor]
    }
    if (node.kind === 'if') {
      check(--steps >= 0, 'steps', path)
      const branch = boolean(node.condition, path + '/condition')
        ? 'then'
        : 'else'
      return decimal(node[branch], path + '/' + branch)
    }
    const result = run(node, path)
    check(typeof result === 'number' && Number.isFinite(result), 'type', path)
    const { units, scale } = parts(result)
    return scale < 0
      ? [units * 10n ** BigInt(-scale), 1n]
      : [units, 10n ** BigInt(scale)]
  }
  function run(node: Expression, path: string, optional = false): unknown {
    check(--steps >= 0, 'steps', path)
    switch (node.kind) {
      case 'aggregate': {
        const summary = createNumberSummary()
        for (const value of column(node, path)) summary.add(value)
        const result = summary.result()[node.op]
        check(
          result !== null,
          node.op === 'sum' ? 'non-finite' : 'missing',
          path,
        )
        return result
      }
      case 'round': {
        if (node.stage === 'row' && node.value.kind === 'aggregate') {
          check(--steps >= 0, 'steps', path)
          const summary = createRoundedFooterSummary(node.value.op, node)
          for (const value of column(node.value, path + '/value'))
            summary.add(value)
          const result = summary.result()
          check(result !== null, 'missing', path)
          return Number(result)
        }
        const [n, d] = decimal(node.value, path + '/value')
        const value = Number(
          rounded(n * 10n ** BigInt(node.decimals), d, node.mode) +
            'e-' +
            node.decimals,
        )
        check(Number.isFinite(value), 'non-finite', path)
        return value
      }
      case 'literal':
        return node.value
      case 'ref': {
        const key = keyOf(node)
        const value = body && values.has(key) ? values.get(key) : read(node)
        if (body) values.set(key, value)
        if (value === undefined) {
          check(optional || rules, 'missing', path)
          return body ? null : undefined
        }
        if (!rules && !Array.isArray(value))
          check(scalarType(value) !== 'unknown', 'type', path)
        const expected = types.get(key)
        check(
          expected === 'unknown' || expected === scalarType(value),
          'type',
          path,
        )
        return value
      }
      case 'empty': {
        const value = run(node.value, path + '/value', true)
        return (
          value == null ||
          value === '' ||
          (Array.isArray(value) && value.length === 0)
        )
      }
      case 'not':
        return !boolean(node.value, path + '/value')
      case 'all':
      case 'any': {
        const all = node.kind === 'all'
        for (const [i, item] of node.items.entries())
          if (boolean(item, path + '/items/' + i) !== all) return !all
        return all
      }
      case 'if':
        return boolean(node.condition, path + '/condition')
          ? run(node.then, path + '/then')
          : run(node.else, path + '/else')
      case 'binary': {
        const { op } = node
        const math = arithmetic.some((k) => k === op)
        // Rules compute the expected formula first and skip the source if it failed.
        const compareRule = rules && !math
        const expected = compareRule
          ? run(node.right, path + '/right')
          : undefined
        if (compareRule && expected === null && node.right.kind !== 'literal')
          return false
        const a = run(node.left, path + '/left', body && !math)
        const b = compareRule
          ? expected
          : run(node.right, path + '/right', body && !math)
        if (!rules)
          check(
            scalarType(a) !== 'unknown' && scalarType(b) !== 'unknown',
            'type',
            path,
          )
        if (op === 'eq' || op === 'neq') return op === 'eq' ? a === b : a !== b
        if (op === 'contains') {
          if (rules && typeof a !== 'string') return false
          check(typeof a === 'string' && typeof b === 'string', 'type', path)
          return a.includes(b)
        }
        if (
          typeof a !== 'number' ||
          typeof b !== 'number' ||
          !Number.isFinite(a) ||
          !Number.isFinite(b)
        ) {
          check(rules, 'type', path)
          return math ? null : false
        }
        switch (op) {
          case 'gt':
            return a > b
          case 'gte':
            return a >= b
          case 'lt':
            return a < b
          case 'lte':
            return a <= b
          default: {
            const result = numericResult(op, a, b)
            check(
              rules || result !== null,
              op === 'divide' && b === 0 ? 'division-by-zero' : 'non-finite',
              path,
            )
            return result
          }
        }
      }
    }
  }
  function boolean(node: Expression, path: string) {
    const value = run(node, path)
    check(typeof value === 'boolean', 'type', path)
    return value
  }
  const result = run(root, '')
  if (dialect === 'formula' && !Number.isFinite(result)) return null
  check(scalarType(result) !== 'unknown', 'type', '')
  return result as Scalar
}
