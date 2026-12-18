import { createForm } from '@formivue/core'
import { test, expect } from 'vitest'
import {
  createRuleEngine,
  validateRuleDocument,
  type RuleDocument,
} from '../index'

const document: RuleDocument = {
  version: '1.0',
  rules: [
    {
      id: 'row',
      name: 'Row',
      when: {
        all: [
          { field: 'active', operator: 'eq', value: true },
          { field: 'lines.*.qty', operator: 'gte', value: 10 },
        ],
      },
      then: [
        { action: 'setReadOnly', target: 'lines.*.discount', value: true },
        { action: 'setRequired', target: 'lines.*.discount', value: true },
        { action: 'setValue', target: 'lines.*.discount', value: 20 },
      ],
      else: [
        { action: 'setReadOnly', target: 'lines.*.discount', value: false },
        { action: 'setRequired', target: 'lines.*.discount', value: false },
      ],
    },
    {
      id: 'premium',
      name: 'Premium',
      priority: 2,
      when: { field: 'lines.*.qty', operator: 'gt', value: 20 },
      then: [{ action: 'setValue', target: 'lines.*.discount', value: 30 }],
    },
  ],
}
test('row values, state and original settings follow field instances through insert, move and delete', async () => {
  const form = createForm({ values: { active: true, lines: [] } })
  const array = form.createArrayField({ name: 'lines' })
  const engine = createRuleEngine({
    form,
    rules: document,
    restoreStateOnStop: true,
  })
  engine.start()
  function fields(index: number, required = false) {
    const basePath = 'lines.' + index
    form.createField({ name: 'qty', basePath })
    return form.createField({ name: 'discount', basePath, required })
  }
  await array.push({ qty: 12, discount: 0 }, { qty: 3, discount: 7 })
  const first = fields(0)
  const second = fields(1, true)
  expect(first.value).toBe(20)
  expect(first.readOnly).toBe(true)
  expect(second.required).toBe(false)
  await array.insert(1, { qty: 24, discount: 0 })
  const third = fields(1)
  expect(third.value).toBe(30)
  expect(second.value).toBe(7)
  await array.move(2, 0)
  expect(form.query('lines.0.discount').take()).toBe(second)
  expect(second.readOnly).toBe(false)
  expect(first.required).toBe(true)
  expect(array.value.map((line) => line.discount)).toEqual([7, 20, 30])
  await array.remove(1)
  expect(form.query('lines.1.discount').take()).toBe(third)
  form.setValuesIn('lines.1.qty', 1)
  third.value = 4
  expect(third.readOnly).toBe(false)
  form.setValuesIn('lines.0.qty', 17)
  expect(second.value).toBe(20)
  expect(third.value).toBe(4)
  form.setValuesIn('active', false)
  expect(second.required).toBe(false)
  engine.stop()
  expect(second.required).toBe(true)
  expect(third.required).toBe(false)
  expect(array.value.map((line) => line.discount)).toEqual([20, 4])
})

test('row actions without an else never see transient indices during moves', async () => {
  const form = createForm({
    values: { lines: [{ qty: 10 }, { qty: 0 }, { qty: 0 }] },
  })
  const array = form.createArrayField({ name: 'lines' })
  const fields = array.value.map((_, i) =>
    form.createField({ basePath: 'lines.' + i, name: 'flag' }),
  )
  const engine = createRuleEngine({
    form,
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'one',
          name: 'one',
          when: { field: 'lines.*.qty', operator: 'gt', value: 0 },
          then: [
            { action: 'setRequired', target: 'lines.*.flag', value: true },
          ],
        },
      ],
    },
  })
  engine.start()
  await array.move(0, 2)
  await array.remove(0)
  expect(fields[2].required).toBe(false)
  expect(fields[0].required).toBe(true)
  engine.stop()
})

test('nested row conditions read their own parent and individual child', async () => {
  const form = createForm({
    values: {
      orders: [
        { active: false, lines: [{ qty: 5 }] },
        { active: true, lines: [{ qty: 5 }, { qty: 0 }] },
      ],
    },
  })
  const engine = createRuleEngine({
    form,
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'nested',
          name: 'nested',
          when: {
            all: [
              { field: 'orders.*.active', operator: 'eq', value: true },
              { field: 'orders.*.lines.*.qty', operator: 'gt', value: 0 },
            ],
          },
          then: [
            {
              action: 'setVisible',
              target: 'orders.*.lines.*.note',
              value: false,
            },
          ],
        },
      ],
    },
  })
  const orders = form.createArrayField({ name: 'orders' })
  const lines = form.createArrayField({ basePath: 'orders.1', name: 'lines' })
  const fields = ['0.0', '1.0', '1.1'].map((pair) => {
    const [parent, child] = pair.split('.')
    return form.createField({
      name: 'note',
      basePath: 'orders.' + parent + '.lines.' + child,
    })
  })
  engine.start()
  expect(fields.map((f) => f.visible)).toEqual([true, false, true])
  await orders.move(1, 0)
  await lines.move(0, 1)
  await orders.remove(1)
  expect(form.query('orders.0.lines.0.note').take()).toBe(fields[2])
  expect(form.query('orders.0.lines.1.note').take()).toBe(fields[1])
  expect(fields[2].visible).toBe(true)
  form.setValuesIn('orders.0.lines.0.qty', 4)
  expect(fields[2].visible).toBe(false)
  engine.stop()
})

test('rejects ambiguous row scopes and unsupported wildcards', () => {
  const rule = document.rules[0]
  for (const field of [
    'others.*.qty',
    'lines.*.children.*.qty',
    '*.qty',
    'lines.*.*.qty',
    'lines.*',
    'lines.*.__proto__',
  ]) {
    expect(() =>
      validateRuleDocument({
        version: '1.0',
        rules: [{ ...rule, when: { field, operator: 'eq', value: 0 } }],
      }),
    ).toThrow()
  }
  expect(() =>
    validateRuleDocument({
      version: '1.0',
      rules: [
        {
          ...rule,
          else: [{ action: 'setRequired', target: 'total', value: false }],
        },
      ],
    }),
  ).toThrow()
})
