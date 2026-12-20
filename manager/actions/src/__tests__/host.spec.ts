import { test, expect, vi } from 'vitest'
import {
  createActionEngine,
  registerHostActions,
  hostActionCatalog,
  type ActionStep,
  type HostExtension,
  type HostInvocation,
} from '../index'

const target = { nodeId: 'order', rowId: 'row-1', event: 'click' } as const
const doc = (...click: ActionStep[]) => ({ version: 1, events: { click } })
const call = {
  id: 'quote',
  type: 'host.call',
  handler: 'travel.quote',
  input: { qty: { kind: 'ref', scope: 'field', path: 'qty' } },
} as const
const emit = { id: 'notice', type: 'host.emit', event: 'travel.saved' } as const
const quote = {
  type: 'host.call',
  id: call.handler,
  name: 'Quote',
  inputs: { qty: 'number' },
  outputs: { price: 'number' },
} as const
const notice = { type: 'host.emit', id: emit.event, name: 'Saved' } as const
const invocation = { ...target, read: () => 3 }

test('publishes metadata only and rejects duplicate or unsafe extensions without changing the registry', () => {
  const engine = createActionEngine()
  const listener = {
    ...notice,
    run: vi.fn(),
    allow: () => true,
    secret: 'private',
  }
  const catalog = hostActionCatalog([listener])
  expect(catalog).toEqual([{ ...notice, inputs: {} }])
  expect(Object.isFrozen(catalog[0].inputs)).toBe(true)
  for (const bad of [
    listener,
    { ...listener, id: 'constructor' },
    { ...listener, id: 'bad', outputs: { price: 'number' } },
    { ...listener, id: 'bad', inputs: { 'foo.bar': 'number' } },
  ])
    expect(() =>
      registerHostActions(engine.registry, [listener, bad as HostExtension]),
    ).toThrow()
  expect(engine.registry.resolve('host.emit')).toBeUndefined()
})
test('preflights names, input keys, command kind and target policy before earlier effects', async () => {
  const engine = createActionEngine()
  const send = vi.fn()
  registerHostActions(engine.registry, [
    { ...quote, run: vi.fn(), allow: (t) => t.rowId === 'row-1' },
    { ...notice, run: send },
  ])
  for (const step of [
    { ...call, handler: notice.id },
    { ...call, handler: 'not.registered' },
    { ...call, input: {} },
    { ...call, input: { ...call.input, other: call.input.qty } },
  ]) {
    expect(
      (await engine.dispatch(doc(emit, step), invocation)).diagnostic?.code,
    ).toBe('denied')
  }
  expect(
    engine.check(doc(emit, call), { ...target, rowId: 'other' })?.code,
  ).toBe('denied')
  expect(send).not.toHaveBeenCalled()
})
test('does not await listeners, isolates rejected delivery and ignores all notification results', async () => {
  const engine = createActionEngine()
  const listener = vi
    .fn()
    .mockImplementationOnce(() => new Promise(() => {}))
    .mockRejectedValueOnce(Error('secret'))
    .mockImplementationOnce(() => {
      throw Error('private')
    })
  registerHostActions(engine.registry, [{ ...notice, run: listener }])
  const result = await engine.dispatch(
    doc(emit, { ...emit, id: 'second' }, { ...emit, id: 'third' }),
    target,
  )
  expect(listener).toHaveBeenCalledTimes(3)
  expect(result.status).toBe('success')
  expect(result.results.notice).toEqual({ status: 'success' })
})
test('awaits calls, publishes only declared outputs and gives listeners only their own inputs', async () => {
  const engine = createActionEngine()
  const send = vi.fn()
  let finish: (v: unknown) => void
  const run = vi.fn(
    (req: HostInvocation) =>
      new Promise((resolve) => {
        expect(req.input.qty).toBe(3)
        finish = resolve
      }),
  )
  registerHostActions(engine.registry, [
    { ...quote, run },
    { ...notice, inputs: { total: 'number' }, run: send },
  ])
  const pending = engine.dispatch(
    doc(call, {
      ...emit,
      input: {
        total: { kind: 'ref', scope: 'results', path: 'quote.data.price' },
      },
    }),
    invocation,
  )
  await Promise.resolve()
  expect(send).not.toHaveBeenCalled()
  finish({ price: 15, token: 'private' })
  const result = await pending
  expect(result.results.quote).toEqual({
    status: 'success',
    data: { price: 15 },
  })
  expect(send.mock.calls[0][0]).toEqual({
    ...target,
    input: { total: 15 },
    signal: expect.anything(),
  })
  expect(JSON.stringify(result)).not.toContain('private')
})
test('rejects invalid scalar inputs and outputs, does not invoke getters or publish exceptions', async () => {
  const engine = createActionEngine()
  const get = vi.fn()
  const run = vi
    .fn()
    .mockReturnValueOnce(Object.defineProperty({}, 'price', { get }))
    .mockReturnValueOnce({ price: Infinity })
    .mockRejectedValueOnce(Error('secret'))
  registerHostActions(engine.registry, [{ ...quote, run }])
  for (const code of [
    'host_invalid_input',
    'host_invalid_output',
    'host_invalid_output',
    'host_failed',
  ]) {
    const result = await engine.dispatch(
      doc(call),
      code === 'host_invalid_input'
        ? { ...target, read: () => false }
        : invocation,
    )
    expect(result.results.quote).toEqual({ status: 'failed', error: { code } })
  }
  expect(get).not.toHaveBeenCalled()
})
test.each(['abort', 'edit', 'policy', 'dispose'])(
  'discards late results after %s',
  async (mode) => {
    const engine = createActionEngine()
    let qty = 3,
      allowed = true,
      signal: AbortSignal,
      finish: () => void
    const release = registerHostActions(engine.registry, [
      {
        ...quote,
        allow: () => allowed,
        run: (req) =>
          new Promise((resolve) => {
            signal = req.signal
            finish = () => resolve({ price: 12 })
          }),
      },
    ])
    const pending = engine.dispatch(doc(call), { ...target, read: () => qty })
    await Promise.resolve()
    if (mode === 'abort') engine.cancel(target)
    if (mode === 'edit') qty++
    if (mode === 'policy') allowed = false
    if (mode === 'dispose') release()
    finish()
    const result = await pending
    expect(signal.aborted).toBe(mode === 'abort')
    expect(result.status).toBe(mode === 'abort' ? 'cancelled' : 'stale')
    expect(JSON.stringify(result)).not.toContain('price')
  },
)
