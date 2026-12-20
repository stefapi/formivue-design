// @vitest-environment node
import { expect, test, vi } from 'vitest'
import {
  createActionEngine,
  parseActionDocument,
  type ActionStep,
  type ActionDocument,
} from '../index'
import type { Reference } from '@formivue/shared/expressions'
const target = { event: 'click', nodeId: 'check' } as const
const doc = (...click: ActionStep[]): ActionDocument => ({
  version: 1,
  events: { click },
})
const ref = (scope: Reference['scope'], path: string): Reference => ({
  scope,
  path,
  kind: 'ref',
})
const producer = {
  id: 'budget.fetch',
  type: 'host.call',
  handler: 'read',
} as const
const consume = (path: string, id = 'send'): ActionStep => ({
  id,
  type: 'host.emit',
  event: 'done',
  input: { total: ref('results', path) },
})
const value = 'budget.fetch.data.items.0.total'
const yes = { kind: 'literal', value: true } as const
test('resolves typed parameters once from local data, the event and the workflow reader', async () => {
  const engine = createActionEngine()
  const read = vi.fn(() => 5)
  engine.registry.register('host.call', () => ({
    status: 'success',
    data: { items: [{ total: 42 }] },
  }))
  const received = vi.fn()
  engine.registry.register('host.emit', (step, ctx) => {
    received(
      ctx.input,
      ctx.evaluate(step.input.total),
      Object.isFrozen(ctx.input),
    )
    return { status: 'success' }
  })
  const result = await engine.dispatch(
    doc(
      {
        id: 'group',
        type: 'parallel',
        steps: [
          producer,
          {
            id: 'branch',
            type: 'sequence',
            steps: [{ ...producer, id: 'other' }],
          },
        ],
      },
      {
        id: 'condition',
        type: 'condition',
        when: {
          kind: 'binary',
          op: 'eq',
          left: ref('results', 'other.status'),
          right: { kind: 'literal', value: 'success' },
        },
        then: [
          {
            id: 'publish',
            type: 'host.emit',
            event: 'done',
            input: {
              total: {
                kind: 'binary',
                op: 'add',
                left: ref('results', value),
                right: ref('steps', 'approval.value.amount'),
              },
              name: ref('event', 'name'),
              origin: ref('event', 'nodeId'),
              code: ref('event', 'payload.code'),
            },
          },
        ],
      },
    ),
    { ...target, read, payload: { code: 'travel' } },
  )
  expect(result.status).toBe('success')
  expect(received).toHaveBeenCalledWith(
    { total: 47, name: 'click', origin: 'check', code: 'travel' },
    47,
    true,
  )
  expect(read).toHaveBeenCalledExactlyOnceWith(
    ref('steps', 'approval.value.amount'),
  )
})
test.each([
  doc(consume(value), producer),
  doc(consume('send.status')),
  doc({ id: 'p', type: 'parallel', steps: [producer, consume(value)] }),
  doc(
    { id: 'if', type: 'condition', when: yes, then: [producer] },
    consume(value),
  ),
  doc({
    id: 'if',
    type: 'condition',
    when: yes,
    then: [producer],
    else: [consume(value)],
  }),
  doc({
    id: 'recover',
    type: 'try',
    steps: [producer],
    catch: [consume(value)],
  }),
  doc({
    id: 'recover',
    type: 'try',
    steps: [producer],
    finally: [consume(value)],
  }),
  doc(producer, consume('budget.fetch.error.message')),
  doc(
    producer,
    { ...producer, id: 'budget.fetch.data' },
    consume('budget.fetch.data.status'),
  ),
  doc({
    id: 'outside',
    type: 'field.setValue',
    field: 'city',
    value: ref('error', 'code'),
  }),
  doc({
    id: 'outside',
    type: 'field.setValue',
    field: 'city',
    value: ref('event', 'token'),
  }),
  doc({
    id: 'wrong',
    type: 'condition',
    when: ref('event', 'name'),
    then: [producer],
  }),
  { version: 1, events: { click: [consume(value)], change: [producer] } },
])('rejects inaccessible references before dispatch %#', async (input) => {
  const engine = createActionEngine()
  const run = vi.fn(() => ({ status: 'success' as const }))
  engine.registry.register('host.call', run)
  engine.registry.register('host.emit', run)
  expect(() => parseActionDocument(input)).toThrow(
    expect.objectContaining({ code: 'expression' }),
  )
  const result = await engine.dispatch(input, target)
  expect(result.diagnostic?.code).toBe('invalid_document')
  expect(run).not.toHaveBeenCalled()
})
test('binds errors only inside their recovery branch and does not fall back to host data', async () => {
  const engine = createActionEngine()
  const read = vi.fn(() => 99)
  engine.registry.register('host.call', () => ({
    status: 'failed',
    error: { code: 'missing_budget', field: 'cost' },
  }))
  const seen = vi.fn()
  engine.registry.register('host.emit', (_step, ctx) => {
    seen(ctx.input)
    return { status: 'success' }
  })
  const recovery = doc({
    id: 'guard',
    type: 'try',
    steps: [producer],
    catch: [
      {
        id: 'log',
        type: 'host.emit',
        event: 'log',
        input: {
          cause: ref('error', 'code'),
          field: ref('error', 'field'),
          step: ref('error', 'stepId'),
        },
      },
    ],
  })
  expect((await engine.dispatch(recovery, { ...target, read })).status).toBe(
    'success',
  )
  expect(seen).toHaveBeenCalledWith({
    cause: 'missing_budget',
    field: 'cost',
    step: producer.id,
  })
  const missing = doc(
    { id: 'first', type: 'host.emit', event: 'first' },
    consume('first.data.notThere'),
  )
  expect((await engine.dispatch(missing, { ...target, read })).status).toBe(
    'failed',
  )
  expect(seen).toHaveBeenCalledTimes(2)
  expect(read).not.toHaveBeenCalled()
})

test('checks workflow comment types before handing them to the host', async () => {
  const engine = createActionEngine()
  const received = vi.fn()
  engine.registry.register('workflow.approve', (_step, ctx) => {
    received(ctx.comment)
    return { status: 'success' }
  })
  const approve = {
    id: 'approve',
    type: 'workflow.approve',
    step: 'review',
  } as const
  expect(() => parseActionDocument(doc({ ...approve, comment: yes }))).toThrow()
  const document = doc({ ...approve, comment: ref('event', 'payload.reason') })
  for (const reason of [42, 'OK']) {
    await engine.dispatch(document, { ...target, payload: { reason } })
  }
  expect(received.mock.calls).toEqual([['OK']])
})
