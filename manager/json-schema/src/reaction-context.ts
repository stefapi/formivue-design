import { LifeCycleTypes, type Form } from '@formivue/core'
import { batch, observable } from '@formivue/reactive'
import { parseExpression, type Scalar } from '@formivue/shared/expressions'

// A host publishes exact scalar paths. Never traverse arbitrary objects or
// fall back to form data when a context key is absent.
type Cell = { value: Scalar | undefined }
const stores = new WeakMap<Form, Map<string, Cell>>()
function store(form: Form) {
  let cells = stores.get(form)
  if (!cells) {
    cells = new Map()
    stores.set(form, cells)
    const id = form.subscribe(({ type }) => {
      if (type !== LifeCycleTypes.ON_FORM_UNMOUNT) return
      form.unsubscribe(id)
      stores.delete(form)
    })
  }
  return cells
}

export function reactionInput(form: Form, path: string) {
  if (!path.startsWith('$')) return form.getValuesIn(path)
  const cells = store(form)
  if (!cells.has(path)) cells.set(path, observable.ref(undefined))
  return cells.get(path).value
}

/** Replace the complete projection, clearing omitted paths in the same batch. */
export function setReactionContext(
  form: Form,
  values: Readonly<Record<string, Scalar>> = {},
) {
  const next = new Map<string, Scalar>()
  for (const key of Object.keys(values)) {
    const [scope, ...parts] = key.slice(1).split('.')
    const value = Object.getOwnPropertyDescriptor(values, key)?.value
    if (
      !key.startsWith('$') ||
      (scope !== 'context' && scope !== 'steps') ||
      !(
        value === null ||
        typeof value === 'string' ||
        typeof value === 'boolean' ||
        Number.isFinite(value)
      )
    )
      throw new TypeError('Invalid reaction context')
    parseExpression({ kind: 'ref', scope, path: parts.join('.') })
    next.set(key, value)
  }
  const cells = store(form)
  batch(() => {
    for (const [key, cell] of cells) cell.value = next.get(key)
    for (const [key, value] of next)
      if (!cells.has(key)) cells.set(key, observable.ref(value))
  })
}
