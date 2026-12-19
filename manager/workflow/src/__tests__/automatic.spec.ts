import { test, expect, vi } from 'vitest'
import {
  createWorkflow,
  restoreWorkflow,
  validateWorkflowDocument,
  type WorkflowGraph,
} from '../index'

const doc: WorkflowGraph = {
  version: '2.0',
  name: 'Quote',
  steps: [
    { id: 'load', name: 'Load', kind: 'connector', ref: 'quote' },
    { id: 'calc', name: 'Calculate', kind: 'rule', ref: 'total' },
    { id: 'manager', name: 'Review', role: 'manager' },
    { id: 'audit', name: 'Audit', role: 'finance' },
  ],
  transitions: [
    { from: null, on: 'submit', to: 'load' },
    { from: 'load', on: 'success', to: 'calc' },
    { from: 'calc', on: 'success', to: 'manager' },
    {
      from: 'manager',
      on: 'approve',
      to: 'audit',
      when: { field: 'total', operator: 'gte', value: 100 },
    },
  ],
}
test('automates a chain, routes on fresh values and restores without replaying effects', async () => {
  const flow = createWorkflow(doc)
  expect(flow.submit('user').status).toBe('automatic')
  expect(() => flow.decide('load', 'approve', { id: 'x', roles: [] })).toThrow()
  const results = []
  const execute = vi.fn(async (step, values) =>
    step.ref === 'quote'
      ? { ...values, price: 60 }
      : { ...values, total: values.price * 2 },
  )
  const { values, state } = await flow.runAutomatic(
    { note: 'private' },
    execute,
    { onStep: () => results.push(flow.snapshot()) },
  )
  expect(values).toEqual({ note: 'private', price: 60, total: 120 })
  expect(state.current.id).toBe('manager')
  expect(state.history.map((e) => e.action)).toEqual([
    'submit',
    'success',
    'success',
  ])
  expect(JSON.stringify(results)).not.toContain('private')
  const resumed = restoreWorkflow(JSON.parse(JSON.stringify(results[1])))
  expect(
    resumed.decide('manager', 'approve', { id: 'jo', roles: ['manager'] })
      .current.id,
  ).toBe('audit')
  expect(execute).toHaveBeenCalledTimes(2)
  const partial = restoreWorkflow(results[0])
  expect(partial.state.current.id).toBe('calc')
  await partial.runAutomatic({ price: 60 }, execute)
  expect(execute).toHaveBeenCalledTimes(3)
  expect(execute.mock.calls[2][0].id).toBe('calc')
  results[1].state.history[1].action = 'approve'
  expect(() => restoreWorkflow(results[1])).toThrow()
})
test('keeps failed inputs intact and supports explicit retries and error branches', async () => {
  const flow = createWorkflow(doc)
  flow.submit('user')
  const fail = vi.fn(async (_, values) => {
    values.bad = true
    throw new Error('network')
  })
  const result = await flow.runAutomatic({}, fail)
  expect(result.state.status).toBe('failed')
  expect(result.values).toEqual({})
  const resumed = restoreWorkflow(flow.snapshot())
  const ok = await resumed.runAutomatic({}, () => ({ total: 120 }))
  expect(ok.state.current.id).toBe('manager')
  const fallback = createWorkflow({
    ...doc,
    transitions: [
      ...doc.transitions,
      { from: 'load', on: 'failure', to: 'audit' },
    ],
  })
  fallback.submit('user')
  expect((await fallback.runAutomatic({}, fail)).state.current.id).toBe('audit')
})
test('stops cancelled work, prevents concurrent execution and rejects invalid definitions', async () => {
  const flow = createWorkflow(doc)
  flow.submit('user')
  const controller = new AbortController()
  let done: () => void
  const task = flow.runAutomatic(
    {},
    () =>
      new Promise((resolve) => {
        done = () => resolve({})
      }),
    { signal: controller.signal },
  )
  await expect(flow.runAutomatic({}, () => ({}))).rejects.toThrow(
    /already running/,
  )
  controller.abort()
  done()
  await expect(task).rejects.toThrow()
  expect(flow.state.history).toHaveLength(1)
  for (const change of [{ kind: 'script' }, { ref: '' }, { role: 'manager' }])
    expect(() =>
      validateWorkflowDocument({
        ...doc,
        steps: [{ ...doc.steps[0], ...change }, ...doc.steps.slice(1)],
      }),
    ).toThrow()
  for (const edge of [
    { from: 'load', on: 'approve', to: 'manager' },
    { from: 'manager', on: 'success', to: 'calc' },
    { from: 'calc', on: 'failure', to: 'load' },
  ])
    expect(() =>
      validateWorkflowDocument({
        ...doc,
        transitions: [...doc.transitions, edge],
      }),
    ).toThrow()
})

test('commits detached results only on success and scopes them to one submission', async () => {
  const flow = createWorkflow(doc)
  flow.submit('Ada')
  const result = { total: 0 }
  await flow.runAutomatic({}, (step, data, _, context) => {
    if (step.id === 'load') {
      context.publish(result)
      result.total = 10
      return data
    }
    context.publish('discard')
    throw new Error('failed')
  })
  const saved = flow.snapshot()
  expect(saved.results).toEqual({ load: { total: 0 } })
  expect(() =>
    restoreWorkflow({ ...saved, results: { calc: 'invalid' } }),
  ).toThrow()
  const restored = restoreWorkflow(saved)
  expect(restored.publication.steps).toEqual({
    load: { status: 'success', value: { total: 0 } },
    calc: { status: 'failure' },
  })
  restored.publication.steps.load.value = 12
  saved.results.load = 5
  const seen = []
  await restored.runAutomatic({}, (_, data, _signal, context) => {
    seen.push(context.steps)
    return { ...data, total: 0 }
  })
  expect(seen).toEqual([
    {
      load: { status: 'success', value: { total: 0 } },
      calc: { status: 'failure' },
    },
  ])
  restored.decide('manager', 'return', { id: 'joe', roles: ['manager'] })
  expect(restored.publication.steps.manager).toEqual({
    status: 'return',
    actor: 'joe',
  })
  restored.submit('Ada')
  expect(restored.publication.steps).toEqual({})
  expect(restored.snapshot().results).toBeUndefined()
})
