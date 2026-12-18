import { test, expect, vi } from 'vitest'
import {
  connectorRequest,
  executeConnector,
  mapConnectorResponse,
  validateConnectorDocument,
  type RestConnector,
} from '../index'

const connector: RestConnector = {
  id: 'cities',
  name: 'Cities',
  method: 'GET',
  url: '/api/cities',
  parameters: [
    { name: 'country', field: 'address.country' },
    { name: 'lang', value: 'fr' },
  ],
  output: {
    kind: 'options',
    field: 'city',
    path: 'data.items',
    label: 'info.name',
    value: 'id',
  },
}
test('encodes only configured values and maps nested options without a global transport', async () => {
  const send = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          data: { items: [{ info: { name: 'Lyon' }, id: 2 }] },
        }),
      ),
  )
  const result = await executeConnector(
    connector,
    (field) => (field === 'address.country' ? 'A & B' : undefined),
    send,
  )
  expect(send).toHaveBeenCalledWith(
    '/api/cities?country=A+%26+B&lang=fr',
    expect.objectContaining({
      method: 'GET',
      credentials: 'omit',
      redirect: 'error',
    }),
  )
  expect(result).toEqual({
    kind: 'options',
    options: [{ label: 'Lyon', value: 2 }],
  })
  const request = connectorRequest(
    { ...connector, method: 'POST' },
    () => false,
  )
  expect(JSON.parse(request.init.body as string)).toEqual({
    country: false,
    lang: 'fr',
  })
  expect(request.url).toBe('/api/cities')
  expect(
    mapConnectorResponse(
      { ...connector, output: { kind: 'value', field: 'count', path: '' } },
      0,
    ),
  ).toEqual({ kind: 'value', value: 0 })
})
test('rejects invalid archives, paths and endpoints', () => {
  const validate = (...connectors: unknown[]) =>
    validateConnectorDocument({ version: '1.0', connectors })
  validate(connector)
  expect(() => validate(connector, connector)).toThrow()
  for (const url of [
    '//example.org',
    'https://user:pass@example.org',
    'javascript:alert(1)',
    '/api?x=5',
    '/\\evil',
    'http://example.org',
  ])
    expect(() => validate({ ...connector, url })).toThrow()
  for (const patch of [
    { method: 'DELETE' },
    { parameters: [{ name: 'id', field: 'x', value: 0 }] },
    {
      parameters: [
        { name: 'x', value: '' },
        { name: 'x', value: '' },
      ],
    },
    { output: { ...connector.output, path: '__proto__.name' } },
    { token: 'invalid' },
  ])
    expect(() => validate({ ...connector, ...patch })).toThrow()
})
test('fails before sending missing inputs and rejects malformed or failed responses', async () => {
  const send = vi.fn(async () => new Response('', { status: 503 }))
  await expect(
    executeConnector(connector, () => undefined, send),
  ).rejects.toThrow('country')
  expect(send).not.toHaveBeenCalled()
  await expect(executeConnector(connector, () => 1, send)).rejects.toThrow(
    '503',
  )
  const item = { info: { name: 'A' }, id: 1 }
  for (const response of [
    {},
    { data: { items: {} } },
    { data: { items: [item, item] } },
    { data: { items: [{}] } },
  ])
    expect(() => mapConnectorResponse(connector, response)).toThrow()
})
