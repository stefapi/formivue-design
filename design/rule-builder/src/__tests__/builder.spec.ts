import { mount } from '@vue/test-utils'
import { h, ref } from 'vue'
import { expect, test } from 'vitest'
import { validateRuleDocument, type RuleDocument } from '@formivue/rules'
import { RuleBuilder } from '../index'

test('edits typed conditions and both branches without mutating the parent', async () => {
  const initial: RuleDocument = { version: '1.0', rules: [] }
  const doc = ref(initial)
  const wrapper = mount(() =>
    h(RuleBuilder, {
      fields: [
        { path: 'amount', type: 'number' },
        { path: 'approved', type: 'boolean' },
      ],
      modelValue: doc.value,
      'onUpdate:modelValue': (v) => (doc.value = v),
    }),
  )
  const click = (label: string) =>
    wrapper
      .findAll('button')
      .find((b) => b.text().includes(label))!
      .trigger('click')
  await click('Add rule')
  expect(initial.rules).toEqual([])
  await wrapper.get('[aria-label="Operator"]').setValue('gt')
  await wrapper.get('[aria-label="Value"]').setValue('25')
  await click('+ Group')
  await wrapper.get('[data-rule-manual]').setValue(true)
  expect(doc.value.rules[0].mode).toBe('manual')
  await wrapper
    .get('fieldset[data-branch="when"] input[type=checkbox]')
    .setValue(true)
  await wrapper.findAll('fieldset')[2].get('button').trigger('click')
  expect(doc.value.rules[0].when).toMatchObject({
    not: {
      all: [{ operator: 'gt', value: 25 }, { any: [{ field: 'amount' }] }],
    },
  })
  expect(doc.value.rules[0].else).toHaveLength(1)
  validateRuleDocument(doc.value)
  wrapper.unmount()
})

test('offers one rule per row scope and restricts writes to the selected table', async () => {
  const doc = ref<RuleDocument>({ version: '1.0', rules: [] })
  const wrapper = mount(() =>
    h(RuleBuilder, {
      fields: [
        'global',
        'orders.*.id',
        'orders.*.lines.*.qty',
        'orders.*.lines.*.price',
        'other.*.item',
      ].map((path) => ({ path })),
      modelValue: doc.value,
      'onUpdate:modelValue': (v) => (doc.value = v),
    }),
  )
  await wrapper
    .findAll('button')
    .find((b) => b.text().includes('Each row of orders.*.lines'))!
    .trigger('click')
  const paths = async (label: string) => {
    await wrapper.get('[aria-label="' + label + '"]').trigger('click')
    const paths = wrapper
      .findAll('[role=option]')
      .map((o) => o.attributes('data-path'))
    await wrapper.get('dialog').trigger('keydown', { key: 'Escape' })
    return paths
  }
  expect(await paths('Field')).toEqual([
    'global',
    'orders.*.id',
    'orders.*.lines.*.qty',
    'orders.*.lines.*.price',
  ])
  expect(await paths('Target')).toEqual([
    'orders.*.lines.*.qty',
    'orders.*.lines.*.price',
  ])
  expect(doc.value.rules[0].then[0].target).toBe('orders.*.lines.*.price')
  validateRuleDocument(doc.value)
  wrapper.unmount()
})

test('builds a total and a duplicate condition with typed source selectors', async () => {
  const doc = ref<RuleDocument>({ version: '1.0', rules: [] })
  const wrapper = mount(() =>
    h(RuleBuilder, {
      fields: [
        { path: 'total', type: 'number' },
        { path: 'lines.*.price', type: 'number' },
        { path: 'lines.*.code', type: 'string' },
      ],
      modelValue: doc.value,
      'onUpdate:modelValue': (v) => (doc.value = v),
    }),
  )
  await wrapper
    .findAll('button')
    .find((b) => b.text().includes('Form'))!
    .trigger('click')
  const when = () => wrapper.findAll('fieldset')[0]
  const then = () => wrapper.findAll('fieldset')[1]
  await when().get('[aria-label="When to apply"]').setValue('always')
  await then().get('[aria-label="Action"]').setValue('setValue')
  await then().get('[aria-label="Aggregation"]').setValue('sum')
  await then().get('[aria-label="Source column"]').trigger('click')
  expect(then().findAll('[role=option]')).toHaveLength(1)
  await then().get('dialog').trigger('keydown', { key: 'Escape' })
  expect(doc.value.rules[0]).toMatchObject({
    when: { always: true },
    then: [
      { target: 'total', value: { aggregate: 'sum', field: 'lines.*.price' } },
    ],
  })
  await then().get('[aria-label="Decimal places"]').setValue('2')
  await then().get('[aria-label="Rounding mode"]').setValue('halfEven')
  expect(doc.value.rules[0].then[0].value).toMatchObject({
    rounding: { decimals: 2, mode: 'halfEven' },
  })
  validateRuleDocument(doc.value)
  await then().get('[aria-label="Decimal places"]').setValue('')
  expect(doc.value.rules[0].then[0].value).not.toHaveProperty('rounding')
  await when().get('[aria-label="When to apply"]').setValue('condition')
  await when().get('[aria-label="Aggregation"]').setValue('average')
  await when().get('[aria-label="Decimal places"]').setValue('0')
  expect(doc.value.rules[0].when).toMatchObject({
    all: [{ rounding: { decimals: 0 } }],
  })
  await when().get('[aria-label="Aggregation"]').setValue('hasDuplicates')
  await when().get('[aria-label="Field"]').trigger('click')
  await when().get('[role=option][data-path="lines.*.code"]').trigger('click')
  expect(doc.value.rules[0].when).toEqual({
    all: [
      {
        aggregate: 'hasDuplicates',
        field: 'lines.*.code',
        operator: 'eq',
        value: true,
      },
    ],
  })
  validateRuleDocument(doc.value)
  wrapper.unmount()
})

test('edits scoped arithmetic with nested constants and numeric fields only', async () => {
  const doc = ref<RuleDocument>({ version: '1.0', rules: [] })
  const wrapper = mount(() =>
    h(RuleBuilder, {
      fields: [
        'rate',
        'lines.*.qty',
        'lines.*.amount',
        'other.*.qty',
        'lines.*.name',
      ].map((path) => ({
        path,
        type: path.endsWith('name') ? 'string' : 'number',
      })),
      modelValue: doc.value,
      'onUpdate:modelValue': (v) => (doc.value = v),
    }),
  )
  await wrapper
    .findAll('button')
    .find((b) => b.text().includes('Each row of lines'))!
    .trigger('click')
  const then = () => wrapper.findAll('fieldset')[1]
  await then().get('[aria-label="Action"]').setValue('setValue')
  await then()
    .findAll('button')
    .find((b) => b.text() === 'Formula')!
    .trigger('click')
  const left = then().get('[aria-label="Left operand"]')
  expect(
    left
      .findAll('option')
      .map((o) => o.element.value)
      .filter((s) => s.startsWith('field:')),
  ).toEqual(['field:rate', 'field:lines.*.qty'])
  await then().get('[aria-label="Operation"]').setValue('multiply')
  await then().get('[aria-label="Right operand"]').setValue('formula')
  await then().findAll('[aria-label="Left operand"]')[1].setValue('fixed')
  await then().get('input[type="number"]').setValue('2')
  expect(doc.value.rules[0].then[0].value).toEqual({
    formula: 'multiply',
    left: { field: 'rate' },
    right: { formula: 'add', left: 2, right: { field: 'lines.*.qty' } },
  })
  validateRuleDocument(doc.value)
  await then()
    .findAll('button')
    .find((b) => b.text() === 'Fixed value')!
    .trigger('click')
  expect(doc.value.rules[0].then[0].value).toBe(0)
  const when = () => wrapper.findAll('fieldset')[0]
  await when()
    .findAll('button')
    .find((b) => b.text() === 'Formula')!
    .trigger('click')
  await when().get('[aria-label="Left operand"]').setValue('sum')
  await when().get('[aria-label="Operation"]').setValue('divide')
  await when().findAll('[aria-label="Decimal places"]')[0].setValue('2')
  await when().findAll('[aria-label="Decimal places"]')[1].setValue('3')
  await when().get('[aria-label="Operator"]').setValue('gt')
  expect(doc.value.rules[0].when).toMatchObject({
    all: [
      {
        operator: 'gt',
        value: {
          formula: 'divide',
          rounding: { decimals: 3 },
          left: {
            aggregate: 'sum',
            field: 'lines.*.qty',
            rounding: { decimals: 2 },
          },
        },
      },
    ],
  })
  validateRuleDocument(doc.value)
  wrapper.unmount()
})

test('offers configured footers in comparisons and nested operands with a typed group', async () => {
  const doc = ref<RuleDocument>({ version: '1.0', rules: [] })
  const wrapper = mount(() =>
    h(RuleBuilder, {
      fields: [
        { path: 'out', type: 'number' },
        { path: 'lines.*.kind', type: 'string' },
        { path: 'lines.*.quantity', type: 'number' },
        {
          path: 'lines.*.price',
          type: 'number',
          footer: {
            aggregate: 'average',
            groupBy: 'lines.*.kind',
            totalSource: 'roundedSubtotals',
            totalFilter: { mode: 'all', conditions: [] },
            filter: {
              mode: 'all',
              conditions: [{ field: 'quantity', operator: 'gt', value: 0 }],
            },
            label: 'Price',
          },
        },
      ],
      modelValue: doc.value,
      'onUpdate:modelValue': (v) => (doc.value = v),
    }),
  )
  await wrapper
    .findAll('button')
    .find((b) => b.text().includes('Form'))!
    .trigger('click')
  const when = () => wrapper.findAll('fieldset')[0]
  const then = () => wrapper.findAll('fieldset')[1]
  await when().get('[aria-label="Aggregation"]').setValue('footerSubtotal')
  await when().get('[aria-label="Field"]').trigger('click')
  expect(when().findAll('[role=option]')).toHaveLength(1)
  expect(when().get('[role=option]').text()).toContain('Filtered rows')
  await when().get('dialog').trigger('keydown', { key: 'Escape' })
  const modes = () => when().get('[aria-label="Footer value"]')
  expect(
    modes()
      .findAll('option')
      .map((o) => o.text()),
  ).toEqual([
    'Raw value',
    'Rounded value',
    'Adjusted value',
    'Rounding adjustment',
  ])
  await modes().setValue('adjustment')
  await when().get('[aria-label="Aggregation"]').setValue('footerTotal')
  expect(modes().findAll('option')).toHaveLength(2)
  expect(modes().element).toHaveProperty('value', 'rounded')
  validateRuleDocument(doc.value)
  await when().get('[aria-label="Field"]').trigger('click')
  expect(when().get('[role=listbox]').text()).toContain(
    'Sum of rounded subtotals',
  )
  expect(when().get('[role=listbox]').text()).toContain('Filtered rows')
  await when().get('dialog').trigger('keydown', { key: 'Escape' })
  await when().get('[aria-label="Aggregation"]').setValue('footerSubtotal')
  await when().get('[aria-label="Group value"]').setValue('Sales')
  await when().get('[aria-label="Operator"]').setValue('gt')
  await then().get('[aria-label="Action"]').setValue('setValue')
  await then()
    .findAll('button')
    .find((b) => b.text() === 'Formula')!
    .trigger('click')
  await then().get('[aria-label="Left operand"]').setValue('footerTotal')
  await then().get('[aria-label="Right operand"]').setValue('footerSubtotal')
  await then().get('[aria-label="Subtotal group"]').setValue('empty')
  await then().findAll('[aria-label="Footer value"]')[1].setValue('adjusted')
  await modes().setValue('adjusted')
  expect(doc.value.rules[0]).toMatchObject({
    when: {
      all: [
        {
          aggregate: 'footerSubtotal',
          group: 'Sales',
          operator: 'gt',
          footerValue: 'adjusted',
        },
      ],
    },
    then: [
      {
        value: {
          left: { aggregate: 'footerTotal', field: 'lines.*.price' },
          right: {
            aggregate: 'footerSubtotal',
            group: null,
            footerValue: 'adjusted',
          },
        },
      },
    ],
  })
  await modes().setValue('adjustment')
  await then().findAll('[aria-label="Footer value"]')[1].setValue('adjustment')
  await when().get('[aria-label="Compare with"]').setValue('footerSubtotal')
  await when().findAll('[aria-label="Footer value"]')[1].setValue('adjustment')
  expect(doc.value.rules[0]).toMatchObject({
    when: {
      all: [
        { footerValue: 'adjustment', value: { footerValue: 'adjustment' } },
      ],
    },
    then: [
      {
        value: {
          right: {
            aggregate: 'footerSubtotal',
            group: null,
            footerValue: 'adjustment',
          },
        },
      },
    ],
  })
  validateRuleDocument(doc.value)
  await when().get('[aria-label="Compare with"]').setValue('footerTotal')
  expect(doc.value.rules[0].when).toMatchObject({
    all: [{ value: { field: 'lines.*.price', aggregate: 'footerTotal' } }],
  })
  validateRuleDocument(doc.value)
  wrapper.unmount()
})

test('selects separate calculations for a single field and persists IDs independently of paths', async () => {
  const doc = ref<RuleDocument>({ version: '1.0', rules: [] })
  const field = 'lines.*.price'
  const wrapper = mount(() =>
    h(RuleBuilder, {
      fields: [
        { path: 'out', type: 'number' },
        { path: 'lines.*.kind', type: 'string' },
        {
          path: field,
          type: 'number',
          footers: [
            {
              footerId: 'paid',
              aggregate: 'sum',
              label: 'By status',
              scope: 'total',
            },
            {
              footerId: 'pending',
              aggregate: 'sum',
              label: 'By status',
              scope: 'total',
            },
            {
              footerId: 'avg',
              aggregate: 'average',
              label: 'Average',
              scope: 'subtotal',
              groupBy: 'lines.*.kind',
            },
          ],
        },
      ],
      modelValue: doc.value,
      'onUpdate:modelValue': (v) => (doc.value = v),
    }),
  )
  await wrapper
    .findAll('button')
    .find((b) => b.text().includes('Form'))!
    .trigger('click')
  const when = () => wrapper.findAll('fieldset')[0]
  const then = () => wrapper.findAll('fieldset')[1]
  await when().get('[aria-label="Aggregation"]').setValue('footerTotal')
  await when().get('[aria-label="Field"]').trigger('click')
  const captions = when()
    .findAll('[role=option]')
    .map((o) => o.text())
  expect(captions).toHaveLength(2)
  expect(new Set(captions).size).toBe(2)
  await when()
    .get('[role=option][data-path="' + field + '#pending"]')
    .trigger('click')
  await when().get('[aria-label="Compare with"]').setValue('footerSubtotal')
  await when().get('[aria-label="Group value"]').setValue('Sales')
  const modes = (view: ReturnType<typeof when>) =>
    view.findAll('[aria-label="Footer value"]')
  expect(
    modes(when()).map((el) => (el.element as HTMLSelectElement).value),
  ).toEqual(['raw', 'raw'])
  await modes(when())[0].setValue('rounded')
  await modes(when())[1].setValue('rounded')
  await then().get('[aria-label="Action"]').setValue('setValue')
  await then()
    .findAll('button')
    .find((b) => b.text() === 'Formula')!
    .trigger('click')
  await then().get('[aria-label="Left operand"]').setValue('footerTotal')
  await then().get('[aria-label="Right operand"]').setValue('footerTotal')
  await then().findAll('[aria-label="Source column"]')[1].trigger('click')
  await then()
    .get('[role=option][data-path="' + field + '#pending"]')
    .trigger('click')
  await modes(then())[0].setValue('rounded')
  expect(modes(then())[1].element).toHaveProperty('value', 'raw')
  await modes(then())[1].setValue('rounded')
  await modes(then())[1].setValue('raw')
  expect(doc.value.rules[0]).toMatchObject({
    when: {
      all: [
        {
          field,
          footerId: 'pending',
          footerValue: 'rounded',
          value: {
            field,
            footerId: 'avg',
            group: 'Sales',
            footerValue: 'rounded',
          },
        },
      ],
    },
    then: [
      {
        value: {
          left: { field, footerId: 'paid', footerValue: 'rounded' },
          right: { field, footerId: 'pending', footerValue: 'raw' },
        },
      },
    ],
  })
  validateRuleDocument(doc.value)
  await when().get('[aria-label="Aggregation"]').setValue('sum')
  expect(JSON.stringify(doc.value.rules[0].when)).not.toContain('footerId')
  expect(JSON.stringify(doc.value.rules[0].when)).not.toContain('footerValue')
  validateRuleDocument(doc.value)
  wrapper.unmount()
})
