import {
  record,
  text,
  applies,
  type WorkflowActor,
  type WorkflowExecution,
  type WorkflowDecision,
  type WorkflowStatus,
  type WorkflowState,
  type WorkflowEvent,
  type WorkflowDocument,
} from './definition'
import { automaticRunner } from './automatic'
import type { WorkflowStep, AutomaticOutcome } from './definition'
export type { AutomaticOptions } from './automatic'
import { validateWorkflowDocument, graphRouter } from './graph'
export * from './document'
export interface WorkflowPublication extends Pick<
  WorkflowExecution,
  'workflow' | 'requester' | 'steps'
> {
  status: WorkflowStatus
  stepId?: string
}
export interface WorkflowSnapshot {
  version: '1.0' | '2.0'
  results?: Record<string, unknown>
  matches?: boolean[][]
  document: WorkflowDocument
  state: WorkflowState
  /** Planned steps in v1, visited steps in v2, grouped by submission. */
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
    record(input, [
      'version',
      'document',
      'state',
      'routes',
      'matches',
      'results',
    ]) &&
      (input.version === '1.0' || input.version === '2.0'),
  )
  validateWorkflowDocument(input.document)
  checkSnapshot(
    input.version === input.document.version &&
      (input.version === '2.0'
        ? Array.isArray(input.matches) &&
          Array.isArray(input.routes) &&
          input.matches.length === input.routes.length
        : !('matches' in input)),
  )
  if (expectedDocument !== undefined && !same(input.document, expectedDocument))
    throw new Error('Workflow definition mismatch')
  checkSnapshot(
    Array.isArray(input.routes) &&
      record(input.state, ['status', 'current', 'route', 'history']) &&
      Array.isArray(input.state.history),
  )
  return instance(input.document, {
    results: input.results,
    state: input.state,
    routes: input.routes,
    matches: input.matches as unknown[],
  })
}

export function validateWorkflowSnapshot(
  input: unknown,
): asserts input is WorkflowSnapshot {
  restoreWorkflow(input)
}

function instance(
  document: WorkflowDocument,
  saved?: {
    state: Record<string, unknown>
    results?: unknown
    routes: unknown[]
    matches?: unknown[]
  },
) {
  const definition: WorkflowDocument = JSON.parse(JSON.stringify(document))
  const { steps } = definition
  const graph =
    definition.version === '2.0' ? graphRouter(definition) : undefined
  const routes: string[][] = []
  let status: WorkflowStatus = 'draft'
  let route: WorkflowStep[] = []
  let index = 0
  let requester: string
  const outcomes = new Map<
    string,
    { status: AutomaticOutcome | WorkflowDecision; actor?: string }
  >()
  const results = new Map<string, unknown>()
  const history: WorkflowEvent[] = []
  function state(): WorkflowState {
    return {
      status,
      ...(status === 'pending' || status === 'automatic' || status === 'failed'
        ? { current: JSON.parse(JSON.stringify(route[index])) }
        : {}),
      route: route.map((step) => step.id),
      history: history.map((event) => ({
        ...event,
        ...(event.matches ? { matches: event.matches.slice() } : {}),
      })),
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
  function begin(actor: string, next: WorkflowStep[]) {
    routes.push(next.map((step) => step.id))
    route = next
    index = 0
    outcomes.clear()
    results.clear()
    requester = actor
    status = next[0].kind ? 'automatic' : 'pending'
    history.push({ action: 'submit', actor })
  }
  function submit(actor: string, values: object = {}) {
    checkSubmit(actor)
    begin(
      actor,
      graph
        ? [graph.start(graph.evaluate(values))]
        : steps.filter((step) => !step.when || applies(step.when, values)),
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
    outcomes.set(stepId, { status: decision, actor })
    follow(stepId, decision)
  }
  function follow(
    stepId: string,
    decision: WorkflowDecision | AutomaticOutcome,
  ) {
    const next = graph?.next(stepId, decision)
    if (next) {
      route.push(next)
      routes[routes.length - 1].push(next.id)
      index++
      status = next.kind ? 'automatic' : 'pending'
    } else if (decision === 'failure') status = 'failed'
    else if (decision === 'reject') status = 'rejected'
    else if (decision === 'return') status = 'returned'
    else if (++index === route.length) status = 'approved'
  }

  function automaticStep() {
    const step = route[index]
    return (status === 'automatic' || status === 'failed') && step?.kind
      ? step
      : undefined
  }
  function complete(
    step: WorkflowStep,
    outcome: AutomaticOutcome,
    matches: boolean[],
    published?: unknown,
  ) {
    graph.activate(matches)
    outcomes.set(step.id, { status: outcome })
    if (outcome === 'success' && published !== undefined)
      results.set(step.id, published)
    else results.delete(step.id)
    history.push({
      stepId: step.id,
      action: outcome,
      actor: 'system',
      matches: matches.slice(),
    })
    follow(step.id, outcome)
    return state()
  }
  // The same detached projection feeds automation and host publications.
  const execution = () => ({
    requester,
    workflow: definition.name,
    steps: Object.fromEntries(
      Array.from(outcomes, ([id, outcome]) => [
        id,
        {
          ...outcome,
          ...(results.has(id)
            ? { value: JSON.parse(JSON.stringify(results.get(id))) }
            : {}),
        },
      ]),
    ),
  })
  const runAutomatic = automaticRunner(
    automaticStep,
    graph?.evaluate,
    complete,
    execution,
  )
  // Reconstruct private cursors from the recorded transitions. Never evaluate
  // conditions against today's data or trust a supplied status/current step.
  function hydrate(events: unknown[], savedRoutes: unknown[]) {
    for (const event of events) {
      checkSnapshot(
        record(event, ['action', 'actor', 'stepId', 'comment', 'matches']) &&
          text(event.actor),
      )
      if (event.action === 'success' || event.action === 'failure') {
        const step = automaticStep()
        checkSnapshot(
          step && step.id === event.stepId && Array.isArray(event.matches),
        )
        complete(step, event.action, event.matches)
        continue
      }
      if (event.action === 'submit') {
        checkSubmit(event.actor)
        if (graph) {
          begin(event.actor, [graph.start(saved.matches[routes.length])])
          continue
        }
        const ids = savedRoutes[routes.length]
        checkSnapshot(Array.isArray(ids))
        const next: WorkflowStep[] = []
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
    checkSnapshot(same(routes, savedRoutes))
  }
  if (saved) {
    checkSnapshot(Array.isArray(saved.state.history))
    hydrate(saved.state.history, saved.routes)
    checkSnapshot(same(state(), saved.state))
    if (saved.results !== undefined) {
      const successful = Array.from(outcomes.keys()).filter(
        (id) => outcomes.get(id)?.status === 'success',
      )
      checkSnapshot(graph && record(saved.results, successful))
      const data = JSON.parse(JSON.stringify(saved.results))
      checkSnapshot(same(data, saved.results))
      for (const [id, value] of Object.entries(data)) results.set(id, value)
    }
  }
  return {
    get publication(): WorkflowPublication | undefined {
      if (status === 'draft') return undefined
      return { ...execution(), status, stepId: state().current?.id }
    },
    snapshot(): WorkflowSnapshot {
      return {
        version: definition.version,
        ...(results.size
          ? { results: JSON.parse(JSON.stringify(Object.fromEntries(results))) }
          : {}),
        ...(graph ? { matches: graph.matches.map((row) => row.slice()) } : {}),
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
    runAutomatic,
  }
}
export * from './actions'
