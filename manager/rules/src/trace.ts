import { isDataField, type GeneralField } from '@formivue/core'
import { Exact } from './rounding'
import type { Aggregate, FooterValueMode, Literal, Rule } from './index'

export interface ConditionTrace {
  depth: number
  operator: string
  field?: string
  actual?: Literal
  expected?: Literal
  result?: boolean
  skipped?: boolean
}

export interface RuleRead {
  field: string
  aggregate?: Aggregate
  footerId?: string
  footerValue?: FooterValueMode
  group?: Literal
  value: Literal | undefined
}

export interface ActionTrace {
  target: string
  action: string
  status:
    'pending' | 'planned' | 'applied' | 'overridden' | 'missing' | 'failed'
  value?: Literal
  before?: Literal
  after?: Literal
  winner?: string
}

export interface RuleEvaluation {
  id: string
  name: string
  priority: number
  row?: string
  status: 'matched' | 'unmatched' | 'disabled' | 'empty' | 'failed'
  conditions: ConditionTrace[]
  reads: RuleRead[]
  actions: ActionTrace[]
}

export interface RuleTrace {
  trigger: 'start' | 'manual' | 'values' | 'field' | 'cascade'
  pass: number
  initializedPath?: string
  evaluations: RuleEvaluation[]
  error?: string
}

export function evaluation(
  rule: Rule,
  status: RuleEvaluation['status'],
  row?: string,
): RuleEvaluation {
  return {
    id: rule.id,
    name: rule.name,
    priority: rule.priority ?? 0,
    row,
    status,
    conditions: [],
    reads: [],
    actions: [],
  }
}

// Never retain live form objects in the history or invoke their serializers.
export function traceValue(value: unknown): Literal | undefined {
  if (value === undefined || value === null) return value as null | undefined
  if (
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    typeof value === 'number'
  )
    return value
  if (Exact.isDecimal(value)) return value.toString()
  return Array.isArray(value) ? '[' + value.length + ']' : '[…]'
}

export function actionState(field: GeneralField, action: string) {
  switch (action) {
    case 'setVisible':
      return !field.hidden
    case 'setReadOnly':
      return field.readOnly
    case 'setRequired':
      return isDataField(field) ? field.required : undefined
    case 'setValue':
      return isDataField(field) ? traceValue(field.value) : undefined
  }
}
