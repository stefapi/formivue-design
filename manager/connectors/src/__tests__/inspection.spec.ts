import { expect, test, vi } from 'vitest'
import {
  inspectConnector,
  previewConnectorRequest,
  type ConnectorRequest,
} from '../index'

const request: ConnectorRequest = {
  id: 'inspect',
  name: 'Orders',
  url: '/orders',
  method: 'POST',
  parameters: [],
  headers: [
    { name: 'Authorization', secret: true, scheme: 'Bearer' },
    { name: 'X-Custom', secret: true },
    { name: 'Accept-Language', value: 'fr' },
  ],
  body: {
    kind: 'json',
    value: {
      kind: 'object',
      properties: {
        total: {
          kind: 'formula',
          op: 'multiply',
          left: { kind: 'field', path: 'price' },
          right: { kind: 'literal', value: 2 },
        },
        customer: { kind: 'literal', value: 'Camille' },
        password: { kind: 'literal', value: 'confidential' },
      },
    },
  },
}
test('previews without a mapping, credentials or transport and blocks incomplete tests', async () => {
  const preview = previewConnectorRequest(request, () => 12)
  expect(preview.missingSecrets).toEqual(['Authorization', 'X-Custom'])
  expect(preview.headers).toEqual({
    Authorization: 'Bearer ••••',
    'X-Custom': '••••',
    'Accept-Language': 'fr',
    Accept: 'application/json',
    'Content-Type': 'application/json',
  })
  expect(JSON.parse(preview.body!)).toEqual({
    total: 24,
    customer: 'Camille',
    password: '••••',
  })
  const transport = vi.fn()
  expect(await inspectConnector(request, () => 12, transport)).toEqual({
    request: preview,
    error: 'secrets',
  })
  expect(transport).not.toHaveBeenCalled()
})

test('uses the exact sent values once and masks echoed secrets, keys and sensitive response properties', async () => {
  const read = vi.fn(() => 12)
  const transport = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          result: { id: 123 },
          session: [
            {
              echo: 'Bearer private-test',
              other: 'abc%2F123',
              access_token: 'hidden',
            },
          ],
          'private-test': 'abc/123',
        }),
        { status: 201 },
      ),
  )
  const report = await inspectConnector(
    request,
    read,
    transport,
    undefined,
    (_c, h) => (h.name === 'Authorization' ? 'private-test' : 'abc/123'),
  )
  expect(read).toHaveBeenCalledTimes(1)
  expect(transport).toHaveBeenCalledTimes(1)
  expect(transport).toHaveBeenCalledWith(
    '/orders',
    expect.objectContaining({
      headers: expect.objectContaining({
        Authorization: 'Bearer private-test',
        'X-Custom': 'abc/123',
      }),
      body: '{"total":24,"customer":"Camille","password":"confidential"}',
    }),
  )
  expect(report.durationMs).toBeGreaterThanOrEqual(0)
  expect(report.status).toBe(201)
  expect(report.data).toMatchObject({ result: { id: 123 } })
  expect(JSON.stringify(report)).not.toMatch(
    /private-test|abc|hidden|confidential/,
  )
})

test('masks sensitive query values while retaining the resolved GET URL', () => {
  const preview = previewConnectorRequest(
    {
      ...request,
      method: 'GET',
      body: undefined,
      parameters: [
        { name: 'city', value: 'New York' },
        { name: 'token', value: 'secret-query' },
        { name: 'copy', field: 'echo' },
      ],
    },
    () => 'abc 123',
    () => 'abc 123',
  )
  expect(preview.url).toBe('/orders?city=New+York&token=••••&copy=••••')
  expect(preview.body).toBeUndefined()
})

test('diagnoses JSON, HTTP, empty and network responses without exposing transport exceptions', async () => {
  const run = (send: () => Promise<Response>) =>
    inspectConnector({ ...request, headers: [] }, () => 2, send)
  const denied = await run(
    async () =>
      new Response('{"reason":"forbidden","apiKey":"private"}', {
        status: 403,
      }),
  )
  expect(denied).toMatchObject({
    status: 403,
    error: 'http',
    data: { reason: 'forbidden', apiKey: '••••' },
  })
  expect(await run(async () => new Response('oops'))).toMatchObject({
    status: 200,
    error: 'json',
  })
  const empty = await run(async () => new Response(null, { status: 204 }))
  expect(empty.status).toBe(204)
  expect(empty.error).toBeUndefined()
  const failed = await run(async () => {
    throw Error('private')
  })
  expect(failed.error).toBe('network')
  expect(JSON.stringify(failed)).not.toContain('private')
})
