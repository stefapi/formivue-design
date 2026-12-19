import { expect, vi, test } from 'vitest'
import {
  connectorInputPaths,
  connectorRequest,
  inspectConnector,
  previewConnectorRequest,
  resolveConnectorBody,
  testConnector,
  validateConnectorDocument,
  type RestConnector,
} from '../index'

const request: RestConnector = {
  id: 'send',
  name: 'Send',
  method: 'POST',
  url: '/files',
  parameters: [],
  output: { kind: 'value', field: 'status', path: 'status' },
}

test('interpolates scalar fields once, preserves plain text and escapes XML values', () => {
  const read = vi.fn(() => '<Étude & "A">')
  const template = '<order label="{{client.name}}">{{client.name}}</order>'
  const xml: RestConnector = { ...request, body: { kind: 'xml', template } }
  expect(connectorInputPaths(xml)).toEqual(['client.name'])
  const { init } = connectorRequest(xml, read)
  expect(read).toHaveBeenCalledTimes(1)
  expect(init.headers).toMatchObject({
    'Content-Type': 'application/xml;charset=UTF-8',
  })
  expect(init.body).toBe(
    '<order label="&lt;Étude &amp; &quot;A&quot;&gt;">&lt;Étude &amp; &quot;A&quot;&gt;</order>',
  )
  expect(previewConnectorRequest(xml, read).body).toBe(init.body)
  const plain = connectorRequest(
    {
      ...request,
      body: { kind: 'text', template: 'Order {{n}}\n\\{{literal}}' },
    },
    () => false,
  )
  expect(plain.init.body).toBe('Order false\n{{literal}}')
  expect(plain.init.headers).toMatchObject({
    'Content-Type': 'text/plain;charset=UTF-8',
  })
})

test('URL-encodes repeated values, empty values and special characters in order', () => {
  const item: RestConnector = {
    ...request,
    body: {
      kind: 'urlencoded',
      parts: [
        { kind: 'literal', name: 'a&b', value: 'café + 1' },
        { kind: 'field', name: 'tag', path: 'tags' },
        { kind: 'literal', name: 'tag', value: '2' },
      ],
    },
  }
  const read = () => [0, false, null, 'A=B']
  const { init } = connectorRequest(item, read)
  expect(init.body).toBe(
    'a%26b=caf%C3%A9+%2B+1&tag=0&tag=false&tag=&tag=A%3DB&tag=2',
  )
  expect(init.headers).toMatchObject({
    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
  })
  expect(previewConnectorRequest(item, read).body).toBe(init.body)
})

test('serializes only bindings and sends files in order without setting a multipart boundary', async () => {
  const item: RestConnector = {
    ...request,
    body: {
      kind: 'multipart',
      parts: [
        { kind: 'literal', name: 'source', value: 'demo' },
        { kind: 'file', name: 'docs', path: 'files' },
        { kind: 'field', name: 'order', path: 'id' },
      ],
    },
  }
  const one = new File(['private content'], 'facture.pdf', {
    type: 'application/pdf',
  })
  const two = new File(['more'], 'doc.txt')
  const read = (key: string) => (key === 'id' ? 42 : [one, { file: two }])
  const archive = JSON.stringify({ version: '1.0', connectors: [item] })
  expect(archive).not.toContain('facture')
  validateConnectorDocument(JSON.parse(archive))
  expect(connectorInputPaths(item)).toEqual(['files', 'id'])
  const send = vi.fn(async (_url: string, init: RequestInit) => {
    expect(new Headers(init.headers).has('content-type')).toBe(false)
    const form = init.body as FormData
    expect(form.getAll('docs')).toEqual([one, two])
    expect(form.get('order')).toBe('42')
    return new Response('{"status":"ok"}')
  })
  const report = await inspectConnector(item, read, send)
  expect(send).toHaveBeenCalledTimes(1)
  expect(report.status).toBe(200)
  expect(report.request.body).toContain('facture.pdf')
  expect(report.request.body).not.toContain('private content')
  expect(report.request.body).toBe(previewConnectorRequest(item, read).body)
})

test('rejects invalid formats, files in archives and unsafe overrides before transport', async () => {
  const send = vi.fn()
  const file = { kind: 'file', name: 'doc', path: 'files' }
  for (const body of [
    { kind: 'xml', template: '<!DOCTYPE x><x/>' },
    { kind: 'text', template: '{{constructor.name}}' },
    { kind: 'text', template: '{{missing' },
    { kind: 'multipart', parts: [{ ...file, value: new File(['x'], 'x') }] },
    { kind: 'multipart', parts: [{ ...file, name: 'a\nb' }] },
    { kind: 'urlencoded', parts: [file] },
    { kind: 'multipart', parts: [file] },
  ]) {
    await expect(
      testConnector(
        { ...request, body } as RestConnector,
        () => [{ name: 'metadata.txt' }],
        send,
      ),
    ).rejects.toThrow()
  }
  for (const kind of ['multipart', 'urlencoded'] as const)
    await expect(
      testConnector(
        {
          ...request,
          headers: [
            {
              name: 'content-TYPE',
              value: 'multipart/form-data; boundary=broken',
            },
          ],
          body: { kind, parts: [] },
        },
        vi.fn(),
        send,
      ),
    ).rejects.toThrow()
  expect(() =>
    resolveConnectorBody({ kind: 'text', template: '{{bad}}' }, () => ({})),
  ).toThrow()
  expect(send).not.toHaveBeenCalled()
})

test('redacts XML-escaped credentials and rejects invalid interpolated XML', () => {
  const xml: RestConnector = {
    ...request,
    headers: [{ name: 'Authorization', secret: true }],
    body: { kind: 'xml', template: '<order>{{name}}</order>' },
  }
  expect(
    previewConnectorRequest(
      xml,
      () => 'a&b',
      () => 'a&b',
    ).body,
  ).toBe('<order>••••</order>')
  expect(() =>
    connectorRequest(
      xml,
      () => '\u0001',
      () => 'key',
    ),
  ).toThrow(/XML/)
})
