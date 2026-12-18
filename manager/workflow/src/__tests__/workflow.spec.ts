import { test, expect } from 'vitest'
import {
  createWorkflow,
  restoreWorkflow,
  validateWorkflowSnapshot,
  validateWorkflowDocument,
  type WorkflowDocument,
} from '../index'

const document: WorkflowDocument = {
  version: '1.0',
  name: 'Expense',
  steps: [
    { id: 'manager', name: 'Review', role: 'manager' },
    {
      id: 'finance',
      name: 'Budget',
      role: 'finance',
      when: { field: 'expense.amount', operator: 'gte', value: 100 },
    },
  ],
}
const manager = { id: 'Jo', roles: ['manager'] }
const finance = { id: 'Pat', roles: ['finance'] }

test('isolates instances, fixes the route at submission and requires the current role', () => {
  const doc = structuredClone(document)
  const flow = createWorkflow(doc)
  const other = createWorkflow(doc)
  doc.steps[0].role = 'finance'
  const values = { expense: { amount: 100 } }
  const state = flow.submit('Lee', values)
  values.expense.amount = 10
  expect(state.route).toEqual(['manager', 'finance'])
  state.current.role = 'finance'
  state.history.length = 0
  expect(() => flow.decide('manager', 'approve', finance)).toThrow(/role/)
  expect(() => flow.decide('finance', 'approve', finance)).toThrow(/Inactive/)
  expect(() => flow.submit('Lee', values)).toThrow()
  expect(flow.state.history).toHaveLength(1)
  expect(
    flow.decide('manager', 'approve', manager, '  checked ').current.id,
  ).toBe('finance')
  expect(flow.decide('finance', 'approve', finance)).toEqual({
    status: 'approved',
    route: ['manager', 'finance'],
    history: [
      { actor: 'Lee', action: 'submit' },
      { actor: 'Jo', action: 'approve', stepId: 'manager', comment: 'checked' },
      { actor: 'Pat', action: 'approve', stepId: 'finance' },
    ],
  })
  expect(() => flow.decide('finance', 'reject', finance)).toThrow()
  expect(other.state.status).toBe('draft')
})
test('returns to the requester and runs all applicable approvals again after correction', () => {
  const flow = createWorkflow(document)
  flow.submit('Lee', { expense: { amount: 120 } })
  flow.decide('manager', 'approve', manager)
  expect(flow.decide('finance', 'return', finance, 'Fix amount').status).toBe(
    'returned',
  )
  expect(() => flow.submit('Jo', { expense: { amount: 5 } })).toThrow()
  for (const values of [{}, { expense: { amount: '5' } }])
    expect(() => flow.submit('Lee', values)).toThrow(/expense.amount/)
  expect(flow.state.status).toBe('returned')
  expect(flow.submit('Lee', { expense: { amount: 5 } }).route).toEqual([
    'manager',
  ])
  expect(flow.decide('manager', 'reject', manager).status).toBe('rejected')
  expect(flow.state.history).toHaveLength(5)
  expect(() => flow.submit('Lee')).toThrow()
})
test('validates versioned JSON, mandatory steps, safe paths and typed operators', () => {
  const [first, second] = document.steps
  validateWorkflowDocument(JSON.parse(JSON.stringify(document)))
  for (const steps of [
    [],
    [first, first],
    [second],
    [{ ...first, role: ' ' }],
    ...[
      { field: '__proto__.amount' },
      { field: 'items.*.amount' },
      { operator: 'bad' },
      { value: '100' },
    ].map((change) => [
      first,
      { ...second, when: { ...second.when, ...change } },
    ]),
  ])
    expect(() => validateWorkflowDocument({ ...document, steps })).toThrow()
  expect(() =>
    validateWorkflowDocument({ ...document, version: '2.0' }),
  ).toThrow()
  expect(() => validateWorkflowDocument({ ...document, history: [] })).toThrow()
})

test('resumes frozen routes across corrections and keeps the requester, roles and history', () => {
  const save = (flow: ReturnType<typeof createWorkflow>) =>
    JSON.parse(JSON.stringify(flow.snapshot()))
  let flow = restoreWorkflow(save(createWorkflow(document)), document)
  expect(flow.state.status).toBe('draft')
  flow.submit('Lee', { expense: { amount: 120 }, private: 'never stored' })
  flow.decide('manager', 'approve', manager, 'Checked')
  const saved = save(flow)
  validateWorkflowSnapshot(saved)
  expect(JSON.stringify(saved)).not.toContain('never stored')
  const restored = restoreWorkflow(saved)
  expect(restored.state).toEqual(flow.state)
  saved.document.steps[1].role = 'manager'
  saved.routes[0].length = 0
  saved.state.history[1].comment = 'changed'
  expect(restored.state.history[1].comment).toBe('Checked')
  expect(() => restored.decide('finance', 'approve', manager)).toThrow(/role/)
  expect(() => restored.decide('manager', 'approve', manager)).toThrow(
    /Inactive/,
  )
  restored.decide('finance', 'return', finance, 'Fix')
  expect(flow.state.status).toBe('pending')
  flow = restoreWorkflow(save(restored))
  expect(() => flow.submit('Pat', { expense: { amount: 40 } })).toThrow()
  flow.submit('Lee', { expense: { amount: 40 } })
  expect(flow.snapshot().routes).toEqual([['manager', 'finance'], ['manager']])
  const latest = flow.snapshot()
  latest.routes[1].push('finance')
  latest.state.history.length = 0
  latest.document.steps[0].role = 'other'
  for (const action of ['approve', 'reject'] as const) {
    const copy = restoreWorkflow(save(flow))
    const result = copy.decide('manager', action, manager)
    expect(result.history).toHaveLength(5)
    expect(result.history[2].comment).toBe('Fix')
    const done = restoreWorkflow(save(copy))
    expect(done.state).toEqual(result)
    expect(() => done.submit('Lee')).toThrow()
    expect(() => done.decide('manager', action, manager)).toThrow()
  }
})

test('rejects inconsistent snapshots and mismatched workflow definitions', () => {
  const flow = createWorkflow(document)
  flow.submit('Lee', { expense: { amount: 100 } })
  flow.decide('manager', 'approve', manager)
  const snapshot = flow.snapshot()
  const { state } = snapshot
  expect(() =>
    restoreWorkflow(snapshot, { ...document, name: 'Other' }),
  ).toThrow(/mismatch/)
  expect(
    restoreWorkflow(snapshot, {
      steps: document.steps,
      name: document.name,
      version: '1.0',
    }).state,
  ).toEqual(state)
  for (const change of [
    { version: '2.0' },
    { extra: true },
    { document: null },
    { routes: [] },
    { routes: [['finance']] },
    { routes: [['finance', 'manager']] },
    { routes: [['manager', 'finance', 'finance']] },
    { routes: [['manager', 'finance'], ['manager']] },
    ...[
      { status: 'approved' },
      { current: document.steps[0] },
      { route: ['manager'] },
      { history: [state.history[1]] },
      { history: [...state.history, state.history[0]] },
      {
        history: [state.history[0], { ...state.history[1], stepId: 'finance' }],
      },
      { history: [state.history[0], { ...state.history[1], actor: '' }] },
      { history: [state.history[0], { ...state.history[1], comment: 5 }] },
    ].map((delta) => ({ state: { ...state, ...delta } })),
  ])
    expect(() => validateWorkflowSnapshot({ ...snapshot, ...change })).toThrow()
})
