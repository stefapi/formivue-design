import { h, type VNodeChild } from 'vue'
import type { ISchema } from '@formivue/json-schema'
import {
  summarizeRows,
  footerRoundingChanges,
  isFooterRoundingDistribution,
  footerDistributionDefault,
  type FooterRoundingOverride,
  type GroupKey,
  sumRoundedSubtotals,
  usesRoundedSubtotals,
  type FooterTotalSource,
  type FooterFormat,
  type FooterRounding,
  numberAggregates,
  type NumberAggregate,
  isRowFilter,
  isFooterId,
  isFooterScope,
  type FooterCalculation,
  type SummaryFilters,
  type RowFilter,
} from '@formivue/shared'
import { formatNumber, type NumberPresentation } from '@formivue-design/vue-ui'

import { footerDisplay, footerPresentation } from './footer-format'

type Message = (key: string) => string | undefined
interface Source {
  type?: ISchema['type']
  path: string[]
  id?: string
  column?: string
  label: string
  props: NumberPresentation & {
    footerCalculations?: FooterCalculation[]
    footerAggregate?: NumberAggregate
    footerLabel?: string
    footerTotalSource?: FooterTotalSource
    footerRoundingDistribution?: FooterRoundingOverride
    footerShowAdjustment?: boolean
    footerTotalFormat?: FooterFormat
    footerSubtotalFormat?: FooterFormat
    footerTotalFilter?: RowFilter
    footerSubtotalFilter?: RowFilter
  }
}

// Resolve the template once per render. Void containers contribute no data
// segment and nested arrays own their own footers.
export function footerSources(item?: ISchema) {
  const sources: Source[] = []
  function visit(
    parent: ISchema,
    path: string[],
    column?: string,
    columnTitle?: string,
  ) {
    for (const [name, node] of Object.entries(parent.properties ?? {})) {
      if (
        node['x-display'] === 'hidden' ||
        node['x-display'] === 'none' ||
        node.type === 'array'
      )
        continue
      const next = node.type === 'void' ? path : [...path, name]
      const props = node['x-component-props'] ?? {}
      if (node['x-component'] === 'ArrayTable.Column')
        visit(node, next, name, props.title)
      else if (node.type === 'void' || node.type === 'object')
        visit(node, next, column, columnTitle)
      else
        sources.push({
          type: node.type,
          path: next,
          column,
          id: node['x-designable-id'],
          label: String(node.title || columnTitle || name),
          props,
        })
    }
  }
  if (item) visit(item, [])
  return sources
}

interface Metric extends SummaryFilters {
  showAdjustment?: boolean
  totalFormat?: FooterFormat
  subtotalFormat?: FooterFormat
  source: Source
  aggregate: NumberAggregate
  label?: string
  footerId?: string
}

function footerConfig(
  item: ISchema | undefined,
  groupBy: unknown,
  rawFilter: unknown,
  defaultSource?: unknown,
  distributeRounding?: unknown,
  distribution?: unknown,
) {
  const sources = footerSources(item)
  const source = (key: unknown) =>
    typeof key === 'string' && key
      ? (sources.find((s) => s.id === key) ??
        sources.find((s) => s.path.join('.') === key))
      : undefined
  const grouping = source(groupBy)
  function resolveFilter(input: unknown): RowFilter | undefined {
    if (input === undefined) return undefined
    if (isRowFilter(input)) {
      const conditions = input.conditions.map((c) => ({
        ...c,
        field: source(c.field)?.path.join('.') ?? '',
      }))
      const resolved = { mode: input.mode, conditions }
      if (isRowFilter(resolved)) return resolved
    }
    // A deleted field must never silently broaden the set of included rows.
    return { mode: 'any', conditions: [] }
  }
  const metrics: Metric[] = []
  const tableDistribution = footerDistributionDefault(
    distributeRounding,
    distribution,
  )
  function resolveDistribution(
    aggregate: NumberAggregate,
    override?: FooterRoundingOverride,
    scope?: Metric['scope'],
  ) {
    if (!grouping || aggregate !== 'sum' || (scope && scope !== 'both'))
      return undefined
    const selected =
      override?.method === 'none' || isFooterRoundingDistribution(override)
        ? override
        : tableDistribution
    return selected.method === 'none' ? undefined : selected
  }
  function totalSource(
    value?: FooterTotalSource,
    scope?: Metric['scope'],
  ): FooterTotalSource {
    return usesRoundedSubtotals(value ?? defaultSource, !!grouping, scope)
      ? 'roundedSubtotals'
      : 'rows'
  }
  for (const source of sources) {
    const { props } = source
    if (numberAggregates.includes(props.footerAggregate)) {
      metrics.push({
        source,
        aggregate: props.footerAggregate!,
        roundingDistribution: resolveDistribution(
          props.footerAggregate!,
          props.footerRoundingDistribution,
        ),
        label: props.footerLabel,
        showAdjustment: props.footerShowAdjustment,
        totalSource: totalSource(props.footerTotalSource),
        totalFormat: props.footerTotalFormat,
        subtotalFormat: props.footerSubtotalFormat,
        totalFilter: resolveFilter(props.footerTotalFilter),
        subtotalFilter: resolveFilter(props.footerSubtotalFilter),
      })
    }
    if (!Array.isArray(props.footerCalculations)) continue
    const seen = new Set<string>()
    for (const entry of props.footerCalculations) {
      if (
        !isFooterId(entry?.id) ||
        seen.has(entry.id) ||
        !numberAggregates.includes(entry.aggregate) ||
        (entry.scope !== undefined && !isFooterScope(entry.scope))
      )
        continue
      seen.add(entry.id)
      const filter = resolveFilter(entry.filter)
      metrics.push({
        source,
        footerId: entry.id,
        showAdjustment: entry.showAdjustment,
        aggregate: entry.aggregate,
        roundingDistribution: resolveDistribution(
          entry.aggregate,
          entry.roundingDistribution,
          entry.scope,
        ),
        scope: entry.scope,
        totalSource: totalSource(entry.totalSource, entry.scope),
        totalFormat: entry.totalFormat,
        subtotalFormat: entry.subtotalFormat,
        label: typeof entry.label === 'string' ? entry.label.trim() : undefined,
        totalFilter: filter,
        subtotalFilter: filter,
      })
    }
  }
  return { metrics, grouping, filter: resolveFilter(rawFilter) }
}

// Project stable grouping IDs to data paths from the active item schema.
export function getArrayFooters(schema: ISchema) {
  const definitions: (SummaryFilters & {
    totalRounding: FooterRounding
    subtotalRounding?: FooterRounding
    footerId?: string
    field: string
    aggregate: NumberAggregate
    groupBy?: string
    filter?: RowFilter
    label?: string
  })[] = []
  function visit(parent: ISchema, prefix: string) {
    for (const [name, node] of Object.entries(parent.properties ?? {})) {
      if (node.type === 'void') visit(node, prefix)
      else if (node.type === 'object') visit(node, prefix + name + '.')
      else if (node.type === 'array' && node.items) {
        const item = Array.isArray(node.items) ? node.items[0] : node.items
        if (!item) continue
        const base = prefix + name + '.*.'
        if (
          node['x-component'] === 'ArrayCards' ||
          node['x-component'] === 'ArrayTable'
        ) {
          const { metrics, grouping, filter } = footerConfig(
            item,
            node['x-component-props']?.footerGroupBy,
            node['x-component-props']?.footerFilter,
            node['x-component-props']?.footerTotalSource,
            node['x-component-props']?.footerDistributeRounding,
            node['x-component-props']?.footerRoundingDistribution,
          )
          for (const {
            roundingDistribution,
            source,
            aggregate,
            label,
            footerId,
            scope,
            totalFilter,
            totalSource,
            subtotalFilter,
            totalFormat,
            subtotalFormat,
          } of metrics) {
            definitions.push({
              ...(roundingDistribution
                ? { distributeRounding: true, roundingDistribution }
                : {}),
              ...(totalSource === 'roundedSubtotals' ? { totalSource } : {}),
              totalRounding: footerPresentation(
                aggregate,
                source.props,
                totalFormat,
              ).rounding,
              ...(grouping
                ? {
                    subtotalRounding: footerPresentation(
                      aggregate,
                      source.props,
                      subtotalFormat,
                    ).rounding,
                  }
                : {}),
              ...(totalFilter ? { totalFilter } : {}),
              ...(subtotalFilter ? { subtotalFilter } : {}),
              ...(footerId ? { footerId } : {}),
              ...(scope ? { scope } : {}),
              field: base + source.path.join('.'),
              aggregate,
              ...(grouping ? { groupBy: base + grouping.path.join('.') } : {}),
              ...(filter ? { filter } : {}),
              label: label || source.label,
            })
          }
        }
        visit(item, base)
      }
    }
  }
  visit(schema, '')
  return definitions
}

export function arrayFooter(
  item: ISchema | undefined,
  records: unknown[],
  groupBy: unknown,
  message: Message,
  rawFilter?: unknown,
  defaultSource?: unknown,
  distributeRounding?: unknown,
  distribution?: unknown,
  showAdjustment?: unknown,
) {
  const { metrics, grouping, filter } = footerConfig(
    item,
    groupBy,
    rawFilter,
    defaultSource,
    distributeRounding,
    distribution,
  )
  if (!metrics.length) return []
  const displays = metrics.map(
    ({ source, aggregate, totalFormat, subtotalFormat }) => ({
      total: footerDisplay(
        aggregate,
        source.props,
        totalFormat,
        message('locale'),
      ),
      subtotal: grouping
        ? footerDisplay(
            aggregate,
            source.props,
            subtotalFormat,
            message('locale'),
          )
        : undefined,
    }),
  )
  const { total, groups, sameRows } = summarizeRows(
    records,
    metrics.map((m) => m.source.path),
    (index, subtotal) =>
      subtotal ? displays[index].subtotal!() : displays[index].total(),
    grouping?.path,
    filter,
    metrics,
  )
  const totals = total.map((display, index) =>
    metrics[index].totalSource === 'roundedSubtotals'
      ? sumRoundedSubtotals(
          Array.from(groups.values(), (group) => group[index].result()),
          display.rounding,
        ).rounded
      : display.result(),
  )
  const changes = metrics.map(({ roundingDistribution }, index) =>
    roundingDistribution && sameRows[index]
      ? footerRoundingChanges(
          totals[index],
          new Map(Array.from(groups, ([key, values]) => [key, values[index]])),
          roundingDistribution,
        )
      : undefined,
  )
  function groupLabel(key: unknown) {
    if (key === null) return message('ungrouped')
    if (grouping && typeof key === 'number' && grouping.props.format)
      return formatNumber(key, {
        ...grouping.props,
        locale: grouping.props.locale || message('locale'),
      })
    return String(key)
  }
  function row(title: string, values: typeof total, key?: GroupKey) {
    const subtotal = key !== undefined
    return {
      title,
      items: metrics.flatMap(
        (
          {
            source: { label, column },
            label: captionLabel,
            showAdjustment: visibility,
            aggregate: op,
            scope,
          },
          index,
        ) => {
          if (scope === (subtotal ? 'total' : 'subtotal')) return []
          const caption =
            (typeof captionLabel === 'string' && captionLabel.trim()) ||
            [!column && label, message(op)].filter(Boolean).join(' · ')
          const display = values[index]
          const allocation = subtotal ? changes[index] : undefined
          const change = key === undefined ? undefined : allocation?.get(key)
          const value = subtotal
            ? (change?.adjusted ?? display.result())
            : totals[index]
          const adjustment =
            (visibility ?? showAdjustment) === true &&
            allocation &&
            value !== null
              ? {
                  label: message('roundingAdjustment') ?? 'Rounding adjustment',
                  text: display.text(change?.adjustment ?? '0', true),
                }
              : undefined
          return {
            column,
            caption,
            text: display.text(value),
            ...(adjustment ? { adjustment } : {}),
          }
        },
      ),
    }
  }
  return [
    ...Array.from(groups, ([key, values]) =>
      row([message('subtotal'), groupLabel(key)].join(' · '), values, key),
    ),
    ...(metrics.some((m) => m.scope !== 'subtotal')
      ? [row(message('total') ?? 'Total', total)]
      : []),
  ]
}

type Rows = ReturnType<typeof arrayFooter>
function footerAmount(item: Rows[number]['items'][number]) {
  const { text, adjustment } = item
  if (!adjustment) return text
  return [
    text,
    h(
      'small',
      {
        'data-slot': 'footer-adjustment',
        class: 'ml-1 whitespace-nowrap text-xs text-muted-foreground',
        title: adjustment.label,
        role: 'note',
        'aria-label': adjustment.label + ' ' + adjustment.text,
      },
      '(' + adjustment.text + ')',
    ),
  ]
}

export function tableFooter(rows: Rows, columns: string[]): VNodeChild[][] {
  return rows.map(({ title, items }) =>
    columns.map((column, index) => [
      index === 0 ? h('strong', { class: 'block' }, title) : null,
      ...items
        .filter((item) => item.column === column)
        .map((item) =>
          h('div', { class: 'tabular-nums' }, [
            h(
              'span',
              { class: 'mr-2 text-xs text-muted-foreground' },
              item.caption,
            ),
            footerAmount(item),
          ]),
        ),
    ]),
  )
}
export function cardsFooter(rows: Rows) {
  if (!rows.length) return null
  return h(
    'footer',
    {
      'data-slot': 'cards-footer',
      class: 'divide-y rounded-md border bg-muted/40 text-sm',
    },
    rows.map(({ title, items }) =>
      h(
        'div',
        {
          class:
            'flex flex-wrap items-baseline justify-between gap-3 p-3 last:font-semibold',
        },
        [
          h('strong', title),
          h(
            'dl',
            { class: 'flex flex-wrap gap-4' },
            items.map((item) =>
              h('div', [
                h(
                  'dt',
                  { class: 'text-xs text-muted-foreground' },
                  item.caption,
                ),
                h('dd', { class: 'tabular-nums' }, footerAmount(item)),
              ]),
            ),
          ),
        ],
      ),
    ),
  )
}
