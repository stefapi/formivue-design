import { isField, type Form, type Field } from '@formivue/core'
import {
  executeConnector,
  type ConnectorTransport,
  type ResolveHeader,
  type RestConnector,
} from '@formivue/connectors'

// A field can hold an array or object mutated in place during the request.
export function trackConnectorInputs(form: Form) {
  const before = new Map<string, string>()
  return {
    read(path: string) {
      const source = form.query(path).take()
      if (!isField(source)) throw new Error('Unavailable field')
      before.set(path, JSON.stringify(source.value))
      return source.value
    },
    changed: () =>
      [...before].some(
        ([path, value]) => JSON.stringify(form.getValuesIn(path)) !== value,
      ),
  }
}

// Own the form lifecycle here. Neither the REST client nor the editor
// depends on fields, Vue providers, the designer or the simulator.
export function formConnectors(
  form: Form,
  transport: ConnectorTransport,
  resolve?: ResolveHeader,
) {
  const pending = new Map<string, AbortController>()
  const originals = new Map<
    Field,
    { before: Field['dataSource']; applied: Field['dataSource'] }
  >()
  let disposed = false
  async function run(connector: RestConnector) {
    const { field } = connector.output
    const target: unknown = form.query(field).take()
    if (disposed || !isField(target)) throw new Error('Unavailable target')
    const inputs = trackConnectorInputs(form)
    const before = target.value
    const controller = new AbortController()
    pending.get(field)?.abort()
    pending.set(field, controller)
    try {
      const result = await executeConnector(
        connector,
        inputs.read,
        transport,
        controller.signal,
        resolve,
      )
      if (
        controller.signal.aborted ||
        disposed ||
        target !== form.query(field).take() ||
        (result.kind === 'value' && !Object.is(target.value, before)) ||
        inputs.changed()
      )
        return false
      if (result.kind === 'options') {
        const old = originals.get(target)
        const previous =
          old && old.applied === target.dataSource
            ? old.before
            : target.dataSource
        target.setDataSource(result.options)
        originals.set(target, { before: previous, applied: target.dataSource })
      } else target.setValue(result.value)
      return true
    } catch (error) {
      if (controller.signal.aborted) return false
      throw error
    } finally {
      if (pending.get(field) === controller) pending.delete(field)
    }
  }
  function dispose() {
    disposed = true
    for (const controller of pending.values()) controller.abort()
    pending.clear()
    for (const [field, { before, applied }] of originals)
      if (field.dataSource === applied) field.setDataSource(before)
    originals.clear()
  }
  return { run, dispose }
}
