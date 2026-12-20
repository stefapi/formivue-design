import {
  hostActionId,
  type HostActionChoice,
  type GlobalAction,
  type GlobalCall,
  type HostStep,
  type ActionStep,
} from '@formivue/actions'
export function isHostStep(step: ActionStep): step is HostStep {
  return step.type === 'host.emit' || step.type === 'host.call'
}
export function hostChoice(step: HostStep, host?: readonly HostActionChoice[]) {
  return host?.find(
    (item) => item.type === step.type && item.id === hostActionId(step),
  )
}
export function makeGlobalCall(
  id: string,
  choice?: GlobalAction,
  previous?: GlobalCall,
): GlobalCall {
  return {
    ...initialInputs(id, choice, previous),
    type: 'action.call',
    action: choice?.id ?? '',
  }
}
export function makeHostStep(
  id: string,
  type: HostStep['type'],
  choice?: HostActionChoice,
  previous?: HostStep,
): HostStep {
  const name = choice?.id ?? ''
  const base = initialInputs(id, choice, previous)
  return type === 'host.emit'
    ? { ...base, type, event: name }
    : { ...base, type, handler: name }
}

function initialInputs(
  id: string,
  choice?: GlobalAction | HostActionChoice,
  previous?: HostStep | GlobalCall,
) {
  const entries = Object.entries(choice?.inputs ?? {})
  const input = Object.fromEntries(
    entries.map(([key, kind]) => [
      key,
      previous?.input &&
      Object.prototype.hasOwnProperty.call(previous.input, key)
        ? previous.input[key]
        : {
            kind: 'literal' as const,
            value: kind === 'number' ? 0 : kind === 'boolean' ? false : '',
          },
    ]),
  )
  return { id, ...(entries.length ? { input } : {}) }
}
