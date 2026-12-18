import { createBrowserRequestCheck } from '../service/request-check'
import { createForm } from '@formivue/core'
import { expect, test, vi } from 'vitest'
import { simulationRequests } from '../service/simulation-requests'
import {
  awaitScenarioRequests,
  createScenarioRequestCheck,
} from '@formivue/rules-inspector'

test('waits for field and form loaders including the delayed loading indicator and tracked promises', async () => {
  vi.useFakeTimers()
  try {
    const form = createForm()
    const field = form.createField({ name: 'lookup' })
    const requests = simulationRequests(form)
    field.setLoading(true)
    form.loading = true
    const done = vi.fn()
    const waiting = requests.idle(new AbortController().signal).then(done)
    await vi.advanceTimersByTimeAsync(12)
    form.loading = false
    await vi.advanceTimersByTimeAsync(25)
    expect(done).not.toHaveBeenCalled()
    field.setLoading(false)
    requests.scope.$trackRequest(
      new Promise((resolve) => setTimeout(resolve, 30)),
    )
    await vi.advanceTimersByTimeAsync(23)
    expect(done).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(15)
    await waiting
    expect(done).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})
test('keeps failures and cancellation local to one preview', async () => {
  const failed = simulationRequests(createForm())
  const isolated = simulationRequests(createForm())
  const signal = new AbortController().signal
  await failed.scope
    .$trackRequest(Promise.reject(new Error('offline')))
    .catch(() => {})
  await expect(isolated.idle(signal)).resolves.toBeUndefined()
  await expect(failed.idle(signal)).rejects.toThrow('offline')
  let network: AbortSignal
  vi.stubGlobal(
    'fetch',
    vi.fn((_url, init) => {
      network = init.signal
      return new Promise((_resolve, reject) =>
        network.addEventListener('abort', () => reject(new Error('aborted'))),
      )
    }),
  )
  try {
    const pending = isolated.scope.fetch('/pending').catch(() => {})
    await expect(
      awaitScenarioRequests(async (signal) => {
        await isolated.idle(signal)
        return {}
      }, 20),
    ).rejects.toThrow('timeout')
    failed.dispose()
    expect(network.aborted).toBe(false)
    isolated.dispose()
    await pending
    expect(network.aborted).toBe(true)
  } finally {
    vi.unstubAllGlobals()
  }
})

test('matches simulated fetch requests by URL and method, never falls through to the network', async () => {
  const network = vi.fn()
  vi.stubGlobal('fetch', network)
  try {
    const requests = simulationRequests(createForm(), [
      {
        method: 'GET',
        url: '/lookup?a=1',
        status: 200,
        body: { name: 'Alice' },
      },
      { method: 'POST', url: '/lookup?a=1', status: 503, text: 'Unavailable' },
      { method: 'GET', url: '/offline', error: 'Offline' },
      { method: 'DELETE', url: '/remove', status: 204 },
    ])
    const fetch = requests.scope.fetch
    const response = await fetch(new URL('/lookup?a=1', document.baseURI))
    expect(await response.json()).toEqual({ name: 'Alice' })
    expect(response.headers.get('Content-Type')).toBe('application/json')
    const down = await fetch('/lookup?a=1', { method: 'post' })
    expect(down.status).toBe(503)
    expect(down.ok).toBe(false)
    expect(await down.text()).toBe('Unavailable')
    await expect(fetch('/offline')).rejects.toThrow('Offline')
    expect((await fetch('/remove', { method: 'DELETE' })).status).toBe(204)
    await requests.idle(new AbortController().signal)
    await expect(fetch('/lookup?a=2')).rejects.toThrow('No simulated response')
    expect(requests.check).toThrow('No simulated response')
    expect(network).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})

test('delays simulated responses and errors, and aborts timers on reset', async () => {
  vi.useFakeTimers()
  try {
    const requests = simulationRequests(createForm(), [
      { method: 'GET', url: '/lookup', delayMs: 100, status: 200, body: false },
      { method: 'GET', url: '/offline', delayMs: 200, error: 'Unavailable' },
    ])
    const success = vi.fn()
    const failure = vi.fn()
    const loading = requests.scope.fetch('/lookup').then(success)
    const error = requests.scope.fetch('/offline').catch(failure)
    await vi.advanceTimersByTimeAsync(99)
    expect(success).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await loading
    expect(success).toHaveBeenCalledOnce()
    expect(failure).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    await error
    expect(failure.mock.calls[0][0].message).toBe('Unavailable')
    const pending = requests.scope.fetch('/offline')
    requests.dispose()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})

test('isolates window.fetch, XHR and Axios across concurrent previews', async () => {
  const original = window.fetch
  const xhr = window.XMLHttpRequest
  const network = vi.fn().mockRejectedValue(new Error('real network'))
  vi.stubGlobal('fetch', network)
  const scenario = (id: string) =>
    simulationRequests(createForm(), [
      {
        method: 'GET',
        url: '/api/users?page=1',
        status: 200,
        body: { id },
        delayMs: 5,
      },
      { method: 'POST', url: '/api/save', status: 422, body: { error: id } },
      { method: 'GET', url: '/api/offline', error: 'Offline' },
    ])
  const a = scenario('A')
  const b = scenario('B')
  try {
    await Promise.all(
      [a, b].map(async ({ scope }, index) => {
        const id = index ? 'B' : 'A'
        expect(scope.window.self).toBe(scope.window)
        const res = await scope.window.fetch('/api/users?page=1')
        expect(await res.json()).toEqual({ id })
        const client = scope.window.axios.create({ baseURL: '/api' })
        expect(
          (await client.get('/users', { params: { page: 1 } })).data,
        ).toEqual({ id })
        await expect(scope.axios.post('/api/save', {})).rejects.toMatchObject({
          response: { status: 422, data: { error: id } },
        })
        await expect(scope.axios.get('/api/offline')).rejects.toThrow('Offline')
        const req = new scope.window.XMLHttpRequest()
        const events: number[] = []
        req.onreadystatechange = () => events.push(req.readyState)
        const done = new Promise<void>((resolve) =>
          req.addEventListener('loadend', () => resolve()),
        )
        req.open('GET', '/api/users?page=1')
        req.responseType = 'json'
        req.send()
        await done
        expect(req.response).toEqual({ id })
        expect(req.getResponseHeader('content-type')).toBe('application/json')
        expect(events).toEqual([1, 2, 3, 4])
      }),
    )
    await a.idle(new AbortController().signal)
    await b.idle(new AbortController().signal)
    expect(network).not.toHaveBeenCalled()
    expect(window.fetch).toBe(network)
    expect(window.XMLHttpRequest).toBe(xhr)
  } finally {
    a.dispose()
    b.dispose()
    vi.unstubAllGlobals()
  }
  expect(window.fetch).toBe(original)
})
test('XHR distinguishes HTTP errors, network errors, timeouts, missing routes and disposal', async () => {
  const requests = simulationRequests(createForm(), [
    { method: 'GET', url: '/http', status: 500, text: 'failed' },
    { method: 'GET', url: '/offline', error: 'offline' },
    { method: 'GET', url: '/slow', delayMs: 500, status: 200 },
  ])
  const send = (url: string, timeout = 0) => {
    const req = new requests.scope.XMLHttpRequest()
    const events: string[] = []
    for (const name of ['load', 'error', 'timeout', 'abort', 'loadend'])
      req.addEventListener(name, () => events.push(name))
    req.open('GET', url)
    req.timeout = timeout
    req.send()
    return { req, events }
  }
  const http = send('/http'),
    offline = send('/offline'),
    timeout = send('/slow', 5)
  await requests.idle(new AbortController().signal)
  expect(http.events).toEqual(['load', 'loadend'])
  expect(http.req.responseText).toBe('failed')
  expect(http.req.status).toBe(500)
  expect(offline.events).toEqual(['error', 'loadend'])
  expect(timeout.events).toEqual(['timeout', 'loadend'])
  const missing = send('/missing')
  await new Promise((resolve) => (missing.req.onloadend = resolve))
  expect(missing.events).toEqual(['error', 'loadend'])
  expect(requests.check).toThrow('No simulated response')
  const aborted = send('/slow')
  requests.dispose()
  expect(aborted.events).toEqual(['abort', 'loadend'])
})

test('unmatched requests stay local even when a client supplies its own adapter', async () => {
  const network = vi.fn().mockRejectedValue(new Error('real network'))
  vi.stubGlobal('fetch', network)
  const open = vi.spyOn(XMLHttpRequest.prototype, 'open')
  const session = simulationRequests(createForm(), [])
  try {
    await expect(session.scope.globalThis.fetch('/unknown')).rejects.toThrow(
      'No simulated response',
    )
    const custom = vi.fn()
    await expect(
      session.scope.axios
        .create({ adapter: custom })
        .get('/unknown', { adapter: custom }),
    ).rejects.toThrow('No simulated response')
    expect(custom).not.toHaveBeenCalled()
    expect(network).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
    await expect(session.idle(new AbortController().signal)).rejects.toThrow(
      'No simulated response',
    )
  } finally {
    session.dispose()
    open.mockRestore()
    vi.unstubAllGlobals()
  }
})

test('custom transports preserve HTTP errors, simulated failures, strict matching and cancellation', async () => {
  const network = vi.fn()
  vi.stubGlobal('fetch', network)
  const closed = vi.fn()
  const session = simulationRequests(
    createForm(),
    [
      { method: 'GET', url: '/missing', status: 404, text: 'absent' },
      { method: 'GET', url: '/offline', error: 'offline' },
      { method: 'GET', url: '/slow', status: 200, delayMs: 200 },
    ],
    [
      {
        name: 'catalog',
        create({ request, signal, mocked }) {
          expect(mocked).toBe(true)
          signal.addEventListener('abort', closed)
          return (url: string) => request({ url })
        },
      },
    ],
  )
  try {
    const get = session.clients.catalog as (url: string) => Promise<unknown>
    await expect(get('/missing')).resolves.toMatchObject({
      status: 404,
      data: 'absent',
    })
    await expect(get('/offline')).rejects.toThrow('offline')
    await session.idle(new AbortController().signal)
    await expect(get('/unknown')).rejects.toThrow('No simulated response')
    expect(session.check).toThrow('No simulated response')
    const slow = get('/slow')
    session.dispose()
    await expect(slow).rejects.toMatchObject({ name: 'AbortError' })
    expect(network).not.toHaveBeenCalled()
  } finally {
    session.dispose()
    vi.unstubAllGlobals()
  }
  expect(closed).toHaveBeenCalledTimes(1)
})

test('validates adapter names before setup and releases earlier clients on failure', () => {
  const closed = vi.fn()
  const create = vi.fn(({ signal }: { signal: AbortSignal }) => {
    signal.addEventListener('abort', closed)
    return {}
  })
  const adapter = { name: 'catalog', create }
  expect(() =>
    simulationRequests(createForm(), [], [adapter, adapter]),
  ).toThrow('Duplicate')
  expect(() =>
    simulationRequests(createForm(), [], [{ name: '__proto__', create }]),
  ).toThrow('Invalid')
  expect(create).not.toHaveBeenCalled()
  expect(() =>
    simulationRequests(
      createForm(),
      [],
      [
        adapter,
        {
          name: 'bad',
          create() {
            throw new Error('SDK unavailable')
          },
        },
      ],
    ),
  ).toThrow('SDK unavailable')
  expect(closed).toHaveBeenCalledOnce()
})

test('opt-in recording shares live responses with SDK and Axios consumers and never records a replay', async () => {
  const network = vi
    .fn()
    .mockResolvedValueOnce(new Response('oops', { status: 503 }))
    .mockRejectedValueOnce(new TypeError('secret in exception'))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json({ code: 42 }))
  vi.stubGlobal('fetch', network)
  const session = simulationRequests(
    createForm(),
    undefined,
    [{ name: 'sdk', create: ({ request }) => request }],
    true,
  )
  try {
    await expect(session.scope.axios.get('/oops')).rejects.toMatchObject({
      response: { status: 503, data: 'oops' },
    })
    await expect(session.scope.fetch('/error')).rejects.toThrow(
      'secret in exception',
    )
    await session.scope.fetch(
      new Request(new URL('/empty#test', document.baseURI), {
        method: 'DELETE',
      }),
    )
    const sdk = session.clients.sdk as (options: {
      url: string
    }) => Promise<unknown>
    await expect(sdk({ url: '/sdk' })).resolves.toMatchObject({
      data: { code: 42 },
    })
    await session.idle(new AbortController().signal)
    const mocks = session.recorder.snapshot()
    expect(mocks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ url: '/oops', status: 503, text: 'oops' }),
        expect.objectContaining({ url: '/error', error: 'Failed to fetch' }),
        expect.objectContaining({
          url: '/empty',
          method: 'DELETE',
          status: 204,
        }),
        expect.objectContaining({ url: '/sdk', body: { code: 42 } }),
      ]),
    )
    const replay = simulationRequests(createForm(), mocks, [], true)
    expect(replay.recorder).toBeUndefined()
    expect(await (await replay.scope.fetch('/sdk')).json()).toEqual({
      code: 42,
    })
    replay.dispose()
    expect(network).toHaveBeenCalledTimes(4)
  } finally {
    session.dispose()
    vi.unstubAllGlobals()
  }
})

test('records live XHR JSON and skips cancelled exchanges', async () => {
  class Native extends EventTarget {
    status = 200
    responseType = 'json'
    response = { value: 1 }
    open() {}
    send() {}
    abort() {
      this.dispatchEvent(new Event('abort'))
      this.dispatchEvent(new Event('loadend'))
    }
  }
  vi.stubGlobal('XMLHttpRequest', Native)
  const observer = vi.fn()
  const session = simulationRequests(
    createForm(),
    undefined,
    [],
    true,
    observer,
  )
  try {
    const xhr = new session.http.XMLHttpRequest()
    xhr.open('post', '/xhr')
    xhr.send()
    xhr.dispatchEvent(new Event('loadend'))
    xhr.open('GET', '/cancel')
    xhr.send()
    xhr.abort()
    await session.idle(new AbortController().signal)
    expect(session.recorder.snapshot()).toMatchObject([
      { method: 'POST', url: '/xhr', body: { value: 1 } },
    ])
    expect(session.recorder.stats).toMatchObject({ pending: 0, skipped: 1 })
    expect(observer.mock.calls).toEqual([
      ['post', '/xhr'],
      ['GET', '/cancel'],
    ])
  } finally {
    session.dispose()
    vi.unstubAllGlobals()
  }
})

test('reserves successive responses across clients before delays and restarts each session', async () => {
  const route = { method: 'GET', url: '/poll' } as const
  const mocks = [
    { ...route, status: 202, text: 'initial', delayMs: 25 },
    { ...route, url: '/poll?page=2', status: 200, text: 'other' },
    { ...route, error: 'Offline' },
    { ...route, method: 'POST' as const, status: 204 },
    { ...route, status: 429, text: 'throttled' },
    { ...route, status: 200, body: { ready: true } },
  ]
  const check = createScenarioRequestCheck(
    {
      ordered: true,
      calls: [
        { ...route, count: 3 },
        { ...route, url: '/poll?page=2', count: 1 },
        { ...route, method: 'POST', count: 1 },
        { ...route, count: 2 },
      ],
    },
    document.baseURI,
  )
  const session = (observe?: typeof check.observe) =>
    simulationRequests(
      createForm(),
      mocks,
      [{ name: 'sdk', create: ({ request }) => request }],
      false,
      observe,
    )
  const a = session(check.observe)
  const b = session()
  try {
    const first = a.scope.fetch('/poll')
    const xhr = new a.scope.XMLHttpRequest()
    const failed = new Promise<void>((resolve) => {
      xhr.onerror = () => resolve()
    })
    xhr.open('GET', '/poll#ignored')
    xhr.send()
    await expect(a.scope.axios.get('/poll')).rejects.toMatchObject({
      response: { status: 429, data: 'throttled' },
    })
    expect(await (await a.scope.fetch('/poll?page=2')).text()).toBe('other')
    expect((await a.scope.fetch('/poll', { method: 'POST' })).status).toBe(204)
    const sdk = a.clients.sdk as (options: { url: string }) => Promise<unknown>
    await expect(sdk({ url: '/poll' })).resolves.toMatchObject({
      data: { ready: true },
    })
    expect(await (await a.scope.fetch('/poll')).json()).toEqual({ ready: true })
    await failed
    expect((await first).status).toBe(202)
    expect((await b.scope.fetch('/poll')).status).toBe(202)
    await expect(b.scope.fetch('/poll')).rejects.toThrow('Offline')
    expect(mocks).toHaveLength(6)
    expect(check.result()).toMatchObject({ passed: true, actual: 7 })
  } finally {
    a.dispose()
    b.dispose()
  }
})

test('inspects cloned Request, Axios, XHR and adapter payloads in dispatch order', async () => {
  const route = {
    method: 'POST' as const,
    url: '/send',
    count: 1,
    headers: { 'X-Test': 'yes' },
  }
  const check = createBrowserRequestCheck(
    {
      ordered: true,
      calls: [
        { ...route, body: { name: 'Alice' } },
        { ...route, body: { id: 2 } },
        { ...route, body: 'hello' },
        { ...route, body: { tag: ['a', 'b'] } },
      ],
    },
    new AbortController().signal,
  )
  const session = simulationRequests(
    createForm(),
    [{ method: 'POST', url: '/send', status: 204 }],
    [{ name: 'sdk', create: ({ request }) => request }],
    false,
    check.observe,
  )
  try {
    const headers = { 'x-test': 'yes' }
    const source = new Request(new URL('/send', document.baseURI), {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: '{"name":"Alice"}',
    })
    const response = session.scope.fetch(source)
    const axios = session.scope.axios.post('/send', { id: 2 }, { headers })
    await axios
    const xhr = new session.http.XMLHttpRequest()
    xhr.open('POST', '/send')
    xhr.setRequestHeader('X-Test', 'yes')
    xhr.send('hello')
    const sdk = session.clients.sdk as (
      options: RequestInit & { url: string },
    ) => Promise<unknown>
    await sdk({
      method: 'POST',
      url: '/send',
      headers,
      body: new URLSearchParams('tag=a&tag=b'),
    })
    await response
    await session.idle(new AbortController().signal)
    expect(await check.result()).toMatchObject({ passed: true, actual: 4 })
    expect(await source.json()).toEqual({ name: 'Alice' })
  } finally {
    session.dispose()
  }
})
