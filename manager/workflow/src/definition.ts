import {
  createConditionOperators,
  isRulePath,
  type Literal,
} from '@formivue/rules/conditions'

const operators = createConditionOperators()
export const workflowOperators = [
  'eq',
  'neq',
  'gt',
  'gte',
  'lt',
  'lte',
  'contains',
  'empty',
] as const
export interface WorkflowCondition {
  field: string
  operator: (typeof workflowOperators)[number]
  value: Literal
}
export interface AutomaticStep {
  id: string
  name: string
  kind: 'rule' | 'connector'
  ref: string
  role?: never
  when?: never
}
export type WorkflowStep = ApprovalStep | AutomaticStep
export type AutomaticOutcome = 'success' | 'failure'
export interface WorkflowExecution {
  requester: string
  workflow: string
  stepId: string
  steps: Record<
    string,
    {
      status: AutomaticOutcome | WorkflowDecision
      actor?: string
      value?: unknown
    }
  >
  /** Publish a JSON result only if this execution succeeds. */
  publish: (value: unknown) => void
}
export type WorkflowExecutor = (
  step: AutomaticStep,
  values: Record<string, unknown>,
  signal: AbortSignal,
  execution?: WorkflowExecution,
) => Record<string, unknown> | Promise<Record<string, unknown>>
export interface ApprovalStep {
  kind?: never
  id: string
  name: string
  role: string
  when?: WorkflowCondition
}
export interface SequentialWorkflow {
  version: '1.0'
  name: string
  steps: ApprovalStep[]
}
export interface WorkflowTransition {
  /** null is the submission point. */
  from: string | null
  on: 'submit' | WorkflowDecision | AutomaticOutcome
  to: string
  when?: WorkflowCondition
  limit?: number
}
export interface WorkflowGraph {
  version: '2.0'
  name: string
  steps: WorkflowStep[]
  transitions: WorkflowTransition[]
}
export type WorkflowDocument = SequentialWorkflow | WorkflowGraph
export interface WorkflowActor {
  id: string
  roles: readonly string[]
}
export type WorkflowDecision = 'approve' | 'reject' | 'return'
export type WorkflowStatus =
  | 'automatic'
  | 'failed'
  | 'draft'
  | 'pending'
  | 'returned'
  | 'approved'
  | 'rejected'
export interface WorkflowEvent {
  action: 'submit' | WorkflowDecision | AutomaticOutcome
  matches?: boolean[]
  actor: string
  stepId?: string
  comment?: string
}
export interface WorkflowState {
  status: WorkflowStatus
  current?: WorkflowStep
  route: string[]
  history: WorkflowEvent[]
}

export function record(
  value: unknown,
  keys: string[],
): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value)) &&
    Object.keys(value).every((key) => keys.includes(key))
  )
}
export function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
function scalar(value: unknown): value is Literal {
  return (
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'string' ||
    Number.isFinite(value)
  )
}
export function validCondition(value: unknown) {
  if (
    !record(value, ['field', 'operator', 'value']) ||
    !isRulePath(value.field) ||
    value.field.includes('*') ||
    !workflowOperators.some((op) => op === value.operator) ||
    !scalar(value.value)
  )
    return false
  const kind = operators.get(String(value.operator)).kind
  return (
    kind === 'literal' ||
    (kind === 'none' ? value.value === null : typeof value.value === kind)
  )
}

export function validateSequential(
  input: unknown,
): asserts input is SequentialWorkflow {
  if (
    !record(input, ['version', 'name', 'steps']) ||
    input.version !== '1.0' ||
    !text(input.name) ||
    !Array.isArray(input.steps)
  )
    throw new Error('Invalid workflow definition')
  const ids = new Set<string>()
  let required = false
  for (const step of input.steps) {
    if (
      !record(step, ['id', 'name', 'role', 'when']) ||
      !text(step.id) ||
      ids.has(step.id) ||
      !text(step.name) ||
      !text(step.role) ||
      ('when' in step && !validCondition(step.when))
    )
      throw new Error('Invalid approval step ' + (ids.size + 1))
    ids.add(step.id)
    if (!('when' in step)) required = true
  }
  if (!required)
    throw new Error('At least one unconditional approval is required')
}

export function applies(condition: WorkflowCondition, values: object) {
  let actual: unknown = values
  for (const segment of condition.field.split('.')) {
    if (
      !actual ||
      typeof actual !== 'object' ||
      !Object.prototype.hasOwnProperty.call(actual, segment)
    ) {
      actual = undefined
      break
    }
    actual = actual[segment]
  }
  const op = operators.get(condition.operator)
  // Missing or malformed data must not silently skip a required review.
  if (
    op.kind !== 'none' &&
    (!scalar(actual) || (op.kind !== 'literal' && typeof actual !== op.kind))
  )
    throw new Error('Invalid workflow input: ' + condition.field)
  return op.test(actual, condition.value)
}
