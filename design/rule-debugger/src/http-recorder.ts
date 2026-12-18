import { shallowReactive } from 'vue'
import {
  MAX_SCENARIO_DELAY_MS,
  validateRequestMocks,
  type ScenarioRequestMock,
} from '@formivue/rules-inspector'

const maxBytes = 1024 * 1024
const sensitive =
  /password|passwd|secret|token|authorization|cookie|signature|api[-_]?key|^key$|^auth$|^session(id)?$/i
const json = /[/+]json(?:\s*;|$)/i

// Read a bounded copy. Cancelling one branch of a tee can wait for the other
// consumer, so never await cancellation from the capture branch.
async function readText(response: Response, signal: AbortSignal) {
  const reader = response.clone().body?.getReader()
  if (!reader) return ''
  const cancel = () => {
    void reader.cancel().catch(() => {})
  }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    let size = 0
    let text = ''
    const decoder = new TextDecoder('utf-8', { fatal: true })
    while (true) {
      signal.throwIfAborted()
      const { done, value } = await reader.read()
      if (done) return text + decoder.decode()
      size += value.byteLength
      if (size > maxBytes) throw new Error('Response too large')
      text += decoder.decode(value, { stream: true })
    }
  } catch (error) {
    cancel()
    throw error
  } finally {
    signal.removeEventListener('abort', cancel)
    reader.releaseLock()
  }
}

export function createHttpRecorder(signal: AbortSignal) {
  const stats = shallowReactive({
    pending: 0,
    routes: 0,
    skipped: 0,
    responses: 0,
  })
  const routes = new Set<string>()
  const recordings: { order: number; mock: ScenarioRequestMock }[] = []
  let retained = 0
  let sequence = 0
  signal.addEventListener(
    'abort',
    () => {
      recordings.length = 0
      routes.clear()
      stats.responses = stats.routes = 0
    },
    { once: true },
  )
  function begin(method: string, address: string) {
    const start = performance.now()
    const order = ++sequence
    stats.pending++
    let finished = false
    function finish(
      result?:
        { status: number; text?: string; body?: unknown } | { error: string },
    ) {
      if (finished) return
      finished = true
      stats.pending--
      if (signal.aborted) return
      try {
        if (!result) {
          stats.skipped++
          return
        }
        const url = new URL(address, document.baseURI)
        url.hash = ''
        if (
          url.username ||
          url.password ||
          Array.from(url.searchParams.keys()).some((key) => sensitive.test(key))
        ) {
          stats.skipped++
          return
        }
        const path =
          url.origin === location.origin && !url.pathname.startsWith('//')
            ? url.pathname + url.search
            : url.href
        const delayMs = Math.min(
          MAX_SCENARIO_DELAY_MS,
          Math.max(0, Math.round(performance.now() - start)),
        )
        const mocks: unknown = [
          { method: method.toUpperCase(), url: path, delayMs, ...result },
        ]
        validateRequestMocks(mocks)
        const mock = mocks[0]
        const key = mock.method + ' ' + mock.url
        const size = new TextEncoder().encode(JSON.stringify(mock)).length
        if (retained + size > 8 * maxBytes || recordings.length >= 100) {
          stats.skipped++
          return
        }
        retained += size
        routes.add(key)
        stats.responses = recordings.push({ order, mock })
        stats.routes = routes.size
      } catch {
        stats.skipped++
      }
    }
    function content(status: number, type: string, text: string) {
      if (
        new TextEncoder().encode(text).length > maxBytes ||
        text.includes('\0')
      )
        return finish()
      if (!json.test(type) || !text) return finish({ status, text })
      const body = JSON.parse(text, (key, value) =>
        sensitive.test(key) ? '[redacted]' : value,
      )
      finish({ status, body })
    }
    function empty(status: number) {
      return method.toUpperCase() === 'HEAD' || [204, 205, 304].includes(status)
    }
    return {
      skip: () => finish(),
      error: () => finish({ error: 'Failed to fetch' }),
      async response(response: Response) {
        try {
          const { status, headers } = response
          if (empty(status)) return finish({ status })
          const type = headers.get('content-type') ?? ''
          if (
            (type && !json.test(type) && !/^text\//i.test(type)) ||
            Number(headers.get('content-length')) > maxBytes
          )
            return finish()
          content(status, type, await readText(response, signal))
        } catch {
          finish()
        }
      },
      xhr(xhr: XMLHttpRequest) {
        try {
          if (!xhr.status) return finish({ error: 'Network error' })
          if (empty(xhr.status)) return finish({ status: xhr.status })
          if (xhr.responseType === 'json')
            return content(
              xhr.status,
              'application/json',
              JSON.stringify(xhr.response),
            )
          if (xhr.responseType && xhr.responseType !== 'text') return finish()
          const type = xhr.getResponseHeader('content-type') ?? ''
          if (type && !json.test(type) && !/^text\//i.test(type))
            return finish()
          content(xhr.status, type, xhr.responseText)
        } catch {
          finish()
        }
      },
    }
  }
  return {
    stats,
    begin,
    snapshot(): ScenarioRequestMock[] {
      return JSON.parse(
        JSON.stringify(
          recordings
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((entry) => entry.mock),
        ),
      )
    },
  }
}
export type HttpRecorder = ReturnType<typeof createHttpRecorder>
