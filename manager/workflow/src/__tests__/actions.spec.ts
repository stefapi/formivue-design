import { expect, test, vi } from 'vitest'
import { createActionEngine, type ActionStep } from '@formivue/actions'
import {
  createWorkflow,
  registerWorkflowActions,
  type WorkflowDocument,
} from '../index'

const definition: WorkflowDocument = {
  version: '1.0',
  name: 'Payments',
  steps: [{ id: 'review', name: 'Review', role: 'manager' }],
}
const target = { event: 'click', nodeId: 'pay' } as const
const submit = { id: 'send', type: 'workflow.submit' } as const
const decision = {
  id: 'decision',
  type: 'workflow.approve',
  step: 'review',
} as const
const doc = (...click: ActionStep[]) => ({ version: 1, events: { click } })
function setup() {
  const engine = createActionEngine()
  const instance = createWorkflow(definition)
  const actor = { id: 'Alice', roles: [] as string[] }
  const readValues = vi.fn(async () => ({ amount: 100 }))
  const changed = vi.fn()
  const refresh = vi.fn()
  const release = registerWorkflowActions(engine.registry, {
    instance: () => instance,
    actor: () => actor,
    readValues,
    changed,
    refresh,
  })
  return {
    actor,
    engine,
    instance,
    changed,
    refresh,
    readValues,
    release,
    run: (step: ActionStep) => engine.dispatch(doc(step), target),
  }
}
test('checks active step and role, keeps caller identity out of JSON, exposes only the resulting state', async () => {
  const { actor, engine, instance, run, readValues, release } = setup()
  expect(engine.check(doc(decision), target)?.code).toBe('denied')
  expect(readValues).not.toHaveBeenCalled()
  expect((await run(submit)).results.send).toEqual({
    status: 'success',
    data: { status: 'pending', stepId: 'review' },
  })
  expect((await run(decision)).diagnostic?.code).toBe('denied')
  actor.id = 'Bob'
  actor.roles = ['manager']
  expect((await run({ ...decision, step: 'wrong' })).diagnostic?.code).toBe(
    'denied',
  )
  expect(
    (
      await run({
        ...decision,
        comment: { kind: 'ref', scope: 'event', path: 'nodeId' },
      })
    ).results.decision,
  ).toEqual({ status: 'success', data: { status: 'approved', stepId: null } })
  expect(instance.state.history[1]).toMatchObject({
    actor: 'Bob',
    comment: 'pay',
  })
  expect((await run(decision)).diagnostic?.code).toBe('denied')
  release()
  expect(engine.check(doc(submit), target)?.code).toBe('missing_capability')
})
test('only the requester may resubmit a returned request. Refresh is explicit and read-only', async () => {
  const { actor, instance, run, refresh } = setup()
  await run(submit)
  actor.id = 'Bob'
  actor.roles = ['manager']
  await run({ ...decision, type: 'workflow.return' })
  expect(instance.state.status).toBe('returned')
  expect((await run(submit)).status).toBe('failed')
  const retry = { ...submit, type: 'workflow.resubmit' } as const
  expect((await run(retry)).status).toBe('failed')
  actor.id = 'Alice'
  await run(retry)
  await run({ ...decision, type: 'workflow.reject' })
  expect(instance.state.status).toBe('rejected')
  await run({ id: 'refresh', type: 'workflow.refresh' })
  expect(refresh).toHaveBeenCalledOnce()
  expect(instance.state.history).toHaveLength(4)
})
test('guards validation, concurrent buttons, cancellation and changed users before submission', async () => {
  const { engine, actor, readValues, instance, run } = setup()
  readValues.mockRejectedValueOnce(new Error('private'))
  expect((await run(submit)).status).toBe('failed')
  let resolve: () => void
  readValues.mockImplementationOnce(
    () =>
      new Promise((done) => {
        resolve = () => done({ amount: 1 })
      }),
  )
  const pending = run(submit)
  await Promise.resolve()
  expect(
    (await engine.dispatch(doc(submit), { ...target, nodeId: 'other' })).status,
  ).toBe('failed')
  actor.id = 'second'
  resolve()
  expect((await pending).status).toBe('stale')
  readValues.mockImplementationOnce(
    () =>
      new Promise((done) => {
        resolve = () => done({ amount: 2 })
      }),
  )
  const cancelled = run(submit)
  await Promise.resolve()
  engine.cancel(target)
  resolve()
  expect((await cancelled).status).toBe('cancelled')
  expect(instance.state.status).toBe('draft')
})
test('waits for publication before executing subsequent steps', async () => {
  const { engine, changed } = setup()
  const order: string[] = []
  changed.mockImplementation(async () => {
    await Promise.resolve()
    order.push('published')
  })
  engine.registry.register('host.emit', (_, ctx) => {
    order.push(String(ctx.input.status))
    return { status: 'success' }
  })
  const result = await engine.dispatch(
    doc(submit, {
      id: 'notify',
      type: 'host.emit',
      event: 'done',
      input: {
        status: { kind: 'ref', scope: 'results', path: 'send.data.status' },
      },
    }),
    target,
  )
  expect(result.status).toBe('success')
  expect(order).toEqual(['published', 'pending'])
})
test('checks host policy again after reading the submitted values', async () => {
  const { engine, instance, actor, release, run } = setup()
  release()
  let allowed = true
  registerWorkflowActions(engine.registry, {
    instance: () => instance,
    actor: () => actor,
    allow: () => allowed,
    readValues: async () => {
      allowed = false
      return {}
    },
  })
  expect((await run(submit)).status).toBe('stale')
  expect(instance.state.status).toBe('draft')
})
