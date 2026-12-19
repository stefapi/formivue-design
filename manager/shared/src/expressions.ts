export {
  roundingModes,
  maxDecimals,
  type RoundingMode,
} from './expressions/model'
export { numberAggregates, type NumberAggregate } from './number-summary'
import { evaluate } from './expressions/evaluate'
import { decode, type Dialect } from './expressions/decode'
import {
  arithmetic,
  check,
  expressionLimits,
  keyOf,
  scalarType,
  type Expression,
  type ExpressionOptions,
  type ExpressionType,
  type CompiledExpression,
  type Reference,
} from './expressions/model'
export {
  arithmetic,
  comparisons,
  scopes,
  expressionLimits,
  ExpressionError,
  numericResult,
  type Arithmetic,
  type Comparison,
  type Expression,
  type Reference,
  type Scalar,
  type ExpressionType,
  type ExpressionOptions,
  type ExpressionReader,
  type ExpressionIssue,
  type CompiledExpression,
} from './expressions/model'

function parseTree(input: unknown, dialect: Dialect): Expression {
  let remaining: number = expressionLimits.nodes
  function parse(
    value: unknown,
    format: Dialect,
    path: string,
    depth: number,
    formulaDepth = 0,
  ): Expression {
    check(depth <= expressionLimits.depth, 'depth', path)
    if (format === 'formula') check(formulaDepth <= 16, 'depth', path)
    if (format === 'rule') check(depth < 32, 'depth', path)
    check(--remaining >= 0, 'nodes', path)
    return decode(value, format, path, remaining, (v, key, d = format) =>
      parse(
        v,
        d,
        path + '/' + key,
        depth + 1,
        format === 'formula' ? formulaDepth + 1 : 0,
      ),
    )
  }
  return parse(input, dialect, '', 0)
}

/** Detach and validate a native draft before rendering it. Type checks happen at compilation. */
export function parseExpression(input: unknown): Expression {
  return parseTree(input, 'native')
}

function compile(
  input: unknown,
  dialect: Dialect,
  options: ExpressionOptions,
  expected?: ExpressionType,
): CompiledExpression {
  const limit = options.maxSteps ?? expressionLimits.steps
  check(
    Number.isInteger(limit) && limit > 0 && limit <= expressionLimits.steps,
    'steps',
    '',
  )
  const root = parseTree(input, dialect)
  if (dialect === 'formula') check(root.kind === 'binary', 'shape', '')
  const refs = new Map<string, Reference>()
  const types = new Map<string, ExpressionType>()
  // Check all branches before the first data read, including short-circuited ones.
  function infer(
    node: Expression,
    path: string,
    expected?: ExpressionType,
  ): ExpressionType {
    const type = inferNode(node, path, expected)
    check(!expected || type === 'unknown' || type === expected, 'type', path)
    return type
  }
  function inferNode(
    node: Expression,
    path: string,
    required?: ExpressionType,
  ): ExpressionType {
    switch (node.kind) {
      case 'literal':
        return scalarType(node.value)
      case 'ref': {
        const key = keyOf(node)
        Object.freeze(node)
        if (!refs.has(key)) {
          refs.set(key, node)
          const type = options.typeOf ? options.typeOf(node) : 'unknown'
          check(
            ['unknown', 'boolean', 'number', 'string', 'null'].includes(type),
            'reference',
            path,
          )
          types.set(key, type)
        }
        return types.get(key)
      }
      case 'aggregate':
        infer(
          node.source,
          path + '/source',
          node.op === 'count' ? undefined : 'number',
        )
        return 'number'
      case 'round':
        infer(node.value, path + '/value', 'number')
        return 'number'
      case 'not':
      case 'empty':
        infer(
          node.value,
          path + '/value',
          node.kind === 'not' ? 'boolean' : undefined,
        )
        return 'boolean'
      case 'all':
      case 'any':
        node.items.forEach((v, i) => infer(v, path + '/items/' + i, 'boolean'))
        return 'boolean'
      case 'binary': {
        const { op } = node
        const expected =
          op === 'eq' || op === 'neq'
            ? undefined
            : op === 'contains'
              ? 'string'
              : 'number'
        infer(node.left, path + '/left', expected)
        infer(node.right, path + '/right', expected)
        return arithmetic.some((k) => k === op) ? 'number' : 'boolean'
      }
      case 'if': {
        infer(node.condition, path + '/condition', 'boolean')
        const yes = infer(node.then, path + '/then', required)
        const no = infer(node.else, path + '/else', required)
        return yes === no ? yes : 'unknown'
      }
    }
  }
  const type = infer(root, '', dialect === 'formula' ? 'number' : expected)
  return {
    type,
    references: Object.freeze([...refs.values()]),
    evaluate(read = () => undefined) {
      const value = evaluate(root, dialect, limit, types, read)
      check(!expected || expected === scalarType(value), 'type', '')
      return value
    },
  }
}

export function compileExpression(
  input: unknown,
  options: ExpressionOptions & { expectedType?: ExpressionType } = {},
) {
  return compile(
    input,
    'native',
    options,
    options.expectedType === 'unknown' ? undefined : options.expectedType,
  )
}
export function compileRuleFormula(
  input: unknown,
  options: ExpressionOptions = {},
) {
  return compile(input, 'formula', options) as CompiledExpression<number | null>
}
export function compileRuleCondition(
  input: unknown,
  options: ExpressionOptions = {},
) {
  return compile(input, 'rule', options) as CompiledExpression<boolean>
}
export function compileConnectorExpression(
  input: unknown,
  options: ExpressionOptions = {},
) {
  return compile(input, 'body', options)
}
