import { identifier } from './request-identity'
import type { ScenarioExpectedCall, ScenarioIdentityKey } from './scenarios'

import {
  change,
  childPath,
  sensitiveName,
  shorten,
  occurrenceComparator,
  type ScenarioRowDifference,
} from './request-fields'

interface Differences {
  rows: ScenarioRowDifference[]
  arrays: ScenarioArrayDifference[]
}

export interface ScenarioOccurrenceComparison extends Differences {
  expectedPath: string
  actualPath: string
  matched: boolean
}

export interface ScenarioArrayDifference {
  expectedPath: string
  actualPath: string
  issues: {
    kind:
      'missingRow' | 'extraRow' | 'duplicateKey' | 'missingKey' | 'wrongOrder'
    comparisons?: ScenarioOccurrenceComparison[]
    compareOccurrences?: (
      referenceIndex: number,
      comparedIndex: number,
    ) => ScenarioRowDifference | undefined
    expectedIndex?: number
    actualIndices: number[]
    preview?: () => { expected?: string; actual: readonly string[] }
  }[]
}

// Snapshot only bounded, masked JSON. The live preview must neither retain
// the request nor change if the caller mutates a row after observation.
function itemPreview(item: unknown, masked: boolean) {
  let remaining = 256
  function copy(value: unknown, depth: number): unknown {
    remaining--
    if (typeof value === 'string') return shorten(value)
    if (value === null || typeof value !== 'object') return value
    if (depth >= 16) return '…'
    if (Array.isArray(value)) {
      const result: unknown[] = []
      for (const child of value) {
        if (remaining <= 0) {
          result.push('…')
          break
        }
        result.push(copy(child, depth + 1))
      }
      return result
    }
    const result = Object.create(null)
    for (const key of Object.keys(value)) {
      if (remaining <= 0) {
        result['…'] = '…'
        break
      }
      result[shorten(key)] = copy(
        sensitiveName.test(key) ? '•••' : value[key],
        depth + 1,
      )
    }
    return result
  }
  return JSON.stringify(masked ? '•••' : copy(item, 0), null, 2)
}

function attachPreview(
  issue: ScenarioArrayDifference['issues'][number],
  left: unknown[],
  right: unknown[],
  masked: boolean,
) {
  const expected =
    issue.expectedIndex === undefined
      ? undefined
      : itemPreview(left[issue.expectedIndex], masked)
  const actual = Object.freeze(
    issue.actualIndices.map((i) => itemPreview(right[i], masked)),
  )
  Object.defineProperty(issue, 'preview', {
    value: () => ({ expected, actual }),
  })
}

export function receivedPositions(rows: unknown[], key: ScenarioIdentityKey) {
  const positions = new Map<string, number[]>()
  const invalid: number[] = []
  let issue: 'missingKey' | 'duplicateKey' | undefined
  for (const [index, row] of rows.entries()) {
    const id = identifier(row, key)
    if (id === undefined) {
      issue ??= 'missingKey'
      invalid.push(index)
      continue
    }
    const indices = positions.get(id)
    if (indices) {
      issue ??= 'duplicateKey'
      indices.push(index)
    } else positions.set(id, [index])
  }
  return { positions, invalid, issue }
}

// Run only for failed bodies. Never emit speculative comparisons made by
// the unordered matcher. Only explicit identities establish a row pair.
export function rowDifferences(
  call: ScenarioExpectedCall,
  actual: unknown,
  matches: (
    a: unknown,
    b: unknown,
    options: ScenarioExpectedCall,
    path: string,
  ) => boolean,
) {
  const result: Differences = { rows: [], arrays: [] }
  function visit(
    a: unknown,
    b: unknown,
    path: string,
    received: string,
    output: Differences,
    row?: ScenarioRowDifference,
    masked = false,
  ) {
    if (a === b) return
    function add(at: string, left: unknown, right: unknown, hide = masked) {
      if (!row) return
      if (!row.changes.length) output.rows.push(row)
      row.changes.push(
        change(at.slice(row.expectedPath.length), left, right, hide),
      )
    }
    function descend(key: string | number, left: unknown, right: unknown) {
      const at = childPath(path, key)
      const hide = masked || sensitiveName.test(String(key))
      if (left === undefined || right === undefined) add(at, left, right, hide)
      else visit(left, right, at, childPath(received, key), output, row, hide)
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      const local = call.arrayOverrides?.[path]
      if (local?.identityKey && local.matchByKey !== false) {
        const { positions, invalid } = receivedPositions(b, local.identityKey)
        const issues: ScenarioArrayDifference['issues'] = []
        const allowExtra =
          local.allowExtraArrayItems ?? call.allowExtraArrayItems
        const unordered = local.ignoreArrayOrder ?? call.ignoreArrayOrder
        let previous = -1
        for (const [i, item] of a.entries()) {
          // Scenario validation guarantees unique, complete expected keys.
          const id = identifier(item, local.identityKey)!
          const indices = positions.get(id)
          if (!indices) {
            issues.push({
              kind: 'missingRow',
              expectedIndex: i,
              actualIndices: [],
            })
            continue
          }
          positions.delete(id)
          const expectedPath = childPath(path, i)
          function compareAt(index: number, target: Differences) {
            const actualPath = childPath(received, index)
            visit(
              item,
              b[index],
              expectedPath,
              actualPath,
              target,
              { expectedPath, actualPath, changes: [] },
              masked,
            )
          }
          if (indices.length > 1) {
            // Each candidate has its own diagnostic tree. No occurrence
            // becomes the authoritative match for a duplicated key.
            const comparisons = indices.map((index) => {
              const comparison: ScenarioOccurrenceComparison = {
                expectedPath,
                actualPath: childPath(received, index),
                matched: matches(item, b[index], call, expectedPath),
                rows: [],
                arrays: [],
              }
              if (!comparison.matched) compareAt(index, comparison)
              return comparison
            })
            issues.push({
              kind: 'duplicateKey',
              expectedIndex: i,
              actualIndices: indices,
              comparisons,
            })
            continue
          }
          const index = indices[0]
          if (output !== result && !unordered && index < previous)
            issues.push({
              kind: 'wrongOrder',
              expectedIndex: i,
              actualIndices: [index],
            })
          previous = index
          compareAt(index, output)
        }
        // Remaining identities occur only in the received array. A duplicate
        // is ambiguous even when unique extra items would be allowed.
        for (const indices of positions.values()) {
          if (indices.length > 1)
            issues.push({ kind: 'duplicateKey', actualIndices: indices })
          else if (!allowExtra)
            issues.push({ kind: 'extraRow', actualIndices: indices })
        }
        for (const index of invalid)
          issues.push({ kind: 'missingKey', actualIndices: [index] })
        for (const issue of issues) {
          attachPreview(issue, a, b, masked)
          if (issue.kind === 'duplicateKey') {
            Object.defineProperty(issue, 'compareOccurrences', {
              value: occurrenceComparator(
                received,
                issue.actualIndices,
                b,
                masked,
                {
                  path:
                    issue.expectedIndex === undefined
                      ? undefined
                      : childPath(path, issue.expectedIndex),
                  item:
                    issue.expectedIndex === undefined
                      ? undefined
                      : a[issue.expectedIndex],
                  overrides: call.arrayOverrides,
                  duplicateKeys: local.duplicateKeys,
                },
              ),
            })
          }
        }
        if (issues.length)
          output.arrays.push({
            expectedPath: path,
            actualPath: received,
            issues,
          })
        return
      }
      if (
        (local?.ignoreArrayOrder ?? call.ignoreArrayOrder) ||
        (local?.allowExtraArrayItems ?? call.allowExtraArrayItems)
      ) {
        if (row && !matches(a, b, call, path)) add(path, a, b)
        return
      }
      for (let i = 0; i < Math.max(a.length, b.length); i++)
        descend(i, a[i], b[i])
      return
    }
    if (
      a &&
      b &&
      typeof a === 'object' &&
      typeof b === 'object' &&
      !Array.isArray(a) &&
      !Array.isArray(b)
    ) {
      for (const key of Object.keys(a))
        descend(
          key,
          a[key],
          Object.prototype.hasOwnProperty.call(b, key) ? b[key] : undefined,
        )
      if (row && call.bodyMatch !== 'partial') {
        for (const key of Object.keys(b))
          if (!Object.prototype.hasOwnProperty.call(a, key))
            descend(key, undefined, b[key])
      }
      return
    }
    add(path, a, b)
  }
  visit(call.body, actual, '', '', result)
  return result
}
