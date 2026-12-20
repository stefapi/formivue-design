import { isField, type Field, type Form } from '@formivue/core'
import {
  connectorInputPaths,
  executeConnector,
  validateConnectorDocument,
  type ConnectorDocument,
  type ConnectorTransport,
  type ResolveHeader,
  type RestConnector,
  type ConnectorResult,
} from '@formivue/connectors'
import type {
  ActionContext,
  ActionRegistry,
  ActionTarget,
  ActionOutcome,
} from './registry'
import { snapshot } from './contract'

export interface ConnectorActionOptions {
  transport: ConnectorTransport
  resolve?: ResolveHeader
  readVariable?: (path: string) => unknown
  allow?: (connector: Readonly<RestConnector>, target: ActionTarget) => boolean
}

export function connectorParameters(item: RestConnector) {
  return item.body
    ? connectorInputPaths(item).filter((path) => !path.startsWith('$'))
    : item.parameters.map((p) => p.name)
}

// A field can hold an array or object mutated in place during the request.
export function trackConnectorInputs(form: Form) {
  const before = new Map<
    string,
    { field: Field; value: unknown; json: string }
  >()
  return {
    read(path: string) {
      const field = form.query(path).take()
      if (!isField(field)) throw new Error('Unavailable field')
      const value = field.value
      before.set(path, { field, value, json: JSON.stringify(value) })
      return value
    },
    changed: () =>
      [...before].some(
        ([path, { field, value, json }]) =>
          form.query(path).take() !== field ||
          !Object.is(field.value, value) ||
          JSON.stringify(field.value) !== json,
      ),
  }
}

/** One owner per form. Manual commands and action buttons compete for the same output. */
export function createConnectorActions(
  form: Form,
  options: ConnectorActionOptions,
) {
  const pending = new Map<Field, AbortController>()
  const originals = new Map<
    Field,
    { before: Field['dataSource']; applied: Field['dataSource'] }
  >()
  let disposed = false
  async function request(
    item: RestConnector,
    ctx?: ActionContext,
    owner = ctx?.signal,
  ): Promise<ConnectorResult | undefined> {
    const { field } = item.output
    const target: unknown = form.query(field).take()
    if (disposed || !isField(target)) throw new Error('Unavailable target')
    const inputs = trackConnectorInputs(form)
    const before = target.value
    const json = JSON.stringify(before)
    const choices = target.dataSource
    const controller = new AbortController()
    const { signal } = controller
    const abort = () => controller.abort()
    if (owner?.aborted) return
    owner?.addEventListener('abort', abort, { once: true })
    const previous = pending.get(target)
    pending.set(target, controller)
    previous?.abort()
    const secrets: string[] = []
    try {
      const variables = new Map<string, string>()
      const read = (path: string) => {
        if (path.startsWith('$')) {
          const value = options.readVariable?.(path)
          if (value === undefined) throw new Error('Unavailable variable')
          variables.set(path, JSON.stringify(value))
          return value
        }
        return item.body &&
          ctx &&
          Object.prototype.hasOwnProperty.call(ctx.input, path)
          ? ctx.input[path]
          : inputs.read(path)
      }
      const task = executeConnector(
        item,
        read,
        options.transport,
        signal,
        (c, h) => {
          const value = options.resolve?.(c, h)
          if (value) secrets.push(value)
          return value
        },
        ctx?.input,
      )
      // Some transports ignore the signal. Release the sequence without waiting for them.
      const result = await Promise.race([
        task,
        new Promise<undefined>((resolve) => {
          if (signal.aborted) resolve(undefined)
          else
            signal.addEventListener('abort', () => resolve(undefined), {
              once: true,
            })
        }),
      ])
      if (
        !result ||
        signal.aborted ||
        disposed ||
        pending.get(target) !== controller ||
        (ctx && (!ctx.isCurrent() || !ctx.inputsCurrent())) ||
        target !== form.query(field).take() ||
        !Object.is(target.value, before) ||
        JSON.stringify(target.value) !== json ||
        (result.kind === 'options' && target.dataSource !== choices) ||
        inputs.changed() ||
        [...variables].some(
          ([key, value]) =>
            JSON.stringify(options.readVariable?.(key)) !== value,
        )
      )
        return
      // Only mapped values cross the action boundary. Reject echoed credentials.
      const safe = (value: unknown) =>
        !secrets.some((secret) => String(value).includes(secret))
      if (
        result.kind === 'value'
          ? !safe(result.value)
          : result.options.some((o) => !safe(o.label) || !safe(o.value))
      )
        throw new Error('Unsafe connector output')
      if (ctx) snapshot(result, false)
      if (result.kind === 'options') {
        const old = originals.get(target)
        const previous =
          old && old.applied === target.dataSource
            ? old.before
            : target.dataSource
        target.setDataSource(result.options)
        originals.set(target, { before: previous, applied: target.dataSource })
      } else target.setValue(result.value)
      return result
    } catch (error) {
      if (signal.aborted) return
      throw error
    } finally {
      owner?.removeEventListener('abort', abort)
      if (pending.get(target) === controller) pending.delete(target)
    }
  }
  function register(registry: ActionRegistry, document: ConnectorDocument) {
    validateConnectorDocument(document)
    const catalog = new Map(document.connectors.map((item) => [item.id, item]))
    return registry.register(
      'connector.run',
      async (step, ctx): Promise<ActionOutcome> => {
        try {
          const data = await request(catalog.get(step.connector), ctx)
          if (ctx.signal.aborted) return { status: 'cancelled' }
          return data ? { status: 'success', data } : { status: 'stale' }
        } catch {
          return { status: 'failed', error: { code: 'connector_failed' } }
        }
      },
      (step, target) => {
        const item = catalog.get(step.connector)
        return (
          !disposed &&
          !!item &&
          Object.keys(step.input ?? {}).every((key) =>
            connectorParameters(item).includes(key),
          ) &&
          (!options.allow || options.allow(item, target))
        )
      },
    )
  }
  function dispose() {
    disposed = true
    for (const controller of pending.values()) controller.abort()
    pending.clear()
    for (const [field, { before, applied }] of originals)
      if (field.dataSource === applied) field.setDataSource(before)
    originals.clear()
  }
  return {
    register,
    run: async (item: RestConnector, signal?: AbortSignal) =>
      !!(await request(item, undefined, signal)),
    dispose,
  }
}
