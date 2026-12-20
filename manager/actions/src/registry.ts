import type {
  Expression,
  ExpressionReader,
  Scalar,
} from '@formivue/shared/expressions'
import { knownAction, type ActionEvent, type ActionStep } from './contract'

export type ActionData =
  Scalar | readonly ActionData[] | { readonly [name: string]: ActionData }
export type ActionOutcome =
  | { status: 'success'; data?: ActionData }
  | {
      status: 'failed'
      error: { code: string; message?: string; field?: string }
    }
  | { status: 'cancelled' | 'skipped' | 'stale' }

export interface ActionTarget {
  readonly nodeId: string
  readonly rowId?: string
  readonly event: ActionEvent
}
export interface ActionInvocation extends ActionTarget {
  readonly payload?: ActionData
  readonly signal?: AbortSignal
  /** Read only references authorized by this session. */
  readonly read?: ExpressionReader
  /** Check row identity, revision and session validity before publishing. */
  readonly isCurrent?: () => boolean
}
export interface ActionContext extends ActionTarget {
  readonly runId: number
  readonly stepPath: string
  readonly payload?: ActionData
  readonly signal: AbortSignal
  readonly isCurrent: () => boolean
  /** Recheck external scalar reads made while resolving this command. */
  readonly inputsCurrent: () => boolean
  readonly input: Readonly<Record<string, Scalar>>
  readonly comment?: Scalar
  readonly result: (id: string) => ActionOutcome | undefined
  readonly evaluate: (expression: Expression) => Scalar
  readonly onCleanup: (release: () => void) => void
}

const controls = ['condition', 'sequence', 'parallel', 'try', 'stop'] as const
export type ActionCommand = Exclude<
  ActionStep,
  { type: (typeof controls)[number] }
>
export type ActionCapability = ActionCommand['type']
export type ActionHandler<T extends ActionCapability = ActionCapability> = (
  step: Readonly<Extract<ActionCommand, { type: T }>>,
  context: ActionContext,
) => ActionOutcome | Promise<ActionOutcome>
type Check<T extends ActionCapability> = (
  step: Readonly<Extract<ActionCommand, { type: T }>>,
  target: ActionTarget,
) => boolean

export interface ActionRegistry {
  register<T extends ActionCapability>(
    type: T,
    run: ActionHandler<T>,
    allow?: Check<T>,
  ): () => void
  fork(): ActionRegistry
  resolve(
    type: ActionCapability,
  ):
    | Readonly<{ run: ActionHandler; allow?: Check<ActionCapability> }>
    | undefined
}

export function createActionRegistry(): ActionRegistry {
  const handlers = new Map<
    ActionCapability,
    { run: ActionHandler; allow?: Check<ActionCapability> }
  >()
  function register<T extends ActionCapability>(
    type: T,
    run: ActionHandler<T>,
    allow?: Check<T>,
  ) {
    if (
      !knownAction(type) ||
      (controls as readonly string[]).includes(type) ||
      typeof run !== 'function' ||
      (allow !== undefined && typeof allow !== 'function')
    )
      throw new TypeError('Invalid action capability')
    if (handlers.has(type))
      throw new Error('Duplicate action capability: ' + type)
    const entry = Object.freeze({
      run: run as ActionHandler,
      allow: allow as Check<ActionCapability>,
    })
    handlers.set(type, entry)
    return () => {
      if (handlers.get(type) === entry) handlers.delete(type)
    }
  }
  function fork() {
    const next = createActionRegistry()
    for (const [type, entry] of handlers)
      next.register(type, entry.run, entry.allow)
    return next
  }
  return Object.freeze({
    register,
    fork,
    resolve: (type: ActionCapability) => handlers.get(type),
  })
}
