import {
  parseActionLibrary,
  acceptsActionCall,
  type GlobalAction,
  type ActionLibrary,
} from './library'
import { actionScopes, actionReferenceType, resultReference } from './scopes'
import {
  compileExpression,
  type Expression,
  type Scalar,
  type Reference,
} from '@formivue/shared/expressions'
import {
  actionEvents,
  actionLimits,
  parseActionDocument,
  ActionDocumentError,
  snapshot,
  type ActionStep,
  type ActionPolicy,
} from './contract'
import {
  createActionRegistry,
  type ActionCommand,
  type ActionData,
  type ActionInvocation,
  type ActionOutcome,
  type ActionRegistry,
  type ActionTarget,
} from './registry'

type Library = ReadonlyMap<string, GlobalAction>
export interface ActionDiagnostic {
  code:
    | 'invalid_document'
    | 'invalid_target'
    | 'missing_capability'
    | 'denied'
    | 'disposed'
    | 'no_event'
    | 'busy'
    | 'queue_limit'
  stepId?: string
  type?: ActionCommand['type']
  path?: string
}
export interface ActionExecution {
  status: ActionOutcome['status']
  results: Readonly<Record<string, ActionOutcome>>
  diagnostic?: ActionDiagnostic
  stepId?: string
}
/** Structural events only. No inputs, outcomes, errors or user-supplied messages. */
type TraceDetail =
  | { phase: 'start' }
  | { phase: 'branch'; branch: 'then' | 'else' | 'catch' | 'finally' }
  | { phase: 'finish'; status: ActionOutcome['status'] }
export type ActionTrace = {
  runId: number
  path: string
  type: ActionStep['type']
  target?: string
} & TraceDetail
type Observer = (event: ActionTrace) => void
type Results = Map<string, ActionOutcome>
type Completion = { outcome: ActionOutcome; stepId?: string; stop?: boolean }
const maxPendingPerTarget = 100
const success: ActionOutcome = { status: 'success' }
const cancelled: ActionOutcome = { status: 'cancelled' }
const stale: ActionOutcome = { status: 'stale' }
const failed = (code: string): ActionOutcome => ({
  status: 'failed',
  error: { code },
})
function freeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) freeze(item)
    Object.freeze(value)
  }
  return value
}
function copyData(value?: ActionData): ActionData | undefined {
  return value === undefined
    ? undefined
    : freeze(snapshot(value, false) as ActionData)
}

// Only publish explicit results. Never expose a thrown exception or transport object.
function normalize(result: ActionOutcome): ActionOutcome {
  switch (result?.status) {
    case 'success':
      return result.data === undefined
        ? success
        : { status: 'success', data: copyData(result.data) }
    case 'cancelled':
    case 'stale':
    case 'skipped':
      return { status: result.status }
    case 'failed': {
      const { code, message, field } = result.error
      if (
        typeof code === 'string' &&
        code &&
        (message === undefined || typeof message === 'string') &&
        (field === undefined || typeof field === 'string')
      )
        return {
          status: 'failed',
          error: {
            code,
            ...(message !== undefined && { message }),
            ...(field !== undefined && { field }),
          },
        }
    }
  }
  return failed('invalid_result')
}

export type ActionAuthorization = (
  step: Readonly<ActionCommand>,
  target: ActionTarget,
) => boolean
function permits(
  authorize: ActionAuthorization | undefined,
  step: ActionCommand,
  target: ActionTarget,
) {
  if (authorize === undefined) return true
  try {
    return authorize(step, target) === true
  } catch {
    return false
  }
}

function capability(
  registry: ActionRegistry,
  step: ActionCommand,
  target: ActionTarget,
) {
  const entry = registry.resolve(step.type)
  if (!entry) return
  try {
    return entry.allow && entry.allow(step, target) !== true ? undefined : entry
  } catch {
    return undefined
  }
}

function inspect(
  steps: ActionStep[],
  registry: ActionRegistry,
  target: ActionTarget,
  library?: Library,
  authorize?: ActionAuthorization,
  budget = { remaining: actionLimits.steps as number },
): ActionDiagnostic | undefined {
  for (const step of steps) {
    if (--budget.remaining < 0)
      return { code: 'invalid_document', stepId: step.id }
    if (step.type === 'action.call' && library) {
      if (!permits(authorize, step, target))
        return { code: 'denied', stepId: step.id, type: step.type }
      const def = library.get(step.action)
      if (!def || !acceptsActionCall(def, step))
        return {
          code: def ? 'invalid_document' : 'missing_capability',
          type: step.type,
          stepId: step.id,
        }
      const issue = inspect(
        def.steps,
        registry,
        target,
        library,
        authorize,
        budget,
      )
      if (issue) return { ...issue, stepId: step.id }
      continue
    }
    let branches: (ActionStep[] | undefined)[]
    switch (step.type) {
      case 'sequence':
      case 'parallel':
        branches = [step.steps]
        break
      case 'condition':
        branches = [step.then, step.else]
        break
      case 'try':
        branches = [step.steps, step.catch, step.finally]
        break
      case 'stop':
        continue
      default: {
        const info = { stepId: step.id, type: step.type }
        if (!permits(authorize, step, target))
          return { ...info, code: 'denied' }
        if (!registry.resolve(step.type))
          return { ...info, code: 'missing_capability' }
        if (capability(registry, step, target)) continue
        return { ...info, code: 'denied' }
      }
    }
    for (const branch of branches) {
      if (!branch) continue
      const issue = inspect(
        branch,
        registry,
        target,
        library,
        authorize,
        budget,
      )
      if (issue) return issue
    }
  }
}

function prepare(
  input: unknown,
  target: ActionTarget,
  registry: ActionRegistry,
  library?: Library,
  authorize?: ActionAuthorization,
):
  | { issue: ActionDiagnostic }
  | { issue?: undefined; steps: ActionStep[]; policy: ActionPolicy } {
  if (
    typeof target?.nodeId !== 'string' ||
    !target.nodeId.trim() ||
    !actionEvents.includes(target.event) ||
    (target.rowId !== undefined &&
      (typeof target.rowId !== 'string' || !target.rowId.trim()))
  )
    return { issue: { code: 'invalid_target' } }
  try {
    const doc = freeze(parseActionDocument(input))
    const steps = doc.events[target.event]
    if (!steps) return { issue: { code: 'no_event' } }
    const issue = inspect(steps, registry, target, library, authorize)
    if (issue) return { issue }
    return { steps, policy: doc.policy ?? 'drop' }
  } catch (error) {
    return {
      issue: {
        code: 'invalid_document',
        path: error instanceof ActionDocumentError ? error.path : '',
      },
    }
  }
}

function aborted<T>(
  work: Promise<T>,
  signal: AbortSignal,
  fallback: T,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const stop = () => resolve(fallback)
    const clear = () => signal.removeEventListener('abort', stop)
    if (signal.aborted) stop()
    else signal.addEventListener('abort', stop, { once: true })
    work.then(
      (value) => {
        clear()
        resolve(value)
      },
      (error) => {
        clear()
        reject(error)
      },
    )
  })
}

async function execute(
  steps: ActionStep[],
  registry: ActionRegistry,
  target: ActionTarget,
  invocation: ActionInvocation,
  runId: number,
  signal: AbortSignal,
  library?: Library,
  authorize?: ActionAuthorization,
  observer?: Observer,
  prefix = '',
): Promise<ActionExecution> {
  function trace(step: ActionStep, path: string, detail: TraceDetail) {
    if (!observer) return
    try {
      // Expose declared identifiers only. Workflow labels and UI text are free-form.
      const target =
        'field' in step
          ? step.field
          : 'connector' in step
            ? step.connector
            : 'rule' in step
              ? step.rule
              : 'action' in step
                ? step.action
                : 'handler' in step
                  ? step.handler
                  : 'event' in step
                    ? step.event
                    : step.type === 'flow.goTo'
                      ? step.step
                      : undefined
      observer(
        Object.freeze({
          runId,
          path,
          type: step.type,
          ...(target && { target }),
          ...detail,
        }),
      )
    } catch {
      // Trace consumers cannot change execution by throwing.
    }
  }
  const scopes = actionScopes(steps)
  type Caught = {
    stepId: string
    code: string
    message?: string
    field?: string
  }
  function ownPath(root: unknown, path: string) {
    let current = root
    for (const segment of path.split('.')) {
      if (
        !current ||
        typeof current !== 'object' ||
        !Object.prototype.hasOwnProperty.call(current, segment)
      )
        return
      current = Reflect.get(current, segment)
    }
    return current
  }
  function evaluator(
    id: string,
    previous: Results,
    error?: Caught,
    checks?: (() => boolean)[],
  ) {
    const scope = scopes.get(id)
    const read = (ref: Reference) => {
      switch (ref.scope) {
        case 'results': {
          const result = resultReference(ref.path, scope.previous)
          return result && ownPath(previous.get(result.id), result.key)
        }
        case 'event':
          return ownPath(
            {
              name: target.event,
              nodeId: target.nodeId,
              rowId: target.rowId,
              payload: invocation.payload,
            },
            ref.path,
          )
        case 'error':
          return ownPath(error, ref.path)
        default: {
          const value = invocation.read?.(ref)
          checks?.push(() => Object.is(value, invocation.read?.(ref)))
          return value
        }
      }
    }
    const resolved = new Map<Expression, Scalar>()
    return (expr: Expression, expectedType?: 'boolean' | 'string') => {
      if (!resolved.has(expr))
        resolved.set(
          expr,
          compileExpression(expr, {
            expectedType,
            typeOf: (ref) => actionReferenceType(ref, scope),
          }).evaluate(read),
        )
      return resolved.get(expr)
    }
  }
  const results: Results = new Map()
  const cleanup: (() => void)[] = []
  let closed = false
  let outdated = false
  function interrupted() {
    if (signal.aborted || closed) return cancelled
    if (!outdated && invocation.isCurrent) {
      try {
        outdated = invocation.isCurrent() !== true
      } catch {
        outdated = true
      }
    }
    if (outdated) return stale
  }
  const base = {
    ...target,
    runId,
    signal,
    payload: invocation.payload,
    isCurrent: () => !interrupted(),
    onCleanup: (release: () => void) => {
      if (closed) release()
      else cleanup.push(release)
    },
  }

  async function sequence(
    list: ActionStep[],
    state: Results,
    path: string,
    error?: Caught,
  ): Promise<Completion> {
    for (const step of list) {
      const result = await run(step, state, path + step.id, error)
      if (result.stop || result.outcome.status !== 'success') return result
    }
    return { outcome: success }
  }
  async function perform(
    step: ActionStep,
    state: Results,
    path: string,
    error?: Caught,
  ): Promise<Completion> {
    switch (step.type) {
      case 'stop':
        return { outcome: success, stop: true }
      case 'sequence':
        return sequence(step.steps, state, path + '/', error)
      case 'condition': {
        const yes = evaluator(step.id, state, error)(step.when, 'boolean')
        trace(step, path, { phase: 'branch', branch: yes ? 'then' : 'else' })
        return sequence(
          yes ? step.then : (step.else ?? []),
          state,
          path + '/',
          error,
        )
      }
      case 'parallel': {
        // Siblings see the same prior results. Merge in declaration order.
        const branches = step.steps.map(() => new Map(state))
        const done = await Promise.all(
          step.steps.map((child, i) =>
            run(child, branches[i], path + '/' + child.id, error),
          ),
        )
        for (const branch of branches)
          for (const [id, value] of branch) state.set(id, value)
        return (
          done.find((r) => r.outcome.status !== 'success') ??
          done.find((r) => r.stop) ?? { outcome: success }
        )
      }
      case 'try': {
        let result = await sequence(step.steps, state, path + '/', error)
        if (!result.stop && result.outcome.status === 'failed' && step.catch) {
          trace(step, path, { phase: 'branch', branch: 'catch' })
          result = await sequence(step.catch, state, path + '/', {
            ...result.outcome.error,
            stepId: result.stepId,
          })
        }
        if (
          step.finally &&
          !interrupted() &&
          result.outcome.status !== 'stale'
        ) {
          trace(step, path, { phase: 'branch', branch: 'finally' })
          const end = await sequence(step.finally, state, path + '/', error)
          if (
            end.outcome.status !== 'success' ||
            (end.stop && result.outcome.status === 'success')
          )
            return end
        }
        return result
      }
      default: {
        if (!permits(authorize, step, target))
          return { outcome: failed('denied'), stop: true }
        const global = step.type === 'action.call' && library?.get(step.action)
        const entry = global ? undefined : capability(registry, step, target)
        if (!global && !entry) return { outcome: failed('denied'), stop: true }
        const reason = interrupted()
        if (reason) return { outcome: reason }
        const previous = new Map(state)
        const checks: (() => boolean)[] = []
        const evaluate = evaluator(step.id, previous, error, checks)
        const input = Object.freeze(
          Object.fromEntries(
            Object.entries('input' in step ? (step.input ?? {}) : {}).map(
              ([name, expr]) => [name, evaluate(expr)],
            ),
          ),
        )
        const comment =
          'comment' in step && step.comment
            ? evaluate(step.comment, 'string')
            : undefined
        const afterRead = interrupted()
        if (afterRead) return { outcome: afterRead }
        if (global) {
          if (
            !Object.entries(global.inputs ?? {}).every(
              ([name, type]) => typeof input[name] === type,
            )
          )
            return { outcome: failed('invalid_action_input') }
          const nested = await execute(
            global.steps,
            registry,
            target,
            { ...invocation, payload: input },
            runId,
            signal,
            library,
            authorize,
            observer,
            path + '/',
          )
          const last = nested.results[nested.stepId]
          if (nested.status === 'failed')
            return {
              stop: last?.status === 'failed' && last.error.code === 'denied',
              outcome:
                last?.status === 'failed' ? last : failed('action_failed'),
            }
          return { outcome: { status: nested.status } }
        }
        const context = Object.freeze({
          ...base,
          stepPath: path,
          input,
          inputsCurrent: () => checks.every((check) => check()),
          comment,
          evaluate,
          result: (id: string) =>
            scopes.get(step.id).previous.includes(id)
              ? previous.get(id)
              : undefined,
        })
        const result = await aborted(
          Promise.resolve(entry.run(step, context)),
          signal,
          cancelled,
        )
        return { outcome: interrupted() ?? normalize(result) }
      }
    }
  }
  async function run(
    step: ActionStep,
    state: Results,
    path: string,
    error?: Caught,
  ): Promise<Completion> {
    const reason = interrupted()
    if (reason) return { outcome: reason }
    trace(step, path, { phase: 'start' })
    let result: Completion
    try {
      result = await perform(step, state, path, error)
    } catch {
      result = { outcome: interrupted() ?? failed('action_failed') }
    }
    const outcome = interrupted() ?? result.outcome
    trace(step, path, { phase: 'finish', status: outcome.status })
    state.set(step.id, freeze(outcome))
    return { ...result, outcome, stepId: result.stepId ?? step.id }
  }
  try {
    const result = await sequence(steps, results, prefix)
    const status = (interrupted() ?? result.outcome).status
    return {
      status,
      results:
        status === 'stale' || signal.aborted
          ? {}
          : Object.freeze(Object.fromEntries(results)),
      stepId: result.stepId,
    }
  } finally {
    closed = true
    for (const release of cleanup.reverse()) {
      try {
        release()
      } catch {
        /* Always release the rest of the session resources. */
      }
    }
  }
}

type Job = { controller: AbortController; done: Promise<ActionExecution> }
function key({ nodeId, rowId, event }: ActionTarget) {
  return JSON.stringify([nodeId, rowId, event])
}
function identify(target: ActionTarget) {
  return Object.freeze({
    nodeId: target?.nodeId,
    rowId: target?.rowId,
    event: target?.event,
  })
}
function rejected(diagnostic: ActionDiagnostic): ActionExecution {
  return {
    status:
      diagnostic.code === 'busy' || diagnostic.code === 'no_event'
        ? 'skipped'
        : 'failed',
    diagnostic,
    results: {},
  }
}

/** Each engine owns a fork of the supplied capabilities and its own pending work. */
export function createActionEngine(
  options: {
    registry?: ActionRegistry
    library?: ActionLibrary
    restricted?: boolean
    authorize?: ActionAuthorization
    onTrace?: Observer
  } = {},
) {
  const authorize =
    options.authorize ?? (options.restricted ? () => false : undefined)
  const registry = options.registry?.fork() ?? createActionRegistry()
  const library =
    options.library === undefined
      ? undefined
      : new Map(
          freeze(parseActionLibrary(options.library)).actions.map(
            (action) => [action.id, action] as const,
          ),
        )
  const jobs = new Map<string, Set<Job>>()
  let disposed = false
  let counter = 0
  function check(
    input: unknown,
    target: ActionTarget,
  ): ActionDiagnostic | undefined {
    if (disposed) return { code: 'disposed' }
    return prepare(input, identify(target), registry, library, authorize).issue
  }
  async function dispatch(
    input: unknown,
    invocation: ActionInvocation,
  ): Promise<ActionExecution> {
    if (disposed) return rejected({ code: 'disposed' })
    const target = identify(invocation)
    const prepared = prepare(input, target, registry, library, authorize)
    if (!('steps' in prepared)) return rejected(prepared.issue)
    const { steps, policy } = prepared
    const id = key(target)
    const group = jobs.get(id) ?? new Set<Job>()
    const prior = [...group].filter((job) => !job.controller.signal.aborted)
    if (policy === 'drop' && prior.length) return rejected({ code: 'busy' })
    if (prior.length >= maxPendingPerTarget && policy !== 'restart')
      return rejected({ code: 'queue_limit' })
    let request: ActionInvocation
    try {
      request = {
        ...target,
        read: invocation.read,
        signal: invocation.signal,
        isCurrent: invocation.isCurrent,
        payload: copyData(invocation.payload),
      }
    } catch {
      return rejected({ code: 'invalid_target' })
    }
    const controller = new AbortController()
    const abort = () => controller.abort()
    if (request.signal?.aborted) return { status: 'cancelled', results: {} }
    request.signal?.addEventListener('abort', abort, { once: true })
    const runId = ++counter
    // Reserve the slot before invoking any adapter, including a synchronous one.
    const job: Job = {
      controller,
      done: Promise.resolve()
        .then(async (): Promise<ActionExecution> => {
          if (policy === 'queue' && prior.length) {
            await aborted(
              Promise.all(prior.map((job) => job.done)).then(() => true),
              controller.signal,
              false,
            )
          }
          if (controller.signal.aborted)
            return { status: 'cancelled', results: {} }
          const denied = inspect(steps, registry, target, library, authorize)
          if (denied) return rejected(denied)
          return execute(
            steps,
            registry,
            target,
            request,
            runId,
            controller.signal,
            library,
            authorize,
            options.onTrace,
          )
        })
        .finally(() => {
          request.signal?.removeEventListener('abort', abort)
          group.delete(job)
          if (!group.size) jobs.delete(id)
        }),
    }
    group.add(job)
    jobs.set(id, group)
    if (policy === 'restart')
      for (const pending of prior) pending.controller.abort()
    return job.done
  }
  function cancel(target: ActionTarget) {
    for (const job of [...(jobs.get(key(target)) ?? [])]) job.controller.abort()
  }
  function dispose() {
    disposed = true
    for (const group of jobs.values())
      for (const job of group) job.controller.abort()
  }
  return Object.freeze({ registry, check, dispatch, cancel, dispose })
}
export type ActionEngine = ReturnType<typeof createActionEngine>
