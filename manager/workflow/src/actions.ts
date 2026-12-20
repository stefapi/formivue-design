import type {
  ActionRegistry,
  ActionCommand,
  ActionContext,
  ActionOutcome,
  ActionTarget,
} from '@formivue/actions'
import type { createWorkflow, WorkflowActor, WorkflowState } from './index'

type Instance = ReturnType<typeof createWorkflow>
type Command = Extract<ActionCommand, { type: `workflow.${string}` }>
export type WorkflowActionBinding = (registry: ActionRegistry) => () => void
export interface WorkflowActionHost {
  instance: () => Instance
  /** The session owns identity and permissions. Never derive them from button metadata. */
  actor: () => WorkflowActor
  readValues?: (context: ActionContext) => object | Promise<object>
  refresh?: (context: ActionContext) => void | Promise<void>
  /** Persist or publish the transition, including any automatic steps, before continuing. */
  changed?: (
    state: WorkflowState,
    context: ActionContext,
    submitted?: object,
  ) => void | Promise<void>
  allow?: (step: Readonly<Command>, target: ActionTarget) => boolean
  isBusy?: () => boolean
  busy?: (pending: boolean) => void
}

export function registerWorkflowActions(
  registry: ActionRegistry,
  host: WorkflowActionHost,
) {
  let pending = false
  function authorized(
    step: Command,
    state: WorkflowState,
    actor: WorkflowActor,
  ) {
    if (!actor?.id?.trim()) return false
    switch (step.type) {
      case 'workflow.refresh':
        return !!host.refresh
      case 'workflow.submit':
        return !!host.readValues && state.status === 'draft'
      case 'workflow.resubmit':
        return (
          !!host.readValues &&
          state.status === 'returned' &&
          state.history[0]?.actor === actor.id
        )
      default:
        return (
          state.status === 'pending' &&
          state.current?.id === step.step &&
          !state.current.kind &&
          Array.isArray(actor.roles) &&
          actor.roles.includes(state.current.role)
        )
    }
  }
  function allowed(step: Command, target: ActionTarget) {
    return (
      (!host.allow || host.allow(step, target) === true) &&
      !host.isBusy?.() &&
      !pending &&
      authorized(step, host.instance().state, host.actor())
    )
  }
  async function run(
    step: Command,
    ctx: ActionContext,
  ): Promise<ActionOutcome> {
    if (!allowed(step, ctx))
      return { status: 'failed', error: { code: 'workflow_denied' } }
    const instance = host.instance()
    const actor = host.actor()
    const actorId = actor.id
    const revision = instance.state.history.length
    const stale: ActionOutcome = { status: 'stale' }
    pending = true
    try {
      host.busy?.(true)
      if (step.type === 'workflow.refresh') {
        await host.refresh(ctx)
      } else {
        let state: WorkflowState
        let values: object
        if (
          step.type === 'workflow.submit' ||
          step.type === 'workflow.resubmit'
        ) {
          values = await host.readValues(ctx)
          if (
            !ctx.isCurrent() ||
            host.instance() !== instance ||
            instance.state.history.length !== revision ||
            host.actor().id !== actorId ||
            (host.allow && host.allow(step, ctx) !== true) ||
            !authorized(step, instance.state, host.actor())
          )
            return stale
          if (!values || typeof values !== 'object' || Array.isArray(values))
            throw new Error('Invalid submission')
          state = instance.submit(actorId, values)
        } else {
          if (ctx.comment !== undefined && typeof ctx.comment !== 'string')
            throw new Error('Invalid comment')
          state = instance.decide(
            step.step,
            step.type === 'workflow.approve'
              ? 'approve'
              : step.type === 'workflow.reject'
                ? 'reject'
                : 'return',
            actor,
            ctx.comment as string,
          )
        }
        await host.changed?.(state, ctx, values)
      }
      if (
        !ctx.isCurrent() ||
        (step.type !== 'workflow.refresh' && host.instance() !== instance)
      )
        return stale
      const { status, current } = host.instance().state
      if (status === 'failed')
        return {
          status: 'failed',
          error: { code: 'workflow_automatic_failed' },
        }
      return {
        status: 'success',
        data: { status, stepId: current?.id ?? null },
      }
    } catch {
      return { status: 'failed', error: { code: 'workflow_failed' } }
    } finally {
      pending = false
      host.busy?.(false)
    }
  }
  const remove: (() => void)[] = []
  const dispose = () => remove.forEach((fn) => fn())
  try {
    for (const type of [
      'workflow.submit',
      'workflow.resubmit',
      'workflow.approve',
      'workflow.reject',
      'workflow.return',
      'workflow.refresh',
    ] as const)
      remove.push(registry.register(type, run, allowed))
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
