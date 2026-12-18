import { createForm } from '@formivue/core'
import { test, expect } from 'vitest'
import {
  createRuleEngine,
  validateRuleDocument,
  mapRulePaths,
  type RuleDocument,
  type AggregateValue,
  type FooterDefinition,
} from '../index'

const field = 'lines.*.amount'
const total = { field, aggregate: 'footerTotal' } as const
const subtotal = { field, aggregate: 'footerSubtotal' } as const
const docs: RuleDocument = {
  version: '1.0',
  rules: [
    {
      id: 'mix',
      name: 'Mix',
      when: { always: true },
      then: [
        {
          action: 'setValue',
          target: 'net',
          value: {
            formula: 'subtract',
            left: total,
            right: { ...subtotal, group: 'A' },
            rounding: { decimals: 2 },
          },
        },
        {
          action: 'setValue',
          target: 'blank',
          value: { ...subtotal, group: null },
        },
      ],
    },
    {
      id: 'rows',
      name: 'Rows',
      when: { ...subtotal, operator: 'gt', value: 5 },
      then: [{ action: 'setRequired', target: 'lines.*.note', value: true }],
      else: [{ action: 'setRequired', target: 'lines.*.note', value: false }],
    },
    {
      id: 'compare',
      name: 'Compare',
      when: {
        ...total,
        operator: 'gt',
        value: {
          formula: 'multiply',
          left: { ...subtotal, group: 'A' },
          right: 2,
        },
      },
      then: [{ action: 'setReadOnly', target: 'net', value: true }],
      else: [{ action: 'setReadOnly', target: 'net', value: false }],
    },
  ],
}
test('uses current, fixed and unassigned groups and invalidates summaries after row changes', async () => {
  const form = createForm()
  const lines = form.createArrayField({
    name: 'lines',
    value: [
      { kind: 'A', amount: 3 },
      { kind: 'B', amount: 5 },
      { kind: 'A', amount: 4 },
      { amount: 1.005 },
    ],
  })
  const net = form.createField({ name: 'net' })
  const blank = form.createField({ name: 'blank' })
  const notes = [0, 1, 2].map((i) =>
    form.createField({ name: 'note', basePath: 'lines.' + i }),
  )
  const flags = () => notes.map((n) => n.required)
  const engine = createRuleEngine({
    form,
    rules: JSON.parse(JSON.stringify(docs)),
    footers: [{ field, aggregate: 'sum', groupBy: 'lines.*.kind' }],
  })
  engine.start()
  expect([net.value, blank.value, net.readOnly]).toEqual([6.01, 1.005, false])
  expect(flags()).toEqual([true, false, true])
  await lines.move(0, 1)
  form.setValuesIn('lines.1.kind', 'B')
  expect(flags()).toEqual([true, true, false])
  expect([net.value, net.readOnly]).toEqual([9.01, true])
  await lines.remove(1)
  expect(notes[1].required).toBe(false)
  await lines.insert(0, { kind: 'B', amount: 1 })
  expect(notes[1].required).toBe(true)
  lines.spliceValue(0, lines.value.length)
  expect([net.value, blank.value, net.readOnly]).toEqual([0, 0, false])
  engine.stop()
})

test('isolates nested footers per concrete list and uses the configured aggregation', async () => {
  const form = createForm({
    values: {
      orders: [
        {
          lines: [
            { n: 2, g: false },
            { n: 6, g: false },
            { n: 10, g: true },
          ],
        },
        { lines: [{ n: 10, g: false }] },
      ],
    },
  })
  const array = form.createArrayField({ name: 'orders' })
  const outputs = [0, 1].map((i) =>
    form.createField({ name: 'result', basePath: 'orders.' + i }),
  )
  const data = 'orders.*.lines.*.n'
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'nested',
        name: 'Nested',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'orders.*.result',
            value: {
              formula: 'add',
              left: { ...total, field: data },
              right: { ...subtotal, field: data, group: false },
            },
          },
        ],
      },
    ],
  }
  const engine = createRuleEngine({
    form,
    rules,
    footers: [
      { field: data, aggregate: 'average', groupBy: 'orders.*.lines.*.g' },
    ],
  })
  engine.start()
  expect(outputs.map((o) => o.value)).toEqual([10, 20])
  await array.move(1, 0)
  form.setValuesIn('orders.0.lines.0.n', 5)
  expect(outputs.map((o) => o.value)).toEqual([10, 10])
  form.setValuesIn('orders.1.lines.1.g', true)
  expect(outputs.map((o) => o.value)).toEqual([8, 10])
  engine.stop()
})

test('keeps literal groups on remap and rejects ambiguous or invalid references', () => {
  const mapped = mapRulePaths(docs, (p) =>
    p.replace('lines.*.amount', 'lines.*.cost'),
  )
  expect(mapped.rules[0].then[0].value).toMatchObject({
    right: { field: 'lines.*.cost', group: 'A' },
  })
  validateRuleDocument(mapped)
  for (const value of [
    subtotal,
    { ...total, group: 'A' },
    { ...total, footerId: '' },
    { ...total, footerId: 'x.y' },
    { field, aggregate: 'sum', footerId: 'other' },
    { ...subtotal, group: {} },
    { ...total, field: 'orders.*.items.*.value' },
    { field, aggregate: 'sum', group: 'A' },
  ]) {
    const rules = structuredClone(docs)
    rules.rules[0].then[0].value = value as AggregateValue
    expect(() => validateRuleDocument(rules)).toThrow()
  }
  const form = createForm()
  expect(() =>
    createRuleEngine({
      form,
      rules: docs,
      footers: [{ field, aggregate: 'sum', groupBy: 'other.*.kind' }],
    }),
  ).toThrow()
})

test('compares a field directly to a footer and follows updated aggregation settings', () => {
  const form = createForm({ values: { limit: 5, lines: [{ n: 2 }, { n: 6 }] } })
  const flag = form.createField({ name: 'flag' })
  const doc: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'direct',
        name: 'Direct',
        when: { field: 'limit', operator: 'lt', value: total },
        then: [{ action: 'setRequired', target: 'flag', value: true }],
        else: [{ action: 'setRequired', target: 'flag', value: false }],
      },
    ],
  }
  const rules = mapRulePaths(doc, (p) =>
    p.replace('lines.*.amount', 'lines.*.n'),
  )
  for (const aggregate of ['sum', 'average', 'max', 'min', 'count'] as const) {
    const engine = createRuleEngine({
      form,
      rules,
      footers: [{ field: 'lines.*.n', aggregate }],
    })
    engine.start()
    expect(flag.required).toBe(aggregate === 'sum' || aggregate === 'max')
    engine.stop()
  }
})

test('filtered decimal sums and group comparisons react to nested row values', () => {
  const form = createForm({
    values: {
      lines: [
        { kind: 'B', amount: 1.005, meta: { paid: true } },
        { kind: 'B', amount: 6, meta: { paid: false } },
        { kind: 'A', amount: 8, meta: { memo: 'accepted' } },
      ],
    },
  })
  const net = form.createField({ name: 'net' })
  const note = form.createField({ name: 'note', basePath: 'lines.1' })
  const engine = createRuleEngine({
    form,
    rules: docs,
    footers: [
      {
        field,
        aggregate: 'sum',
        groupBy: 'lines.*.kind',
        filter: {
          mode: 'any',
          conditions: [
            { field: 'meta.paid', operator: 'eq', value: true },
            { field: 'meta.memo', operator: 'contains', value: 'accept' },
          ],
        },
      },
    ],
  })
  engine.start()
  expect(net.value).toBe(1.01)
  expect(note.required).toBe(false)
  form.setValuesIn('lines.1.meta.paid', true)
  expect(net.value).toBe(7.01)
  expect(note.required).toBe(true)
  engine.stop()
})

test('independent total and subtotal filters share the decimal calculation without sharing rows', () => {
  const form = createForm({
    values: {
      lines: [
        { kind: 'B', amount: 1.005, paid: true },
        { kind: 'A', amount: 6, paid: false },
        { kind: 'A', amount: 8, paid: true },
      ],
    },
  })
  const net = form.createField({ name: 'net' })
  const note = form.createField({ name: 'note', basePath: 'lines.1' })
  const engine = createRuleEngine({
    form,
    rules: docs,
    footers: [
      {
        field,
        aggregate: 'sum',
        groupBy: 'lines.*.kind',
        filter: { mode: 'any', conditions: [] },
        totalFilter: {
          mode: 'all',
          conditions: [{ field: 'paid', operator: 'eq', value: true }],
        },
        subtotalFilter: {
          mode: 'all',
          conditions: [{ field: 'paid', operator: 'eq', value: false }],
        },
      },
    ],
  })
  engine.start()
  expect(net.value).toBe(3.01)
  expect(note.required).toBe(true)
  form.setValuesIn('lines.1.paid', true)
  expect(net.value).toBe(15.01)
  expect(note.required).toBe(false)
  engine.stop()
})

test('named calculations on one path remain distinct in formulas, conditions and actions', () => {
  const form = createForm({
    values: {
      lines: [
        { amount: 2, kind: 'A' },
        { amount: 5, kind: 'B' },
        { amount: 3, kind: 'A' },
      ],
    },
  })
  const net = form.createField({ name: 'net' })
  const selected = form.createField({ name: 'selected' })
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'mix',
        name: 'Mix',
        when: {
          ...total,
          footerId: 'a',
          operator: 'gte',
          value: { ...total, footerId: 'b' },
        },
        then: [
          {
            action: 'setValue',
            target: 'net',
            value: {
              formula: 'subtract',
              left: { ...total, footerId: 'a' },
              right: { ...total, footerId: 'b' },
              rounding: { decimals: 2 },
            },
          },
          {
            action: 'setValue',
            target: 'selected',
            value: { ...subtotal, footerId: 'avg', group: 'A' },
          },
        ],
        else: [{ action: 'setValue', target: 'net', value: -1 }],
      },
    ],
  }
  const sum = (id: string, kind: string): FooterDefinition => ({
    field,
    aggregate: 'sum',
    footerId: id,
    filter: {
      mode: 'all',
      conditions: [{ field: 'kind', operator: 'eq', value: kind }],
    },
  })
  const footers: FooterDefinition[] = [
    { field, aggregate: 'sum' },
    {
      field,
      footerId: 'avg',
      scope: 'subtotal',
      aggregate: 'average',
      groupBy: 'lines.*.kind',
    },
    sum('b', 'B'),
    sum('a', 'A'),
  ]
  expect(() =>
    createRuleEngine({ form, rules, footers: [...footers, footers[1]] }),
  ).toThrow()
  const engine = createRuleEngine({ form, rules, footers })
  engine.start()
  expect([net.value, selected.value]).toEqual([0, 2.5])
  form.setValuesIn('lines.0.amount', 4)
  expect([net.value, selected.value]).toEqual([2, 3.5])
  form.setValuesIn('lines.1.amount', 12)
  expect(net.value).toBe(-1)
  engine.stop()
  const removed = createRuleEngine({
    form,
    rules,
    footers: footers.filter((f) => f.footerId !== 'avg'),
  })
  form.setValuesIn('lines.1.amount', 1)
  removed.start()
  expect(selected.value).toBeNull()
  removed.stop()
})

test('mixes raw and rounded values of one footer across both comparison sides and nested formulas', async () => {
  const form = createForm()
  const lines = form.createArrayField({
    name: 'lines',
    value: [
      { kind: 'A', amount: 1.005 },
      { kind: 'B', amount: 0.1 },
    ],
  })
  const net = form.createField({ name: 'net' })
  const selected = form.createField({ name: 'selected' })
  const raw = { ...total, footerValue: 'raw' } as const
  const rounded = { ...total, footerValue: 'rounded' } as const
  const group = { ...subtotal, group: 'A', footerValue: 'rounded' } as const
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'difference',
        name: 'Difference',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'net',
            value: {
              formula: 'add',
              left: { formula: 'subtract', left: raw, right: rounded },
              right: group,
              rounding: { decimals: 4 },
            },
          },
          { action: 'setValue', target: 'selected', value: rounded },
        ],
      },
      {
        id: 'compare',
        name: 'Compare',
        when: { ...raw, operator: 'gt', value: rounded },
        then: [{ action: 'setRequired', target: 'selected', value: true }],
        else: [{ action: 'setRequired', target: 'selected', value: false }],
      },
    ],
  }
  const footers: FooterDefinition[] = [
    {
      field,
      aggregate: 'sum',
      groupBy: 'lines.*.kind',
      totalRounding: { decimals: 2, mode: 'halfEven' },
      subtotalRounding: { decimals: 2, mode: 'halfUp' },
    },
  ]
  const engine = createRuleEngine({ form, rules, footers })
  engine.start()
  expect([net.value, selected.value, selected.required]).toEqual([
    1.015,
    1.1,
    true,
  ])
  await lines.move(0, 1)
  expect(net.value).toBe(1.015)
  form.setValuesIn('lines.1.amount', 1.006)
  expect([net.value, selected.value, selected.required]).toEqual([
    1.006,
    1.11,
    false,
  ])
  await lines.remove(1)
  expect([net.value, selected.value]).toEqual([0, 0.1])
  engine.stop()
})

test('applies operand rounding after the footer and keeps empty averages null', () => {
  const form = createForm({ values: { lines: [{ amount: 1.249 }] } })
  const output = form.createField({ name: 'output' })
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'round',
        name: 'Round',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'output',
            value: {
              ...total,
              footerValue: 'rounded',
              rounding: { decimals: 1 },
            },
          },
        ],
      },
    ],
  }
  const engine = createRuleEngine({
    form,
    rules,
    footers: [{ field, aggregate: 'average', totalRounding: { decimals: 2 } }],
  })
  engine.start()
  expect(output.value).toBe(1.3)
  form.setValuesIn('lines', [])
  expect(output.value).toBeNull()
  engine.stop()
})

test('rejects invalid footer modes, unrelated sources and unsafe precision', () => {
  for (const source of [
    { ...total, footerValue: 'display' },
    { ...total, footerValue: 'adjusted' },
    { ...total, footerValue: 'adjustment' },
    { field, aggregate: 'sum', footerValue: 'adjustment' },
    { field, aggregate: 'sum', footerValue: 'raw' },
    { field: 'amount', footerValue: 'rounded' },
  ]) {
    const rules = structuredClone(docs)
    rules.rules[0].then[0].value = {
      formula: 'add',
      left: source as AggregateValue & typeof total,
      right: 1,
    }
    expect(() => validateRuleDocument(rules)).toThrow()
  }
  expect(() =>
    createRuleEngine({
      form: createForm(),
      rules: docs,
      footers: [{ field, aggregate: 'sum', totalRounding: { decimals: 21 } }],
    }),
  ).toThrow()
})

test('uses the row stage only for the chosen rounded reference and preserves raw comparisons', () => {
  const form = createForm({
    values: {
      lines: [
        { kind: 'A', amount: 1.005 },
        { kind: 'A', amount: 1.005 },
      ],
    },
  })
  const output = form.createField({ name: 'output' })
  const totalRef = { ...total, footerValue: 'rounded' } as const
  const groupRef = { ...subtotal, group: 'A', footerValue: 'rounded' } as const
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'stages',
        name: 'Stages',
        when: {
          ...totalRef,
          operator: 'gt',
          value: { ...total, footerValue: 'raw' },
        },
        then: [
          {
            action: 'setValue',
            target: 'output',
            value: {
              formula: 'subtract',
              left: totalRef,
              right: groupRef,
              rounding: { decimals: 2 },
            },
          },
        ],
        else: [{ action: 'setValue', target: 'output', value: 0 }],
      },
    ],
  }
  const definition: FooterDefinition = {
    field,
    groupBy: 'lines.*.kind',
    aggregate: 'sum',
    totalRounding: { decimals: 2, stage: 'row' },
    subtotalRounding: { decimals: 2, stage: 'final' },
  }
  const engine = createRuleEngine({ form, rules, footers: [definition] })
  engine.start()
  expect(output.value).toBe(0.01)
  form.setValuesIn('lines.1.amount', 1.004)
  expect(output.value).toBe(0)
  engine.stop()
  const invalid = JSON.parse(JSON.stringify(definition))
  invalid.totalRounding.stage = 'unknown'
  expect(() => createRuleEngine({ form, rules, footers: [invalid] })).toThrow()
})

test('sums rounded groups once, then applies total precision without reapplying the row filter', async () => {
  const form = createForm()
  const lines = form.createArrayField({
    name: 'lines',
    value: [
      { kind: 'A', amount: 1.285 },
      { kind: 'B', amount: 1.285 },
      { kind: 'C', amount: 100 },
    ],
  })
  const raw = form.createField({ name: 'raw' })
  const displayed = form.createField({ name: 'displayed' })
  const flag = form.createField({ name: 'flag' })
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'sum',
        name: 'Sum',
        when: { always: true },
        then: [
          { action: 'setValue', target: 'raw', value: total },
          {
            action: 'setValue',
            target: 'displayed',
            value: { ...total, footerValue: 'rounded' },
          },
        ],
      },
      {
        id: 'check',
        name: 'Check',
        when: {
          ...total,
          operator: 'gt',
          value: { ...total, footerValue: 'rounded' },
        },
        then: [{ action: 'setRequired', target: 'flag', value: true }],
        else: [{ action: 'setRequired', target: 'flag', value: false }],
      },
    ],
  }
  const definition: FooterDefinition = {
    field,
    aggregate: 'sum',
    groupBy: 'lines.*.kind',
    totalSource: 'roundedSubtotals',
    subtotalFilter: {
      mode: 'all',
      conditions: [{ field: 'kind', operator: 'neq', value: 'C' }],
    },
    totalFilter: { mode: 'any', conditions: [] },
    subtotalRounding: { decimals: 2, mode: 'halfEven' },
    totalRounding: { decimals: 1, mode: 'floor', stage: 'row' },
  }
  const engine = createRuleEngine({ form, rules, footers: [definition] })
  engine.start()
  expect([raw.value, displayed.value, flag.required]).toEqual([2.56, 2.5, true])
  form.setValuesIn('lines.1.kind', 'A')
  expect(raw.value).toBe(2.57)
  await lines.move(1, 0)
  expect(raw.value).toBe(2.57)
  await lines.remove(1)
  expect(raw.value).toBe(1.28)
  await lines.remove(0)
  expect([raw.value, displayed.value, flag.required]).toEqual([0, 0, false])
  engine.stop()
  expect(() =>
    createRuleEngine({
      form,
      rules,
      footers: [{ ...definition, subtotalRounding: undefined }],
    }),
  ).toThrow()
})

test.each([undefined, 'B'])(
  'adjusted rules share distributed sums while raw operands and different populations stay independent (target %s)',
  async (target) => {
    const form = createForm()
    const lines = form.createArrayField({
      name: 'lines',
      value: [
        { kind: 'A', amount: -1.005 },
        { kind: 'B', amount: -1.005 },
      ],
    })
    const raw = form.createField({ name: 'raw' })
    const result = form.createField({ name: 'result' })
    const flag = form.createField({ name: 'flag' })
    const separate = form.createField({ name: 'separate' })
    const a = { ...subtotal, group: 'A', footerValue: 'adjusted' } as const
    const rules: RuleDocument = {
      version: '1.0',
      rules: [
        {
          id: 'sum',
          name: 'Sum',
          when: { always: true },
          then: [
            {
              action: 'setValue',
              target: 'raw',
              value: { ...subtotal, group: 'A' },
            },
            {
              action: 'setValue',
              target: 'separate',
              value: { ...a, footerId: 'other' },
            },
            {
              action: 'setValue',
              target: 'result',
              value: {
                formula: 'add',
                left: a,
                right: { ...a, group: 'B' },
                rounding: { decimals: 2 },
              },
            },
          ],
        },
        {
          id: 'check',
          name: 'Check',
          when: { ...a, operator: 'eq', value: -1 },
          then: [{ action: 'setRequired', target: 'flag', value: true }],
          else: [{ action: 'setRequired', target: 'flag', value: false }],
        },
      ],
    }
    const def: FooterDefinition = {
      field,
      aggregate: 'sum',
      groupBy: 'lines.*.kind',
      distributeRounding: true,
      roundingDistribution: target
        ? { method: 'designated', group: target }
        : undefined,
      totalRounding: { decimals: 2 },
      subtotalRounding: { decimals: 2 },
    }
    const engine = createRuleEngine({
      form,
      rules,
      footers: [
        def,
        {
          ...def,
          footerId: 'other',
          totalFilter: { mode: 'any', conditions: [] },
        },
      ],
    })
    engine.start()
    try {
      expect([raw.value, separate.value, result.value, flag.required]).toEqual([
        -1.005,
        -1.01,
        -2.01,
        !target,
      ])
      await lines.move(0, 1)
      expect([result.value, flag.required]).toEqual([-2.01, !target])
      await lines.remove(0)
      expect([result.value, flag.required]).toEqual([-1.01, false])
    } finally {
      engine.stop()
    }
  },
)

test('distinguishes the signed adjustment from raw, rounded and adjusted subtotals for fixed and current groups', async () => {
  const form = createForm()
  const lines = form.createArrayField({
    name: 'lines',
    value: [
      { kind: 'A', amount: 1.005 },
      { kind: 'B', amount: 1.005 },
    ],
  })
  const outputs = [
    'raw',
    'rounded',
    'adjusted',
    'delta',
    'opposite',
    'correction',
    'cents',
  ].map((name) => form.createField({ name }))
  const notes = [0, 1].map((i) =>
    form.createField({ name: 'note', basePath: 'lines.' + i }),
  )
  const current = { ...subtotal, footerId: 'paid' } as const
  const adjusted = { ...current, footerValue: 'adjusted', group: 'A' } as const
  const rounded = { ...adjusted, footerValue: 'rounded' } as const
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'modes',
        name: 'Modes',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'correction',
            value: { ...adjusted, footerValue: 'adjustment' },
          },
          {
            action: 'setValue',
            target: 'cents',
            value: {
              formula: 'multiply',
              left: { ...adjusted, footerValue: 'adjustment' },
              right: 100,
              rounding: { decimals: 0 },
            },
          },
          { action: 'setValue', target: 'adjusted', value: adjusted },
          { action: 'setValue', target: 'rounded', value: rounded },
          {
            action: 'setValue',
            target: 'raw',
            value: { ...adjusted, footerValue: 'raw' },
          },
          {
            action: 'setValue',
            target: 'delta',
            value: {
              formula: 'subtract',
              left: adjusted,
              right: rounded,
              rounding: { decimals: 2 },
            },
          },
          {
            action: 'setValue',
            target: 'opposite',
            value: {
              formula: 'subtract',
              left: rounded,
              right: adjusted,
              rounding: { decimals: 2 },
            },
          },
        ],
      },
      {
        id: 'changed',
        name: 'Changed',
        when: {
          all: [
            { ...current, footerValue: 'adjustment', operator: 'lt', value: 0 },
            {
              ...current,
              footerValue: 'adjusted',
              operator: 'lt',
              value: { ...current, footerValue: 'rounded' },
            },
          ],
        },
        then: [{ action: 'setRequired', target: 'lines.*.note', value: true }],
        else: [{ action: 'setRequired', target: 'lines.*.note', value: false }],
      },
    ],
  }
  const engine = createRuleEngine({
    form,
    rules,
    footers: [
      {
        field,
        footerId: 'paid',
        aggregate: 'sum',
        groupBy: 'lines.*.kind',
        distributeRounding: true,
        totalRounding: { decimals: 2 },
        subtotalRounding: { decimals: 2 },
      },
    ],
  })
  engine.start()
  try {
    expect(outputs.map((o) => o.value)).toEqual([
      1.005, 1.01, 1, -0.01, 0.01, -0.01, -1,
    ])
    expect(notes.map((n) => n.required)).toEqual([true, false])
    await lines.move(0, 1)
    expect(outputs.map((o) => o.value)).toEqual([
      1.005, 1.01, 1, -0.01, 0.01, -0.01, -1,
    ])
    await lines.remove(0)
    expect(outputs.map((o) => o.value)).toEqual([1.005, 1.01, 1.01, 0, 0, 0, 0])
    expect(form.query('lines.0.note').take().required).toBe(false)
    form.setValuesIn('lines.0.amount', 1.004)
    await lines.push({ kind: 'B', amount: 1.003 })
    expect(outputs.map((o) => o.value)).toEqual([
      1.004, 1, 1.01, 0.01, -0.01, 0.01, 1,
    ])
  } finally {
    engine.stop()
  }
})

test('isolates signed corrections by footer ID for derived totals, inactive distributions and missing definitions', () => {
  const form = createForm({
    values: { lines: [{ amount: 1.28 }, { kind: 'B', amount: 1.28 }] },
  })
  const ids = ['allocated', 'inactive', 'filtered', 'missing']
  const outputs = ids.map((name) => form.createField({ name }))
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'shares',
        name: 'Shares',
        when: { always: true },
        then: ids.map((footerId) => ({
          action: 'setValue',
          target: footerId,
          value: {
            ...subtotal,
            group: null,
            footerId,
            footerValue: 'adjustment' as const,
          },
        })),
      },
    ],
  }
  const definition: FooterDefinition = {
    field,
    aggregate: 'sum',
    groupBy: 'lines.*.kind',
    totalSource: 'roundedSubtotals',
    subtotalRounding: { decimals: 2 },
    totalRounding: { decimals: 1, mode: 'floor' },
    distributeRounding: true,
    roundingDistribution: { method: 'designated', group: null },
  }
  const engine = createRuleEngine({
    form,
    rules,
    footers: [
      { ...definition, footerId: 'allocated' },
      { ...definition, footerId: 'inactive', distributeRounding: false },
      {
        ...definition,
        footerId: 'filtered',
        totalSource: 'rows',
        totalFilter: { mode: 'any', conditions: [] },
      },
    ],
  })
  engine.start()
  try {
    expect(outputs.map((o) => o.value)).toEqual([-0.06, 0, 0, null])
    form.setValuesIn('lines.1.amount', 1.22)
    expect(outputs.map((o) => o.value)).toEqual([0, 0, 0, null])
  } finally {
    engine.stop()
  }
})
