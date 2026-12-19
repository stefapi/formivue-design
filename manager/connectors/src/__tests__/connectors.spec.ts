import { test, expect, vi } from 'vitest'
import {
  connectorRequest,
  testConnector,
  createConnectorSecrets,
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

test('resolves scoped authorization and custom headers for JSON requests without storing credentials', async () => {
  const secrets = createConnectorSecrets()
  const bearer = {
    name: 'Authorization',
    secret: true,
    scheme: 'Bearer',
  } as const
  const apiKey = { name: 'X-API-Key', secret: true } as const
  const post: RestConnector = {
    ...connector,
    method: 'POST',
    headers: [
      bearer,
      apiKey,
      { name: 'X-Region', value: 'eu' },
      { name: 'accept', value: 'application/vnd.api+json' },
    ],
  }
  const send = vi.fn(
    async () => new Response(JSON.stringify({ data: { items: [] } })),
  )
  await expect(
    executeConnector(post, () => 1, send, undefined, secrets.resolve),
  ).rejects.toThrow('Authorization')
  expect(send).not.toHaveBeenCalled()
  secrets.set(post, bearer, 'test-bearer')
  secrets.set(post, apiKey, 'test-api-key')
  expect(JSON.stringify({ post, secrets })).not.toContain('test-')
  await executeConnector(post, () => 1, send, undefined, secrets.resolve)
  expect(send).toHaveBeenCalledWith(
    '/api/cities',
    expect.objectContaining({
      headers: {
        Authorization: 'Bearer test-bearer',
        'X-API-Key': 'test-api-key',
        'X-Region': 'eu',
        accept: 'application/vnd.api+json',
        'Content-Type': 'application/json',
      },
    }),
  )
  for (const change of [
    { url: '/different' },
    { method: 'GET' as const },
    { id: 'other' },
  ]) {
    expect(secrets.resolve({ ...post, ...change }, bearer)).toBeUndefined()
  }
  secrets.clear()
  expect(secrets.resolve(post, bearer)).toBeUndefined()
})
test('rejects duplicate, forbidden, malformed and persisted credential headers', () => {
  const publicHeader = { name: 'X-Region', value: 'fr' }
  for (const headers of [
    [publicHeader, { ...publicHeader, name: 'x-region' }],
    [{ name: 'Authorization', value: 'Bearer bad' }],
    [{ name: 'x-api-key', value: 'not allowed' }],
    [{ name: 'Cookie', value: 'sid' }],
    [{ name: 'X Bad', value: 'fr' }],
    [{ name: 'X-Region', value: 'fr\r\nX-Region: de' }],
    [{ name: 'X-Region', secret: true, scheme: 'bad prefix' }],
    [{ name: 'X-Region', secret: true, value: 'unsafe' }],
  ]) {
    expect(() =>
      validateConnectorDocument({
        version: '1.0',
        connectors: [{ ...connector, headers }],
      }),
    ).toThrow()
  }
  expect(() =>
    connectorRequest(
      { ...connector, headers: [{ name: 'Authorization', secret: true }] },
      () => 1,
      () => 'test\nsecret',
    ),
  ).toThrow('invalid secret')
})
test('tests an incomplete mapping and discards late responses after cancellation', async () => {
  const draft: RestConnector = {
    ...connector,
    output: { kind: 'value', field: '', path: '' },
  }
  const send = vi.fn(async () => new Response('{"total":42}'))
  await expect(testConnector(draft, () => 1, send)).resolves.toEqual({
    status: 200,
    data: { total: 42 },
  })
  await expect(executeConnector(draft, () => 1, send)).rejects.toThrow()
  expect(send).toHaveBeenCalledTimes(1)
  const controller = new AbortController()
  const pending = testConnector(draft, () => 1, send, controller.signal)
  controller.abort()
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
})
