import {
  footerReader,
  type FooterValueMode,
  type FooterDefinition,
} from './footers'
import { createNumberSummary, type GroupKey } from '@formivue/shared'
import { createDecimalSummary, type Rounding } from './rounding'
import type { Form } from '@formivue/core'
import { forEachRuleRow, ruleScope } from './rows'

export const aggregateKinds = {
  footerTotal: 'number',
  footerSubtotal: 'number',
  sum: 'number',
  average: 'number',
  min: 'number',
  max: 'number',
  count: 'number',
  hasDuplicates: 'boolean',
  isDuplicate: 'boolean',
} as const
export type Aggregate = keyof typeof aggregateKinds
export interface AggregateValue {
  aggregate: Aggregate
  group?: GroupKey
  footerId?: string
  footerValue?: FooterValueMode
  rounding?: Rounding
  field: string
}

export function canAggregate(
  scope: string,
  field: string,
  aggregate: unknown,
): aggregate is Aggregate {
  if (
    typeof aggregate !== 'string' ||
    !Object.prototype.hasOwnProperty.call(aggregateKinds, aggregate)
  )
    return false
  const source = ruleScope(field)
  if (!source) return false
  if (aggregate === 'footerTotal' || aggregate === 'footerSubtotal')
    return scope === source || scope === ruleScope(source.slice(0, -2))
  if (aggregate === 'isDuplicate') return source === scope
  return !scope || source === scope || source.startsWith(scope + '.')
}

// Cache unrounded summaries per column, parent group and arithmetic mode.
// Read document values directly so unmounted rows still contribute.
export function aggregateReader(
  form: Form,
  footers: ReadonlyMap<string, FooterDefinition>,
) {
  const footer = footerReader(form, footers)
  const cache = new Map<string, ReturnType<typeof summarize>>()
  function summarize(field: string, precise: boolean) {
    const decimal = precise ? createDecimalSummary() : undefined
    const summary = createNumberSummary()
    const seen = new Set<unknown>()
    const duplicates = new Set<unknown>()
    forEachRuleRow(form, ruleScope(field), (resolve) => {
      const value: unknown = form.getValuesIn(resolve(field))
      if (decimal) return decimal.add(value)
      summary.add(value)
      if (
        typeof value !== 'boolean' &&
        !(typeof value === 'number' && Number.isFinite(value)) &&
        !(typeof value === 'string' && value.trim())
      )
        return
      if (seen.has(value)) duplicates.add(value)
      else seen.add(value)
    })
    return {
      ...summary.result(),
      ...decimal?.result(),
      hasDuplicates: duplicates.size > 0,
      duplicates,
    }
  }
  return (
    operation: Aggregate,
    field: string,
    scope: string,
    resolve: (path: string) => string,
    precise = false,
    group?: GroupKey,
    footerId?: string,
    footerValue?: FooterValueMode,
  ) => {
    if (operation === 'footerTotal' || operation === 'footerSubtotal')
      return footer(
        field,
        operation === 'footerSubtotal',
        group,
        resolve,
        precise,
        footerId,
        footerValue,
      )
    // In a row, aggregate siblings. At a parent level, aggregate descendants.
    const parent =
      scope === ruleScope(field) ? ruleScope(scope.slice(0, -2)) : scope
    const column = parent ? resolve(parent) + field.slice(parent.length) : field
    // Only sums and averages need decimal accumulation. Minima and maxima
    // are original field values and can use the regular summary.
    const decimal = precise && (operation === 'sum' || operation === 'average')
    const key = decimal ? '#' + column : column
    let summary = cache.get(key)
    if (!summary) {
      summary = summarize(column, decimal)
      cache.set(key, summary)
    }
    if (operation === 'isDuplicate')
      return summary.duplicates.has(form.getValuesIn(resolve(field)))
    return summary[operation]
  }
}
