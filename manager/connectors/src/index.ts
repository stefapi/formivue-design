export { createConnectorReader } from './validation'
import { bodyMime } from './formats'
export {
  bodyMime,
  type ConnectorPart,
  type ConnectorFormatBody,
} from './formats'
import {
  createRedactor,
  type ConnectorInspection,
  type ConnectorPreview,
} from './diagnostics'
export type { ConnectorInspection, ConnectorPreview } from './diagnostics'
import { check, record, text, safe, path, scalar } from './validation'
import {
  connectorInputPaths,
  validateConnectorBody,
  resolveConnectorBody,
  type ConnectorBody,
} from './body'
export {
  validateConnectorBody,
  resolveConnectorBody,
  connectorInputPaths,
  connectorListPaths,
  type ConnectorBody,
  type ConnectorBodyNode,
  type ConnectorJsonBody,
  bodyOperations,
  bodyComparisons,
  type ConnectorJson,
} from './body'

export type ConnectorParameter = { name: string } & (
  { field: string } | { value: string }
)
export type ConnectorOutput = { field: string; path: string } & (
  { kind: 'value' } | { kind: 'options'; label: string; value: string }
)
export type SecretHeader = { name: string; secret: true; scheme?: string }
export type ConnectorHeader = SecretHeader | { name: string; value: string }
export type ResolveHeader = (
  connector: ConnectorRequest,
  header: SecretHeader,
) => string | undefined
export interface ConnectorRequest {
  id: string
  name: string
  method: 'GET' | 'POST'
  url: string
  parameters: ConnectorParameter[]
  headers?: ConnectorHeader[]
  body?: ConnectorBody
}
export interface RestConnector extends ConnectorRequest {
  output: ConnectorOutput
}
export interface ConnectorDocument {
  version: '1.0'
  connectors: RestConnector[]
}
export type ConnectorScalar = string | number | boolean | null
export type ConnectorResult =
  | { kind: 'value'; value: ConnectorScalar }
  | { kind: 'options'; options: { label: string; value: string | number }[] }

function endpoint(value: unknown) {
  if (
    !text(value) ||
    /[\s\\#?]/.test(value) ||
    !(
      (value.startsWith('/') && !value.startsWith('//')) ||
      /^https:\/\/[^/]/i.test(value)
    )
  )
    return false
  try {
    const url = new URL(value, 'https://formivue.invalid')
    return !url.username && !url.password && url.protocol === 'https:'
  } catch {
    return false
  }
}
const token = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/
const reserved =
  /^(?:host|content-length|cookie2?|connection|origin|referer|transfer-encoding|upgrade|expect|te|trailer|keep-alive|accept-encoding|access-control-request-.*|proxy-.*|sec-.*)$/i
export function requiresSecret(name: string) {
  return /authorization|api[-_]?key|token|secret|password|subscription[-_]?key/i.test(
    name,
  )
}
function headerValue(value: unknown): value is string {
  return typeof value === 'string' && !/[^\x20-\x7e\x80-\xff]/.test(value)
}
function validateRequest(
  input: unknown,
): asserts input is ConnectorRequest & { output?: unknown } {
  check(
    record(input, [
      'id',
      'name',
      'method',
      'url',
      'parameters',
      'headers',
      'body',
      'output',
    ]) &&
      text(input.id) &&
      text(input.name),
    'Invalid connector name or ID',
  )
  check(
    (input.method === 'GET' || input.method === 'POST') && endpoint(input.url),
    'Invalid REST method or URL',
  )
  check(Array.isArray(input.parameters), 'Invalid parameters')
  let format: ConnectorBody['kind'] | undefined
  if (input.body !== undefined) {
    check(
      input.method === 'POST' && input.parameters.length === 0,
      'Custom bodies require POST without parameters',
    )
    validateConnectorBody(input.body)
    format = input.body.kind
  }
  const names = new Set<string>()
  for (const param of input.parameters) {
    check(
      record(param, ['name', 'field', 'value']) &&
        text(param.name) &&
        safe(param.name) &&
        !names.has(param.name) &&
        ('field' in param
          ? !('value' in param) && path(param.field)
          : typeof param.value === 'string'),
      'Invalid or duplicate parameter',
    )
    names.add(param.name)
  }
  if (input.headers !== undefined) {
    check(Array.isArray(input.headers), 'Invalid headers')
    const seen = new Set<string>()
    for (const entry of input.headers) {
      check(
        record(entry, ['name', 'value', 'secret', 'scheme']) &&
          text(entry.name) &&
          token.test(entry.name) &&
          safe(entry.name) &&
          !reserved.test(entry.name),
        'Invalid header name',
      )
      const key = entry.name.toLowerCase()
      check(!seen.has(key), 'Duplicate header')
      if (key === 'content-type' && format && format !== 'json') {
        check(
          format !== 'multipart',
          'Multipart Content-Type belongs to the browser',
        )
        check(
          typeof entry.value === 'string' &&
            entry.value.split(';')[0].trim().toLowerCase() === bodyMime[format],
          'Content-Type does not match the body',
        )
      }
      seen.add(key)
      if ('value' in entry) {
        check(
          !requiresSecret(key) &&
            !('secret' in entry) &&
            !('scheme' in entry) &&
            headerValue(entry.value),
          'Invalid public header',
        )
      } else {
        check(
          entry.secret === true &&
            (entry.scheme === undefined ||
              (text(entry.scheme) && token.test(entry.scheme))),
          'Invalid secret header',
        )
      }
    }
  }
}

export function validateConnector(
  input: unknown,
): asserts input is RestConnector {
  validateRequest(input)
  const out = input.output
  check(
    record(out, ['kind', 'path', 'field', 'label', 'value']) &&
      path(out.field) &&
      (out.path === '' || path(out.path)) &&
      (out.kind === 'options'
        ? path(out.label) && path(out.value)
        : out.kind === 'value' && !('label' in out) && !('value' in out)),
    'Invalid response mapping',
  )
}

export function validateConnectorDocument(
  input: unknown,
): asserts input is ConnectorDocument {
  check(
    record(input, ['version', 'connectors']) &&
      input.version === '1.0' &&
      Array.isArray(input.connectors),
    'Invalid connector document',
  )
  const ids = new Set<string>()
  for (const connector of input.connectors) {
    validateConnector(connector)
    check(!ids.has(connector.id), 'Duplicate connector ID')
    ids.add(connector.id)
  }
}

function buildRequest(
  connector: ConnectorRequest,
  read: (field: string) => unknown,
  resolve?: ResolveHeader,
  parameters?: Readonly<Record<string, ConnectorScalar>>,
) {
  const params: Record<string, ConnectorScalar> = Object.create(null)
  for (const parameter of connector.parameters) {
    const value =
      parameters &&
      Object.prototype.hasOwnProperty.call(parameters, parameter.name)
        ? parameters[parameter.name]
        : 'field' in parameter
          ? read(parameter.field)
          : parameter.value
    check(scalar(value), 'Invalid parameter: ' + parameter.name)
    params[parameter.name] = value
  }
  const headers: Record<string, string> = {}
  for (const entry of connector.headers ?? []) {
    if ('value' in entry) headers[entry.name] = entry.value
    else {
      const secret = resolve?.(connector, entry)
      check(
        text(secret) && headerValue(secret),
        'Missing or invalid secret: ' + entry.name,
      )
      headers[entry.name] = entry.scheme ? entry.scheme + ' ' + secret : secret
    }
  }
  const has = (key: string) =>
    Object.keys(headers).some((name) => name.toLowerCase() === key)
  if (!has('accept')) headers.Accept = 'application/json'
  const init: RequestInit = {
    method: connector.method,
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    headers,
  }
  let url = connector.url
  if (connector.method === 'POST') {
    const body = connector.body
    if (body && body.kind !== 'json') {
      if (body.kind !== 'multipart' && !has('content-type'))
        headers['Content-Type'] = bodyMime[body.kind] + ';charset=UTF-8'
      init.body = resolveConnectorBody(body, read)
    } else {
      if (!has('content-type')) headers['Content-Type'] = 'application/json'
      init.body = JSON.stringify(
        body ? resolveConnectorBody(body, read) : params,
      )
    }
  } else if (connector.parameters.length) {
    const query = new URLSearchParams()
    for (const [name, value] of Object.entries(params))
      query.set(name, String(value ?? ''))
    url += '?' + query.toString()
  }
  return { url, init }
}
export function connectorRequest(
  connector: RestConnector,
  read: (field: string) => unknown,
  resolve?: ResolveHeader,
) {
  validateConnector(connector)
  return buildRequest(connector, read, resolve)
}
function select(value: unknown, path: string) {
  if (!path) return value
  for (const key of path.split('.')) {
    check(
      value !== null &&
        typeof value === 'object' &&
        Object.prototype.hasOwnProperty.call(value, key),
      'Missing response path: ' + path,
    )
    value = value[key]
  }
  return value
}
export function mapConnectorResponse(
  connector: RestConnector,
  response: unknown,
): ConnectorResult {
  validateConnector(connector)
  return mapOutput(connector.output, response)
}
function mapOutput(out: ConnectorOutput, response: unknown): ConnectorResult {
  const value = select(response, out.path)
  if (out.kind === 'value') {
    check(scalar(value), 'Expected a scalar value')
    return { kind: 'value', value }
  }
  check(Array.isArray(value), 'Expected an array')
  const seen = new Set<string | number>()
  const options = value.map((item) => {
    const label = select(item, out.label)
    const key = select(item, out.value)
    check(
      (typeof label === 'string' || typeof label === 'number') &&
        (typeof key === 'string' ||
          (typeof key === 'number' && Number.isFinite(key))) &&
        !seen.has(key),
      'Invalid or duplicate option',
    )
    seen.add(key)
    return { label: String(label), value: key }
  })
  return { kind: 'options', options }
}

export type ConnectorTransport = (
  url: string,
  init: RequestInit,
) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>
// The raw request stays local to the transport. Rendering never needs the credentials.
function prepareInspection(
  item: ConnectorRequest,
  read: (path: string) => unknown,
  resolve?: ResolveHeader,
) {
  validateRequest(item)
  const missingSecrets: string[] = []
  const secrets: string[] = []
  const raw = buildRequest(item, read, (connector, header) => {
    const value = resolve?.(connector, header)
    if (!text(value)) {
      missingSecrets.push(header.name)
      return 'missing'
    }
    secrets.push(value)
    return value
  })
  const { redact, json, url, mask } = createRedactor(secrets)
  const headers: Record<string, string> = {}
  for (const [name, value] of Object.entries(
    raw.init.headers as Record<string, string>,
  )) {
    const header = item.headers?.find((h) => h.name === name)
    headers[redact(name)] =
      header && 'secret' in header
        ? (header.scheme ? redact(header.scheme) + ' ' : '') + mask
        : redact(value)
  }
  const request: ConnectorPreview = {
    method: item.method,
    url: url(raw.url),
    headers,
    missingSecrets: missingSecrets.map(redact),
  }
  const payload = raw.init.body
  if (typeof payload === 'string') {
    switch (item.body?.kind) {
      case 'text':
      case 'xml':
        request.body = redact(payload)
        break
      case 'urlencoded':
        request.body = payload ? url('?' + payload).slice(1) : ''
        break
      default:
        request.body = JSON.stringify(json(JSON.parse(payload)), null, 2)
    }
  } else if (typeof FormData !== 'undefined' && payload instanceof FormData) {
    const parts = Array.from(payload.entries(), ([name, value]) =>
      json({
        [name]:
          typeof value === 'string'
            ? value
            : { name: value.name, type: value.type, size: value.size },
      }),
    )
    request.body = JSON.stringify(parts, null, 2)
  }
  return { raw, request, json }
}

export function previewConnectorRequest(
  item: ConnectorRequest,
  read: (path: string) => unknown,
  resolve?: ResolveHeader,
): ConnectorPreview {
  return prepareInspection(item, read, resolve).request
}

export async function inspectConnector(
  item: ConnectorRequest,
  read: (path: string) => unknown,
  transport: ConnectorTransport,
  signal?: AbortSignal,
  resolve?: ResolveHeader,
): Promise<ConnectorInspection> {
  signal?.throwIfAborted()
  const { raw, request, json } = prepareInspection(item, read, resolve)
  if (request.missingSecrets.length) return { request, error: 'secrets' }
  const result: ConnectorInspection = { request }
  const start = performance.now()
  try {
    const response = await transport(raw.url, { ...raw.init, signal })
    signal?.throwIfAborted()
    result.status = response.status
    if (!response.ok) result.error = 'http'
    if (response.status !== 204 && response.status !== 205) {
      try {
        const data = await response.json()
        signal?.throwIfAborted()
        result.data = json(data)
      } catch {
        signal?.throwIfAborted()
        result.error ??= 'json'
      }
    }
  } catch {
    signal?.throwIfAborted()
    result.error = 'network'
  }
  result.durationMs = Math.round(performance.now() - start)
  return result
}

// Testing deliberately does not require the response mapping to be complete.
export async function testConnector(
  connector: ConnectorRequest,
  read: (field: string) => unknown,
  transport: ConnectorTransport,
  signal?: AbortSignal,
  resolve?: ResolveHeader,
) {
  signal?.throwIfAborted()
  validateRequest(connector)
  return send(buildRequest(connector, read, resolve), transport, signal)
}
async function send(
  { url, init }: ReturnType<typeof buildRequest>,
  transport: ConnectorTransport,
  signal?: AbortSignal,
) {
  signal?.throwIfAborted()
  const response = await transport(url, { ...init, signal })
  signal?.throwIfAborted()
  check(response.ok, 'HTTP ' + response.status)
  const data: unknown = await response.json()
  signal?.throwIfAborted()
  return { status: response.status, data }
}

export async function executeConnector(
  connector: RestConnector,
  read: (field: string) => unknown,
  transport: ConnectorTransport,
  signal?: AbortSignal,
  resolve?: ResolveHeader,
  parameters?: Readonly<Record<string, ConnectorScalar>>,
): Promise<ConnectorResult> {
  validateConnector(connector)
  signal?.throwIfAborted()
  const output = { ...connector.output }
  const { data } = await send(
    buildRequest(connector, read, resolve, parameters),
    transport,
    signal,
  )
  return mapOutput(output, data)
}

// A session belongs to one host/project. Never serialize its contents.
export function createConnectorSecrets() {
  const values = new Map<string, string>()
  const key = (c: ConnectorRequest, h: SecretHeader) =>
    JSON.stringify([
      c.id,
      c.method,
      c.url,
      h.name.toLowerCase(),
      h.scheme ?? '',
    ])
  const resolve: ResolveHeader = (c, h) => values.get(key(c, h))
  function set(c: ConnectorRequest, h: SecretHeader, value: string) {
    if (value) values.set(key(c, h), value)
    else values.delete(key(c, h))
  }
  return { resolve, set, clear: () => values.clear() }
}
export type ConnectorSecrets = ReturnType<typeof createConnectorSecrets>

// A host explicitly chooses the connector, transport and secret resolver.
// Keep the REST adapter independent of the form and of Vue.
export function connectorReactionSource(
  connector: RestConnector,
  transport: ConnectorTransport,
  resolve?: ResolveHeader,
) {
  validateConnector(connector)
  const definition = JSON.stringify(connector)
  const inputs = connectorInputPaths(connector)
  return {
    id: connector.id,
    method: connector.method,
    output: { ...connector.output },
    inputs,
    execute(read: (path: string) => unknown, signal: AbortSignal) {
      check(definition === JSON.stringify(connector), 'Connector changed')
      return executeConnector(connector, read, transport, signal, resolve)
    },
  }
}
