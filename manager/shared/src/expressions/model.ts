import type { NumberAggregate } from '../number-summary'
import { footerRoundingModes } from '../number-summary'
export const roundingModes = footerRoundingModes
export type RoundingMode = (typeof roundingModes)[number]
export const maxDecimals = 15
export type Scalar = string | number | boolean | null
export type ExpressionType =
  'string' | 'number' | 'boolean' | 'null' | 'unknown'
export const arithmetic = ['add', 'subtract', 'multiply', 'divide'] as const
export type Arithmetic = (typeof arithmetic)[number]
export const comparisons = [
  'eq',
  'neq',
  'gt',
  'gte',
  'lt',
  'lte',
  'contains',
] as const
export type Comparison = (typeof comparisons)[number]
export const scopes = [
  'field',
  'row',
  'self',
  'dependency',
  'context',
  'steps',
  'results',
  'event',
  'error',
] as const
export interface Reference {
  readonly kind: 'ref'
  readonly scope: (typeof scopes)[number]
  readonly path: string
}
export type Expression =
  | { kind: 'literal'; value: Scalar }
  | Reference
  | { kind: 'aggregate'; op: NumberAggregate; source: Reference }
  | {
      kind: 'round'
      stage?: 'row' | 'final'
      decimals: number
      mode: RoundingMode
      value: Expression
    }
  | {
      kind: 'binary'
      op: Arithmetic | Comparison
      left: Expression
      right: Expression
    }
  | { kind: 'not' | 'empty'; value: Expression }
  | { kind: 'all' | 'any'; items: Expression[] }
  | { kind: 'if'; condition: Expression; then: Expression; else: Expression }

export type ExpressionIssue =
  | 'shape'
  | 'operator'
  | 'reference'
  | 'type'
  | 'missing'
  | 'division-by-zero'
  | 'non-finite'
  | 'depth'
  | 'nodes'
  | 'steps'
  | 'unsupported'
export class ExpressionError extends Error {
  constructor(
    readonly code: ExpressionIssue,
    readonly path: string,
  ) {
    super('Expression ' + code + ' at ' + (path || '/'))
    this.name = 'ExpressionError'
  }
}
export function check(
  ok: unknown,
  code: ExpressionIssue,
  path: string,
): asserts ok {
  if (!ok) throw new ExpressionError(code, path)
}

export function scalarType(value: unknown): ExpressionType {
  if (value === null) return 'null'
  if (typeof value === 'string') return 'string'
  if (typeof value === 'boolean') return 'boolean'
  if (Number.isFinite(value)) return 'number'
  return 'unknown'
}

// Unrounded arithmetic keeps the native number semantics.
export function numericResult(
  op: Arithmetic,
  a: number | null,
  b: number | null,
): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  const result =
    op === 'add'
      ? a + b
      : op === 'subtract'
        ? a - b
        : op === 'multiply'
          ? a * b
          : op === 'divide'
            ? a / b
            : NaN
  return Number.isFinite(result) ? result : null
}

export const expressionLimits = /* @__PURE__ */ Object.freeze({
  depth: 32,
  nodes: 10000,
  steps: 10000,
} as const)
export type ExpressionReader = (reference: Reference) => unknown
export interface ExpressionOptions {
  /** An omitted catalog defers reference typing to evaluation. An absent entry rejects the reference. */
  typeOf?: (reference: Reference) => ExpressionType | undefined
  maxSteps?: number
}
export const keyOf = (ref: Reference) => ref.scope + ':' + ref.path
export interface CompiledExpression<T extends Scalar = Scalar> {
  readonly type: ExpressionType
  readonly references: readonly Reference[]
  evaluate(read?: ExpressionReader): T
}
