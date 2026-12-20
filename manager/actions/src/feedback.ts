import type { NotificationLevel } from './contract'
import type { ActionRegistry, ActionTarget, ActionOutcome } from './registry'

export interface FeedbackRequest extends ActionTarget {
  readonly message: string
  readonly signal: AbortSignal
}
export interface ActionFeedback {
  confirm?: (
    request: FeedbackRequest,
  ) => boolean | 'stale' | Promise<boolean | 'stale'>
  notify?: (
    request: FeedbackRequest & { readonly level: NotificationLevel },
  ) => void | Promise<void>
}

/** Only an explicit affirmative answer allows the next step to run. */
export function registerFeedbackActions(
  registry: ActionRegistry,
  { confirm, notify }: ActionFeedback,
) {
  const remove: (() => void)[] = []
  const dispose = () => remove.forEach((fn) => fn())
  try {
    if (confirm)
      remove.push(
        registry.register(
          'ui.confirm',
          async (
            { message },
            { nodeId, rowId, event, signal, isCurrent },
          ): Promise<ActionOutcome> => {
            const answer = await confirm({
              message,
              nodeId,
              rowId,
              event,
              signal,
            })
            if (signal.aborted) return { status: 'cancelled' }
            if (answer === 'stale' || !isCurrent()) return { status: 'stale' }
            return answer === true
              ? { status: 'success' }
              : { status: 'cancelled' }
          },
        ),
      )
    if (notify)
      remove.push(
        registry.register(
          'ui.notify',
          async (
            { message, level = 'info' },
            { nodeId, rowId, event, signal },
          ) => {
            await notify({ message, level, nodeId, rowId, event, signal })
            return { status: 'success' }
          },
        ),
      )
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
