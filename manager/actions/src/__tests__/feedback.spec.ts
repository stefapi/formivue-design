import { expect, test, vi } from 'vitest'
import {
  createActionEngine,
  registerFeedbackActions,
  parseActionDocument,
  type ActionStep,
} from '../index'
const target = { nodeId: 'order', event: 'click' } as const
const question = { id: 'ask', type: 'ui.confirm', message: 'Send?' } as const
const done = {
  id: 'done',
  type: 'ui.notify',
  level: 'success',
  message: 'Sent.',
} as const
const doc = (...click: ActionStep[]) => ({ version: 1, events: { click } })
test('validates notification levels and requires named capabilities before asking', async () => {
  expect(() =>
    parseActionDocument(
      doc({ ...done, level: 'html' } as unknown as ActionStep),
    ),
  ).toThrow()
  expect(() =>
    parseActionDocument(doc({ ...question, message: '  ' })),
  ).toThrow()
  const engine = createActionEngine()
  const confirm = vi.fn(() => true)
  const release = registerFeedbackActions(engine.registry, { confirm })
  expect(
    (await engine.dispatch(doc(question, done), target)).diagnostic?.code,
  ).toBe('missing_capability')
  expect(confirm).not.toHaveBeenCalled()
  release()
  expect(engine.registry.resolve('ui.confirm')).toBeUndefined()
})
test('declining runs explicit cleanup only and does not enter catch or continue', async () => {
  const engine = createActionEngine()
  const notify = vi.fn()
  registerFeedbackActions(engine.registry, { confirm: () => false, notify })
  const result = await engine.dispatch(
    doc({
      id: 'guard',
      type: 'try',
      steps: [question, done],
      catch: [{ ...done, id: 'oops' }],
      finally: [{ id: 'clean', type: 'ui.notify', message: 'Closed' }],
    }),
    target,
  )
  expect(result.status).toBe('cancelled')
  expect(notify).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ message: 'Closed', level: 'info' }),
  )
})
test('waits once, ignores duplicate activation and discards late answers after cancellation', async () => {
  const engine = createActionEngine()
  let answer: (ok: boolean) => void
  const confirm = vi.fn(
    () =>
      new Promise<boolean>((resolve) => {
        answer = resolve
      }),
  )
  const notify = vi.fn()
  registerFeedbackActions(engine.registry, { confirm, notify })
  const pending = engine.dispatch(doc(question, done), target)
  expect((await engine.dispatch(doc(question, done), target)).status).toBe(
    'skipped',
  )
  expect(confirm).toHaveBeenCalledOnce()
  expect(notify).not.toHaveBeenCalled()
  engine.cancel(target)
  answer(true)
  expect((await pending).status).toBe('cancelled')
  expect(notify).not.toHaveBeenCalled()
})
test('a failed handler is caught without exposing its exception', async () => {
  const engine = createActionEngine()
  const notify = vi.fn()
  registerFeedbackActions(engine.registry, {
    confirm: () => {
      throw Error('private')
    },
    notify,
  })
  const result = await engine.dispatch(
    doc({
      id: 'guard',
      type: 'try',
      steps: [question],
      catch: [{ ...done, level: 'error', message: 'Try later' }],
    }),
    target,
  )
  expect(result.status).toBe('success')
  expect(notify).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ message: 'Try later', level: 'error' }),
  )
  expect(JSON.stringify(result)).not.toContain('private')
})
