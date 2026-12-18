import { childPath } from './request-fields'
import { receivedPositions, rowDifferences } from './request-differences'
import { identifier } from './request-identity'
import type {
  ScenarioExpectedCall,
  ScenarioRequestDetails,
  ScenarioRequestMismatch,
} from './scenarios'

type BodyOptions = Pick<
  ScenarioExpectedCall,
  'arrayOverrides' | 'bodyMatch' | 'ignoreArrayOrder' | 'allowExtraArrayItems'
>

// JSON Pointer paths always refer to the expected body, even when an actual
// item matched a different index or a parent array skipped extra items.
export function requestArrayPaths(body: unknown): string[] {
  const paths: string[] = []
  function visit(value: unknown, path: string, depth: number) {
    if (!value || typeof value !== 'object' || depth > 48) return
    if (Array.isArray(value)) paths.push(path)
    for (const [key, child] of Object.entries(value))
      visit(child, childPath(path, key), depth + 1)
  }
  visit(body, '', 0)
  return paths
}

type IdentityIssue = NonNullable<
  ScenarioRequestMismatch['fields'][number]['identityIssue']
>
type Report = (path: string, issue: IdentityIssue) => void

function matchesArray(
  expected: unknown[],
  actual: unknown[],
  options: BodyOptions,
  path: string,
  report?: Report,
) {
  const local = options.arrayOverrides?.[path]
  const allowExtra = local?.allowExtraArrayItems ?? options.allowExtraArrayItems
  const unordered = local?.ignoreArrayOrder ?? options.ignoreArrayOrder
  if (local?.identityKey && local.matchByKey !== false) {
    const fail = (issue: IdentityIssue, at = path) => {
      report?.(at, issue)
      return false
    }
    // Index every received row, including extras. Duplicates would make
    // pairing ambiguous even if one of the occurrences matched the payload.
    const { positions, issue } = receivedPositions(actual, local.identityKey)
    if (issue) return fail(issue)
    let previous = -1
    for (const [index, row] of expected.entries()) {
      const id = identifier(row, local.identityKey)
      const position = id === undefined ? undefined : positions.get(id)?.[0]
      const itemPath = childPath(path, index)
      if (position === undefined) return fail('missingRow', itemPath)
      if (!unordered && position < previous) return fail('wrongOrder', itemPath)
      previous = position
      if (!matches(row, actual[position], options, itemPath, report))
        return fail('rowContent', itemPath)
    }
    return allowExtra || actual.length === expected.length || fail('extraRow')
  }
  if (
    expected.length > actual.length ||
    (!allowExtra && expected.length !== actual.length)
  )
    return false
  if (!unordered) {
    // Additional items may appear anywhere between the required occurrences.
    let index = 0
    for (const item of actual) {
      if (index === expected.length) break
      if (
        matches(
          expected[index],
          item,
          options,
          childPath(path, index),
          allowExtra ? undefined : report,
        )
      )
        index++
      else if (!allowExtra) return false
    }
    return index === expected.length
  }

  // Scalar occurrences can be counted directly. Partial objects may overlap,
  // so assign each expected object a distinct compatible actual index.
  const remaining = new Map<unknown, number>()
  const objects: object[] = []
  for (const item of actual) {
    if (item !== null && typeof item === 'object') objects.push(item)
    else remaining.set(item, (remaining.get(item) ?? 0) + 1)
  }
  const assign = createUnorderedMatcher(objects.map(() => ({ count: 1 })))
  for (const [index, item] of expected.entries()) {
    if (item !== null && typeof item === 'object') {
      const choices: number[] = []
      const itemPath = childPath(path, index)
      objects.forEach((value, i) => {
        if (matches(item, value, options, itemPath)) choices.push(i)
      })
      if (!assign(choices)) return false
    } else {
      const count = remaining.get(item)
      if (!count) return false
      remaining.set(item, count - 1)
    }
  }
  return true
}

function matches(
  a: unknown,
  b: unknown,
  options: BodyOptions = {},
  path = '',
  report?: Report,
): boolean {
  if (a === b) return true
  if (
    !a ||
    !b ||
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    Array.isArray(a) !== Array.isArray(b)
  )
    return false
  if (Array.isArray(a) && Array.isArray(b))
    return matchesArray(a, b, options, path, report)
  const keys = Object.keys(a)
  return (
    (options.bodyMatch === 'partial' ||
      keys.length === Object.keys(b).length) &&
    keys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(b, key) &&
        matches(a[key], b[key], options, childPath(path, key), report),
    )
  )
}

export function compareDetails(
  call: ScenarioExpectedCall,
  expectedURL: URL,
  url: URL,
  details: ScenarioRequestDetails,
): ScenarioRequestMismatch['fields'] {
  const fields: ScenarioRequestMismatch['fields'] = []
  if (call.query) {
    const params = new Map<string, string[]>()
    expectedURL.searchParams.forEach((_, key) =>
      params.set(key, expectedURL.searchParams.getAll(key)),
    )
    for (const [key, value] of Object.entries(call.query))
      params.set(key, Array.isArray(value) ? value : [value])
    for (const [name, values] of params) {
      if (!matches(values, url.searchParams.getAll(name)))
        fields.push({ kind: 'query', name })
    }
  } else if (expectedURL.search !== url.search) fields.push({ kind: 'query' })
  if (call.headers) {
    const headers = new Map(
      Object.entries(details.headers ?? {}).map(([key, value]) => [
        key.toLowerCase(),
        value.trim(),
      ]),
    )
    for (const [name, value] of Object.entries(call.headers)) {
      if (headers.get(name.toLowerCase()) !== value.trim())
        fields.push({ kind: 'headers', name })
    }
  }
  if ('body' in call) {
    let mismatch: ScenarioRequestMismatch['fields'][number] | undefined
    const report: Report = (name, identityIssue) => {
      mismatch ??= { kind: 'body', name, identityIssue }
    }
    if (!matches(call.body, details.body, call, '', report)) {
      const field: ScenarioRequestMismatch['fields'][number] = mismatch ?? {
        kind: 'body',
      }
      if (
        call.arrayOverrides &&
        Object.values(call.arrayOverrides).some(
          (option) => option.identityKey && option.matchByKey !== false,
        )
      ) {
        const { rows, arrays } = rowDifferences(call, details.body, matches)
        if (rows.length) field.rows = rows
        if (arrays.length) field.arrays = arrays
      }
      fields.push(field)
    }
  }
  return fields
}

// In unordered mode a broad expectation can match the same call as a more
// specific one. Find an augmenting path to reassign earlier calls. Store only
// candidate indices, never actual header or body values or expanded counts.
export function createUnorderedMatcher(calls: { count: number }[]) {
  const assigned = calls.map(() => new Set<number[]>())
  return (candidates: number[]) => {
    const queue = [candidates]
    const parents = new Map<number[], number>()
    const visited = new Set<number>()
    const via = new Map<number, number[]>()
    for (const choices of queue) {
      for (const i of choices) {
        if (visited.has(i)) continue
        visited.add(i)
        if (assigned[i].size < calls[i].count) {
          let current = choices
          let target = i
          while (true) {
            assigned[target].add(current)
            const previous = parents.get(current)
            if (previous === undefined) return true
            assigned[previous].delete(current)
            target = previous
            current = via.get(target)!
          }
        }
        via.set(i, choices)
        for (const existing of assigned[i]) {
          parents.set(existing, i)
          queue.push(existing)
        }
      }
    }
    return false
  }
}
