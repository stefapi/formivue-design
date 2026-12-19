import { expect, test, vi } from 'vitest'
import type { Expression } from '@formivue/shared/expressions'
import {
  simulateReactions,
  type ReactionField,
  type ReactionDocument,
} from '../index'

const ref = (path: string): Expression => ({
  kind: 'ref',
  scope: 'field',
  path,
})
const literal = (value: number): Expression => ({ kind: 'literal', value })
const calc = (
  path: string,
  value: Expression,
  extra: Partial<ReactionDocument> = {},
): ReactionField => ({
  path,
  document: {
    version: 1,
    entries: [
      {
        reaction: {
          dependencies: [],
          fulfill: [{ property: 'value', value }],
          ...extra,
        },
      },
    ],
  },
})

test('replays a cascade in order from fresh input, including actual reads and inactive branches', () => {
  const output = calc(
    'output',
    { kind: 'ref', scope: 'dependency', path: 'x' },
    {
      dependencies: [{ name: 'x', source: ref('mid') }],
      when: { kind: 'ref', scope: 'context', path: 'enabled' },
      otherwise: [{ property: 'value', value: literal(-1) }],
    },
  )
  const fields = [output, calc('mid', ref('price'))]
  const sample = {
    values: { price: 10, mid: 2, output: 1 },
    published: { '$context.enabled': true },
  }
  const report = simulateReactions(fields, sample)
  expect(report.trace.map((t) => t.writes[0])).toEqual([
    { key: 'output#value', before: 1, after: 2 },
    { key: 'mid#value', before: 2, after: 10 },
    { key: 'output#value', before: 2, after: 10 },
  ])
  expect(report.trace[0].reads).toEqual([
    { key: '$context.enabled#value', value: true },
    { key: 'mid#value', value: 2 },
  ])
  expect(report.values.output).toBe(10)
  expect(simulateReactions(fields, sample)).toEqual(report)
  expect(sample.values.output).toBe(1)
  sample.published['$context.enabled'] = false
  expect(simulateReactions(fields, sample).trace[0]).toMatchObject({
    branch: 'otherwise',
    writes: [{ after: -1 }],
  })
})

test('identifies rule and reaction conflicts, duplicate aliases and cycles even in inactive branches', () => {
  const a = calc('a', ref('b'), { when: { kind: 'literal', value: false } })
  a.document.entries.push(calc('a', literal(2)).document.entries[0])
  const rule = { id: 'rule', target: 'b', property: 'value', inputs: ['a'] }
  const report = simulateReactions([a], {}, 'observe', [
    rule,
    { ...rule, id: 'rule2', target: 'a', inputs: [] },
  ])
  expect(report.diagnostics).toContainEqual({
    code: 'conflict',
    keys: ['a#value', 'rule2', 'a · 1', 'a · 2'],
  })
  expect(report.diagnostics).toContainEqual({
    code: 'cycle',
    keys: ['b#value', 'a#value', 'b#value'],
  })
  const alias = { name: 'dup', source: ref('input') }
  expect(
    simulateReactions([calc('b', literal(1), { dependencies: [alias, alias] })])
      .diagnostics[0].code,
  ).toBe('aliasCollision')
})

test('bounds oscillation, separates properties and reports property snapshots', () => {
  const flip = calc('note', literal(0))
  flip.document.entries[0].reaction.fulfill = [
    {
      property: 'required',
      value: {
        kind: 'not',
        value: { kind: 'ref', scope: 'dependency', path: 'old' },
      },
    },
  ]
  flip.document.entries[0].reaction.dependencies = [
    { name: 'old', source: ref('note'), property: 'required' },
  ]
  const report = simulateReactions(
    [flip],
    { properties: { 'note#required': false } },
    'observe',
    [{ id: 'rule', target: 'note', property: 'value', inputs: [] }],
  )
  expect(report.trace[0].writes[0]).toEqual({
    key: 'note#required',
    before: false,
    after: true,
  })
  expect(report.diagnostics.map((d) => d.code)).toEqual(['cycle', 'limit'])
  expect(report.trace.length).toBe(16)
})

test('resolves row paths and aggregates on test rows, respects explicit events', () => {
  const row = calc('orders.*.lines.*.amount', {
    kind: 'ref',
    scope: 'row',
    path: '^.tax',
  })
  row.document.entries[0].effects = ['onFieldMount']
  const total = calc('total', {
    kind: 'aggregate',
    op: 'sum',
    source: { kind: 'ref', scope: 'field', path: 'orders.*.lines.*.amount' },
  })
  const input = {
    values: {
      orders: [
        { tax: 5, lines: [{}, {}] },
        { tax: 7, lines: [{}] },
      ],
    },
  }
  expect(simulateReactions([row], input).trace).toEqual([])
  const report = simulateReactions([row, total], input, 'onFieldMount')
  expect(report.values.total).toBe(17)
  expect(report.trace[3].reads[0].value).toEqual([5, 5, 7])
  expect(input.values.orders[0].lines[0]).toEqual({})
})

test('replays connector responses only from fixtures and never falls back to HTTP', () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error())
  const field = calc('city', literal(1), { fulfill: [] })
  field.document.entries[0].request = {
    connector: 'cities',
    mode: 'auto',
    debounceMs: 100,
  }
  field.connectors = [
    {
      id: 'cities',
      inputs: ['$steps.review.actor'],
      output: { kind: 'options' },
    },
  ]
  try {
    expect(simulateReactions([field]).trace[0].issue).toBe('missing')
    const published = { '$steps.review.actor': 'Sam' }
    expect(simulateReactions([field], { published }).trace[0].issue).toBe(
      'mock',
    )
    const cities = [{ label: 'Paris', value: 1 }]
    const result = simulateReactions([field], {
      published,
      responses: { cities },
    })
    expect(result.properties['city#dataSource']).toEqual(cities)
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    fetch.mockRestore()
  }
})

test('ignores inactive inputs in cascades and links shared display properties in diagnostics', () => {
  const field = calc('output', ref('price'), {
    when: { kind: 'literal', value: false },
    otherwise: [
      { property: 'visible', value: { kind: 'literal', value: false } },
    ],
  })
  const report = simulateReactions(
    [field, calc('price', literal(12))],
    {},
    'observe',
    [{ id: 'rule', target: 'output', property: 'display', inputs: [] }],
  )
  expect(report.trace).toHaveLength(2)
  expect(report.diagnostics).toContainEqual({
    code: 'conflict',
    keys: ['output#display', 'rule', 'output · 1'],
  })
  expect(report.properties['output#display']).toBe('none')
  expect(() =>
    simulateReactions([calc('__proto__.city', literal(1))]),
  ).toThrow()
})
