export type ConnectorParameter = { name: string } & (
  { field: string } | { value: string }
)
export type ConnectorOutput = { field: string; path: string } & (
  { kind: 'value' } | { kind: 'options'; label: string; value: string }
)
export interface RestConnector {
  id: string
  name: string
  method: 'GET' | 'POST'
  url: string
  parameters: ConnectorParameter[]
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

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
function record(
  input: unknown,
  keys: string[],
): input is Record<string, unknown> {
  return (
    !!input &&
    typeof input === 'object' &&
    !Array.isArray(input) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(input)) &&
    Object.keys(input).every((key) => keys.includes(key))
  )
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
function safe(key: string) {
  return !['__proto__', 'prototype', 'constructor'].includes(key)
}
function path(value: unknown) {
  return (
    text(value) &&
    value
      .split('.')
      .every((part) => safe(part) && /^[\p{L}\p{N}_-]+$/u.test(part))
  )
}
function scalar(value: unknown): value is ConnectorScalar {
  return (
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'string' ||
    Number.isFinite(value)
  )
}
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
export function validateConnector(
  input: unknown,
): asserts input is RestConnector {
  check(
    record(input, ['id', 'name', 'method', 'url', 'parameters', 'output']) &&
      text(input.id) &&
      text(input.name),
    'Invalid connector name or ID',
  )
  check(
    (input.method === 'GET' || input.method === 'POST') && endpoint(input.url),
    'Invalid REST method or URL',
  )
  check(Array.isArray(input.parameters), 'Invalid parameters')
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

export function connectorRequest(
  connector: RestConnector,
  read: (field: string) => unknown,
) {
  validateConnector(connector)
  const params: Record<string, ConnectorScalar> = Object.create(null)
  for (const parameter of connector.parameters) {
    const value = 'field' in parameter ? read(parameter.field) : parameter.value
    check(scalar(value), 'Invalid parameter: ' + parameter.name)
    params[parameter.name] = value
  }
  const init: RequestInit = {
    method: connector.method,
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    headers: { Accept: 'application/json' },
  }
  let url = connector.url
  if (connector.method === 'POST') {
    init.headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }
    init.body = JSON.stringify(params)
  } else if (connector.parameters.length) {
    const query = new URLSearchParams()
    for (const [name, value] of Object.entries(params))
      query.set(name, String(value ?? ''))
    url += '?' + query.toString()
  }
  return { url, init }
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
  const out = connector.output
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
export async function executeConnector(
  connector: RestConnector,
  read: (field: string) => unknown,
  transport: ConnectorTransport,
  signal?: AbortSignal,
): Promise<ConnectorResult> {
  const { url, init } = connectorRequest(connector, read)
  const definition: RestConnector = {
    ...connector,
    output: { ...connector.output },
    parameters: connector.parameters.map((p) => ({ ...p })),
  }
  signal?.throwIfAborted()
  const response = await transport(url, { ...init, signal })
  check(response.ok, 'HTTP ' + response.status)
  const data = await response.json()
  signal?.throwIfAborted()
  return mapConnectorResponse(definition, data)
}
