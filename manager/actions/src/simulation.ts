import type { Scalar } from '@formivue/shared/expressions'
import {
  catalog,
  parseActionDocument,
  snapshot,
  actionLimits,
  isActionFieldPath,
  type ActionEvent,
  type ActionStep,
} from './contract'
import {
  createActionEngine,
  type ActionTrace,
  type ActionDiagnostic,
} from './engine'
import { allowedState, validStateValue } from './field-state'
import { parseActionLibrary, type ActionLibrary } from './library'
import type {
  ActionCapability,
  ActionData,
  ActionHandler,
  ActionOutcome,
} from './registry'

export interface ActionScenario {
  values?: Record<string, ActionData>
  initial?: Record<string, ActionData>
  context?: Record<string, ActionData>
  steps?: Record<string, ActionData>
  row?: Record<string, ActionData>
  payload?: ActionData
  responses?: Record<string, ActionOutcome>
}
export interface ActionSimulationOptions {
  library?: ActionLibrary
  event?: ActionEvent
  nodeId?: string
  rowId?: string
  /** Explicitly allow non-sensitive numeric and boolean field effects. */
  visible?: readonly string[]
}
export interface ActionEffect {
  path: string
  field: string
  property: string
  changed: boolean
  before: number | boolean | '•••' | null
  after: number | boolean | '•••' | null
}
export type SimulationIssue = {
  path?: string
  code:
    | ActionDiagnostic['code']
    | 'invalid_scenario'
    | 'missing_response'
    | 'mock_failed'
    | 'invalid_state'
    | 'evaluation_failed'
    | 'concurrent_write'
    | 'effect_limit'
}
export interface ActionSimulation {
  status: ActionOutcome['status']
  trace: ActionTrace[]
  effects: ActionEffect[]
  diagnostics: SimulationIssue[]
  replay: () => Promise<ActionSimulation>
}

const local = new Set([
  'form.patch',
  'form.reset',
  'field.setValue',
  'field.setState',
  'field.reset',
  'field.focus',
  'form.clearErrors',
  'ui.notify',
])
const controls = new Set([
  'condition',
  'parallel',
  'sequence',
  'try',
  'stop',
  'action.call',
])
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
function validateScenario(input: unknown): ActionScenario {
  const data = snapshot(input, false)
  const invalid = () => {
    throw new TypeError('Invalid simulation input')
  }
  if (!record(data)) throw new TypeError('Invalid simulation input')
  for (const [key, value] of Object.entries(data)) {
    if (key === 'payload') continue
    if (
      !['values', 'initial', 'context', 'steps', 'row', 'responses'].includes(
        key,
      ) ||
      !record(value)
    )
      invalid()
  }
  for (const item of Object.values(data.responses ?? {})) {
    if (
      !record(item) ||
      typeof item.status !== 'string' ||
      !['success', 'failed', 'skipped', 'stale', 'cancelled'].includes(
        item.status,
      ) ||
      (item.status === 'failed' &&
        (!record(item.error) ||
          typeof item.error.code !== 'string' ||
          !item.error.code))
    )
      invalid()
  }
  return data as ActionScenario
}

/** Generate fixtures from structure only, without copying any actual field or command values. */
export function createActionScenario(
  input: unknown,
  options: ActionSimulationOptions = {},
): ActionScenario {
  const doc = parseActionDocument(input)
  const library = options.library
    ? parseActionLibrary(options.library).actions
    : []
  const responses: Record<string, ActionOutcome> = {}
  let budget: number = actionLimits.steps
  function visit(list: ActionStep[], prefix = '') {
    for (const step of list) {
      if (--budget < 0) throw new RangeError('Simulation limit')
      const path = prefix + step.id
      if ('steps' in step) visit(step.steps, path + '/')
      if (step.type === 'condition') {
        visit(step.then, path + '/')
        visit(step.else ?? [], path + '/')
      }
      if (step.type === 'try') {
        visit(step.catch ?? [], path + '/')
        visit(step.finally ?? [], path + '/')
      }
      if (step.type === 'action.call')
        visit(
          library.find((a) => a.id === step.action)?.steps ?? [],
          path + '/',
        )
      if (!controls.has(step.type) && !local.has(step.type))
        responses[path] =
          step.type === 'ui.confirm'
            ? { status: 'cancelled' }
            : { status: 'success' }
    }
  }
  visit(doc.events[options.event ?? 'click'] ?? [])
  return {
    values: {},

    context: {},
    steps: {},
    row: {},
    payload: {},
    responses,
  }
}

function read(root: unknown, path: string): unknown {
  if (!path) return root
  const parts = path.split('.')
  function at(value: unknown, index: number): unknown {
    if (index === parts.length) return value
    const key = parts[index]
    if (key === '*' && Array.isArray(value))
      return value.flatMap((item) => at(item, index + 1))
    if (
      value &&
      typeof value === 'object' &&
      Object.prototype.hasOwnProperty.call(value, key)
    )
      return at(Reflect.get(value, key), index + 1)
  }
  return at(root, 0)
}

function write(
  root: Record<string, ActionData>,
  path: string,
  value: Scalar | undefined,
) {
  const parts = path.split('.')
  function checkIndex(container: object, key: string) {
    if (
      Array.isArray(container) &&
      (!/^\d+$/.test(key) || Number(key) > container.length)
    )
      throw new TypeError('Invalid array index')
  }
  let current: object = root
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]
    checkIndex(current, key)
    if (!Object.prototype.hasOwnProperty.call(current, key)) {
      Reflect.set(current, key, /^\d+$/.test(parts[i + 1]) ? [] : {})
    }
    current = Reflect.get(current, key)
    if (!current || typeof current !== 'object')
      throw new TypeError('Invalid field')
  }
  const key = parts[parts.length - 1]
  checkIndex(current, key)
  if (value === undefined && !Array.isArray(current))
    Reflect.deleteProperty(current, key)
  else Reflect.set(current, key, value ?? null)
}

/** The replay closure owns its input snapshot. Only the redacted projection is serializable. */
export async function simulateActions(
  input: unknown,
  scenario: ActionScenario = {},
  options: ActionSimulationOptions = {},
): Promise<ActionSimulation> {
  const { event = 'click', nodeId = 'simulation', rowId } = options
  const visible = new Set(options.visible)
  let doc: ReturnType<typeof parseActionDocument>
  let library: ActionLibrary
  let data: ActionScenario
  function failure(code: SimulationIssue['code']): ActionSimulation {
    return {
      status: 'failed',
      trace: [],
      effects: [],
      diagnostics: [{ code }],
      replay: async () => failure(code),
    }
  }
  try {
    doc = parseActionDocument(input)
    library = parseActionLibrary(options.library ?? { version: 1, actions: [] })
  } catch {
    return failure('invalid_document')
  }
  try {
    data = validateScenario(scenario)
  } catch {
    return failure('invalid_scenario')
  }
  async function replay(): Promise<ActionSimulation> {
    const trace: ActionTrace[] = []
    const effects: ActionEffect[] = []
    const diagnostics: SimulationIssue[] = []
    const parallel = new Set<string>()
    const writes = new Map<string, string>()
    const initial = data.initial ?? data.values ?? {}
    let values = snapshot(data.values ?? {}, false) as Record<
      string,
      ActionData
    >
    const state = new Map<string, Scalar>()
    function effect(
      path: string,
      field: string,
      property: string,
      before: unknown,
      after: unknown,
    ) {
      const show = (v: unknown) =>
        v == null
          ? null
          : visible.has(field) &&
              !/(password|secret|token|key|auth|pin|card|credential|cookie|session|code|otp)/i.test(
                field,
              ) &&
              (typeof v === 'number' || typeof v === 'boolean')
            ? v
            : ('•••' as const)
      if (effects.length >= actionLimits.nodes) {
        if (!diagnostics.some((d) => d.code === 'effect_limit'))
          diagnostics.push({ code: 'effect_limit' })
        return
      }
      for (const parent of parallel) {
        if (!path.startsWith(parent + '/')) continue
        const branch = path.slice(parent.length + 1).split('/')[0]
        const target = parent + '/' + field + '/' + property
        if (writes.has(target) && writes.get(target) !== branch)
          diagnostics.push({ path, code: 'concurrent_write' })
        writes.set(target, branch)
      }
      effects.push({
        path,
        field,
        property,
        before: show(before),
        after: show(after),
        changed: !Object.is(before, after),
      })
    }
    const engine = createActionEngine({
      library,
      onTrace: (item) => {
        trace.push(item)
        if (item.type === 'parallel') parallel.add(item.path)
        if (
          item.phase === 'finish' &&
          item.status === 'failed' &&
          !diagnostics.some(
            (d) => d.path === item.path || d.path?.startsWith(item.path + '/'),
          )
        )
          diagnostics.push({ path: item.path, code: 'evaluation_failed' })
      },
    })
    const handle: ActionHandler = (step, ctx) => {
      const path = ctx.stepPath
      function fail(code: 'invalid_state' | 'missing_response'): ActionOutcome {
        diagnostics.push({ path, code })
        return { status: 'failed', error: { code } }
      }
      const ok = { status: 'success' } as const
      switch (step.type) {
        case 'form.patch':
        case 'field.reset':
        case 'field.setValue': {
          const entries =
            step.type === 'form.patch'
              ? Object.entries(step.values).map(
                  ([field, expr]) => [field, ctx.evaluate(expr)] as const,
                )
              : [
                  [
                    step.field,
                    step.type === 'field.reset'
                      ? read(initial, step.field)
                      : ctx.evaluate(step.value),
                  ] as const,
                ]
          const next = snapshot(values, false) as Record<string, ActionData>
          const paths = new Set(entries.map(([name]) => name))
          if (!paths.size) return fail('invalid_state')
          for (const [field, value] of entries) {
            for (
              let i = field.indexOf('.');
              i !== -1;
              i = field.indexOf('.', i + 1)
            )
              if (paths.has(field.slice(0, i))) return fail('invalid_state')
            if (
              !isActionFieldPath(field) ||
              (typeof value === 'object' && value !== null)
            )
              return fail('invalid_state')
            write(next, field, value as Scalar)
          }
          snapshot(next, false)
          for (const [field, value] of entries)
            effect(path, field, 'value', read(values, field), value)
          values = next
          return ok
        }
        case 'form.reset': {
          const next = snapshot(initial, false) as Record<string, ActionData>
          function changes(before: unknown, after: unknown, field: string) {
            if (Object.is(before, after)) return
            if (
              (before && typeof before === 'object') ||
              (after && typeof after === 'object')
            ) {
              for (const key of new Set([
                ...Object.keys(
                  before && typeof before === 'object' ? before : {},
                ),
                ...Object.keys(after && typeof after === 'object' ? after : {}),
              ])) {
                const name = field ? field + '.' + key : key
                if (isActionFieldPath(name))
                  changes(read(before, key), read(after, key), name)
              }
            } else effect(path, field, 'value', before, after)
          }
          changes(values, next, '')
          values = next
          return ok
        }
        case 'field.setState': {
          if (!allowedState(step.state)) return fail('invalid_state')
          const changes = Object.entries(step.state).map(
            ([key, expr]) => [key, ctx.evaluate(expr)] as const,
          )
          if (changes.some(([key, v]) => !validStateValue(key, v)))
            return fail('invalid_state')
          for (const [key, v] of changes) {
            const id = step.field + '/' + key
            effect(path, step.field, key, state.get(id), v)
            state.set(id, v)
          }
          return ok
        }
        default: {
          if (local.has(step.type)) return ok
          if (!Object.prototype.hasOwnProperty.call(data.responses ?? {}, path))
            return fail('missing_response')
          const result = data.responses![path]
          if (result.status === 'failed')
            diagnostics.push({ path, code: 'mock_failed' })
          return result
        }
      }
    }
    for (const type of Object.keys(catalog))
      if (!controls.has(type))
        engine.registry.register(type as ActionCapability, handle)
    try {
      const result = await engine.dispatch(doc, {
        event,
        nodeId,
        rowId,
        payload: data.payload,
        read: (ref) => {
          if (ref.scope === 'field') return read(values, ref.path)
          if (
            ref.scope === 'row' ||
            ref.scope === 'steps' ||
            ref.scope === 'context'
          )
            return read(data[ref.scope], ref.path)
        },
      })
      if (result.diagnostic)
        diagnostics.push({
          code: result.diagnostic.code,
          path: result.diagnostic.stepId,
        })
      return { status: result.status, trace, effects, diagnostics, replay }
    } finally {
      engine.dispose()
    }
  }
  return replay()
}
