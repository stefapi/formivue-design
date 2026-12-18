import { createForm } from '@formivue/core'
import { expect, test, vi } from 'vitest'
import { createRuleEngine, type RuleDocument, type RuleTrace } from '../index'

test('traces actual reads, skipped predicates, priority conflicts and effects without re-evaluating operators', () => {
  const form = createForm({ values: { qty: 2, price: 3, total: 1 } })
  const total = form.createField({ name: 'total' })
  const skipped = vi.fn(() => true)
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'low',
        name: 'Low',
        when: {
          all: [
            { field: 'qty', operator: 'gt', value: 5 },
            { field: 'price', operator: 'probe', value: null },
          ],
        },
        then: [{ action: 'setValue', target: 'total', value: 25 }],
        else: [{ action: 'setValue', target: 'total', value: 0 }],
      },
      {
        id: 'high',
        name: 'High',
        priority: 10,
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'total',
            value: {
              formula: 'multiply',
              left: { field: 'qty' },
              right: { field: 'price' },
            },
          },
          { action: 'setRequired', target: 'absent', value: true },
        ],
      },
      {
        id: 'off',
        name: 'Off',
        enabled: false,
        when: { always: true },
        then: [{ action: 'setValue', target: 'total', value: 2 }],
      },
    ],
  }
  const traces: RuleTrace[] = []
  const engine = createRuleEngine({
    form,
    rules,
    onTrace: (trace) => traces.push(trace),
    extensions: [{ operators: { probe: { kind: 'none', test: skipped } } }],
  })
  engine.start()
  try {
    expect(total.value).toBe(6)
    expect(skipped).not.toHaveBeenCalled()
    const [high, low, off] = traces[0].evaluations
    expect(high.reads).toMatchObject([
      { field: 'qty', value: 2 },
      { field: 'price', value: 3 },
    ])
    expect(high.actions).toMatchObject([
      { status: 'applied', before: 1, after: 6, value: 6 },
      { status: 'missing' },
    ])
    expect(low.conditions).toMatchObject([
      { operator: 'all', result: false },
      { field: 'qty', actual: 2, expected: 5, result: false },
      { operator: 'probe', skipped: true },
    ])
    expect(low.status).toBe('unmatched')
    expect(low.actions[0]).toMatchObject({
      status: 'overridden',
      winner: 'high',
    })
    expect(off.status).toBe('disabled')
    form.setValuesIn('qty', 9)
    expect(total.value).toBe(27)
    expect(high.reads[0].value).toBe(2)
    expect(traces.some((trace) => trace.trigger === 'values')).toBe(true)
  } finally {
    engine.stop()
  }
})

test('row traces follow current indices and report empty lists', async () => {
  const form = createForm()
  const rows = form.createArrayField({
    name: 'items',
    value: [{ x: 1 }, { x: 2 }],
  })
  const traces: RuleTrace[] = []
  const engine = createRuleEngine({
    form,
    onTrace: (t) => traces.push(t),
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'r',
          name: 'Row',
          when: { field: 'items.*.x', operator: 'gt', value: 1 },
          then: [
            { target: 'items.*.note', action: 'setRequired', value: true },
          ],
        },
      ],
    },
  })
  engine.start()
  try {
    expect(traces[0].evaluations.map((e) => e.row)).toEqual([
      'items.0',
      'items.1',
    ])
    await rows.move(1, 0)
    expect(traces.at(-1).evaluations[0]).toMatchObject({
      row: 'items.0',
      status: 'matched',
      reads: [{ field: 'items.0.x', value: 2 }],
      actions: [{ target: 'items.0.note' }],
    })
    await rows.remove(1)
    await rows.remove(0)
    expect(traces.at(-1).evaluations[0].status).toBe('empty')
  } finally {
    engine.stop()
  }
})

test('diagnostic failures do not interrupt the engine, and action errors are traced', () => {
  const form = createForm()
  form.createField({ name: 'out' })
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'one',
        name: 'One',
        when: { always: true },
        then: [{ target: 'out', action: 'setValue', value: 2 }],
      },
    ],
  }
  const engine = createRuleEngine({
    form,
    rules,
    onTrace() {
      throw new Error('listener')
    },
  })
  engine.evaluate()
  expect(form.values.out).toBe(2)
  rules.rules[0].then[0].action = 'fail'
  const trace = vi.fn()
  const onError = vi.fn()
  createRuleEngine({
    form,
    rules,
    onTrace: trace,
    onError,
    extensions: [
      {
        actions: {
          fail: {
            kind: 'literal',
            apply() {
              throw new Error('failed action')
            },
          },
        },
      },
    ],
  }).start()
  expect(onError).toHaveBeenCalledOnce()
  expect(trace.mock.calls[0][0]).toMatchObject({
    error: 'Error: failed action',
    evaluations: [{ actions: [{ status: 'failed' }] }],
  })
})
