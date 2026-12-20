import { test, expect, vi } from 'vitest'
import {
  simulateActions,
  createActionScenario,
  createActionEngine,
  type ActionStep,
  type ActionScenario,
  type ActionLibrary,
} from '../index'
const doc = (...click: ActionStep[]) => ({ version: 1, events: { click } })
const literal = (value: number | string | boolean) =>
  ({ kind: 'literal', value }) as const
const set = (id: string, value: number): ActionStep => ({
  id,
  type: 'field.setValue',
  field: 'total',
  value: literal(value),
})
test('executes nested globals and result references on disposable data and replays the original inputs', async () => {
  const library: ActionLibrary = {
    version: 1,
    actions: [
      {
        id: 'quote',
        name: 'Quote',
        steps: [
          { id: 'fetch', type: 'connector.run', connector: 'api' },
          {
            id: 'take',
            type: 'field.setValue',
            field: 'total',
            value: { kind: 'ref', scope: 'results', path: 'fetch.data.amount' },
          },
        ],
      },
    ],
  }
  const input = doc(
    { id: 'run', type: 'action.call', action: 'quote' },
    {
      id: 'test',
      type: 'condition',
      when: {
        kind: 'binary',
        op: 'gt',
        left: { kind: 'ref', scope: 'field', path: 'total' },
        right: literal(2),
      },
      then: [{ id: 'send', type: 'host.call', handler: 'save' }],
      else: [set('other', 10)],
    },
  )
  const data = createActionScenario(input, { library })
  expect(Object.keys(data.responses!)).toEqual(['run/fetch', 'test/send'])
  data.values = { total: 1 }
  data.responses!['run/fetch'] = {
    status: 'success',
    data: { amount: 4, token: 'never-log' },
  }
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('offline'))
  try {
    const result = await simulateActions(input, data, {
      library,
      visible: ['total'],
    })
    expect(result.status).toBe('success')
    expect(result.effects).toEqual([
      {
        path: 'run/take',
        field: 'total',
        property: 'value',
        before: 1,
        after: 4,
        changed: true,
      },
    ])
    expect(result.trace).toContainEqual(
      expect.objectContaining({ branch: 'then' }),
    )
    expect(data.values.total).toBe(1)
    expect(JSON.stringify(result)).not.toContain('never-log')
    data.responses!['run/fetch'] = { status: 'cancelled' }
    library.actions.length = 0
    input.events.click.length = 0
    const again = await result.replay()
    expect(JSON.stringify(again)).toBe(JSON.stringify(result))
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    fetch.mockRestore()
  }
})
test('keeps caught failures, branch choices, input secrecy and parallel conflicts', async () => {
  const step: ActionStep = {
    type: 'try',
    id: 'attempt',
    steps: [{ id: 'send', type: 'workflow.submit' }],
    catch: [
      {
        id: 'recover',
        type: 'form.patch',
        values: {
          note: { kind: 'ref', scope: 'error', path: 'message' },
          pin: literal(8877),
        },
      },
    ],
    finally: [
      {
        id: 'both',
        type: 'parallel',
        steps: [set('first', 2), set('second', 3)],
      },
    ],
  }
  const report = await simulateActions(
    doc(step),
    {
      values: { note: 'private', total: 55 },
      responses: {
        'attempt/send': {
          status: 'failed',
          error: { code: 'private', message: 'never-log' },
        },
      },
    },
    { visible: ['pin', 'note'] },
  )
  expect(report.status).toBe('success')
  expect(report.diagnostics.map((d) => d.code)).toEqual([
    'mock_failed',
    'concurrent_write',
  ])
  expect(
    report.trace.flatMap((t) => (t.phase === 'branch' ? [t.branch] : [])),
  ).toEqual(['catch', 'finally'])
  expect(JSON.stringify(report)).not.toMatch(/never-log|8877|private|55/)
})
test('fails closed on missing mocks, invalid scenarios and ambiguous patches', async () => {
  const question = doc(
    { id: 'ask', type: 'ui.confirm', message: 'private' },
    set('after', 1),
  )
  expect((await simulateActions(question)).diagnostics).toEqual([
    { code: 'missing_response', path: 'ask' },
  ])
  const declined = await simulateActions(
    question,
    createActionScenario(question),
  )
  expect(declined.status).toBe('cancelled')
  expect(declined.effects).toEqual([])
  expect(
    (
      await simulateActions(question, {
        responses: { ask: { status: 'oops' } },
      } as unknown as ActionScenario)
    ).diagnostics[0].code,
  ).toBe('invalid_scenario')
  const bad = await simulateActions(
    doc({
      id: 'patch',
      type: 'form.patch',
      values: { a: literal(1), 'a.b': literal(2) },
    }),
  )
  expect(bad.effects).toEqual([])
  expect(bad.status).toBe('failed')
  expect((await simulateActions({})).diagnostics[0].code).toBe(
    'invalid_document',
  )
})
test('handles fixture reads, resets, field states and events without leaking raw data', async () => {
  const input = {
    version: 1,
    events: {
      blur: [
        {
          type: 'field.setValue',
          id: 'row',
          field: 'lines.0.amount',
          value: { kind: 'ref', scope: 'row', path: 'cost' },
        },
        {
          type: 'field.setState',
          id: 'disable',
          field: 'total',
          state: { disabled: literal(true) },
        },
        { type: 'form.reset', id: 'reset' },
      ],
    },
  }
  const report = await simulateActions(
    input,
    { row: { cost: 5 }, values: { lines: [{ amount: 2 }] } },
    { event: 'blur', visible: ['lines.0.amount', 'total'] },
  )
  expect(report.effects.map((e) => [e.before, e.after])).toEqual([
    [2, 5],
    [null, true],
    [5, 2],
  ])
  expect((await simulateActions(input)).diagnostics[0].code).toBe('no_event')
})
test('trace observers receive only structural data and cannot derail dispatch by throwing', async () => {
  const trace: unknown[] = []
  const engine = createActionEngine({
    onTrace: (item) => {
      trace.push(item)
      throw Error('ignore')
    },
  })
  engine.registry.register('ui.notify', () => ({
    status: 'success',
    data: 'secret',
  }))
  const result = await engine.dispatch(
    doc({ id: 'tell', type: 'ui.notify', message: 'private' }),
    { nodeId: 'private', event: 'click' },
  )
  expect(result.status).toBe('success')
  expect(trace).toHaveLength(2)
  expect(JSON.stringify(trace)).not.toMatch(/private|secret/)
})
