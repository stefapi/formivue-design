import { validFooterReference, type FooterValueMode } from './footers'
import type { GroupKey } from '@formivue/shared'
import {
  Exact,
  round,
  toNumber,
  validRounding,
  type Rounding,
} from './rounding'
import {
  aggregateKinds,
  canAggregate,
  type Aggregate,
  type AggregateValue,
} from './aggregates'
import { isRulePath } from './paths'
import { canReadRulePath } from './rows'

export const operations = ['add', 'subtract', 'multiply', 'divide'] as const
export type Operation = (typeof operations)[number]
export const maxFormulaDepth = 16
type NumericAggregate = {
  [K in Aggregate]: (typeof aggregateKinds)[K] extends 'number' ? K : never
}[Aggregate]
export type Operand =
  | number
  | {
      field: string
      aggregate?: NumericAggregate
      footerId?: string
      footerValue?: FooterValueMode
      group?: GroupKey
      rounding?: Rounding
    }
  | Formula
export interface Formula {
  rounding?: Rounding
  formula: Operation
  left: Operand
  right: Operand
}

// Used on typed rule values. External documents must pass validation first.
export function isFormula(
  value: Operand | AggregateValue | string | boolean | null,
): value is Formula {
  return !!value && typeof value === 'object' && 'formula' in value
}

export function validCalculation(
  value: unknown,
  scope: string,
  target?: string,
): boolean {
  function valid(node: unknown, depth: number): boolean {
    if (typeof node === 'number') return Number.isFinite(node)
    if (!node || typeof node !== 'object' || Array.isArray(node)) return false
    const keys = Object.keys(node).filter(
      (k) =>
        k !== 'rounding' &&
        k !== 'group' &&
        k !== 'footerId' &&
        k !== 'footerValue',
    )
    if (
      'rounding' in node &&
      !validRounding(
        node.rounding,
        'formula' in node
          ? 'formula'
          : 'aggregate' in node
            ? node.aggregate
            : undefined,
      )
    )
      return false
    if ('formula' in node) {
      if ('group' in node || 'footerId' in node || 'footerValue' in node)
        return false
      return (
        depth < maxFormulaDepth &&
        keys.length === 3 &&
        keys.every((k) => ['formula', 'left', 'right'].includes(k)) &&
        operations.some((op) => op === node.formula) &&
        'left' in node &&
        'right' in node &&
        valid(node.left, depth + 1) &&
        valid(node.right, depth + 1)
      )
    }
    if (
      !keys.includes('field') ||
      !('field' in node) ||
      !isRulePath(node.field) ||
      node.field === target
    )
      return false
    if (
      !validFooterReference(
        node.field,
        scope,
        'aggregate' in node ? node.aggregate : undefined,
        'group' in node ? node.group : undefined,
        'footerId' in node ? node.footerId : undefined,
        'footerValue' in node ? node.footerValue : undefined,
      )
    )
      return false
    return 'aggregate' in node
      ? keys.length === 2 &&
          keys.includes('aggregate') &&
          canAggregate(scope, node.field, node.aggregate) &&
          aggregateKinds[node.aggregate] === 'number'
      : keys.length === 1 && canReadRulePath(scope, node.field)
  }
  return (
    !!value &&
    typeof value === 'object' &&
    ('formula' in value ||
      ('aggregate' in value &&
        (value.aggregate === 'footerTotal' ||
          value.aggregate === 'footerSubtotal'))) &&
    valid(value, 0)
  )
}

const decimalOperations = {
  add: 'plus',
  subtract: 'minus',
  multiply: 'times',
  divide: 'div',
} as const
interface Source {
  field: string
  aggregate?: Aggregate
  footerId?: string
  footerValue?: FooterValueMode
  group?: GroupKey
  rounding?: Rounding
}
export type Reader = (source: Source, precise?: boolean) => unknown

export function readValue(read: Reader, source: Source) {
  const { rounding } = source
  const value = read(source, !!rounding)
  if (!rounding || value == null) return value
  return Exact.isDecimal(value) || typeof value === 'number'
    ? toNumber(round(new Exact(value), rounding))
    : null
}

export function calculate(formula: Formula, read: Reader): number | null {
  // An explicit rounding boundary evaluates its whole subtree in decimal
  // arithmetic. Nested boundaries apply before their parent operation.
  function decimal(node: Operand): InstanceType<typeof Exact> | null {
    if (typeof node === 'number') return new Exact(node)
    if ('field' in node) {
      const value = read(node, true)
      if (
        !Exact.isDecimal(value) &&
        !(typeof value === 'number' && Number.isFinite(value))
      )
        return null
      return round(new Exact(value), node.rounding)
    }
    const a = decimal(node.left),
      b = decimal(node.right)
    if (a === null || b === null || (node.formula === 'divide' && b.isZero()))
      return null
    const result = a[decimalOperations[node.formula]](b)
    return result.isFinite() ? round(result, node.rounding) : null
  }
  function evaluate(node: Operand): number | null {
    if (typeof node === 'number') return node
    if ('field' in node) {
      const value = readValue(read, node)
      return typeof value === 'number' && Number.isFinite(value) ? value : null
    }
    if (node.rounding) {
      const result = decimal(node)
      return result === null ? null : toNumber(result)
    }
    const a = evaluate(node.left)
    const b = evaluate(node.right)
    if (a === null || b === null) return null
    let result: number
    switch (node.formula) {
      case 'add':
        result = a + b
        break
      case 'subtract':
        result = a - b
        break
      case 'multiply':
        result = a * b
        break
      case 'divide':
        if (b === 0) return null
        result = a / b
        break
    }
    return Number.isFinite(result) ? result : null
  }
  return evaluate(formula)
}
