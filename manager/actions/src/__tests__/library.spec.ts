import { expect, test, vi } from 'vitest'
import {
  createActionEngine,
  parseActionLibrary,
  actionCalls,
  type ActionStep,
  type GlobalAction,
  type ActionLibrary,
} from '../index'
const target = { event: 'click', nodeId: 'button', rowId: 'item-3' } as const
const call = (action: string, id = 'invoke') =>
  ({ type: 'action.call', action, id }) as const
const doc = (...click: ActionStep[]) => ({ version: 1, events: { click } })
const library = (...actions: GlobalAction[]): ActionLibrary => ({
  version: 1,
  actions,
})
const action = (id: string, ...steps: ActionStep[]) => ({ id, name: id, steps })
const check = { id: 'check', type: 'form.validate' } as const
const send = { id: 'send', type: 'form.submit' } as const

test('detects recursive dependencies through all branches and rejects missing and duplicate definitions', () => {
  const hidden: ActionStep = {
    id: 'guard',
    type: 'try',
    steps: [check],
    finally: [{ id: 'p', type: 'parallel', steps: [call('first')] }],
  }
  expect(actionCalls([hidden])).toEqual([call('first')])
  expect(() =>
    parseActionLibrary(
      library(action('first', call('second')), action('second', hidden)),
    ),
  ).toThrow(/cycle/)
  expect(() =>
    parseActionLibrary(library(action('first', call('first')))),
  ).toThrow(/cycle/)
  expect(() =>
    parseActionLibrary(library(action('first', call('missing')))),
  ).toThrow(/reference/)
  expect(() =>
    parseActionLibrary(library(action('first', check), action('first', send))),
  ).toThrow(/duplicate/)
  expect(() =>
    parseActionLibrary(
      library(action('first', { ...send, id: 'constructor' })),
    ),
  ).toThrow()
})
test('bounds expansion across branches, repeated calls and the caller', () => {
  const steps = Array.from({ length: 51 }, (_, i) => ({
    ...check,
    id: 'c' + i,
  }))
  const block = action('block', ...steps)
  const twice = [call('block', 'a'), call('block', 'b')]
  expect(() =>
    parseActionLibrary(library(block, action('twice', ...twice))),
  ).toThrow(/limit/)
  const engine = createActionEngine({ library: library(block) })
  engine.registry.register('form.validate', () => ({ status: 'success' }))
  expect(engine.check(doc(...twice), target)?.code).toBe('invalid_document')
})
test('inspects transitive permissions before any earlier effect and isolates sessions', async () => {
  const catalog = library(action('outer', call('inner')), action('inner', send))
  const engine = createActionEngine({ library: catalog })
  const first = vi.fn(() => ({ status: 'success' }) as const)
  engine.registry.register('form.validate', first)
  engine.registry.register('form.submit', first, () => false)
  const request = doc(check, call('outer'))
  expect((await engine.dispatch(request, target)).diagnostic).toMatchObject({
    code: 'denied',
    stepId: 'invoke',
  })
  expect(first).not.toHaveBeenCalled()
  expect(createActionEngine().check(doc(call('outer')), target)?.code).toBe(
    'missing_capability',
  )
})
test('passes typed arguments in event.payload, keeps the origin, isolates step IDs and stops locally', async () => {
  const quote: GlobalAction = {
    id: 'quote',
    name: 'Quote',
    inputs: { amount: 'number' },
    steps: [
      {
        id: 'check',
        type: 'host.emit',
        event: 'review',
        input: {
          price: { kind: 'ref', scope: 'event', path: 'payload.amount' },
        },
      },
      { id: 'end', type: 'stop' },
      send,
    ],
  }
  const engine = createActionEngine({ library: library(quote) })
  quote.steps.length = 0
  const event = vi.fn(
    () => ({ status: 'success', data: { hidden: 'private' } }) as const,
  )
  const submit = vi.fn(() => ({ status: 'success' }) as const)
  engine.registry.register('host.emit', event)
  engine.registry.register('form.submit', submit)
  engine.registry.register('form.validate', () => ({
    status: 'success',
    data: 42,
  }))
  expect(engine.check(doc(call('quote')), target)?.code).toBe(
    'invalid_document',
  )
  const result = await engine.dispatch(
    doc(
      check,
      {
        ...call('quote'),
        input: {
          amount: { kind: 'ref', scope: 'results', path: 'check.data' },
        },
      },
      send,
    ),
    target,
  )
  expect(result.status).toBe('success')
  expect(result.results).toEqual({
    check: { status: 'success', data: 42 },
    invoke: { status: 'success' },
    send: { status: 'success' },
  })
  expect(event).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ ...target, input: { price: 42 } }),
  )
  expect(submit).toHaveBeenCalledOnce()
})
test('propagates cancellation and returns the failing step code to the outer catch', async () => {
  const engine = createActionEngine({
    library: library(action('shared', check)),
  })
  const notify = vi.fn(() => ({ status: 'success' }) as const)
  engine.registry.register('host.emit', notify)
  const release = engine.registry.register('form.validate', () => ({
    status: 'failed',
    error: { code: 'validation_failed' },
  }))
  const result = await engine.dispatch(
    doc({
      id: 'guard',
      type: 'try',
      steps: [call('shared')],
      catch: [
        {
          id: 'notice',
          type: 'host.emit',
          event: 'failure',
          input: { reason: { kind: 'ref', scope: 'error', path: 'code' } },
        },
      ],
    }),
    target,
  )
  expect(result.status).toBe('success')
  expect(notify).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ input: { reason: 'validation_failed' } }),
  )
  release()
  let signal: AbortSignal
  engine.registry.register('form.validate', (_, ctx) => {
    signal = ctx.signal
    return new Promise(() => {})
  })
  const pending = engine.dispatch(doc(call('shared')), target)
  await Promise.resolve()
  engine.cancel(target)
  expect((await pending).status).toBe('cancelled')
  expect(signal.aborted).toBe(true)
})
test('a shared action cannot read an undeclared parameter or receive mismatched inputs', async () => {
  const step = {
    id: 'write',
    type: 'field.setValue',
    field: 'city',
    value: { kind: 'ref', scope: 'event', path: 'payload.name' },
  } as const
  expect(() => parseActionLibrary(library(action('write', step)))).toThrow(
    /reference/,
  )
  const engine = createActionEngine({
    library: library({ ...action('write', step), inputs: { name: 'string' } }),
  })
  const write = vi.fn(() => ({ status: 'success' }) as const)
  engine.registry.register('field.setValue', write)
  const result = await engine.dispatch(
    doc({
      ...call('write'),
      input: { name: { kind: 'ref', scope: 'field', path: 'price' } },
    }),
    { ...target, read: () => 123 },
  )
  expect(result.results.invoke).toMatchObject({
    status: 'failed',
    error: { code: 'invalid_action_input' },
  })
  expect(write).not.toHaveBeenCalled()
})
