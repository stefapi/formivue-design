import { test, expect, vi } from 'vitest'
import {
  connectorInputPaths,
  connectorRequest,
  executeConnector,
  resolveConnectorBody,
  testConnector,
  validateConnectorBody,
  validateConnectorDocument,
  type RestConnector,
  type ConnectorBody,
} from '../index'

const amount = { kind: 'field', path: 'travel.amount' } as const
const body: ConnectorBody = {
  kind: 'json',
  value: {
    kind: 'object',
    properties: {
      budget: amount,
      employee: {
        kind: 'object',
        properties: {
          name: { kind: 'field', path: 'name' },
          currency: { kind: 'literal', value: 'EUR' },
        },
      },
      flags: {
        kind: 'array',
        items: [
          { kind: 'literal', value: false },
          { kind: 'literal', value: null },
          { kind: 'literal', value: 1 },
          amount,
        ],
      },
      expenses: { kind: 'field', path: 'rows' },
    },
  },
}
const request: RestConnector = {
  id: 'trip',
  name: 'Trip',
  method: 'POST',
  url: '/trips',
  parameters: [],
  body,
  headers: [{ name: 'Authorization', secret: true, scheme: 'Bearer' }],
  output: { kind: 'value', field: 'tripId', path: 'id' },
}

test('round-trips JSON and sends the same typed payload when building, testing and running', async () => {
  const restored: unknown = JSON.parse(
    JSON.stringify({ version: '1.0', connectors: [request] }),
  )
  validateConnectorDocument(restored)
  const item = restored.connectors[0]
  const data: Record<string, unknown> = {
    'travel.amount': 0,
    name: '"Camille"\n{{other}}',
    rows: [{ qty: 2, paid: true }],
  }
  const read = vi.fn((key: string) => data[key])
  const resolve = () => 'token'
  const { url, init } = connectorRequest(item, read, resolve)
  expect(url).toBe('/trips')
  expect(connectorInputPaths(item)).toEqual(['travel.amount', 'name', 'rows'])
  expect(read).toHaveBeenCalledTimes(3)
  expect(JSON.parse(String(init.body))).toEqual({
    budget: 0,
    employee: { name: data.name, currency: 'EUR' },
    flags: [false, null, 1, 0],
    expenses: data.rows,
  })
  expect(init.headers).toMatchObject({
    'Content-Type': 'application/json',
    Authorization: 'Bearer token',
  })
  const send = vi.fn(async () => new Response('{"id":42}'))
  await testConnector(item, read, send, undefined, resolve)
  await expect(
    executeConnector(item, read, send, undefined, resolve),
  ).resolves.toEqual({ kind: 'value', value: 42 })
  expect(send).toHaveBeenCalledTimes(2)
  for (const i of [1, 2])
    expect(send).toHaveBeenNthCalledWith(i, url, expect.objectContaining(init))
})
test('resolves a root array or scalar and snapshots structured field values', () => {
  const rows = [{ x: 1 }]
  const result = resolveConnectorBody(
    { kind: 'json', value: amount },
    () => rows,
  )
  rows[0].x = 2
  expect(result).toEqual([{ x: 1 }])
  expect(
    resolveConnectorBody(
      { kind: 'json', value: { kind: 'literal', value: null } },
      vi.fn(),
    ),
  ).toBeNull()
})
test('rejects malformed, ambiguous or unsafe definitions before reading any fields', async () => {
  const send = vi.fn()
  const read = vi.fn()
  for (const patch of [
    { method: 'GET' },
    { parameters: [{ name: 'x', value: 'v' }] },
    ...[
      null,
      { kind: 'text', value: amount },
      ...[
        { kind: 'field', path: 'a.constructor.x' },
        { kind: 'script' },
        { kind: 'literal', value: Infinity },
        { kind: 'array', items: {} },
        { kind: 'field', path: 'x', value: 'v' },
        { kind: 'object', properties: { ['__proto__']: amount } },
      ].map((bad) => ({
        kind: 'json',
        value: { kind: 'array', items: [amount, bad] },
      })),
    ].map((body) => ({ body })),
  ]) {
    const bad = { ...request, ...patch }
    expect(() =>
      validateConnectorDocument({ version: '1.0', connectors: [bad] }),
    ).toThrow()
    await expect(
      testConnector(bad as RestConnector, read, send),
    ).rejects.toThrow()
  }
  const cycle: unknown[] = []
  cycle.push({ kind: 'array', items: cycle })
  expect(() =>
    validateConnectorBody({ kind: 'json', value: cycle[0] }),
  ).toThrow()
  expect(read).not.toHaveBeenCalled()
  expect(send).not.toHaveBeenCalled()
})
test('fails closed on missing or non-JSON data and keeps the original parameter format', async () => {
  const send = vi.fn()
  for (const value of [
    undefined,
    NaN,
    new Date(),
    { nested: undefined },
    [Infinity],
    { constructor: 42 },
  ]) {
    await expect(
      executeConnector(
        request,
        () => value,
        send,
        undefined,
        () => 'token',
      ),
    ).rejects.toThrow(/body field/i)
  }
  expect(send).not.toHaveBeenCalled()
  const old = {
    ...request,
    headers: [],
    body: undefined,
    parameters: [{ name: 'q', field: 'search' }],
  }
  expect(connectorRequest(old, () => false).init.body).toBe('{"q":false}')
  expect(connectorRequest({ ...old, method: 'GET' }, () => false).url).toBe(
    '/trips?q=false',
  )
})

test('maps rows in current order, filters, evaluates formulas lazily and keeps zeroes', async () => {
  const template: ConnectorBody = {
    kind: 'json',
    value: {
      kind: 'map',
      source: { kind: 'field', path: 'lines' },
      template: {
        kind: 'if',
        op: 'eq',
        left: { kind: 'row', path: 'active' },
        right: { kind: 'literal', value: true },
        then: {
          kind: 'object',
          properties: {
            id: { kind: 'row', path: 'product.id' },
            total: {
              kind: 'formula',
              op: 'multiply',
              left: { kind: 'row', path: 'qty' },
              right: { kind: 'field', path: 'price' },
            },
            note: {
              kind: 'if',
              op: 'ne',
              left: { kind: 'row', path: 'note' },
              right: { kind: 'literal', value: null },
              then: { kind: 'row', path: 'note' },
              else: { kind: 'literal', value: '—' },
            },
            discount: {
              kind: 'if',
              op: 'gt',
              left: { kind: 'row', path: 'qty' },
              right: { kind: 'literal', value: 1 },
              then: { kind: 'field', path: 'discount' },
            },
          },
        },
      },
    },
  }
  const rows = [
    { active: true, qty: 0, product: { id: 'A' }, note: '' },
    { active: false },
    { active: true, qty: 2, product: { id: 'B' } },
  ]
  const read = vi.fn((p: string) => ({ lines: rows, price: 5, discount: 1 })[p])
  const connector = {
    ...request,
    headers: [],
    body: JSON.parse(JSON.stringify(template)),
  }
  expect(connectorInputPaths(connector)).toEqual(['lines', 'price', 'discount'])
  const run = () =>
    JSON.parse(String(connectorRequest(connector, read).init.body))
  const a = { id: 'A', total: 0, note: '' },
    b = { id: 'B', total: 10, note: '—', discount: 1 }
  expect(run()).toEqual([a, b])
  expect(read).toHaveBeenCalledTimes(3)
  rows.reverse()
  expect(run()).toEqual([b, a])
  rows.shift()
  read.mockClear()
  expect(run()).toEqual([a])
  expect(read).not.toHaveBeenCalledWith('discount')
  rows.length = 0
  expect(run()).toEqual([])
  const send = vi.fn(async () => new Response('{"id":2}'))
  await testConnector(connector, read, send)
  await executeConnector(connector, read, send)
  expect(send).toHaveBeenCalledTimes(2)
  for (const i of [1, 2])
    expect(send).toHaveBeenNthCalledWith(
      i,
      '/trips',
      expect.objectContaining({ body: '[]' }),
    )
})

test('scopes nested maps to the nearest row and omits array entries without holes', () => {
  const template: ConnectorBody = {
    kind: 'json',
    value: {
      kind: 'map',
      source: { kind: 'field', path: 'groups' },
      template: {
        kind: 'map',
        source: { kind: 'row', path: 'values' },
        template: {
          kind: 'if',
          op: 'gte',
          left: { kind: 'row', path: '' },
          right: { kind: 'literal', value: 0 },
          then: { kind: 'row', path: '' },
        },
      },
    },
  }
  expect(
    resolveConnectorBody(template, () => [
      { values: [-1, 0, 1] },
      { values: [2] },
    ]),
  ).toEqual([[0, 1], [2]])
  expect(() => resolveConnectorBody(template, () => [{}])).toThrow(/list/)
})
test('rejects invalid scopes, operators, omitted roots and invalid calculations before transport', async () => {
  const send = vi.fn()
  const one = { kind: 'literal', value: 1 }
  const source = { kind: 'field', path: 'lines' }
  for (const value of [
    { kind: 'row', path: 'x' },
    { kind: 'map', source, template: { kind: 'row', path: 'constructor.x' } },
    { kind: 'map', source, template: one, extra: true },
    { kind: 'map', source: one, template: one },
    { kind: 'if', op: 'eq', left: one, right: one, then: one },
    {
      kind: 'if',
      op: 'eq',
      left: one,
      right: one,
      then: one,
      else: { kind: 'row', path: '' },
    },
    { kind: 'formula', op: 'eval', left: one, right: one },
    {
      kind: 'formula',
      op: 'add',
      left: one,
      right: { kind: 'literal', value: '2' },
    },
    {
      kind: 'formula',
      op: 'divide',
      left: one,
      right: { kind: 'literal', value: 0 },
    },
    { kind: 'map', source, template: one },
  ]) {
    await expect(
      testConnector(
        {
          ...request,
          headers: [],
          body: { kind: 'json', value },
        } as RestConnector,
        () => 3,
        send,
      ),
    ).rejects.toThrow()
  }
  expect(send).not.toHaveBeenCalled()
})
