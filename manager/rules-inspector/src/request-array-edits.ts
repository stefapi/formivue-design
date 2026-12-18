import type { ScenarioArrayOverride, ScenarioIdentityKey } from './scenarios'
import { identifier, validRequestArrayKey } from './request-identity'
import { childPath } from './request-fields'

type Overrides = Record<string, ScenarioArrayOverride>

// Compare JSON structurally, regardless of object property order.
function signature(value: unknown, omitArrays = false, depth = 0): string {
  // Draft text has not yet passed the scenario depth check.
  if (depth > 48) return '...'
  if (Array.isArray(value))
    return omitArrays
      ? '[]'
      : '[' +
          value.map((item) => signature(item, false, depth + 1)).join(',') +
          ']'
  if (value && typeof value === 'object')
    return (
      '{' +
      Object.keys(value)
        .sort()
        .map(
          (key) =>
            JSON.stringify(key) +
            ':' +
            signature(value[key], omitArrays, depth + 1),
        )
        .join(',') +
      '}'
    )
  return JSON.stringify(value)
}

export function requestArrayAt(body: unknown, path: string): unknown[] {
  let value = body
  if (path) {
    if (!path.startsWith('/')) throw new Error('Invalid array path')
    for (const segment of path.slice(1).split('/')) {
      const key = segment.replace(/~1/g, '/').replace(/~0/g, '~')
      if (
        !value ||
        typeof value !== 'object' ||
        !Object.prototype.hasOwnProperty.call(value, key)
      )
        throw new Error('Invalid array path')
      value = value[key]
    }
  }
  if (!Array.isArray(value)) throw new Error('Expected array at ' + path)
  return value
}

function identity(value: unknown) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of ['id', 'key', 'uuid']) {
      const id = value[key]
      if (typeof id === 'string' || typeof id === 'number')
        return JSON.stringify([key, id])
    }
  }
}

// Match unchanged occurrences first, then rows whose inner arrays changed.
// A reused index must never take settings from a different identified row.
function rowMap(
  before: unknown[],
  after: unknown[],
  identityKey?: ScenarioIdentityKey,
) {
  const mapping = new Map<number, number>()
  const used = new Set<number>()
  function pair(i: number, j: number) {
    mapping.set(i, j)
    used.add(j)
  }
  function match(key: (value: unknown) => string | undefined) {
    const buckets = new Map<string, number[]>()
    for (let j = after.length - 1; j >= 0; j--) {
      if (used.has(j)) continue
      const k = key(after[j])
      if (k === undefined) continue
      const bucket = buckets.get(k) ?? []
      bucket.push(j)
      buckets.set(k, bucket)
    }
    before.forEach((value, i) => {
      if (mapping.has(i)) return
      const k = key(value)
      const j = k === undefined ? undefined : buckets.get(k)?.pop()
      if (j !== undefined) pair(i, j)
    })
  }
  if (identityKey) {
    // Identical drafts may temporarily contain duplicates after a copy.
    // Preserve those occurrences while the user assigns a new identifier.
    if (
      !validRequestArrayKey(before, identityKey) ||
      !validRequestArrayKey(after, identityKey)
    )
      match((value) => signature(value))
    match((value) => identifier(value, identityKey))
    return mapping
  }
  match((value) => signature(value))
  match(identity)
  match((value) => signature(value, true))
  if (before.length === after.length)
    before.forEach((value, i) => {
      if (
        !mapping.has(i) &&
        !used.has(i) &&
        identity(value) === undefined &&
        identity(after[i]) === undefined
      )
        pair(i, i)
    })
  return mapping
}

export function remapRequestArrayOverrides(
  before: unknown,
  after: unknown,
  overrides: Overrides,
): Overrides {
  const result: Overrides = {}
  const ancestors = new Set<string>()
  for (const path of Object.keys(overrides)) {
    let prefix = path
    while (!ancestors.has(prefix)) {
      ancestors.add(prefix)
      if (!prefix) break
      prefix = prefix.slice(0, prefix.lastIndexOf('/'))
    }
  }
  function visit(old: unknown, next: unknown, from: string, to: string) {
    if (
      !ancestors.has(from) ||
      !old ||
      !next ||
      typeof old !== 'object' ||
      typeof next !== 'object'
    )
      return
    if (Array.isArray(old)) {
      if (!Array.isArray(next)) return
      if (overrides[from]) result[to] = { ...overrides[from] }
      if (!old.some((_, i) => ancestors.has(childPath(from, i)))) return
      for (const [i, j] of rowMap(old, next, overrides[from]?.identityKey))
        visit(old[i], next[j], childPath(from, i), childPath(to, j))
    } else if (!Array.isArray(next)) {
      for (const key of Object.keys(old)) {
        if (Object.prototype.hasOwnProperty.call(next, key))
          visit(old[key], next[key], childPath(from, key), childPath(to, key))
      }
    }
  }
  visit(before, after, '', '')
  return result
}

// For explicit edits use the known permutation, even for identical rows.
// A null entry denotes a new row and starts with inherited defaults.
export function reorderRequestArrayOverrides(
  overrides: Overrides,
  path: string,
  indices: readonly (number | null)[],
): Overrides {
  const result: Overrides = {}
  const positions = new Map<number, number>()
  indices.forEach((index, i) => {
    if (index !== null) positions.set(index, i)
  })
  for (const [key, value] of Object.entries(overrides)) {
    if (!key.startsWith(path + '/')) {
      result[key] = value
      continue
    }
    const suffix = key.slice(path.length + 1)
    const index = suffix.split('/', 1)[0]
    const position = positions.get(Number(index))
    if (position !== undefined)
      result[childPath(path, position) + suffix.slice(index.length)] = value
  }
  return result
}
