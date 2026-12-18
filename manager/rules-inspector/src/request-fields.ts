import { identifier } from './request-identity'
import type { ScenarioArrayOverride } from './scenarios'

export function childPath(path: string, key: string | number) {
  return path + '/' + String(key).replace(/~/g, '~0').replace(/\//g, '~1')
}

function valueType(value: unknown) {
  if (value === undefined) return 'absent'
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'object') return 'object'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  return 'string'
}
export interface ScenarioFieldChange {
  path: string
  actualPath?: string
  kind:
    | 'changed'
    | 'missing'
    | 'unexpected'
    | 'typeChanged'
    | 'missingKey'
    | 'duplicateKey'
  expectedType: ReturnType<typeof valueType>
  actualType: ReturnType<typeof valueType>
  masked?: boolean
  preview?: () => { expected?: string; actual?: string }
}
export interface ScenarioRowDifference {
  expectedPath: string
  actualPath: string
  changes: ScenarioFieldChange[]
}

export const sensitiveName =
  /password|passwd|secret|token|authorization|cookie|signature|api[-_]?key|^key$|^auth$|^session(id)?$/i

export function shorten(value: string) {
  return value.length > 256 ? value.slice(0, 256) + '…' : value
}

function preview(value: unknown) {
  if (value === undefined || (value !== null && typeof value === 'object'))
    return undefined
  return JSON.stringify(typeof value === 'string' ? shorten(value) : value)
}
export function change(
  path: string,
  a: unknown,
  b: unknown,
  masked: boolean,
): ScenarioFieldChange {
  return fieldChange(path, field(a, masked), field(b, masked))
}

function field(value: unknown, masked: boolean) {
  return {
    type: valueType(value),
    masked,
    value: masked ? undefined : preview(value),
  } as const
}

function fieldChange(
  path: string,
  a?: ReturnType<typeof field>,
  b?: ReturnType<typeof field>,
): ScenarioFieldChange {
  const expectedType = a?.type ?? 'absent'
  const actualType = b?.type ?? 'absent'

  const result: ScenarioFieldChange = {
    path,
    expectedType,
    actualType,
    kind:
      expectedType === 'absent'
        ? 'unexpected'
        : actualType === 'absent'
          ? 'missing'
          : expectedType !== actualType
            ? 'typeChanged'
            : 'changed',
  }
  if (a?.masked || b?.masked) result.masked = true
  else {
    const expected = a?.value
    const actual = b?.value
    if (expected !== undefined || actual !== undefined)
      Object.defineProperty(result, 'preview', {
        value: () => ({ expected, actual }),
      })
  }
  return result
}

interface Snapshot {
  field: ReturnType<typeof field>
  token?: number
  children?: Map<string, Snapshot>
  identities?: Map<number, string[]>
  invalid?: string[]
}

interface PeerContext {
  path?: string
  item?: unknown
  overrides?: Record<string, ScenarioArrayOverride>
  duplicateKeys?: ScenarioArrayOverride['duplicateKeys']
}

// Only equality tokens and masked previews survive observation. Paths for
// deeper settings follow the expected identity, never the received index.
function snapshots(
  indices: number[],
  items: unknown[],
  masked: boolean,
  context: PeerContext,
) {
  const tokens = new Map<unknown, number>()
  function intern(value: unknown) {
    if (!tokens.has(value)) tokens.set(value, tokens.size)
    return tokens.get(value)!
  }
  const defaults = new Map(
    context.duplicateKeys?.map(({ path, identityKey }) => [path, identityKey]),
  )
  const expectedIndices = new Map<string, Map<string, number>>()
  function snapshot(
    value: unknown,
    hide: boolean,
    relative: string,
    path?: string,
    expected?: unknown,
  ): Snapshot {
    const info = field(value, hide)
    if (value === null || typeof value !== 'object')
      return { field: info, token: intern(value) }
    const children = new Map<string, Snapshot>()
    const local = path === undefined ? undefined : context.overrides?.[path]
    // Specific expected-row settings take priority, including edit-only keys.
    const key =
      local?.matchByKey === false
        ? undefined
        : (local?.identityKey ?? defaults.get(relative))
    if (Array.isArray(value) && key) {
      let positions = path === undefined ? undefined : expectedIndices.get(path)
      if (!positions && path !== undefined && Array.isArray(expected)) {
        positions = new Map()
        const ambiguous = new Set<string>()
        for (const [index, row] of expected.entries()) {
          const id = identifier(row, key)
          if (id === undefined) continue
          if (positions.has(id)) ambiguous.add(id)
          else positions.set(id, index)
        }
        for (const id of ambiguous) positions.delete(id)
        expectedIndices.set(path, positions)
      }
      const identities = new Map<number, string[]>()
      const invalid: string[] = []
      for (const [index, item] of value.entries()) {
        const id = identifier(item, key)
        const at = String(index)
        if (id === undefined) invalid.push(at)
        else {
          const token = intern(id)
          const group = identities.get(token)
          if (group) group.push(at)
          else identities.set(token, [at])
        }
        const i = id === undefined ? undefined : positions?.get(id)
        children.set(
          at,
          snapshot(
            item,
            hide,
            childPath(relative, '*'),
            i === undefined || path === undefined
              ? undefined
              : childPath(path, i),
            i === undefined || !Array.isArray(expected)
              ? undefined
              : expected[i],
          ),
        )
      }
      return { field: info, children, identities, invalid }
    }
    for (const key of Object.keys(value)) {
      const known =
        path !== undefined &&
        expected !== null &&
        typeof expected === 'object' &&
        Object.prototype.hasOwnProperty.call(expected, key)
      children.set(
        key,
        snapshot(
          value[key],
          hide || sensitiveName.test(key),
          childPath(relative, Array.isArray(value) ? '*' : key),
          known ? childPath(path, key) : undefined,
          known ? expected[key] : undefined,
        ),
      )
    }
    return { field: info, children }
  }
  return new Map(
    indices.map((index) => [
      index,
      snapshot(items[index], masked, '', context.path, context.item),
    ]),
  )
}

// A missing side means the item exists only in the other occurrence.
// An invalid or repeated key is reported on its own side, never paired.
type ChildPair = [
  string | undefined,
  string | undefined,
  ('missingKey' | 'duplicateKey')?,
]
function* childPairs(left: Snapshot, right: Snapshot): Generator<ChildPair> {
  if (!left.children || !right.children) return
  if (!left.identities || !right.identities) {
    for (const key of left.children.keys())
      yield [key, right.children.has(key) ? key : undefined]
    for (const key of right.children.keys())
      if (!left.children.has(key)) yield [undefined, key]
    return
  }
  for (const key of left.invalid ?? []) yield [key, undefined, 'missingKey']
  for (const key of right.invalid ?? []) yield [undefined, key, 'missingKey']
  const ids = new Set([...left.identities.keys(), ...right.identities.keys()])
  for (const id of ids) {
    const a = left.identities.get(id) ?? []
    const b = right.identities.get(id) ?? []
    if (a.length <= 1 && b.length <= 1) yield [a[0], b[0]]
    else {
      if (a.length > 1)
        for (const key of a) yield [key, undefined, 'duplicateKey']
      if (b.length > 1)
        for (const key of b) yield [undefined, key, 'duplicateKey']
    }
  }
}

// Both operands are received JSON. Compare exactly, including fields omitted
// from a partial expectation, without materializing every pair in the group.
export function occurrenceComparator(
  path: string,
  indices: number[],
  items: unknown[],
  masked: boolean,
  context: PeerContext,
) {
  const rows = snapshots(indices, items, masked, context)
  return (
    referenceIndex: number,
    comparedIndex: number,
  ): ScenarioRowDifference | undefined => {
    const reference = rows.get(referenceIndex)
    const compared = rows.get(comparedIndex)
    if (!reference || !compared || referenceIndex === comparedIndex) return
    const changes: ScenarioFieldChange[] = []
    function visit(
      at: string,
      received: string,
      left?: Snapshot,
      right?: Snapshot,
    ) {
      if (left && right && left.field.type === right.field.type) {
        if (left.children && right.children) {
          for (const [i, j, issue] of childPairs(left, right)) {
            const a = i === undefined ? undefined : left.children.get(i)
            const b = j === undefined ? undefined : right.children.get(j)
            const from = childPath(at, i ?? j!)
            const to = childPath(received, j ?? i!)
            if (issue) {
              const diff = fieldChange(a ? from : to, a?.field, b?.field)
              diff.kind = issue
              changes.push(diff)
            } else visit(from, to, a, b)
          }
          return
        }
        if (left.token === right.token) return
      }
      const diff = fieldChange(left ? at : received, left?.field, right?.field)
      if (left && right && at !== received) diff.actualPath = received
      changes.push(diff)
    }
    visit('', '', reference, compared)
    return {
      expectedPath: childPath(path, referenceIndex),
      actualPath: childPath(path, comparedIndex),
      changes,
    }
  }
}
