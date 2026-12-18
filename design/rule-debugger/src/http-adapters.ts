import { inject, type InjectionKey } from 'vue'

export interface SimulationHttpTransport {
  readonly fetch: typeof fetch
  readonly XMLHttpRequest: typeof XMLHttpRequest
  readonly signal: AbortSignal
  readonly mocked: boolean
  track<T>(promise: Promise<T>): Promise<T>
}

export interface SimulationHttpContext extends SimulationHttpTransport {
  request(options: RequestInit & { url: string | URL }): Promise<{
    status: number
    statusText: string
    headers: Headers
    data: unknown
  }>
}

export interface SimulationHttpAdapter<T extends object = object> {
  readonly name: string
  create(context: SimulationHttpContext): T
}

export type SimulationClients = Readonly<Record<string, object>>
export const SimulationClientsKey: InjectionKey<SimulationClients> =
  Symbol('SimulationClients')

export function useSimulationClient<T extends object>(
  adapter: SimulationHttpAdapter<T>,
): T | undefined {
  return inject(SimulationClientsKey, undefined)?.[adapter.name] as
    T | undefined
}

// The host owns the signal and must abort it even if a factory throws.
export function createSimulationClients(
  adapters: readonly SimulationHttpAdapter[],
  context: SimulationHttpTransport,
): SimulationClients {
  const clients: Record<string, object> = Object.create(null)
  const names = new Set<string>()
  for (const { name } of adapters) {
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name in Object.prototype ||
      name === 'prototype' ||
      name === 'then'
    )
      throw new Error('Invalid simulation client name: ' + name)
    if (names.has(name)) throw new Error('Duplicate simulation client: ' + name)
    names.add(name)
  }

  async function send({ url, ...init }: RequestInit & { url: string | URL }) {
    context.signal.throwIfAborted()
    const response = await context.fetch(url, init)
    const { status, statusText, headers } = response
    const text = await response.text()
    const json = /[/+]json(?:\s*;|$)/i.test(headers.get('content-type') ?? '')
    return {
      status,
      statusText,
      headers,
      data: json && text ? JSON.parse(text) : text,
    }
  }
  const transport = Object.freeze<SimulationHttpContext>({
    ...context,
    request: (options) => context.track(send(options)),
  })
  for (const adapter of adapters) {
    const client = adapter.create(transport)
    if (
      !client ||
      !['object', 'function'].includes(typeof client) ||
      typeof (client as PromiseLike<unknown>).then === 'function'
    )
      throw new Error(
        'Expected a synchronous simulation client: ' + adapter.name,
      )
    clients[adapter.name] = client
  }
  return Object.freeze(clients)
}
