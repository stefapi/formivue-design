export type Literal = string | number | boolean | null
type Kind = 'boolean' | 'number' | 'string' | 'literal' | 'none'
export interface Definition {
  label?: string
  kind: Kind
}
export interface Operator extends Definition {
  test(actual: unknown, expected: Literal): boolean
}
const numeric = (compare: (a: number, b: number) => boolean): Operator => ({
  kind: 'number',
  test: (a, b) =>
    typeof a === 'number' && typeof b === 'number' && compare(a, b),
})
const operators: Record<string, Operator> = {
  eq: { kind: 'literal', test: (a, b) => a === b },
  neq: { kind: 'literal', test: (a, b) => a !== b },
  gt: numeric((a, b) => a > b),
  gte: numeric((a, b) => a >= b),
  lt: numeric((a, b) => a < b),
  lte: numeric((a, b) => a <= b),
  contains: {
    kind: 'string',
    test: (a, b) => typeof a === 'string' && a.includes(String(b)),
  },
  empty: {
    kind: 'none',
    test: (a) => a == null || a === '' || (Array.isArray(a) && !a.length),
  },
}

export function createConditionOperators() {
  return new Map(Object.entries(operators))
}

export function isRulePath(path: unknown): path is string {
  if (typeof path !== 'string') return false
  const parts = path.split('.')
  return parts.every((part, i) => {
    if (part === '*')
      return i > 0 && i < parts.length - 1 && parts[i - 1] !== '*'
    return (
      /^[\p{L}\p{N}_-]+$/u.test(part) &&
      !['constructor', 'prototype', '__proto__'].includes(part)
    )
  })
}
