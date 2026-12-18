import { expect, test } from 'vitest'
import {
  createWorkflow,
  restoreWorkflow,
  toWorkflowGraph,
  validateWorkflowDocument,
  type WorkflowGraph,
} from '../index'

const high = { field: 'order.amount', operator: 'gte', value: 500 } as const
const graph: WorkflowGraph = {
  version: '2.0',
  name: 'Purchase',
  steps: ['manager', 'finance', 'audit'].map((id) => ({
    id,
    name: id,
    role: id,
  })),
  transitions: [
    { from: null, on: 'submit', to: 'manager' },
    { from: 'manager', on: 'approve', to: 'finance', when: high },
    { from: 'manager', on: 'approve', to: 'audit' },
    {
      from: 'finance',
      on: 'approve',
      to: 'manager',
      when: { field: 'review', operator: 'eq', value: true },
      limit: 1,
    },
    { from: 'finance', on: 'approve', to: 'audit' },
    { from: 'audit', on: 'reject', to: 'finance', when: high, limit: 1 },
  ],
}
const actor = (role: string) => ({ id: role, roles: [role] })
const request = (amount: number, review = true) => ({
  order: { amount },
  review,
  secret: 'never persist',
})
const roundtrip = (flow: ReturnType<typeof createWorkflow>) =>
  restoreWorkflow(JSON.parse(JSON.stringify(flow.snapshot())), graph)
test('routes by priority, counts a conditional loop across reloads and continues to a merge', () => {
  let flow = createWorkflow(graph)
  const data = request(500)
  flow.submit('Sam', data)
  data.order.amount = 1
  expect(() => flow.decide('manager', 'approve', actor('finance'))).toThrow(
    /role/,
  )
  for (const id of ['manager', 'finance', 'manager', 'finance']) {
    expect(flow.state.current.id).toBe(id)
    flow.decide(id, 'approve', actor(id))
    flow = roundtrip(flow)
  }
  expect(flow.state.route).toEqual([
    'manager',
    'finance',
    'manager',
    'finance',
    'audit',
  ])
  expect(flow.decide('audit', 'reject', actor('audit')).current.id).toBe(
    'finance',
  )
  flow.decide('finance', 'approve', actor('finance'))
  expect(flow.decide('audit', 'reject', actor('audit')).status).toBe('rejected')
  expect(roundtrip(flow).state.history).toHaveLength(8)
  expect(JSON.stringify(flow.snapshot())).not.toContain('never persist')
})
test('branches on corrected inputs and checks saved routing evidence', () => {
  const flow = createWorkflow(graph)
  expect(() => flow.submit('Sam', {})).toThrow(/order.amount/)
  flow.submit('Sam', request(800, false))
  flow.decide('manager', 'approve', actor('manager'))
  expect(flow.decide('finance', 'approve', actor('finance')).current.id).toBe(
    'audit',
  )
  flow.decide('audit', 'return', actor('audit'))
  flow.submit('Sam', request(100))
  expect(flow.decide('manager', 'approve', actor('manager')).current.id).toBe(
    'audit',
  )
  expect(roundtrip(flow).snapshot().routes).toEqual([
    ['manager', 'finance', 'audit'],
    ['manager', 'audit'],
  ])
  const snapshot = flow.snapshot()
  snapshot.matches[1][1] = true
  expect(() => restoreWorkflow(snapshot)).toThrow()
  const changed = flow.snapshot()
  changed.routes[1].pop()
  expect(() => restoreWorkflow(changed)).toThrow()
  expect(() => restoreWorkflow({ ...flow.snapshot(), matches: [] })).toThrow()
  expect(
    roundtrip(flow).decide('audit', 'approve', actor('audit')).status,
  ).toBe('approved')
})
test('rejects invalid endpoints, shadowed links, orphan nodes and unbounded cycles', () => {
  const edges = graph.transitions
  for (const transitions of [
    edges.slice(1),
    [...edges, { from: 'x', on: 'approve', to: 'manager' }],
    [...edges, { from: 'audit', on: 'approve', to: 'missing' }],
    [...edges, edges[1]],
    edges.filter((e) => e.to !== 'audit'),
    edges.map((e) =>
      e.from === 'finance' && e.limit
        ? { from: e.from, on: e.on, to: e.to }
        : e,
    ),
    [...edges, { from: 'audit', on: 'approve', to: 'audit', when: high }],
    ...[0, -1, 1.2, 1001].map((limit) => [
      ...edges,
      { from: 'audit', on: 'approve', to: 'audit', limit },
    ]),
    [
      ...edges,
      {
        from: 'audit',
        on: 'approve',
        to: 'audit',
        limit: 1,
        when: { ...high, field: '__proto__.bad' },
      },
    ],
  ])
    expect(() => validateWorkflowDocument({ ...graph, transitions })).toThrow()
})
test('converts optional first and intermediate steps without changing sequential outcomes', () => {
  const doc = toWorkflowGraph({
    version: '1.0',
    name: 'Conversion',
    steps: graph.steps.map((s, i) => (i === 2 ? s : { ...s, when: high })),
  })
  const flow = createWorkflow(doc)
  expect(flow.submit('Sam', request(100)).current.id).toBe('audit')
  const other = createWorkflow(doc)
  expect(other.submit('Sam', request(700)).current.id).toBe('manager')
  expect(other.decide('manager', 'approve', actor('manager')).current.id).toBe(
    'finance',
  )
})
