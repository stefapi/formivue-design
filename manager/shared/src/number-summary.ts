import { compileRowFilter, type RowFilter } from './row-filter'
export const numberAggregates = [
  'sum',
  'average',
  'min',
  'max',
  'count',
] as const
export type NumberAggregate = (typeof numberAggregates)[number]

// Numeric summaries are shared by headless rules and read-only list footers.
export function createNumberSummary() {
  let count = 0,
    numbers = 0,
    sum = 0,
    correction = 0,
    min = Infinity,
    max = -Infinity
  return {
    add(value: unknown) {
      count++
      if (typeof value !== 'number' || !Number.isFinite(value)) return
      numbers++
      // Neumaier summation limits rounding changes when rows move.
      const next = sum + value
      correction +=
        Math.abs(sum) >= Math.abs(value)
          ? sum - next + value
          : value - next + sum
      sum = next
      min = Math.min(min, value)
      max = Math.max(max, value)
    },
    result() {
      const total = sum + correction
      return {
        count,
        sum: Number.isFinite(total) ? total : null,
        average: numbers && Number.isFinite(total) ? total / numbers : null,
        min: numbers ? min : null,
        max: numbers ? max : null,
      }
    },
  }
}

export type GroupKey = string | number | boolean | null

export function groupKey(value: unknown): GroupKey {
  if (typeof value === 'string' && value.trim()) return value
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return typeof value === 'boolean' ? value : null
}

export type FooterScope = 'total' | 'subtotal' | 'both'

export const footerRoundingModes = [
  'halfUp',
  'halfEven',
  'floor',
  'ceil',
  'trunc',
] as const
export interface FooterFormat {
  format?: 'decimal' | 'currency' | 'percent'
  locale?: string
  currency?: string
  useGrouping?: boolean
  precision?: number
  roundingMode?: (typeof footerRoundingModes)[number]
  roundingStage?: 'row' | 'final'
}

export type FooterTotalSource = 'rows' | 'roundedSubtotals'

export function usesRoundedSubtotals(
  source: unknown,
  grouped: boolean,
  scope?: FooterScope,
) {
  return (
    source === 'roundedSubtotals' &&
    grouped &&
    (scope === undefined || scope === 'both')
  )
}

export interface FooterCalculation {
  showAdjustment?: boolean
  roundingDistribution?: FooterRoundingOverride
  totalSource?: FooterTotalSource
  totalFormat?: FooterFormat
  subtotalFormat?: FooterFormat
  id: string
  aggregate: NumberAggregate
  label?: string
  scope?: FooterScope
  filter?: RowFilter
}

export function isFooterId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value)
}

export function isFooterScope(value: unknown): value is FooterScope {
  return value === 'both' || value === 'total' || value === 'subtotal'
}

export type FooterRoundingDistribution =
  | { method: 'largestRemainder' | 'proportional' }
  | { method: 'designated'; group: GroupKey }

export function isFooterRoundingDistribution(
  value: unknown,
): value is FooterRoundingDistribution {
  const config = value as FooterRoundingDistribution
  return (
    config?.method === 'largestRemainder' ||
    config?.method === 'proportional' ||
    (config?.method === 'designated' && groupKey(config.group) === config.group)
  )
}

// A missing override inherits directly from the list, including for named
// calculations on a field whose primary calculation has its own override.
export type FooterRoundingOverride =
  FooterRoundingDistribution | { method: 'none' }

export function footerDistributionDefault(
  enabled: unknown,
  distribution: unknown,
): FooterRoundingOverride {
  if (enabled !== true) return { method: 'none' }
  return isFooterRoundingDistribution(distribution)
    ? distribution
    : { method: 'largestRemainder' }
}

export interface SummaryFilters {
  roundingDistribution?: FooterRoundingDistribution
  distributeRounding?: boolean
  totalSource?: FooterTotalSource
  scope?: FooterScope
  totalFilter?: RowFilter
  subtotalFilter?: RowFilter
}

// Use the same raw results for presentation and rule operands. All paths
// are relative to one row of one concrete list instance.
export function summarizeRows<T extends { add(value: unknown): void }>(
  records: unknown[],
  paths: string[][],
  create: (index: number, subtotal: boolean) => T,
  groupBy?: string[],
  filter?: RowFilter,
  overrides: readonly SummaryFilters[] = [],
) {
  const summaries = (subtotal: boolean) =>
    paths.map((_, index) => create(index, subtotal))
  const total = summaries(false)
  const sameRows = paths.map(() => true)
  const groups = new Map<GroupKey, typeof total>()
  const predicate = (value?: RowFilter) =>
    value === undefined ? undefined : compileRowFilter(value, read)
  const common = predicate(filter)
  const metrics = paths.map((path, index) => ({
    path,
    scope: overrides[index]?.scope,
    fromGroups: usesRoundedSubtotals(
      overrides[index]?.totalSource,
      !!groupBy,
      overrides[index]?.scope,
    ),
    inTotal: predicate(overrides[index]?.totalFilter),
    inSubtotal: predicate(overrides[index]?.subtotalFilter),
  }))
  for (const record of records) {
    const included = common?.(record) ?? true
    let group: typeof total | undefined
    metrics.forEach(
      ({ path, scope, fromGroups, inTotal, inSubtotal }, index) => {
        const addTotal =
          !fromGroups && scope !== 'subtotal' && (inTotal?.(record) ?? included)
        const addGroup =
          groupBy && scope !== 'total' && (inSubtotal?.(record) ?? included)
        if (!addTotal && !addGroup) return
        if (!fromGroups && addTotal !== !!addGroup) sameRows[index] = false
        const value = read(record, path)
        if (addTotal) total[index].add(value)
        if (addGroup) {
          if (!group) {
            const key = groupKey(read(record, groupBy))
            group = groups.get(key)
            if (!group) {
              group = summaries(true)
              groups.set(key, group)
            }
          }
          group[index].add(value)
        }
      },
    )
  }
  return { total, groups, sameRows }
}
function read(record: unknown, path: string[]): unknown {
  let data = record
  for (const key of path) {
    if (
      !data ||
      typeof data !== 'object' ||
      ['__proto__', 'prototype', 'constructor'].includes(key)
    )
      return undefined
    // Read absent properties too, so the first edit of an empty row is tracked.
    const value = data[key]
    if (!Object.prototype.hasOwnProperty.call(data, key)) return undefined
    data = value
  }
  return data
}
