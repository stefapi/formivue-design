import { createRuleRegistry, isRulePath, type Literal } from '@formivue/rules'

const { operators } = createRuleRegistry()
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
export interface ApprovalStep {
  id: string
  name: string
  role: string
  when?: WorkflowCondition
}
export interface WorkflowDocument {
  version: '1.0'
  name: string
  steps: ApprovalStep[]
}
export interface WorkflowActor {
  id: string
  roles: readonly string[]
}
export type WorkflowDecision = 'approve' | 'reject' | 'return'
export type WorkflowStatus =
  'draft' | 'pending' | 'returned' | 'approved' | 'rejected'
export interface WorkflowEvent {
  action: 'submit' | WorkflowDecision
  actor: string
  stepId?: string
  comment?: string
}
export interface WorkflowState {
  status: WorkflowStatus
  current?: ApprovalStep
  route: string[]
  history: WorkflowEvent[]
}

function record(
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
function text(value: unknown): value is string {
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
function validCondition(value: unknown) {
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

export function validateWorkflowDocument(
  input: unknown,
): asserts input is WorkflowDocument {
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

function applies(condition: WorkflowCondition, values: object) {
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

export interface WorkflowSnapshot {
  version: '1.0'
  document: WorkflowDocument
  state: WorkflowState
  /** One frozen route per submission, including earlier correction cycles. */
  routes: string[][]
}

// Match a validated JSON shape without relying on property insertion order.
function same(expected: unknown, actual: unknown): boolean {
  if (expected === actual) return true
  if (Array.isArray(expected))
    return (
      Array.isArray(actual) &&
      expected.length === actual.length &&
      expected.every((value, index) => same(value, actual[index]))
    )
  if (!expected || typeof expected !== 'object') return false
  const keys = Object.keys(expected)
  return (
    record(actual, keys) &&
    Object.keys(actual).length === keys.length &&
    keys.every((key) => same(expected[key], actual[key]))
  )
}

function checkSnapshot(valid: unknown): asserts valid {
  if (!valid) throw new Error('Invalid workflow snapshot')
}

/** One in-memory instance. Supply authenticated actors and validated form values. */
export function createWorkflow(document: WorkflowDocument) {
  validateWorkflowDocument(document)
  return instance(document)
}

export function restoreWorkflow(
  input: unknown,
  expectedDocument?: WorkflowDocument,
) {
  checkSnapshot(
    record(input, ['version', 'document', 'state', 'routes']) &&
      input.version === '1.0',
  )
  validateWorkflowDocument(input.document)
  if (expectedDocument !== undefined && !same(input.document, expectedDocument))
    throw new Error('Workflow definition mismatch')
  checkSnapshot(
    Array.isArray(input.routes) &&
      record(input.state, ['status', 'current', 'route', 'history']) &&
      Array.isArray(input.state.history),
  )
  return instance(input.document, { state: input.state, routes: input.routes })
}

export function validateWorkflowSnapshot(
  input: unknown,
): asserts input is WorkflowSnapshot {
  restoreWorkflow(input)
}

function instance(
  document: WorkflowDocument,
  saved?: { state: Record<string, unknown>; routes: unknown[] },
) {
  const definition: WorkflowDocument = JSON.parse(JSON.stringify(document))
  const { steps } = definition
  const routes: string[][] = []
  let status: WorkflowStatus = 'draft'
  let route: ApprovalStep[] = []
  let index = 0
  let requester: string
  const history: WorkflowEvent[] = []
  function state(): WorkflowState {
    return {
      status,
      ...(status === 'pending'
        ? { current: JSON.parse(JSON.stringify(route[index])) }
        : {}),
      route: route.map((step) => step.id),
      history: history.map((event) => ({ ...event })),
    }
  }
  function checkSubmit(actor: string) {
    if (
      !text(actor) ||
      (status !== 'draft' && status !== 'returned') ||
      (status === 'returned' && actor !== requester)
    )
      throw new Error('Submission not allowed')
  }
  function begin(actor: string, next: ApprovalStep[]) {
    routes.push(next.map((step) => step.id))
    route = next
    index = 0
    requester = actor
    status = 'pending'
    history.push({ action: 'submit', actor })
  }
  function submit(actor: string, values: object = {}) {
    checkSubmit(actor)
    begin(
      actor,
      steps.filter((step) => !step.when || applies(step.when, values)),
    )
    return state()
  }
  function decide(
    stepId: string,
    decision: WorkflowDecision,
    actor: WorkflowActor,
    comment = '',
  ) {
    const step = route[index]
    if (status !== 'pending' || step.id !== stepId)
      throw new Error('Inactive approval step')
    if (
      !text(actor?.id) ||
      !Array.isArray(actor.roles) ||
      !actor.roles.includes(step.role)
    )
      throw new Error('Approval role required: ' + step.role)
    advance(stepId, decision, actor.id, comment)
    return state()
  }
  function advance(
    stepId: string,
    decision: WorkflowDecision,
    actor: string,
    comment: string,
  ) {
    if (
      !['approve', 'reject', 'return'].includes(decision) ||
      typeof comment !== 'string'
    )
      throw new Error('Invalid workflow decision')
    history.push({
      action: decision,
      actor,
      stepId,
      ...(comment.trim() ? { comment: comment.trim() } : {}),
    })
    if (decision === 'reject') status = 'rejected'
    else if (decision === 'return') status = 'returned'
    else if (++index === route.length) status = 'approved'
  }

  // Reconstruct private cursors from the recorded transitions. Never evaluate
  // conditions against today's data or trust a supplied status/current step.
  function hydrate(events: unknown[], savedRoutes: unknown[]) {
    for (const event of events) {
      checkSnapshot(
        record(event, ['action', 'actor', 'stepId', 'comment']) &&
          text(event.actor),
      )
      if (event.action === 'submit') {
        checkSubmit(event.actor)
        const ids = savedRoutes[routes.length]
        checkSnapshot(Array.isArray(ids))
        const next: ApprovalStep[] = []
        for (const step of steps) {
          if (ids[next.length] === step.id) next.push(step)
          else checkSnapshot(step.when)
        }
        checkSnapshot(next.length === ids.length)
        begin(event.actor, next)
      } else {
        const step = route[index]
        checkSnapshot(
          status === 'pending' &&
            step &&
            event.stepId === step.id &&
            (event.action === 'approve' ||
              event.action === 'reject' ||
              event.action === 'return') &&
            (event.comment === undefined || typeof event.comment === 'string'),
        )
        advance(
          step.id,
          event.action,
          event.actor,
          typeof event.comment === 'string' ? event.comment : '',
        )
      }
    }
    checkSnapshot(routes.length === savedRoutes.length)
  }
  if (saved) {
    checkSnapshot(Array.isArray(saved.state.history))
    hydrate(saved.state.history, saved.routes)
    checkSnapshot(same(state(), saved.state))
  }
  return {
    snapshot(): WorkflowSnapshot {
      return {
        version: '1.0',
        document: JSON.parse(JSON.stringify(definition)),
        state: state(),
        routes: routes.map((ids) => ids.slice()),
      }
    },
    get state() {
      return state()
    },
    submit,
    decide,
  }
}
