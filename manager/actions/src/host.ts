import { isActionIdentifier, snapshot } from './contract'
import type {
  ActionCommand,
  ActionContext,
  ActionOutcome,
  ActionRegistry,
  ActionTarget,
} from './registry'

export type HostStep = Extract<
  ActionCommand,
  { type: 'host.emit' | 'host.call' }
>
export type HostFields = Readonly<
  Record<string, 'string' | 'number' | 'boolean'>
>
export interface HostActionChoice {
  readonly type: HostStep['type']
  readonly id: string
  readonly name: string
  readonly inputs?: HostFields
  readonly outputs?: HostFields
}
export interface HostInvocation extends ActionTarget {
  readonly input: ActionContext['input']
  readonly signal: AbortSignal
}
export type HostExtension = HostActionChoice & {
  allow?: (target: ActionTarget) => boolean
  run: (invocation: HostInvocation) => unknown
}
export function hostActionId(step: HostStep) {
  return step.type === 'host.emit' ? step.event : step.handler
}
export function matchesHostInput(choice: HostActionChoice, step: HostStep) {
  const keys = Object.keys(choice.inputs ?? {})
  return (
    keys.length === Object.keys(step.input ?? {}).length &&
    keys.every((key) =>
      Object.prototype.hasOwnProperty.call(step.input ?? {}, key),
    )
  )
}
function fields(schema: HostFields = {}) {
  const copy = snapshot(schema) as HostFields
  if (
    !copy ||
    Array.isArray(copy) ||
    typeof copy !== 'object' ||
    Object.entries(copy).some(
      ([key, type]) =>
        !isActionIdentifier(key) ||
        key.includes('.') ||
        !['string', 'number', 'boolean'].includes(type),
    )
  )
    throw new TypeError('Invalid host fields')
  return Object.freeze(copy)
}
// Copy only presentation metadata. Never pass callbacks or host state to the designer.
export function hostActionCatalog(
  extensions: readonly HostActionChoice[],
): readonly HostActionChoice[] {
  const ids = new Set<string>()
  return Object.freeze(
    extensions.map(({ type, id, name, inputs, outputs }) => {
      const key = type + ':' + id
      if (
        !['host.emit', 'host.call'].includes(type) ||
        !isActionIdentifier(id) ||
        typeof name !== 'string' ||
        !name.trim() ||
        ids.has(key) ||
        (type === 'host.emit' && outputs !== undefined)
      )
        throw new TypeError('Invalid host action')
      ids.add(key)
      return Object.freeze({
        type,
        id,
        name,
        inputs: fields(inputs),
        ...(type === 'host.call' ? { outputs: fields(outputs) } : {}),
      })
    }),
  )
}
function valid(value: unknown, type: HostFields[string]) {
  return typeof value === type && (type !== 'number' || Number.isFinite(value))
}

export function registerHostActions(
  registry: ActionRegistry,
  extensions: readonly HostExtension[],
) {
  const catalog = hostActionCatalog(extensions)
  const entries = catalog.map((choice, i) => {
    const { allow, run } = extensions[i]
    if (
      typeof run !== 'function' ||
      (allow !== undefined && typeof allow !== 'function')
    )
      throw new TypeError('Invalid host handler')
    return { choice, allow, run }
  })
  let active = true
  function lookup(step: HostStep, target: ActionTarget) {
    if (!active) return
    const entry = entries.find(
      ({ choice }) =>
        choice.type === step.type && choice.id === hostActionId(step),
    )
    if (
      entry &&
      matchesHostInput(entry.choice, step) &&
      (!entry.allow || entry.allow(target) === true)
    )
      return entry
  }
  async function run(
    step: HostStep,
    ctx: ActionContext,
  ): Promise<ActionOutcome> {
    const { nodeId, rowId, event, input, signal } = ctx
    const target = Object.freeze({ nodeId, rowId, event })
    const entry = lookup(step, target)
    if (!entry) return { status: 'failed', error: { code: 'host_denied' } }
    if (
      !Object.entries(entry.choice.inputs).every(([key, type]) =>
        valid(input[key], type),
      )
    )
      return { status: 'failed', error: { code: 'host_invalid_input' } }
    const request = Object.freeze({ ...target, input, signal })
    if (step.type === 'host.emit') {
      // Delivery is best effort. A subscriber cannot veto or delay the sequence.
      try {
        void Promise.resolve(entry.run(request)).catch(() => undefined)
      } catch {
        /* isolated listener */
      }
      return { status: 'success' }
    }
    const current = () => {
      try {
        return ctx.isCurrent() && ctx.inputsCurrent() && !!lookup(step, target)
      } catch {
        return false
      }
    }
    try {
      const result = await entry.run(request)
      if (!current()) return { status: 'stale' }
      const outputs = Object.entries(entry.choice.outputs)
      if (!outputs.length) return { status: 'success' }
      const data: Record<string, string | number | boolean> = {}
      for (const [key, type] of outputs) {
        const property =
          result &&
          typeof result === 'object' &&
          Object.getOwnPropertyDescriptor(result, key)
        if (!property || !('value' in property) || !valid(property.value, type))
          return { status: 'failed', error: { code: 'host_invalid_output' } }
        data[key] = property.value
      }
      return { status: 'success', data }
    } catch {
      return current()
        ? { status: 'failed', error: { code: 'host_failed' } }
        : { status: 'stale' }
    }
  }
  const remove: (() => void)[] = []
  const dispose = () => {
    active = false
    remove.forEach((fn) => fn())
  }
  try {
    for (const type of ['host.emit', 'host.call'] as const)
      if (catalog.some((item) => item.type === type))
        remove.push(
          registry.register(
            type,
            run,
            (step, target) => !!lookup(step, target),
          ),
        )
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
