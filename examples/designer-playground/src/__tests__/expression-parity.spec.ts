import { test, expect, vi } from 'vitest'
import {
  compileConnectorExpression,
  compileRuleCondition,
  compileRuleFormula,
  arithmetic,
  type Scalar,
} from '@formivue/shared/expressions'
import { createForm } from '@formivue/core'
import {
  createRuleEngine,
  type RuleDocument,
  type Condition,
  type Formula,
} from '@formivue/rules'
import {
  resolveConnectorBody,
  bodyComparisons,
  type ConnectorBodyNode,
} from '@formivue/connectors'

function runRule(
  when: Condition,
  value: Formula | boolean,
  values: Record<string, unknown>,
) {
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'calc',
        name: 'Calculation',
        when,
        then: [{ action: 'setValue', target: 'result', value }],
        else: [{ action: 'setValue', target: 'result', value: false }],
      },
    ],
  }
  const form = createForm({ values })
  try {
    const result = form.createField({ name: 'result' })
    createRuleEngine({ form, rules }).evaluate()
    return result.value
  } finally {
    form.onUnmount()
  }
}
const literal = (value: Scalar) => ({ kind: 'literal' as const, value })
test.each(arithmetic)('keeps rule and POST arithmetic aligned for %s', (op) => {
  const formula: Formula = {
    formula: op,
    left: { field: 'a' },
    right: { formula: 'subtract', left: { field: 'b' }, right: 2 },
  }
  const post: ConnectorBodyNode = {
    kind: 'formula',
    op,
    left: { kind: 'field', path: 'a' },
    right: {
      kind: 'formula',
      op: 'subtract',
      left: { kind: 'field', path: 'b' },
      right: literal(2),
    },
  }
  const rule = compileRuleFormula(formula)
  const body = compileConnectorExpression(post)
  for (const values of [
    { a: 5, b: 4 },
    { a: 0, b: 2 },
    { a: 1, b: 2 },
    { a: '5', b: 4 },
    { a: 3, b: null },
    { a: 1, b: undefined },
  ]) {
    const read = ({ path }) => values[path]
    const expected = runRule({ always: true }, formula, values)
    expect(rule.evaluate(read)).toBe(expected)
    const legacy = () =>
      resolveConnectorBody(
        { kind: 'json', value: post },
        (path) => values[path],
      )
    if (expected === null) {
      expect(legacy).toThrow()
      expect(() => body.evaluate(read)).toThrow()
    } else expect(body.evaluate(read)).toBe(legacy())
  }
})
test('nested rules preserve short-circuit, missing values and failed comparisons', () => {
  const condition: Condition = {
    all: [
      { not: { field: 'name', operator: 'empty', value: null } },
      {
        any: [
          { field: 'name', operator: 'contains', value: 'vip' },
          {
            field: 'amount',
            operator: 'gte',
            value: { formula: 'divide', left: 100, right: { field: 'rate' } },
          },
        ],
      },
      { field: 'active', operator: 'neq', value: false },
    ],
  }
  const program = compileRuleCondition(condition)
  for (const values of [
    {},
    { name: [] },
    { name: 'vip' },
    { name: 'vip', active: false },
    { name: 'staff', rate: 0, amount: 500 },
    { name: 'staff', rate: 2, amount: 50 },
    { name: 'staff', rate: 2, amount: '50' },
  ]) {
    expect(program.evaluate(({ path }) => values[path])).toBe(
      runRule(condition, true, values),
    )
  }
  const read = vi.fn(({ path }) => (path === 'rate' ? 0 : 'staff'))
  expect(program.evaluate(read)).toBe(false)
  expect(read.mock.calls.map(([r]) => r.path)).toEqual(['name', 'name', 'rate'])
})
test.each(bodyComparisons)(
  'compares scoped POST references with %s and caches reads',
  (op) => {
    const ref = { kind: 'field' as const, path: '$steps.order.value' }
    const source: ConnectorBodyNode = {
      kind: 'if',
      op,
      left: ref,
      right: literal(10),
      then: ref,
      else: { kind: 'field', path: '$context.fallback' },
    }
    const compiled = compileConnectorExpression(source)
    for (const amount of [5, 10, 20]) {
      const get = (path: string) => (path === '$steps.order.value' ? amount : 0)
      const read = vi.fn(({ scope, path }) => get('$' + scope + '.' + path))
      expect(compiled.evaluate(read)).toBe(
        resolveConnectorBody({ kind: 'json', value: source }, get),
      )
      expect(read.mock.calls.filter(([r]) => r.scope === 'steps')).toHaveLength(
        1,
      )
    }
  },
)
test('matches absent POST fields against null without evaluating the unused branch', () => {
  const source: ConnectorBodyNode = {
    kind: 'if',
    op: 'eq',
    left: { kind: 'field', path: 'optional' },
    right: literal(null),
    then: literal(false),
    else: { kind: 'field', path: 'absent' },
  }
  expect(compileConnectorExpression(source).evaluate()).toBe(
    resolveConnectorBody({ kind: 'json', value: source }, () => undefined),
  )
})
