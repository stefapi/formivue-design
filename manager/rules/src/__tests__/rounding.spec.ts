import { createForm } from '@formivue/core'
import { test, expect } from 'vitest'
import {
  validateRuleDocument,
  createRuleEngine,
  roundingModes,
  type RuleDocument,
  type RuleAction,
  type Formula,
} from '../index'

const cents = { decimals: 2 }
const field = 'lines.*.price'
const sum = { aggregate: 'sum', field, rounding: cents } as const
const plus: Formula = {
  formula: 'add',
  left: { field: 'x' },
  right: 0,
  rounding: cents,
}
function document(values: Record<string, RuleAction['value']>): RuleDocument {
  return {
    version: '1.0',
    rules: [
      {
        id: 'results',
        name: 'Results',
        when: { always: true },
        then: Object.entries(values).map(([target, value]) => ({
          target,
          value,
          action: 'setValue',
        })),
      },
    ],
  }
}
test('rounds decimal ties and negative values without changing unconfigured arithmetic', () => {
  const form = createForm({ values: { x: 1.005 } })
  const rules = document({
    ...Object.fromEntries(
      roundingModes.map((mode) => [
        mode,
        { ...plus, rounding: { decimals: 2, mode } },
      ]),
    ),
    zero: { ...plus, rounding: { decimals: 0, mode: 'trunc' } },
    raw: { formula: 'add', left: 0.1, right: 0.2 },
    precise: {
      formula: 'add',
      left: 0.1,
      right: 0.2,
      rounding: { decimals: 2, mode: 'ceil' },
    },
    nested: {
      formula: 'multiply',
      left: { formula: 'subtract', left: 1.15, right: 1 },
      right: 3,
      rounding: { decimals: 1 },
    },
    divide: {
      formula: 'divide',
      left: 1,
      right: { field: 'x' },
      rounding: cents,
    },
  })
  for (const { target } of rules.rules[0].then)
    form.createField({ name: target })
  const engine = createRuleEngine({ form, rules })
  engine.start()
  expect(form.values).toMatchObject({
    halfUp: 1.01,
    halfEven: 1,
    floor: 1,
    ceil: 1.01,
    trunc: 1,
    raw: 0.1 + 0.2,
    precise: 0.3,
    nested: 0.5,
    divide: 1,
  })
  form.setValuesIn('x', -1.005)
  expect(form.values).toMatchObject({
    halfUp: -1.01,
    halfEven: -1,
    floor: -1.01,
    ceil: -1,
    trunc: -1,
  })
  form.setValuesIn('x', -0.015)
  expect(form.values).toMatchObject({ halfEven: -0.02, zero: 0 })
  form.setValuesIn('x', 0)
  expect(form.values.divide).toBeNull()
  form.setValuesIn('x', null)
  expect(form.values.halfUp).toBeNull()
  engine.stop()
})
test('keeps individual precision per aggregate, nested expression and condition through row changes', async () => {
  const form = createForm()
  const lines = form.createArrayField({
    name: 'lines',
    value: [{ price: 0.1 }, { price: 0.905 }],
  })
  const rules = document({
    sum,
    even: { ...sum, rounding: { ...cents, mode: 'halfEven' } },
    average: { ...sum, aggregate: 'average', rounding: { decimals: 3 } },
    min: { ...sum, aggregate: 'min' },
    max: { ...sum, aggregate: 'max' },
    before: { formula: 'multiply', left: sum, right: 2, rounding: cents },
    after: {
      formula: 'multiply',
      left: { field, aggregate: 'sum' },
      right: 2,
      rounding: cents,
    },
    inner: {
      formula: 'multiply',
      left: { ...plus, left: 1.005 },
      right: 2,
      rounding: cents,
    },
  })
  for (const { target } of rules.rules[0].then)
    form.createField({ name: target })
  const flag = form.createField({ name: 'flag' })
  rules.rules.push({
    id: 'flag',
    name: 'Flag',
    when: { ...sum, operator: 'eq', value: { ...plus, left: 1.005 } },
    then: [{ action: 'setRequired', target: 'flag', value: true }],
    else: [{ action: 'setRequired', target: 'flag', value: false }],
  })
  const engine = createRuleEngine({ form, rules })
  engine.start()
  expect(form.values).toMatchObject({
    sum: 1.01,
    even: 1,
    average: 0.503,
    min: 0.1,
    max: 0.91,
    before: 2.02,
    after: 2.01,
    inner: 2.02,
  })
  expect(flag.required).toBe(true)
  await lines.move(0, 1)
  expect(form.values.sum).toBe(1.01)
  await lines.insert(0, { price: -0.005 })
  expect(form.values).toMatchObject({ sum: 1, min: -0.01 })
  expect(flag.required).toBe(false)
  await lines.remove(0)
  expect(flag.required).toBe(true)
  lines.spliceValue(0, 2)
  expect(form.values).toMatchObject({
    sum: 0,
    average: null,
    min: null,
    max: null,
  })
  engine.stop()
})
test('rejects invalid rounding settings and nondecimal sources', () => {
  for (const rounding of [
    null,
    {},
    { decimals: -1 },
    { decimals: 16 },
    { decimals: 1.2 },
    { decimals: '2' },
    { decimals: 1, mode: 'invalid' },
    { decimals: 0, extra: true },
  ]) {
    for (const node of [sum, plus])
      expect(() =>
        validateRuleDocument(
          document({ out: { ...node, rounding } as Formula }),
        ),
      ).toThrow()
  }
  for (const aggregate of ['count', 'hasDuplicates'] as const)
    expect(() =>
      validateRuleDocument(document({ out: { ...sum, aggregate } })),
    ).toThrow()
  expect(() =>
    validateRuleDocument(
      document({ out: { ...plus, left: { field: 'a', rounding: cents } } }),
    ),
  ).toThrow()
  const doc = document({ out: plus })
  doc.rules[0].when = { field: 'x', operator: 'gt', value: 1, rounding: cents }
  expect(() => validateRuleDocument(doc)).toThrow()
})

test('distinguishes per-line rounding from per-order rounding after moving orders', async () => {
  const form = createForm({
    values: {
      orders: [
        { lines: [{ price: 1.005 }, { price: 1.005 }] },
        { lines: [{ price: 0.335 }] },
      ],
    },
  })
  const orders = form.createArrayField({ name: 'orders' })
  for (const path of [
    'orders.0.lines.0',
    'orders.0.lines.1',
    'orders.1.lines.0',
  ])
    form.createField({ name: 'billed', basePath: path })
  const totals = [0, 1].map((i) =>
    ['subtotal', 'billedTotal'].map((name) =>
      form.createField({ name, basePath: 'orders.' + i }),
    ),
  )
  const price = 'orders.*.lines.*.price'
  const billed = 'orders.*.lines.*.billed'
  const rules = document({ [billed]: { ...plus, left: { field: price } } })
  rules.rules.push({
    ...document({
      'orders.*.subtotal': { ...sum, field: price },
      'orders.*.billedTotal': { ...sum, field: billed },
    }).rules[0],
    id: 'totals',
  })
  const engine = createRuleEngine({ form, rules })
  engine.start()
  const amounts = () => totals.map((row) => row.map((f) => f.value))
  expect(amounts()).toEqual([
    [2.01, 2.02],
    [0.34, 0.34],
  ])
  await orders.move(1, 0)
  form.setValuesIn('orders.0.lines.0.price', 0.345)
  expect(amounts()).toEqual([
    [2.01, 2.02],
    [0.35, 0.35],
  ])
  engine.stop()
})
