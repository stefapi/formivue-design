import { createForm } from '@formivue/core'
import { expect, test } from 'vitest'
import {
  createRuleEngine,
  validateRuleDocument,
  mapRulePaths,
  type RuleDocument,
  type Aggregate,
} from '../index'

const metrics: Aggregate[] = [
  'sum',
  'average',
  'min',
  'max',
  'count',
  'hasDuplicates',
]
const field = 'lines.*.amount'
const rules: RuleDocument = {
  version: '1.0',
  rules: [
    {
      id: 'stats',
      name: 'Stats',
      when: { always: true },
      then: metrics.map((aggregate) => ({
        action: 'setValue',
        target: aggregate,
        value: { field, aggregate },
      })),
    },
    {
      id: 'limit',
      name: 'Approval',
      when: { field, aggregate: 'sum', operator: 'gt', value: 10 },
      then: [{ action: 'setRequired', target: 'approval', value: true }],
      else: [{ action: 'setRequired', target: 'approval', value: false }],
    },
    {
      id: 'duplicate',
      name: 'Duplicate',
      when: { field, aggregate: 'isDuplicate', operator: 'eq', value: true },
      then: [{ action: 'setRequired', target: 'lines.*.reason', value: true }],
      else: [{ action: 'setRequired', target: 'lines.*.reason', value: false }],
    },
  ],
}

test('recomputes all aggregates, threshold and duplicate flags through edits and row mutations', async () => {
  const form = createForm()
  const lines = form.createArrayField({ name: 'lines', value: [] })
  const targets = metrics.map((name) => form.createField({ name }))
  const approval = form.createField({ name: 'approval' })
  const engine = createRuleEngine({
    form,
    rules: JSON.parse(JSON.stringify(rules)),
  })
  engine.start()
  const stats = () => targets.map((f) => f.value)
  expect(stats()).toEqual([0, null, null, null, 0, false])
  await lines.push({ amount: 4 }, { amount: 8 }, { amount: 4 })
  const flags = [0, 1, 2].map((i) =>
    form.createField({ name: 'reason', basePath: 'lines.' + i }),
  )
  expect(stats()).toEqual([16, 16 / 3, 4, 8, 3, true])
  expect(approval.required).toBe(true)
  expect(flags.map((x) => x.required)).toEqual([true, false, true])
  await lines.move(0, 1)
  expect(flags.map((x) => x.required)).toEqual([true, false, true])
  await lines.remove(2)
  expect(stats()).toEqual([12, 6, 4, 8, 2, false])
  expect(flags[0].required).toBe(false)
  form.setValuesIn('lines.0.amount', -4)
  expect(stats()).toEqual([0, 0, -4, 4, 2, false])
  expect(approval.required).toBe(false)
  await lines.insert(
    1,
    { amount: 0 },
    { amount: null },
    {},
    { amount: '4' },
    { amount: ' ' },
    { amount: ' ' },
  )
  expect(stats()).toEqual([0, 0, -4, 4, 8, false])
  lines.spliceValue(0, lines.value.length)
  expect(stats()).toEqual([0, null, null, null, 0, false])
  engine.stop()
})

test('groups by the current parent, with a separate whole-form aggregate', async () => {
  const form = createForm({
    values: {
      orders: [
        { items: [{ n: 2 }, { n: 2 }] },
        { items: [{ n: 2 }, { n: 4 }] },
      ],
    },
  })
  const orders = form.createArrayField({ name: 'orders' })
  const totals = [0, 1].map((i) =>
    form.createField({ name: 'total', basePath: 'orders.' + i }),
  )
  const flags = [0, 1].map((i) =>
    form.createField({ name: 'repeat', basePath: 'orders.' + i + '.items.0' }),
  )
  const grand = form.createField({ name: 'grand' })
  const source = 'orders.*.items.*.n'
  const doc: RuleDocument = {
    version: '1.0',
    rules: ['orders.*.total', 'orders.*.items.*.repeat', 'grand'].map(
      (target, i) => ({
        id: target,
        name: target,
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target,
            value: {
              aggregate: i === 1 ? 'isDuplicate' : 'sum',
              field: source,
            },
          },
        ],
      }),
    ),
  }
  const engine = createRuleEngine({ form, rules: doc })
  engine.start()
  expect(totals.map((f) => f.value)).toEqual([4, 6])
  expect(flags.map((f) => f.value)).toEqual([true, false])
  expect(grand.value).toBe(10)
  await orders.move(1, 0)
  form.setValuesIn('orders.0.items.1.n', 2)
  expect(grand.value).toBe(8)
  expect(flags.map((f) => f.value)).toEqual([true, true])
  expect(totals[1].value).toBe(4)
  engine.stop()
})

test('renames sources in conditions and actions and rejects invalid calculations', () => {
  const mapped = mapRulePaths(rules, (path) =>
    path.replace('lines.*.amount', 'rows.*.price').replace('lines.*', 'rows.*'),
  )
  expect(mapped.rules[0].then[0].value).toEqual({
    field: 'rows.*.price',
    aggregate: 'sum',
  })
  expect(mapped.rules[1].when).toMatchObject({ field: 'rows.*.price' })
  validateRuleDocument(mapped)
  for (const value of [
    { field, aggregate: 'run' },
    { field, aggregate: 'isDuplicate' },
    { field: 'other', aggregate: 'max' },
    { field, aggregate: 'sum', run: true },
  ]) {
    expect(() =>
      validateRuleDocument({
        ...rules,
        rules: [
          {
            ...rules.rules[0],
            then: [{ action: 'setValue', target: 'summary', value }],
          },
        ],
      }),
    ).toThrow()
  }
})

test('retains small contributions when large opposite amounts change order', async () => {
  const form = createForm()
  const lines = form.createArrayField({
    name: 'lines',
    value: [{ amount: 1e16 }, { amount: 1 }, { amount: -1e16 }],
  })
  const total = form.createField({ name: 'sum' })
  const engine = createRuleEngine({ form, rules })
  engine.start()
  expect(total.value).toBe(1)
  await lines.move(1, 2)
  expect(total.value).toBe(1)
  engine.stop()
})
