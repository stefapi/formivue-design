import { isField, LifeCycleTypes, type Field, type Form } from '@formivue/core'
import { reaction, untracked } from '@formivue/reactive'
import type { Scalar } from '@formivue/shared/expressions'
import { reactionInput } from './reaction-context'
import type { ReactionRequest } from './declarative'

export interface ReactionSource {
  id: string
  method: 'GET' | 'POST'
  output: { field: string; kind: 'value' | 'options' }
  inputs: readonly string[]
  execute(
    read: (path: string) => unknown,
    signal: AbortSignal,
  ): Promise<
    | { kind: 'value'; value: Scalar }
    | { kind: 'options'; options: { label: string; value: string | number }[] }
  >
}
export interface ReactionSourceState {
  mode: ReactionRequest['mode']
  status:
    | 'idle'
    | 'blocked'
    | 'waiting'
    | 'loading'
    | 'done'
    | 'failed'
    | 'cancelled'
    | 'stale'
    | 'unavailable'
  enabled: boolean
}
interface Binding {
  request: ReactionRequest
  matches: () => boolean
}
const bindings = new WeakMap<Field, Binding[]>()

export function registerReactionRequest(
  field: Field,
  request: ReactionRequest,
  matches: () => boolean,
) {
  if (!bindings.has(field)) bindings.set(field, [])
  bindings.get(field).push({ request, matches })
}

type Status = ReactionSourceState['status']
type Listener = (id: string, state?: ReactionSourceState) => void
// Track edits inside arrays and plain bodies. Files and other opaque values
// are watched by identity. No serialization or request payload is retained.
function trackInputs(form: Form, paths: readonly string[]) {
  const seen = new WeakSet<object>()
  let remaining = 100000
  function visit(value: unknown, depth: number) {
    if (depth > 64 || --remaining < 0)
      throw new RangeError('Connector input limit')
    if (!value || typeof value !== 'object' || seen.has(value)) return
    seen.add(value)
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) visit(value[i], depth + 1)
    } else if (
      [Object.prototype, null].includes(Object.getPrototypeOf(value))
    ) {
      for (const key of Object.keys(value))
        visit(Reflect.get(value, key), depth + 1)
    }
  }
  for (const path of paths) {
    const value = reactionInput(form, path)
    if (path.startsWith('$') && value === undefined) return false
    visit(value, 0)
  }
  return true
}
interface Control {
  run(): void
  cancel(): void
  dispose(): void
}

// Merely mounting a form (including an imported document) never sends a request.
// The host explicitly enables an automatic read or invokes a single manual call.
export function createReactionSources(
  form: Form,
  sources: readonly ReactionSource[],
  notify: Listener = () => {},
) {
  const controls = new Map<string, Control>()
  const owners = new Map<Field, () => void>()
  const originals = new Map<
    Field,
    { before: Field['dataSource']; applied: Field['dataSource']; id: string }
  >()
  function restore(field: Field, id: string) {
    const saved = originals.get(field)
    if (saved?.id !== id) return
    if (field.dataSource === saved.applied) field.setDataSource(saved.before)
    originals.delete(field)
  }
  function attach(field: Field, { request, matches }: Binding) {
    const { connector: id, mode, debounceMs } = request
    const candidates = sources.filter((s) => s.id === id)
    const source = candidates[0]
    const publish = (status: Status) => notify(id, { mode, enabled, status })
    let enabled = false
    if (
      candidates.length !== 1 ||
      form.query(source.output.field).take() !== field ||
      (mode === 'auto' &&
        (source.method !== 'GET' ||
          (source.output.kind === 'value' &&
            source.inputs.some((path) => form.query(path).take() === field))))
    ) {
      publish('unavailable')
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    let current: AbortController | undefined
    let eligible = false
    let disposed = false
    let loading = false
    function abort() {
      clearTimeout(timer)
      timer = undefined
      const previous = current
      current = undefined
      if (owners.get(field) === supersede) owners.delete(field)
      if (loading) field.loading = false
      loading = false
      previous?.abort()
    }
    function supersede() {
      abort()
      publish('stale')
    }
    function schedule() {
      owners.get(field)?.()
      owners.set(field, supersede)
      const controller = (current = new AbortController())
      const destination = () =>
        source.output.kind === 'options' ? field.dataSource : field.value
      const before = destination()
      const valid = () =>
        !disposed &&
        eligible &&
        current === controller &&
        form.query(source.output.field).take() === field &&
        Object.is(destination(), before)
      async function send() {
        if (!valid()) {
          if (current === controller) supersede()
          return
        }
        loading = !field.loading
        if (loading) field.loading = true
        if (current !== controller) return
        publish('loading')
        try {
          const result = await source.execute((path) => {
            if (!source.inputs.includes(path)) throw new Error('Unbound input')
            return reactionInput(form, path)
          }, controller.signal)
          if (!valid()) {
            if (current === controller) supersede()
            return
          }
          if (result.kind !== source.output.kind)
            throw new Error('Unexpected response kind')
          if (result.kind === 'options') {
            const saved = originals.get(field)
            const before =
              saved && saved.applied === field.dataSource
                ? saved.before
                : field.dataSource
            field.setDataSource(result.options)
            originals.set(field, { before, applied: field.dataSource, id })
          } else field.setValue(result.value)
          if (current === controller) publish('done')
        } catch {
          if (current === controller) publish('failed')
        } finally {
          if (current === controller) {
            current = undefined
            owners.delete(field)
            if (loading) field.loading = false
            loading = false
          }
        }
      }
      if (debounceMs) {
        timer = setTimeout(send, debounceMs)
        publish('waiting')
      } else void send()
    }
    const stop = reaction(
      () => {
        try {
          if (!matches()) return false
          return trackInputs(form, source.inputs)
        } catch {
          return false
        }
      },
      (allowed) =>
        untracked(() => {
          eligible = allowed
          const stale = !!current
          abort()
          if (!eligible) {
            restore(field, id)
            publish('blocked')
          } else if (enabled) schedule()
          else publish(stale ? 'stale' : 'idle')
        }),
      { fireImmediately: true, equals: () => false },
    )
    let releasing = false
    const release = () => {
      releasing = true
      control.dispose()
    }
    const control: Control = {
      run() {
        if (disposed || field.unmounted || field.destroyed) return
        enabled = mode === 'auto'
        if (!eligible) {
          publish('blocked')
          return
        }
        schedule()
      },
      cancel() {
        enabled = false
        abort()
        restore(field, id)
        publish(eligible ? 'cancelled' : 'blocked')
      },
      dispose() {
        if (disposed) return
        disposed = true
        stop()
        abort()
        restore(field, id)
        controls.delete(id)
        notify(id)
        const i = field.disposers.indexOf(release)
        if (!releasing && i >= 0) field.disposers.splice(i, 1)
      },
    }
    controls.set(id, control)
    field.disposers.push(release)
  }
  function mount(field: unknown) {
    if (isField(field))
      for (const binding of bindings.get(field) ?? []) {
        if (!controls.has(binding.request.connector)) attach(field, binding)
      }
  }
  const subscription = form.subscribe(({ type, payload }) => {
    if (type === LifeCycleTypes.ON_FIELD_INIT) mount(payload)
    if (type === LifeCycleTypes.ON_FIELD_UNMOUNT && isField(payload)) {
      for (const { request } of bindings.get(payload) ?? [])
        controls.get(request.connector)?.cancel()
    }
    if (type === LifeCycleTypes.ON_FORM_UNMOUNT) dispose()
  })
  form.query('*').forEach(mount)
  let closed = false
  function dispose() {
    if (closed) return
    closed = true
    form.unsubscribe(subscription)
    for (const control of controls.values()) control.dispose()
  }
  return {
    run: (id: string) => controls.get(id)?.run(),
    cancel: (id: string) => controls.get(id)?.cancel(),
    dispose,
  }
}
