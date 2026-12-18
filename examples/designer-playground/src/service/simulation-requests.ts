import type { RequestObserver } from './request-check'
import {
  SimulationClientsKey,
  createSimulationClients,
  createHttpRecorder,
  type SimulationHttpAdapter,
} from '@formivue-design/rule-debugger'
import { isField, type Form } from '@formivue/core'
import { nextTick } from 'vue'
import { simulationBrowser } from './simulation-browser'
import { simulatedXHR, trackedXHR } from './simulation-xhr'
import {
  createScenarioRequestResolver,
  type ScenarioRequestMock,
} from '@formivue/rules-inspector'

class SimulatedNetworkError extends TypeError {}

function mockTransport(
  mocks: ScenarioRequestMock[],
  observe?: RequestObserver,
) {
  const nextResponse = createScenarioRequestResolver(mocks, document.baseURI)
  let routingError: Error | undefined
  async function send(
    input: RequestInfo | URL,
    init: RequestInit,
    signal: AbortSignal,
  ) {
    signal.throwIfAborted()
    const request =
      typeof Request !== 'undefined' && input instanceof Request
        ? input
        : undefined
    let mock: ScenarioRequestMock
    try {
      const method = init?.method ?? request?.method ?? 'GET'
      const url = request?.url ?? String(input)
      observe?.(method, url, init, request)
      mock = nextResponse(method, url)
    } catch (error) {
      routingError ??= error as Error
      throw error
    }
    if (mock.delayMs) {
      await new Promise<void>((resolve, reject) => {
        const cancel = () => {
          clearTimeout(timer)
          reject(signal.reason)
        }
        const timer = setTimeout(() => {
          signal.removeEventListener('abort', cancel)
          resolve()
        }, mock.delayMs)
        signal.addEventListener('abort', cancel, { once: true })
      })
    }
    signal.throwIfAborted()
    if ('error' in mock) throw new SimulatedNetworkError(mock.error)
    const body =
      'body' in mock ? JSON.stringify(mock.body) : (mock.text ?? null)
    return new Response(body, {
      status: mock.status,
      headers:
        'body' in mock ? { 'Content-Type': 'application/json' } : undefined,
    })
  }
  return {
    send,
    check() {
      if (routingError) throw routingError
    },
  }
}

// This scope belongs to one preview. Never replace the application's fetch.
export function simulationRequests(
  form: Form,
  mocks?: ScenarioRequestMock[],
  adapters: readonly SimulationHttpAdapter[] = [],
  recordHttp = false,
  observe?: RequestObserver,
) {
  const transport = mocks && mockTransport(mocks, observe)
  const lifecycle = new AbortController()
  const recorder =
    recordHttp && !transport ? createHttpRecorder(lifecycle.signal) : undefined
  const recordedErrors = new WeakSet<object>()
  let pending = 0
  let failure: Error | undefined
  function track<T>(promise: Promise<T>) {
    pending++
    promise.then(
      () => {
        pending--
      },
      (error) => {
        pending--
        // A configured rejection exercises the reaction's own error branch.
        if (
          !(error instanceof SimulatedNetworkError) &&
          !recordedErrors.has(error)
        )
          failure ??= new Error('External request failed: ' + String(error))
      },
    )
    return promise
  }
  function scopedFetch(input: RequestInfo | URL, init?: RequestInit) {
    const original =
      init?.signal ??
      (typeof Request !== 'undefined' && input instanceof Request
        ? input.signal
        : undefined)
    const signal = original
      ? AbortSignal.any([original, lifecycle.signal])
      : lifecycle.signal
    async function live() {
      const request =
        typeof Request !== 'undefined' && input instanceof Request
          ? input
          : undefined
      const method = init?.method ?? request?.method ?? 'GET'
      const url = request?.url ?? String(input)
      if (!signal.aborted) observe?.(method, url, init, request)
      if (!recorder) return fetch(input, { ...init, signal })
      const entry = recorder.begin(method, url)
      try {
        const response = await fetch(input, { ...init, signal })
        track(entry.response(response))
        return response
      } catch (error) {
        if (signal.aborted) entry.skip()
        else {
          entry.error()
          if (error instanceof Error) recordedErrors.add(error)
        }
        throw error
      }
    }
    return track(
      (transport ? transport.send(input, init, signal) : live()).then(
        (response) => {
          if (!transport && !recorder && response.ok === false)
            failure ??= new Error('HTTP ' + response.status)
          // fetch resolves at headers. Include asynchronous body reads made by
          // the reaction, without consuming or copying the response ourselves.
          return new Proxy(response, {
            get(target, key) {
              const value = Reflect.get(target, key, target)
              if (typeof value !== 'function') return value
              if (
                [
                  'arrayBuffer',
                  'blob',
                  'bytes',
                  'formData',
                  'json',
                  'text',
                ].includes(String(key))
              )
                return () => track(value.call(target))
              return value.bind(target)
            },
          })
        },
      ),
    )
  }
  function busy() {
    if (pending || form.loading || form.requests.loading !== undefined)
      return true
    return Object.values(form.fields).some(
      (field) =>
        isField(field) &&
        (field.loading || field.requests.loading !== undefined),
    )
  }
  async function idle(signal: AbortSignal) {
    // Let promise handlers, dependent reactions and new Vue fields run
    // before inspecting all pending work again.
    do {
      signal.throwIfAborted()
      await new Promise<void>((resolve) => {
        function finish() {
          clearTimeout(timer)
          signal.removeEventListener('abort', finish)
          resolve()
        }
        const timer = setTimeout(finish, busy() ? 10 : 0)
        signal.addEventListener('abort', finish, { once: true })
      })
      signal.throwIfAborted()
      await nextTick()
      transport?.check()
      if (failure) {
        const error = failure
        failure = undefined
        throw error
      }
    } while (busy())
  }
  const http = {
    fetch: scopedFetch,
    XMLHttpRequest: transport
      ? simulatedXHR(transport.send, track, lifecycle.signal)
      : trackedXHR(track, lifecycle.signal, recorder, observe),
  }
  try {
    const clients = createSimulationClients(adapters, {
      ...http,
      track,
      signal: lifecycle.signal,
      mocked: !!transport,
    })
    return {
      clients,
      clientsKey: SimulationClientsKey,
      recorder,
      http,
      check: () => transport?.check(),
      scope: { ...simulationBrowser(http, clients), $trackRequest: track },
      idle,
      dispose: () => lifecycle.abort(),
    }
  } catch (error) {
    lifecycle.abort()
    throw error
  }
}
