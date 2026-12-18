import { expect, test } from 'vitest'
import { createHttpRecorder } from '../index'

test('keeps responses in request start order and isolates snapshots', async () => {
  const lifecycle = new AbortController()
  const recorder = createHttpRecorder(lifecycle.signal)
  const older = recorder.begin('get', '/lookup')
  const newer = recorder.begin('GET', '/lookup#ignored')
  await newer.response(Response.json({ id: 2 }))
  await older.response(Response.json({ id: 1 }))
  const snapshot = recorder.snapshot()
  snapshot[0].url = '/changed'
  expect(recorder.snapshot()).toMatchObject([
    { url: '/lookup', body: { id: 1 } },
    { url: '/lookup', body: { id: 2 } },
  ])
  expect(recorder.stats).toMatchObject({ pending: 0, responses: 2, routes: 1 })
  lifecycle.abort()
  expect(recorder.snapshot()).toEqual([])
})

test('ignores credential URLs, binary, malformed, oversized and unsafe JSON without disturbing callers', async () => {
  const recorder = createHttpRecorder(new AbortController().signal)
  for (const [url, response] of [
    ['/lookup?api_key=secret', Response.json('secret')],
    ['https://user:password@example.org/', new Response('secret')],
    [
      '/file',
      new Response(new Uint8Array([0, 1]), {
        headers: { 'content-type': 'application/octet-stream' },
      }),
    ],
    [
      '/bad',
      new Response('{', { headers: { 'content-type': 'application/json' } }),
    ],
    ['/large', new Response('a'.repeat(1024 * 1024 + 1))],
    ['/unsafe', Response.json({ constructor: true })],
  ] as const) {
    await recorder.begin('GET', url).response(response)
    expect(response.bodyUsed).toBe(false)
  }
  expect(recorder.snapshot()).toEqual([])
  expect(recorder.stats).toMatchObject({ pending: 0, skipped: 6 })
})
