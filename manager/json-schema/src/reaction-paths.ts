import {
  expressionLimits,
  ExpressionError,
  type Reference,
} from '@formivue/shared/expressions'
export function reactionPath(
  parts: readonly (string | number)[],
  ref: Reference,
) {
  if (ref.scope === 'field') return ref.path
  let suffix = ref.path
  let levels = 0
  while (suffix.startsWith('^.')) {
    levels++
    suffix = suffix.slice(2)
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    if (/^\d+$/.test(String(parts[i])) && levels-- === 0)
      return parts.slice(0, i + 1).join('.') + '.' + suffix
  }
}

// Walk data, including rows without mounted fields. Never pass a column
// wildcard to query() or a setter. Read absent keys to track the first edit.
export function project(values: unknown, column: string) {
  const segments = column.split('.')
  const result: unknown[] = []
  let remaining: number = expressionLimits.steps
  function visit(value: unknown, index: number) {
    const key = segments[index]
    if (key === '*') {
      if (!Array.isArray(value)) return
      if ((remaining -= value.length) < 0)
        throw new ExpressionError('steps', '')
      for (let i = 0; i < value.length; i++) visit(value[i], index + 1)
      return
    }
    const next =
      value !== null && typeof value === 'object'
        ? Reflect.get(value, key)
        : undefined
    const own =
      next !== undefined && Object.hasOwn(value as object, key)
        ? next
        : undefined
    if (index === segments.length - 1) result.push(own)
    else visit(own, index + 1)
  }
  visit(values, 0)
  return result
}
