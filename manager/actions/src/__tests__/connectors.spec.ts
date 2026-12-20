// @vitest-environment node
import { expect, test, vi } from 'vitest'
import { createForm } from '@formivue/core'
import type { RestConnector } from '@formivue/connectors'
import {
  createActionEngine,
  type ActionDocument,
  type ActionPolicy,
} from '../index'
import { createConnectorActions } from '../connectors'

const quote: RestConnector = {
  id: 'quote',
  name: 'Quote',
  method: 'GET',
  url: '/quote',
  parameters: [{ name: 'qty', field: 'amount' }],
  output: { kind: 'value', field: 'total', path: 'price' },
}
const target = { nodeId: 'buy', event: 'click' } as const
const step = { id: 'price', type: 'connector.run', connector: 'quote' } as const
const doc = (policy: ActionPolicy = 'drop'): ActionDocument => ({
  version: 1,
  policy,
  events: { click: [step] },
})
function setup(item = quote) {
  const form = createForm()
  const amount = form.createField({ name: 'amount', value: 1 })
  const total = form.createField({ name: 'total', value: 0 })
  const calls: {
    url: string
    init: RequestInit
    finish: (v: unknown) => void
  }[] = []
  const engine = createActionEngine()
  const session = createConnectorActions(form, {
    transport: (url, init) =>
      new Promise((resolve) =>
        calls.push({ url, init, finish: (v) => resolve(Response.json(v)) }),
      ),
    resolve: () => 'private-key',
    allow: (_, target) => target.nodeId !== 'blocked',
  })
  session.register(engine.registry, { version: '1.0', connectors: [item] })
  return { form, amount, total, calls, engine, session }
}
test('checks authorization and parameter names before any request', () => {
  const { engine, calls } = setup()
  expect(engine.check(doc(), target)).toBeUndefined()
  expect(engine.check(doc(), { ...target, nodeId: 'blocked' })?.code).toBe(
    'denied',
  )
  for (const invalid of [
    { ...step, connector: 'missing' },
    { ...step, input: { url: { kind: 'literal', value: 'override' } } },
  ]) {
    expect(
      engine.check({ version: 1, events: { click: [invalid] } }, target)?.code,
    ).toBe('denied')
  }
  expect(calls).toHaveLength(0)
})
test('awaits the mapped result, exposes only the mapped scalar, and resolves a named input', async () => {
  const { engine, calls, total } = setup({
    ...quote,
    headers: [{ name: 'Authorization', scheme: 'Bearer', secret: true }],
  })
  const received = vi.fn()
  engine.registry.register('host.emit', (_, ctx) => {
    received(ctx.input)
    return { status: 'success' }
  })
  const pending = engine.dispatch(
    {
      version: 1,
      events: {
        click: [
          { ...step, input: { qty: { kind: 'literal', value: 3 } } },
          {
            id: 'done',
            type: 'host.emit',
            event: 'done',
            input: {
              result: {
                kind: 'ref',
                scope: 'results',
                path: 'price.data.value',
              },
            },
          },
        ],
      },
    },
    target,
  )
  await Promise.resolve()
  expect(calls[0].url).toBe('/quote?qty=3')
  expect(calls[0].init.headers).toMatchObject({
    Authorization: 'Bearer private-key',
  })
  expect(received).not.toHaveBeenCalled()
  calls[0].finish({ price: 15, raw: 'private-key' })
  const result = await pending
  expect(JSON.stringify(result)).not.toContain('private-key')
  expect(received).toHaveBeenCalledWith({ result: 15 })
  expect(total.value).toBe(15)
})
test('refuses echoed credentials without publishing a value', async () => {
  const { engine, calls, total } = setup({
    ...quote,
    headers: [{ name: 'X-Api-Key', secret: true }],
  })
  const pending = engine.dispatch(doc(), target)
  await Promise.resolve()
  calls[0].finish({ price: 'token:private-key' })
  expect(await pending).toMatchObject({
    status: 'failed',
    results: { price: { error: { code: 'connector_failed' } } },
  })
  expect(total.value).toBe(0)
})
test.each(['drop', 'restart', 'queue', 'parallel'] as const)(
  'handles %s with an uncooperative transport',
  async (policy) => {
    const { engine, total, calls } = setup()
    const first = engine.dispatch(doc(policy), target)
    await Promise.resolve()
    const second = engine.dispatch(doc(policy), target)
    await Promise.resolve()
    if (policy === 'drop' || policy === 'queue') {
      expect(calls).toHaveLength(1)
      calls[0].finish({ price: 1 })
      expect((await first).status).toBe('success')
      if (policy === 'drop') {
        expect((await second).diagnostic?.code).toBe('busy')
        return
      }
      await vi.waitFor(() => expect(calls).toHaveLength(2))
    } else {
      expect(calls[0].init.signal.aborted).toBe(true)
      expect((await first).status).toBe(
        policy === 'restart' ? 'cancelled' : 'stale',
      )
    }
    calls[1].finish({ price: 2 })
    expect((await second).status).toBe('success')
    calls[0].finish({ price: 1 })
    expect(total.value).toBe(2)
  },
)
test.each([
  'cancel',
  'dispose',
  'manual',
  'edited',
  'target',
  'removed',
  'dynamic',
])('prevents stale writes after %s', async (mode) => {
  const { engine, total, amount, calls, session } = setup()
  let current = true
  let value = 3
  const document = doc()
  if (mode === 'dynamic')
    document.events.click = [
      {
        ...step,
        input: { qty: { kind: 'ref', scope: 'field', path: 'count' } },
      },
    ]
  const pending = engine.dispatch(document, {
    ...target,
    isCurrent: () => current,
    read: () => value,
  })
  await Promise.resolve()
  if (mode === 'cancel') engine.cancel(target)
  if (mode === 'dispose') session.dispose()
  if (mode === 'removed') current = false
  if (mode === 'dynamic') value++
  if (mode === 'edited') amount.setValue(2)
  if (mode === 'target') total.setValue(5)
  if (mode === 'manual') {
    const manual = session.run(quote)
    calls[1].finish({ price: 5 })
    await manual
  }
  if (['dispose', 'cancel', 'manual'].includes(mode))
    expect(calls[0].init.signal.aborted).toBe(true)
  calls[0].finish({ price: 1 })
  expect((await pending).status).toBe(mode === 'cancel' ? 'cancelled' : 'stale')
  expect(total.value).toBe(['target', 'manual'].includes(mode) ? 5 : 0)
})
test('uses custom POST substitutions and restores option lists at disposal', async () => {
  const { engine, total, calls, session } = setup({
    ...quote,
    method: 'POST',
    parameters: [],
    body: { kind: 'json', value: { kind: 'field', path: 'amount' } },
    output: {
      kind: 'options',
      field: 'total',
      path: 'prices',
      label: 'name',
      value: 'id',
    },
  })
  const original = total.dataSource
  const pending = engine.dispatch(
    {
      version: 1,
      events: {
        click: [{ ...step, input: { amount: { kind: 'literal', value: 7 } } }],
      },
    },
    target,
  )
  await Promise.resolve()
  expect(calls[0].init.body).toBe('7')
  calls[0].finish({ prices: [{ name: 'Standard', id: 1, internal: true }] })
  expect(await pending).toMatchObject({
    status: 'success',
    results: {
      price: {
        data: { kind: 'options', options: [{ label: 'Standard', value: 1 }] },
      },
    },
  })
  expect(total.dataSource).toEqual([{ label: 'Standard', value: 1 }])
  session.dispose()
  expect(total.dataSource).toEqual(original)
})

test.each(['move', 'remove'])(
  'ignores a response after a real row %s even with identical field values',
  async (operation) => {
    const { engine, form, calls } = setup({
      ...quote,
      output: { kind: 'value', field: 'lines.0.price', path: 'price' },
    })
    const rows = form.createArrayField({
      name: 'lines',
      value: [
        { id: 'a', price: 1 },
        { id: 'b', price: 1 },
      ],
    })
    for (const i of [0, 1])
      form.createField({ basePath: 'lines.' + i, name: 'price' })
    const pending = engine.dispatch(doc(), { ...target, rowId: 'a' })
    await Promise.resolve()
    if (operation === 'move') await rows.move(0, 1)
    else await rows.remove(0)
    calls[0].finish({ price: 99 })
    expect((await pending).status).toBe('stale')
    expect(rows.value[0]).toEqual({ id: 'b', price: 1 })
  },
)
