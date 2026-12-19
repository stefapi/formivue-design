import type { ConnectorScalar } from './index'

export function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
export function record(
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
export function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
export function safe(key: string) {
  return !['__proto__', 'prototype', 'constructor'].includes(key)
}
export function path(value: unknown): value is string {
  return (
    text(value) &&
    value
      .split('.')
      .every((part) => safe(part) && /^[\p{L}\p{N}_-]+$/u.test(part))
  )
}
export function scalar(value: unknown): value is ConnectorScalar {
  return (
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'string' ||
    Number.isFinite(value)
  )
}

export function bodyPath(value: unknown): value is string {
  if (!text(value)) return false
  if (!value.startsWith('$')) return path(value)
  const [scope, ...parts] = value.split('.')
  return (
    path(parts.join('.')) &&
    (scope === '$context' ||
      (scope === '$steps' &&
        (parts[1] === 'value' ||
          (['status', 'actor'].includes(parts[1]) && parts.length === 2))))
  )
}

/** Resolve scoped body variables exclusively from data exposed by the host. */
export function createConnectorReader(
  read: (field: string) => unknown,
  scope: { context?: Record<string, unknown>; steps?: Record<string, unknown> },
) {
  return (key: string) => {
    if (!key.startsWith('$')) return read(key)
    check(bodyPath(key), 'Invalid connector variable')
    const [root, ...parts] = key.split('.')
    let value: unknown = root === '$context' ? scope.context : scope.steps
    for (const part of parts) {
      check(
        value !== null &&
          typeof value === 'object' &&
          Object.prototype.hasOwnProperty.call(value, part),
        'Unavailable connector variable: ' + key,
      )
      value = (value as Record<string, unknown>)[part]
    }
    check(value !== undefined, 'Unavailable connector variable: ' + key)
    return value
  }
}
