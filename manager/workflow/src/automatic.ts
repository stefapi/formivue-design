import type {
  AutomaticOutcome,
  AutomaticStep,
  WorkflowExecutor,
  WorkflowExecution,
  WorkflowState,
} from './definition'

export interface AutomaticOptions {
  signal?: AbortSignal
  onStep?: (state: WorkflowState, values: Record<string, unknown>) => void
}

function copy(values: Record<string, unknown>): Record<string, unknown> {
  const data = JSON.parse(JSON.stringify(values))
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new Error('Invalid workflow values')
  return data
}

// The host supplies the saved data and all side effects. Restoring a snapshot
// never calls this runner. A failed operation is retried only by a new call.
export function automaticRunner(
  current: () => AutomaticStep | undefined,
  evaluate: (values: object, from: string, on: AutomaticOutcome) => boolean[],
  complete: (
    step: AutomaticStep,
    outcome: AutomaticOutcome,
    matches: boolean[],
    published?: unknown,
  ) => WorkflowState,
  context: () => Pick<WorkflowExecution, 'workflow' | 'requester' | 'steps'>,
) {
  let running = false
  return async (
    input: Record<string, unknown>,
    execute: WorkflowExecutor,
    options: AutomaticOptions = {},
  ) => {
    if (running) throw new Error('Automatic step already running')
    if (!current()) throw new Error('No automatic step')
    const signal = options.signal ?? new AbortController().signal
    let values = copy(input)
    running = true
    try {
      let state: WorkflowState
      do {
        signal.throwIfAborted()
        const step = current()
        let outcome: AutomaticOutcome = 'success'
        let matches: boolean[]
        let published: unknown
        try {
          const result = copy(
            await execute({ ...step }, copy(values), signal, {
              ...context(),
              stepId: step.id,
              publish(value) {
                published = JSON.parse(JSON.stringify(value))
              },
            }),
          )
          matches = evaluate(result, step.id, 'success')
          values = result
        } catch {
          signal.throwIfAborted()
          outcome = 'failure'
          matches = evaluate(values, step.id, 'failure')
        }
        signal.throwIfAborted()
        state = complete(step, outcome, matches, published)
        options.onStep?.(state, copy(values))
      } while (state.status === 'automatic')
      return { state, values }
    } finally {
      running = false
    }
  }
}
