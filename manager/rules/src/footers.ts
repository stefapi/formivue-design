import { createDecimalSummary, Exact } from './rounding'
import type { Form } from '@formivue/core'
import {
  createNumberSummary,
  createRoundedFooterSummary,
  sumRoundedSubtotals,
  footerRoundingChanges,
  usesRoundedSubtotals,
  type FooterRounding,
  isFooterRounding,
  isFooterRoundingDistribution,
  groupKey,
  numberAggregates,
  summarizeRows,
  type NumberAggregate,
  type GroupKey,
  isRowFilter,
  isFooterId,
  isFooterScope,
  type RowFilter,
  type SummaryFilters,
} from '@formivue/shared'
import { ruleScope } from './rows'
import { isRulePath } from './paths'

export type FooterValueMode = 'raw' | 'rounded' | 'adjusted' | 'adjustment'

function usesDistribution(mode: unknown) {
  return mode === 'adjusted' || mode === 'adjustment'
}

export interface FooterDefinition extends SummaryFilters {
  totalRounding?: FooterRounding
  subtotalRounding?: FooterRounding
  field: string
  footerId?: string
  aggregate: NumberAggregate
  groupBy?: string
  filter?: RowFilter
  label?: string
}

export function validFooterReference(
  field: string,
  scope: string,
  operation: unknown,
  group: unknown,
  footerId?: unknown,
  footerValue?: unknown,
) {
  if (operation !== 'footerTotal' && operation !== 'footerSubtotal')
    return (
      footerValue === undefined && footerId === undefined && group === undefined
    )
  if (
    footerValue !== undefined &&
    footerValue !== 'raw' &&
    footerValue !== 'rounded' &&
    !(operation === 'footerSubtotal' && usesDistribution(footerValue))
  )
    return false
  if (footerId !== undefined && !isFooterId(footerId)) return false
  if (operation !== 'footerSubtotal') return group === undefined
  if (group === undefined) return ruleScope(field) === scope
  return (
    group === null ||
    typeof group === 'string' ||
    typeof group === 'boolean' ||
    (typeof group === 'number' && Number.isFinite(group))
  )
}

function copyFilter(filter?: RowFilter) {
  return (
    filter && {
      mode: filter.mode,
      conditions: filter.conditions.map((c) => ({ ...c })),
    }
  )
}

function footerKey(field: string, footerId?: string) {
  return JSON.stringify([field, footerId])
}

export function footerIndex(footers: readonly FooterDefinition[]) {
  const definitions = new Map<string, FooterDefinition>()
  for (const definition of footers) {
    const { field, aggregate, groupBy, filter, totalFilter, subtotalFilter } =
      definition
    if (
      (definition.roundingDistribution !== undefined &&
        !isFooterRoundingDistribution(definition.roundingDistribution)) ||
      (definition.distributeRounding !== undefined &&
        typeof definition.distributeRounding !== 'boolean') ||
      (definition.footerId !== undefined && !isFooterId(definition.footerId)) ||
      (definition.scope !== undefined && !isFooterScope(definition.scope)) ||
      [definition.totalRounding, definition.subtotalRounding].some(
        (value) => value !== undefined && !isFooterRounding(value),
      ) ||
      (definition.totalSource !== undefined &&
        definition.totalSource !== 'rows' &&
        definition.totalSource !== 'roundedSubtotals') ||
      (usesRoundedSubtotals(
        definition.totalSource,
        !!groupBy,
        definition.scope,
      ) &&
        !definition.subtotalRounding) ||
      !isRulePath(field) ||
      !ruleScope(field) ||
      !numberAggregates.includes(aggregate) ||
      (groupBy !== undefined &&
        (!isRulePath(groupBy) || ruleScope(groupBy) !== ruleScope(field))) ||
      [filter, totalFilter, subtotalFilter].some(
        (value) => value !== undefined && !isRowFilter(value),
      ) ||
      definitions.has(footerKey(field, definition.footerId))
    )
      throw new Error('Invalid footer definition: ' + field)
    definitions.set(footerKey(field, definition.footerId), {
      ...definition,
      roundingDistribution: definition.roundingDistribution && {
        ...definition.roundingDistribution,
      },
      totalRounding: definition.totalRounding && {
        ...definition.totalRounding,
      },
      subtotalRounding: definition.subtotalRounding && {
        ...definition.subtotalRounding,
      },
      filter: copyFilter(filter),
      totalFilter: copyFilter(totalFilter),
      subtotalFilter: copyFilter(subtotalFilter),
    })
  }
  return definitions
}

export function footerReader(
  form: Form,
  definitions: ReadonlyMap<string, FooterDefinition>,
) {
  type Summary =
    | ReturnType<typeof createNumberSummary>
    | ReturnType<typeof createDecimalSummary>
    | ReturnType<typeof createRoundedFooterSummary>
  const adjustments = new Map<
    string,
    ReturnType<typeof footerRoundingChanges>
  >()
  const sums = new Map<string, ReturnType<typeof sumRoundedSubtotals>>()
  const cache = new Map<string, ReturnType<typeof summarizeRows<Summary>>>()
  return (
    field: string,
    subtotal: boolean,
    group: GroupKey | undefined,
    resolve: (path: string) => string,
    precise: boolean,
    footerId?: string,
    footerValue?: FooterValueMode,
  ) => {
    const definition = definitions.get(footerKey(field, footerId))
    if (
      !definition ||
      (subtotal
        ? !definition.groupBy || definition.scope === 'total'
        : definition.scope === 'subtotal')
    )
      return null
    const scope = ruleScope(field)
    const array = resolve(scope.slice(0, -2))
    const relative = (path: string) => path.slice(scope.length + 1).split('.')
    const derived = usesRoundedSubtotals(
      definition.totalSource,
      !!definition.groupBy,
      definition.scope,
    )
    const fromGroups = !subtotal && derived
    const rounded =
      fromGroups ||
      ((footerValue === 'rounded' || usesDistribution(footerValue)) &&
        !!(subtotal ? definition.subtotalRounding : definition.totalRounding))
    const decimal =
      !rounded &&
      precise &&
      (definition.aggregate === 'sum' || definition.aggregate === 'average')
    const key = JSON.stringify([rounded, decimal, array, field, footerId])
    let summary = cache.get(key)
    if (!summary) {
      const rows = form.getValuesIn(array)
      summary = summarizeRows<Summary>(
        Array.isArray(rows) ? rows : [],
        [relative(field)],
        (_, grouped) => {
          const rounding = grouped
            ? definition.subtotalRounding
            : definition.totalRounding
          if (rounded && rounding)
            return createRoundedFooterSummary(definition.aggregate, rounding)
          return decimal ? createDecimalSummary() : createNumberSummary()
        },
        definition.groupBy ? relative(definition.groupBy) : undefined,
        definition.filter,
        [definition],
      )
      cache.set(key, summary)
    }
    const reconcile =
      subtotal &&
      usesDistribution(footerValue) &&
      rounded &&
      definition.distributeRounding &&
      definition.aggregate === 'sum' &&
      definition.scope !== 'subtotal' &&
      summary.sameRows[0] &&
      (derived || definition.totalRounding)
    let sum = sums.get(key)
    if (derived && (fromGroups || reconcile) && !sum) {
      sum = sumRoundedSubtotals(
        Array.from(summary.groups.values(), (group) => {
          const value = group[0].result()
          return typeof value === 'string' ? value : null
        }),
        definition.totalRounding,
      )
      sums.set(key, sum)
    }
    if (fromGroups) {
      const value = footerValue === 'rounded' ? sum!.rounded : sum!.raw
      return value === null ? null : precise ? new Exact(value) : Number(value)
    }
    const groupId = subtotal
      ? groupKey(
          group === undefined
            ? form.getValuesIn(resolve(definition.groupBy!))
            : group,
        )
      : undefined
    if (reconcile && !adjustments.has(key)) {
      const target = sum ? sum.rounded : summary.total[0].result()
      const groups = new Map<
        GroupKey,
        ReturnType<typeof createRoundedFooterSummary>
      >()
      for (const [id, [item]] of summary.groups) {
        if ('sumParts' in item) groups.set(id, item)
      }
      adjustments.set(
        key,
        footerRoundingChanges(
          typeof target === 'string' ? target : null,
          groups,
          definition.roundingDistribution,
        ),
      )
    }
    const values =
      groupId === undefined ? summary.total : summary.groups.get(groupId)
    const change =
      reconcile && groupId !== undefined
        ? adjustments.get(key)?.get(groupId)
        : undefined
    const result =
      footerValue === 'adjustment'
        ? (change?.adjustment ?? '0')
        : (change?.adjusted ?? (values?.[0] ?? createNumberSummary()).result())
    if (result === null) return null
    if (typeof result === 'string')
      return precise ? new Exact(result) : Number(result)
    return result[definition.aggregate]
  }
}
