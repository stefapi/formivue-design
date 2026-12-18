import { test, expect, vi } from 'vitest'
import { createRuleInspector, type RuleEvaluation } from '../index'

test('keeps bounded history and merges partial row passes until the next complete evaluation', () => {
  const inspector = createRuleInspector({ limit: 2 })
  const listener = vi.fn()
  const stop = inspector.subscribe(listener)
  const row = (i: number): RuleEvaluation => ({
    id: 'r',
    name: 'Row',
    priority: 0,
    row: 'items.' + i,
    status: 'matched',
    reads: [],
    conditions: [],
    actions: [],
  })
  inspector.onTrace({
    pass: 1,
    trigger: 'start',
    evaluations: [row(0), row(1)],
  })
  inspector.onTrace({
    pass: 1,
    trigger: 'field',
    initializedPath: 'items.1.x',
    evaluations: [{ ...row(1), status: 'unmatched' }],
  })
  expect(inspector.current.map((r) => r.status)).toEqual([
    'matched',
    'unmatched',
  ])
  inspector.onTrace({ pass: 1, trigger: 'values', evaluations: [row(0)] })
  expect(inspector.current).toEqual([row(0)])
  expect(inspector.history.map((entry) => entry.sequence)).toEqual([3, 2])
  stop()
  inspector.clearHistory()
  expect(inspector.current).toHaveLength(1)
  expect(inspector.history).toHaveLength(0)
  inspector.reset()
  expect(inspector.current).toHaveLength(0)
  expect(listener).toHaveBeenCalledTimes(3)
  expect(() => createRuleInspector({ limit: 0 })).toThrow()
})
