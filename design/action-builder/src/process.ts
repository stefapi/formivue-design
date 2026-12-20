import type { ActionStep } from '@formivue/actions'
import type { Context } from './model'
import { translate } from './labels'

const decisions = [
  'workflow.approve',
  'workflow.return',
  'workflow.reject',
] as const
const workflow = [
  'workflow.submit',
  'workflow.resubmit',
  ...decisions,
  'workflow.refresh',
] as const
const navigation = ['flow.next', 'flow.previous', 'flow.goTo'] as const
type ProcessType = (typeof workflow)[number] | (typeof navigation)[number]
export type ProcessStep = Extract<ActionStep, { type: ProcessType }>

export function processStep(step: ActionStep): step is ProcessStep {
  return step.type.startsWith('workflow.') || step.type.startsWith('flow.')
}
export function processOperations(
  step: ProcessStep,
  ctx: Context,
): readonly ProcessType[] {
  return step.type.startsWith('flow.')
    ? navigation
    : workflow.filter(
        (type) =>
          ctx.workflow?.length ||
          !(decisions as readonly string[]).includes(type),
      )
}
export function destinations(
  step: ProcessStep,
  ctx: Context,
): Context['pages'] | Context['workflow'] {
  return step.type.startsWith('flow.') ? ctx.pages : ctx.workflow
}
export function processLabel(step: ProcessStep, ctx: Context) {
  const title = translate(ctx.locale)(step.type)
  if (!('step' in step)) return title
  const destination = destinations(step, ctx)?.find(
    (item) => item.id === step.step,
  )
  return title + ' · ' + (destination?.name || step.step || '…')
}
export function changeOperation(
  step: ProcessStep,
  type: ProcessType,
  ctx: Context,
): ProcessStep {
  const { id } = step
  switch (type) {
    case 'flow.goTo':
      return { id, type, step: ctx.pages?.length === 1 ? ctx.pages[0].id : '' }
    case 'workflow.approve':
    case 'workflow.return':
    case 'workflow.reject':
      return {
        id,
        type,
        step:
          'step' in step
            ? step.step
            : ctx.workflow?.length === 1
              ? ctx.workflow[0].id
              : '',
        ...('comment' in step && step.comment ? { comment: step.comment } : {}),
      }
    default:
      return { id, type }
  }
}
