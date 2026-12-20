export type Rule = Record<string, unknown>
export type Description = Rule | string | ((...args: never[]) => unknown)

export function createRows(value: Description | Description[] | undefined) {
  const values = Array.isArray(value) ? value : value ? [value] : []
  return values.map((entry, id) => {
    const rule: Rule =
      typeof entry === 'string'
        ? { format: entry }
        : typeof entry === 'function'
          ? { validator: entry }
          : { ...entry }
    return { id, rule, original: entry }
  })
}
export type Row = ReturnType<typeof createRows>[number]
export function serialize(rows: Row[], original: unknown) {
  const entries = rows.map(({ rule, original }) => {
    if (Object.keys(rule).length === 1) {
      if (typeof original === 'string' && typeof rule.format === 'string')
        return rule.format
      if (typeof original === 'function' && original === rule.validator)
        return original
    }
    return { ...rule }
  })
  return !Array.isArray(original) && original && entries.length === 1
    ? entries[0]
    : entries
}

export const limits = [
  'min',
  'max',
  'len',
  'exclusiveMinimum',
  'exclusiveMaximum',
] as const
export function problem(rule: Rule) {
  if (typeof rule.pattern === 'string' && !rule.pattern.startsWith('{{')) {
    try {
      new RegExp(rule.pattern)
    } catch {
      return 'invalidPattern'
    }
  }
  if (
    typeof rule.len === 'number' &&
    (rule.len < 0 || !Number.isInteger(rule.len))
  )
    return 'invalidLength'
  const lower = Math.max(
    ...[rule.min, rule.exclusiveMinimum].filter((v) => typeof v === 'number'),
  )
  const upper = Math.min(
    ...[rule.max, rule.exclusiveMaximum].filter((v) => typeof v === 'number'),
  )
  if (
    lower > upper ||
    (lower === upper &&
      (lower === rule.exclusiveMinimum || upper === rule.exclusiveMaximum))
  )
    return 'invalidRange'
  if (
    !Object.keys(rule).some(
      (key) =>
        key !== 'message' &&
        key !== 'triggerType' &&
        rule[key] !== undefined &&
        !(['required', 'whitespace'].includes(key) && !rule[key]),
    )
  )
    return 'emptyRule'
}
