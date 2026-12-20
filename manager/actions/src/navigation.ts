import type {
  ActionCommand,
  ActionRegistry,
  ActionOutcome,
  ActionTarget,
} from './registry'

/** Only page navigation is exposed. Completion and submission belong to the host. */
export interface ActionNavigation {
  readonly current: string
  readonly route: readonly string[]
  readonly pending: boolean
  readonly completed: boolean
  readonly errors: readonly unknown[]
  goTo(step: string, current?: () => boolean): Promise<boolean>
}
export interface NavigationScope {
  flow: () => ActionNavigation | undefined
  focus?: () => void | Promise<void>
  allow?: (step: string, target: ActionTarget) => boolean
}
export const navigationKey = Symbol('FormivueNavigation')

export function registerFlowActions(
  registry: ActionRegistry,
  scope: NavigationScope,
) {
  function destinationFor(
    flow: ActionNavigation,
    step: Extract<ActionCommand, { type: `flow.${string}` }>,
    target: ActionTarget,
  ) {
    if (!flow || flow.completed || flow.pending) return
    const route = flow.route
    const index = route.indexOf(flow.current)
    if (index < 0) return
    const destination =
      step.type === 'flow.goTo'
        ? step.step
        : route[index + (step.type === 'flow.next' ? 1 : -1)]
    if (
      destination &&
      route.includes(destination) &&
      (!scope.allow || scope.allow(destination, target) === true)
    )
      return destination
  }
  const remove: (() => void)[] = []
  const dispose = () => remove.forEach((fn) => fn())
  try {
    for (const type of ['flow.next', 'flow.previous', 'flow.goTo'] as const) {
      remove.push(
        registry.register(
          type,
          async (step, ctx): Promise<ActionOutcome> => {
            const flow = scope.flow()
            const destination = destinationFor(flow, step, ctx)
            if (!destination)
              return { status: 'failed', error: { code: 'flow_unavailable' } }
            const current = () =>
              ctx.isCurrent() &&
              flow === scope.flow() &&
              (!scope.allow || scope.allow(destination, ctx) === true)
            const previous = flow.current
            const moved = await flow.goTo(destination, current)
            if (!current()) return { status: 'stale' }
            if (previous !== flow.current) await scope.focus?.()
            if (!moved)
              return {
                status: 'failed',
                error: {
                  code: flow.errors.length
                    ? 'validation_failed'
                    : 'flow_changed',
                },
              }
            return {
              status: 'success',
              data: {
                step: flow.current,
                previous,
                index: flow.route.indexOf(flow.current),
              },
            }
          },
          (step, target) => !!destinationFor(scope.flow(), step, target),
        ),
      )
    }
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
