export const rowOperators = [
  'eq',
  'neq',
  'gt',
  'gte',
  'lt',
  'lte',
  'contains',
  'empty',
  'notEmpty',
] as const

export interface RowCondition {
  field: string
  operator: (typeof rowOperators)[number]
  value?: string | number | boolean
}

export interface RowFilter {
  mode: 'all' | 'any'
  conditions: RowCondition[]
}

export function isRowFilter(input: unknown): input is RowFilter {
  const filter = input as RowFilter
  return (
    (filter?.mode === 'all' || filter?.mode === 'any') &&
    Array.isArray(filter.conditions) &&
    filter.conditions.every((condition) => {
      if (
        typeof condition?.field !== 'string' ||
        condition.field
          .split('.')
          .some(
            (key) =>
              !key.trim() ||
              ['*', '__proto__', 'prototype', 'constructor'].includes(key),
          ) ||
        !rowOperators.includes(condition.operator)
      )
        return false
      const { operator, value } = condition
      if (operator === 'empty' || operator === 'notEmpty')
        return value === undefined
      if (operator === 'contains') return typeof value === 'string'
      if (operator === 'eq' || operator === 'neq')
        return (
          typeof value === 'string' ||
          typeof value === 'boolean' ||
          Number.isFinite(value)
        )
      return Number.isFinite(value)
    })
  )
}

function matches(actual: unknown, { operator, value }: RowCondition) {
  const empty =
    actual == null ||
    (typeof actual === 'string' && !actual.trim()) ||
    (Array.isArray(actual) && !actual.length)
  switch (operator) {
    case 'empty':
      return empty
    case 'notEmpty':
      return !empty
    case 'eq':
      return actual === value
    case 'neq':
      return actual !== value
    case 'contains':
      return typeof actual === 'string' && actual.includes(String(value))
  }
  if (
    typeof actual !== 'number' ||
    !Number.isFinite(actual) ||
    typeof value !== 'number'
  )
    return false
  switch (operator) {
    case 'gt':
      return actual > value
    case 'gte':
      return actual >= value
    case 'lt':
      return actual < value
    case 'lte':
      return actual <= value
  }
}

export function compileRowFilter(
  filter: RowFilter,
  read: (row: unknown, path: string[]) => unknown,
) {
  if (!isRowFilter(filter)) return () => false
  const checks = filter.conditions.map((condition) => {
    const path = condition.field.split('.')
    return (row: unknown) => matches(read(row, path), condition)
  })
  return (row: unknown) =>
    filter.mode === 'all'
      ? checks.every((check) => check(row))
      : checks.some((check) => check(row))
}
