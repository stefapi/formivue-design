import { expect, test, vi } from 'vitest'
import {
  compileExpression,
  compileRuleFormula,
  compileRuleCondition,
  compileConnectorExpression,
  ExpressionError,
  expressionLimits,
  type Expression,
  type Scalar,
} from '@formivue/shared/expressions'

const literal = (value: Scalar) => ({ kind: 'literal' as const, value })
const amount = { kind: 'ref', scope: 'field', path: 'amount' } as const
const threshold: Expression = {
  kind: 'binary',
  op: 'gte',
  left: amount,
  right: literal(500),
}

test('compiles a detached expression with a unique, scoped dependency catalog', () => {
  const delta = { kind: 'ref', scope: 'row', path: 'amount' } as const
  const source: Expression = {
    kind: 'if',
    condition: threshold,
    then: { kind: 'binary', op: 'subtract', left: amount, right: delta },
    else: literal(0),
  }
  const input = JSON.parse(JSON.stringify(source))
  const typeOf = vi.fn(() => 'number' as const)
  const compiled = compileExpression(input, { typeOf })
  expect(compiled.type).toBe('number')
  expect(compiled.references).toEqual([amount, delta])
  expect(typeOf).toHaveBeenCalledTimes(2)
  input.condition.left.path = 'changed'
  input.else.value = 100
  expect(
    compiled.evaluate(({ scope, path }) =>
      path === 'amount' ? (scope === 'row' ? 50 : 720) : 0,
    ),
  ).toBe(670)
  const read = vi.fn(() => 499)
  expect(compiled.evaluate(read)).toBe(0)
  expect(read).toHaveBeenCalledTimes(1)
  expect(Object.isFrozen(compiled.references[0])).toBe(true)
})
test.each([false, 0, '', '{{danger()}}', null])(
  'keeps literal %j inert',
  (value) => {
    const compiled = compileExpression(literal(value))
    expect(compiled.evaluate()).toBe(value)
    expect(compiled.type).toBe(value === null ? 'null' : typeof value)
  },
)
test('checks both branches statically, even behind a constant guard', () => {
  const unknown = {
    kind: 'if',
    condition: literal(true),
    then: literal(1),
    else: threshold,
  }
  expect(() => compileExpression(unknown, { typeOf: () => undefined })).toThrow(
    expect.objectContaining({ code: 'reference', path: '/else/left' }),
  )
  expect(() => compileExpression(unknown, { typeOf: () => 'string' })).toThrow(
    expect.objectContaining({ code: 'type', path: '/else/left' }),
  )
  expect(() =>
    compileExpression({ ...unknown, else: { kind: 'run', code: 'noop()' } }),
  ).toThrow(expect.objectContaining({ path: '/else' }))
  expect(() =>
    compileExpression(threshold, { typeOf: () => 'number' }).evaluate(
      () => '3',
    ),
  ).toThrow(expect.objectContaining({ code: 'type', path: '/left' }))
})
test('no implicit conversions or non-finite numeric results', () => {
  expect(() => compileExpression(amount).evaluate()).toThrow(
    expect.objectContaining({ code: 'missing' }),
  )
  expect(() => compileExpression(threshold).evaluate(() => '500')).toThrow(
    ExpressionError,
  )
  expect(() => compileExpression({ kind: 'not', value: literal(1) })).toThrow(
    ExpressionError,
  )
  expect(() =>
    compileExpression({
      kind: 'binary',
      op: 'divide',
      left: literal(1),
      right: literal(0),
    }).evaluate(),
  ).toThrow(expect.objectContaining({ code: 'division-by-zero' }))
  expect(() =>
    compileExpression({
      kind: 'binary',
      op: 'multiply',
      left: literal(2),
      right: literal(Number.MAX_VALUE),
    }).evaluate(),
  ).toThrow(expect.objectContaining({ code: 'non-finite' }))
})
test('all, any, not and empty short-circuit within the evaluation budget', () => {
  const read = vi.fn()
  const expr = {
    kind: 'all',
    items: [
      { kind: 'not', value: literal(false) },
      { kind: 'any', items: [literal(true), threshold] },
    ],
  }
  expect(compileExpression(expr, { maxSteps: 5 }).evaluate(read)).toBe(true)
  expect(read).not.toHaveBeenCalled()
  expect(() => compileExpression(expr, { maxSteps: 4 }).evaluate(read)).toThrow(
    expect.objectContaining({ code: 'steps', path: '/items/1/items/0' }),
  )
  const empty = compileExpression({ kind: 'empty', value: amount })
  for (const value of [undefined, null, [], ''])
    expect(empty.evaluate(() => value)).toBe(true)
  for (const value of [false, 0, ' ', [1]])
    expect(empty.evaluate(() => value)).toBe(false)
})
test.each([
  null,
  [],
  literal(Infinity),
  literal(NaN),
  { ...amount, run: 'alert()' },
  { ...amount, path: 'x.__proto__.p' },
  { ...amount, path: 'a..b' },
  { ...amount, scope: 'window' },
  { kind: 'any', items: [] },
  { kind: 'all', items: new Array(1) },
  { kind: 'binary', op: 'eval', left: literal(0), right: literal(1) },
  Object.create({ kind: 'literal', value: 1 }),
])('rejects malformed or unsupported data %#', (value) => {
  expect(() => compileExpression(value)).toThrow(ExpressionError)
})
test('rejects accessors, cycles, and oversized inputs before reading values', () => {
  const getter = vi.fn()
  expect(() =>
    compileExpression(Object.defineProperty({}, 'kind', { get: getter })),
  ).toThrow(ExpressionError)
  expect(getter).not.toHaveBeenCalled()
  const cycle: Record<string, unknown> = { kind: 'not' }
  cycle.value = cycle
  expect(() => compileExpression(cycle)).toThrow(
    expect.objectContaining({ code: 'depth' }),
  )
  expect(() =>
    compileExpression({
      kind: 'any',
      items: Array(expressionLimits.nodes).fill(literal(true)),
    }),
  ).toThrow(expect.objectContaining({ code: 'nodes' }))
  expect(() => compileExpression(amount, { maxSteps: Infinity })).toThrow(
    ExpressionError,
  )
})
test('adapters reject unsupported domain features rather than dropping them', () => {
  expect(() =>
    compileRuleFormula({
      formula: 'add',
      left: 1,
      right: 2,
      rounding: { decimals: 2 },
    }),
  ).toThrow(ExpressionError)
  expect(() =>
    compileRuleCondition({
      field: 'a',
      aggregate: 'sum',
      operator: 'eq',
      value: 0,
    }),
  ).toThrow(ExpressionError)
  expect(() =>
    compileRuleCondition({ field: 'a', operator: 'custom', value: 0 }),
  ).toThrow(ExpressionError)
  expect(() =>
    compileConnectorExpression({
      kind: 'if',
      op: 'eq',
      left: literal(0),
      right: literal(0),
      then: literal(1),
    }),
  ).toThrow(ExpressionError)
  expect(() =>
    compileConnectorExpression({ kind: 'field', path: '$steps.step.raw' }),
  ).toThrow(ExpressionError)
})

test('checks operand types through conditional branches and the formula nesting boundary', () => {
  const mixed = {
    kind: 'if',
    condition: literal(true),
    then: literal(2),
    else: literal('wrong'),
  }
  expect(() =>
    compileExpression({
      kind: 'binary',
      op: 'add',
      left: mixed,
      right: literal(1),
    }),
  ).toThrow(expect.objectContaining({ code: 'type', path: '/left/else' }))
  let value: unknown = 1
  for (let i = 0; i < 16; i++) value = { formula: 'add', left: value, right: 1 }
  expect(compileRuleFormula(value).evaluate()).toBe(17)
  expect(() =>
    compileRuleFormula({ formula: 'add', left: value, right: 1 }),
  ).toThrow(expect.objectContaining({ code: 'depth' }))
})

test('validates the requested result type in every branch and on dynamic values', () => {
  const mixed = {
    kind: 'if',
    condition: literal(true),
    then: literal(0),
    else: literal(''),
  }
  expect(() => compileExpression(mixed, { expectedType: 'number' })).toThrow(
    /type at \/else/,
  )
  const dynamic = compileExpression(amount, { expectedType: 'number' })
  expect(dynamic.evaluate(() => 0)).toBe(0)
  expect(() => dynamic.evaluate(() => false)).toThrow(/type/)
  expect(compileExpression(mixed, { expectedType: 'unknown' }).evaluate()).toBe(
    0,
  )
})

test('aggregates columns, counts missing cells and bounds projection work', () => {
  const source = { ...amount, path: 'orders.*.lines.*.price' }
  const expression = { kind: 'aggregate', op: 'sum', source }
  for (const [op, expected] of Object.entries({
    sum: 7,
    average: 3.5,
    count: 5,
    min: 2,
    max: 5,
  })) {
    const compiled = compileExpression({ ...expression, op })
    expect(compiled.references).toEqual([source])
    expect(compiled.evaluate(() => [2, null, undefined, '4', 5])).toBe(expected)
  }
  expect(compileExpression(expression).evaluate(() => [])).toBe(0)
  expect(() =>
    compileExpression(expression, { maxSteps: 2 }).evaluate(() => [1, 2]),
  ).toThrow('steps')
  for (const path of [
    'orders.*',
    '*.price',
    'orders.*.constructor',
    'orders.*.*.price',
    'amount',
  ])
    expect(() =>
      compileExpression({ ...expression, source: { ...source, path } }),
    ).toThrow()
  expect(() => compileExpression(source)).toThrow()
  expect(() =>
    compileExpression(expression, { typeOf: () => 'string' }),
  ).toThrow()
  expect(() =>
    compileExpression(
      { ...expression, op: 'count' },
      { typeOf: () => 'string' },
    ),
  ).not.toThrow()
})

test('applies decimal rounding at the selected boundary, including signed ties', () => {
  const value = {
    kind: 'aggregate',
    op: 'sum',
    source: { ...amount, path: 'lines.*.price' },
  }
  const rounded = { kind: 'round', mode: 'halfUp', decimals: 2, value }
  for (const [mode, expected] of Object.entries({
    halfUp: -1.01,
    halfEven: -1,
    floor: -1.01,
    ceil: -1,
    trunc: -1,
  })) {
    expect(
      compileExpression({ ...rounded, mode }).evaluate(() => [-1, -0.005]),
    ).toBe(expected)
  }
  expect(
    compileExpression({
      ...rounded,
      value: {
        kind: 'binary',
        op: 'multiply',
        left: literal(1.005),
        right: literal(3),
      },
    }).evaluate(),
  ).toBe(3.02)
  expect(
    compileExpression({
      ...rounded,
      value: { ...value, op: 'average' },
    }).evaluate(() => [1.01, 1]),
  ).toBe(1.01)
  expect(compileExpression(rounded).evaluate(() => [1.005, 1.005])).toBe(2.01)
  expect(
    compileExpression({ ...rounded, stage: 'row' }).evaluate(() => [
      1.005, 1.005,
    ]),
  ).toBe(2.02)
  expect(() =>
    compileExpression({ ...rounded, stage: 'row', value: literal(1) }),
  ).toThrow()
  for (const decimals of [-1, 16, 2.1])
    expect(() => compileExpression({ ...rounded, decimals })).toThrow()
  expect(() => compileExpression({ ...rounded, mode: 'unknown' })).toThrow()
})
