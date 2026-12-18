import type { RequestObserver } from './request-check'
import type { HttpRecorder } from '@formivue-design/rule-debugger'
type Track = <T>(promise: Promise<T>) => Promise<T>

// Live previews keep native XHR semantics, including upload progress.
export function trackedXHR(
  track: Track,
  signal: AbortSignal,
  recorder?: HttpRecorder,
  observe?: RequestObserver,
): typeof XMLHttpRequest {
  return class extends XMLHttpRequest {
    private sentHeaders = new Headers()
    private route: [string, string]
    open(
      method: string,
      url: string | URL,
      async = true,
      username?: string | null,
      password?: string | null,
    ) {
      this.sentHeaders = new Headers()
      super.open(method, url, async, username, password)
      this.route = [method, String(url)]
    }
    setRequestHeader(name: string, value: string) {
      super.setRequestHeader(name, value)
      this.sentHeaders.append(name, value)
    }
    send(body?: Document | XMLHttpRequestBodyInit | null) {
      signal.throwIfAborted()
      if (this.route && observe) {
        if (body != null || Array.from(this.sentHeaders.keys()).length)
          observe(...this.route, { headers: this.sentHeaders, body })
        else observe(...this.route)
      }
      const entry =
        recorder && this.route ? recorder.begin(...this.route) : undefined
      if (entry) this.addEventListener('abort', entry.skip, { once: true })
      const abort = () => this.abort()
      let finish: () => void
      track(
        new Promise<void>((resolve, reject) => {
          finish = () => {
            signal.removeEventListener('abort', abort)
            this.removeEventListener('loadend', finish)
            if (entry) {
              this.removeEventListener('abort', entry.skip)
              entry.xhr(this)
            }
            if (
              !entry &&
              !signal.aborted &&
              (this.status === 0 || this.status >= 400)
            )
              reject(
                new Error(
                  this.status ? 'HTTP ' + this.status : 'Network error',
                ),
              )
            else resolve()
          }
          signal.addEventListener('abort', abort, { once: true })
          this.addEventListener('loadend', finish)
        }),
      )
      try {
        super.send(body)
      } catch (e) {
        entry?.skip()
        finish()
        throw e
      }
    }
  }
}

const states = {
  UNSENT: 0,
  OPENED: 1,
  HEADERS_RECEIVED: 2,
  LOADING: 3,
  DONE: 4,
} as const

// This constructor never opens a native connection. Keep the event API for
// clients that use either onload/onerror or addEventListener.
export function simulatedXHR(
  send: (
    url: string,
    init: RequestInit,
    signal: AbortSignal,
  ) => Promise<Response>,
  track: Track,
  lifecycle: AbortSignal,
): typeof XMLHttpRequest {
  class RequestEvents extends EventTarget {
    constructor() {
      super()
      // Register property handlers as listeners too, preserving event.currentTarget.
      for (const name of [
        'readystatechange',
        'loadstart',
        'progress',
        'load',
        'loadend',
        'error',
        'timeout',
        'abort',
      ]) {
        let listener: EventListener | null = null
        Object.defineProperty(this, 'on' + name, {
          get: () => listener,
          set: (value: EventListener | null) => {
            if (listener) this.removeEventListener(name, listener)
            listener = typeof value === 'function' ? value : null
            if (listener) this.addEventListener(name, listener)
          },
        })
      }
    }
    emit(name: string, loaded = 0) {
      const event =
        name === 'readystatechange'
          ? new Event(name)
          : new ProgressEvent(name, {
              loaded,
              total: loaded,
              lengthComputable: loaded > 0,
            })
      this.dispatchEvent(event)
    }
  }
  class LocalXHR extends RequestEvents {
    readyState = 0
    responseType: XMLHttpRequestResponseType = ''
    response: unknown = null
    responseText = ''
    responseXML: Document | null = null
    responseURL = ''
    status = 0
    statusText = ''
    timeout = 0
    withCredentials = false
    upload = new RequestEvents()
    private method = ''
    private url = ''
    private sentHeaders = new Headers()
    private headers = new Headers()
    private request?: AbortController
    private timer?: ReturnType<typeof setTimeout>
    private state(value: number) {
      this.readyState = value
      this.emit('readystatechange')
    }
    private clear() {
      this.status = 0
      this.statusText = ''
      this.response = null
      this.responseText = ''
      this.responseXML = null
      this.responseURL = ''
      this.headers = new Headers()
    }
    open(method: string, url: string | URL, async = true) {
      if (!async)
        throw new DOMException(
          'Synchronous simulation is unavailable',
          'NotSupportedError',
        )
      this.abort()
      this.clear()
      this.sentHeaders = new Headers()
      this.method = method
      this.url = new URL(String(url), document.baseURI).href
      this.state(states.OPENED)
    }
    setRequestHeader(name: string, value: string) {
      this.sentHeaders.append(name, value)
    }
    overrideMimeType() {}
    getResponseHeader(name: string) {
      return this.headers.get(name)
    }
    getAllResponseHeaders() {
      let result = ''
      this.headers.forEach((value, key) => {
        result += key + ': ' + value + '\r\n'
      })
      return result
    }
    private finish(type: 'load' | 'abort' | 'timeout' | 'error') {
      if (!this.request) return
      clearTimeout(this.timer)
      lifecycle.removeEventListener('abort', this.abort)
      this.request = undefined
      if (type !== 'load') this.clear()
      this.state(states.DONE)
      this.emit(type)
      this.emit('loadend')
    }
    abort = () => {
      if (this.request) {
        this.request.abort()
        this.finish('abort')
      }
      this.readyState = states.UNSENT
    }
    send(body?: XMLHttpRequestBodyInit | null) {
      lifecycle.throwIfAborted()
      if (this.readyState !== states.OPENED || this.request)
        throw new DOMException('Call open before send', 'InvalidStateError')
      const controller = (this.request = new AbortController())
      lifecycle.addEventListener('abort', this.abort, { once: true })
      if (this.timeout > 0)
        this.timer = setTimeout(() => {
          controller.abort()
          this.finish('timeout')
        }, this.timeout)
      this.emit('loadstart')
      if (body != null) this.upload.emit('loadstart')
      track(this.receive(controller, body))
    }
    private async receive(
      controller: AbortController,
      body?: XMLHttpRequestBodyInit | null,
    ) {
      try {
        const res = await send(
          this.url,
          { method: this.method, headers: this.sentHeaders, body },
          controller.signal,
        )
        if (this.request !== controller) return
        if (body != null) {
          this.upload.emit('progress', 1)
          this.upload.emit('load', 1)
          this.upload.emit('loadend', 1)
          if (this.request !== controller) return
        }
        this.status = res.status
        this.statusText = res.statusText
        this.responseURL = this.url
        this.headers = res.headers
        this.state(states.HEADERS_RECEIVED)
        if (this.request !== controller) return
        this.state(states.LOADING)
        const bytes = await res.arrayBuffer()
        if (this.request !== controller) return
        const text = new TextDecoder().decode(bytes)
        switch (this.responseType) {
          case 'arraybuffer':
            this.response = bytes
            break
          case 'blob':
            this.response = new Blob([bytes], {
              type: res.headers.get('content-type') ?? '',
            })
            break
          case 'document':
            this.response = this.responseXML = new DOMParser().parseFromString(
              text,
              'application/xml',
            )
            break
          case 'json':
            try {
              this.response = JSON.parse(text)
            } catch {
              this.response = null
            }
            break
          default:
            this.response = this.responseText = text
        }
        this.emit('progress', bytes.byteLength)
        if (this.request === controller) this.finish('load')
      } catch {
        if (this.request === controller) this.finish('error')
      }
    }
  }
  Object.assign(LocalXHR.prototype, states)
  return Object.assign(LocalXHR, states) as unknown as typeof XMLHttpRequest
}
