import {
  createScenarioRequestCheck,
  type ScenarioRequestExpectations,
} from '@formivue/rules-inspector'

export type RequestObserver = (
  method: string,
  url: string,
  init?: { headers?: HeadersInit; body?: unknown },
  source?: Request,
) => void

const unreadable = Symbol('unreadable')
const limit = 1024 * 1024

// A Request may be consumed by native fetch immediately after dispatch.
// Only read a clone and bound both the size and the lifetime of the copy.
async function readCopy(request: Request, signal: AbortSignal) {
  const reader = request.clone().body.getReader()
  let cancelled = false
  const cancel = () => {
    cancelled = true
    void reader.cancel().catch(() => {})
  }
  const timer = setTimeout(cancel, 3000)
  signal.addEventListener('abort', cancel, { once: true })
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let text = ''
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (cancelled) return unreadable
      if (done) return text + decoder.decode()
      size += value.length
      if (size > limit) throw new Error('Request too large')
      text += decoder.decode(value, { stream: true })
    }
  } catch (error) {
    cancel()
    throw error
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', cancel)
    reader.releaseLock()
  }
}

function formValues(form: FormData | URLSearchParams) {
  const values: Record<string, string | string[]> = Object.create(null)
  for (const [key, value] of form.entries()) {
    if (typeof value !== 'string') return unreadable
    const previous = values[key]
    if (previous === undefined) values[key] = value
    else if (Array.isArray(previous)) previous.push(value)
    else values[key] = [previous, value]
  }
  return values
}

async function decodeBody(
  body: unknown,
  type: string,
  source: Request | undefined,
  signal: AbortSignal,
) {
  try {
    if (body == null && source?.body) body = await readCopy(source, signal)
    if (body instanceof FormData || body instanceof URLSearchParams)
      return formValues(body)
    if (body instanceof Blob)
      body = body.size <= limit ? await body.text() : unreadable
    if (typeof body !== 'string') return body == null ? undefined : unreadable
    if (/^application\/x-www-form-urlencoded/i.test(type))
      return formValues(new URLSearchParams(body))
    if (/[/+]json(?:\s*;|$)/i.test(type)) return JSON.parse(body)
    if (!type && /^\s*[[{]/.test(body)) {
      try {
        return JSON.parse(body)
      } catch {
        return body
      }
    }
    return body
  } catch {
    return unreadable
  }
}

export function createBrowserRequestCheck(
  expected: ScenarioRequestExpectations,
  signal: AbortSignal,
) {
  const check = createScenarioRequestCheck(expected, document.baseURI)
  // Inspect only the headers and bodies requested for this method and path.
  const path = (method: string, address: string) => {
    const url = new URL(address, document.baseURI)
    return method.toUpperCase() + ' ' + url.origin + url.pathname
  }
  const filters = new Map<string, { headers: Set<string>; body: boolean }>()
  for (const call of expected.calls) {
    if (!call.headers && !('body' in call)) continue
    const key = path(call.method, call.url)
    const filter = filters.get(key) ?? {
      headers: new Set<string>(),
      body: false,
    }
    for (const name of Object.keys(call.headers ?? {}))
      filter.headers.add(name.toLowerCase())
    if ('body' in call) filter.body = true
    filters.set(key, filter)
  }
  let pending = Promise.resolve()
  const observe: RequestObserver = (method, url, init, source) => {
    if (!filters.size) return check.observe(method, url)
    const filter = filters.get(path(method, url))
    if (!filter) {
      pending = pending.then(() => check.observe(method, url))
      return
    }
    const headers = new Headers(init?.headers ?? source?.headers)
    const fields: Record<string, string> = Object.create(null)
    for (const name of filter.headers) {
      const value = headers.get(name)
      if (value !== null) fields[name] = value
    }
    // Start cloning synchronously, then compare in dispatch order even when
    // two asynchronous body reads complete in the opposite order.
    const body = filter.body
      ? decodeBody(
          init?.body,
          headers.get('content-type') ?? '',
          source,
          signal,
        )
      : undefined
    pending = pending.then(async () =>
      check.observe(method, url, { headers: fields, body: await body }),
    )
  }
  return {
    observe,
    async result() {
      await pending
      return check.result()
    },
  }
}
