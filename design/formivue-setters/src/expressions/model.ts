import {
  arithmetic,
  compileExpression,
  ExpressionError,
  parseExpression,
  type Expression,
  type ExpressionType,
  type ExpressionReader,
  type Reference,
  type Scalar,
} from '@formivue/shared/expressions'
import {
  createVariableCatalog,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'

export type Choice =
  | Exclude<Expression['kind'], 'literal'>
  | 'formula'
  | Exclude<ExpressionType, 'unknown'>
export function choice(node: Expression): Choice {
  if (node.kind === 'literal')
    return node.value === null ? 'null' : (typeof node.value as Choice)
  if (node.kind === 'binary' && arithmetic.some((op) => op === node.op))
    return 'formula'
  return node.kind
}

export function literal(type: ExpressionType): Expression {
  return {
    kind: 'literal',
    value:
      type === 'boolean'
        ? true
        : type === 'number'
          ? 0
          : type === 'null'
            ? null
            : '',
  }
}
export const reference = ({ scope, path }: VariableSource): Reference => ({
  kind: 'ref',
  scope,
  path,
})
export function seed(
  kind: Choice,
  expected: ExpressionType,
  source?: VariableSource,
): Expression {
  switch (kind) {
    case 'ref':
      return reference(source)
    case 'round':
      return { kind, value: literal('number'), mode: 'halfUp', decimals: 2 }
    case 'aggregate':
      return {
        kind,
        op: source.type === 'number' ? 'sum' : 'count',
        source: reference(source),
      }
    case 'formula':
      return {
        kind: 'binary',
        op: 'add',
        left: literal('number'),
        right: literal('number'),
      }
    case 'binary':
      return {
        kind: 'binary',
        op: 'eq',
        left: literal('string'),
        right: literal('string'),
      }
    case 'all':
    case 'any':
      return { kind, items: [seed('binary', 'boolean')] }
    case 'empty':
      return { kind, value: literal('string') }
    case 'not':
      return { kind, value: literal('boolean') }
    case 'if':
      return {
        kind,
        condition: seed('binary', 'boolean'),
        then: literal(expected),
        else: literal(expected),
      }
    default:
      return literal(kind)
  }
}
export function choices(expected: ExpressionType, hasSource: boolean) {
  const options: Choice[] = []
  if (hasSource) options.push('ref')
  if (expected === 'unknown' || expected === 'boolean')
    options.push('binary', 'all', 'any', 'not', 'empty', 'boolean')
  if (expected === 'unknown' || expected === 'number')
    options.push('formula', 'round', 'number')
  if (expected === 'unknown' || expected === 'string') options.push('string')
  if (expected === 'unknown' || expected === 'null') options.push('null')
  options.push('if')
  return options
}

export interface Preview {
  type?: ExpressionType
  value?: Scalar
  references: readonly Reference[]
  error?: ExpressionError
}
export function previewExpression(
  input: unknown,
  sources: readonly VariableSource[],
  read?: ExpressionReader,
  expectedType?: ExpressionType,
): Preview {
  const result: Preview = { references: [] }
  try {
    const compiled = compileExpression(input, {
      typeOf: createVariableCatalog(sources).typeOf,
      expectedType,
    })
    result.type = compiled.type
    result.references = compiled.references
    result.value = compiled.evaluate(read)
  } catch (error) {
    result.error =
      error instanceof ExpressionError
        ? error
        : new ExpressionError('missing', '')
  }
  return result
}

export function checkedTree(input: unknown) {
  try {
    return { tree: parseExpression(input) }
  } catch (error) {
    return {
      error:
        error instanceof ExpressionError
          ? error
          : new ExpressionError('shape', ''),
    }
  }
}
