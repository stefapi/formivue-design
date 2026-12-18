import type { RuleTrace, RuleEvaluation } from '@formivue/rules'
export type { RuleTrace, RuleEvaluation } from '@formivue/rules'

export interface Inspection extends RuleTrace {
  sequence: number
  time: number
}

export function createRuleInspector({ limit = 50 }: { limit?: number } = {}) {
  if (!Number.isSafeInteger(limit) || limit < 1)
    throw new RangeError('Expected a positive history limit')
  let sequence = 0
  let history: Inspection[] = []
  const current = new Map<string, RuleEvaluation>()
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())
  function onTrace(trace: RuleTrace) {
    // Field mounts only visit the corresponding row. A full pass replaces
    // every row, including those removed since the previous evaluation.
    if (trace.initializedPath === undefined) current.clear()
    for (const result of trace.evaluations) {
      if (result.row) current.delete(JSON.stringify([result.id, null]))
      current.set(JSON.stringify([result.id, result.row]), result)
    }
    const entry = { ...trace, sequence: ++sequence, time: Date.now() }
    history = [entry, ...history.slice(0, limit - 1)]
    notify()
  }
  return {
    onTrace,
    get history(): readonly Inspection[] {
      return history
    },
    get current() {
      return Array.from(current.values())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    clearHistory() {
      history = []
      notify()
    },
    reset() {
      history = []
      current.clear()
      notify()
    },
  }
}
export type RuleInspector = ReturnType<typeof createRuleInspector>
export * from './scenarios'
export {
  requestArrayAt,
  remapRequestArrayOverrides,
  reorderRequestArrayOverrides,
} from './request-array-edits'
export { requestArrayKeyFields, validRequestArrayKey } from './request-identity'
