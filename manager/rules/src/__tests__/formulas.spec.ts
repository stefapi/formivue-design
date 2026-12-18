import { createForm } from '@formivue/core'
import { expect, test } from 'vitest'
import {
  createRuleEngine,
  validateRuleDocument,
  mapRulePaths,
  type RuleDocument,
  type Formula,
} from '../index'

const formula: Formula = {
  formula: 'divide',
  left: {
    formula: 'subtract',
    left: { formula: 'multiply', left: { field: 'a' }, right: { field: 'b' } },
    right: 1,
  },
  right: { formula: 'add', left: { field: 'c' }, right: 2 },
}
function document(value: Formula, target = 'total'): RuleDocument {
  return {
    version: '1.0',
    rules: [
      {
        id: 'calc',
        name: 'Calc',
        when: { always: true },
        then: [{ action: 'setValue', target, value }],
      },
    ],
  }
}
test('evaluates nested formulas and comparisons and clears invalid results', () => {
  const form = createForm({ values: { a: 4, b: 5, c: 0, limit: 10 } })
  const total = form.createField({ name: 'total' })
  const flag = form.createField({ name: 'flag' })
  const rules = document(formula)
  rules.rules.push({
    id: 'check',
    name: 'Check',
    when: { field: 'limit', operator: 'gt', value: formula },
    then: [{ action: 'setRequired', target: 'flag', value: true }],
    else: [{ action: 'setRequired', target: 'flag', value: false }],
  })
  const engine = createRuleEngine({
    form,
    rules: JSON.parse(JSON.stringify(rules)),
  })
  engine.start()
  expect(total.value).toBe(9.5)
  expect(flag.required).toBe(true)
  form.setValuesIn('c', -2)
  expect(total.value).toBeNull()
  expect(flag.required).toBe(false)
  form.setValuesIn('c', -1)
  expect(total.value).toBe(19)
  for (const v of ['2', null, undefined, Number.MAX_VALUE]) {
    form.setValuesIn('a', v)
    expect(total.value).toBeNull()
    form.setValuesIn('a', 0)
    expect(total.value).toBe(-1)
  }
  engine.stop()
  form.setValuesIn('a', 2)
  expect(total.value).toBe(-1)
})
test('links row formulas to parents, form fields and a sum across computed amounts', async () => {
  const form = createForm({
    values: {
      rate: 2,
      orders: [
        { discount: 1, lines: [{ qty: 3 }, { qty: 4 }] },
        { discount: 2, lines: [{ qty: 5 }] },
      ],
    },
  })
  const array = form.createArrayField({ name: 'lines', basePath: 'orders.0' })
  const amount = (path: string) =>
    form.createField({ name: 'amount', basePath: path })
  const a = amount('orders.0.lines.0'),
    b = amount('orders.0.lines.1'),
    c = amount('orders.1.lines.0')
  const total = form.createField({ name: 'total' })
  const path = 'orders.*.lines.*.amount'
  const rules = document(
    {
      formula: 'subtract',
      left: {
        formula: 'multiply',
        left: { field: 'orders.*.lines.*.qty' },
        right: { field: 'rate' },
      },
      right: { field: 'orders.*.discount' },
    },
    path,
  )
  rules.rules.push({
    ...document({
      formula: 'add',
      left: { aggregate: 'sum', field: path },
      right: 10,
    }).rules[0],
    id: 'grand',
  })
  const engine = createRuleEngine({ form, rules })
  engine.start()
  const values = () => [a.value, b.value, c.value, total.value]
  expect(values()).toEqual([5, 7, 8, 30])
  await array.move(0, 1)
  form.setValuesIn('orders.0.lines.0.qty', 10)
  expect(values()).toEqual([5, 19, 8, 42])
  await array.remove(1)
  expect(total.value).toBe(37)
  await array.insert(0, { qty: 1 })
  const inserted = amount('orders.0.lines.0')
  expect(inserted.value).toBe(1)
  expect(total.value).toBe(38)
  form.setValuesIn('rate', 3)
  expect([inserted.value, b.value, c.value, total.value]).toEqual([
    2, 29, 13, 54,
  ])
  engine.stop()
})
test('maps operands in conditions and both branches, preserving the original', () => {
  const rules = document(formula)
  rules.rules[0].when = { field: 'limit', operator: 'gt', value: formula }
  rules.rules[0].else = rules.rules[0].then
  const mapped = mapRulePaths(rules, (path) => 'invoice.' + path)
  const expected = JSON.parse(
    JSON.stringify(formula).replaceAll('"field":"', '"field":"invoice.'),
  )
  expect(mapped.rules[0].when).toMatchObject({ value: expected })
  expect(mapped.rules[0].then[0].value).toEqual(expected)
  expect(mapped.rules[0].else?.[0].value).toEqual(expected)
  expect(JSON.stringify(rules)).not.toContain('invoice.')
  validateRuleDocument(mapped)
})
test('rejects unsafe, recursive, unrelated and nonnumeric formula operands', () => {
  const doc = document(formula)
  const action = doc.rules[0].then[0]
  for (const left of [
    { field: 'total' },
    { field: 'other.*.a' },
    { field: '__proto__' },
    NaN,
    '42',
    { field: 'rows.*.x', aggregate: 'hasDuplicates' },
    { ...formula, formula: 'eval' },
    { ...formula, script: true },
  ]) {
    expect(() =>
      validateRuleDocument(document({ ...formula, left } as Formula)),
    ).toThrow()
  }
  action.action = 'setVisible'
  expect(() => validateRuleDocument(doc)).toThrow()
  let deep = formula
  for (let i = 0; i < 17; i++) deep = { formula: 'add', left: deep, right: 0 }
  expect(() => validateRuleDocument(document(deep))).toThrow()
})
