import { expect, test, vi } from 'vitest'
import { createActionEngine, registerFlowActions } from '../index'

test('checks navigation policy before any step runs and releases the binding', async () => {
  const engine = createActionEngine()
  const notify = vi.fn(() => ({ status: 'success' }) as const)
  engine.registry.register('host.emit', notify)
  const flow = {
    current: 'one',
    route: ['one', 'two'],
    pending: false,
    completed: false,
    errors: [],
    goTo: vi.fn(async () => true),
  }
  const allow = vi.fn(() => false)
  const release = registerFlowActions(engine.registry, {
    flow: () => flow,
    allow,
  })
  const doc = {
    version: 1,
    events: {
      click: [
        { id: 'notify', type: 'host.emit', event: 'before' },
        { id: 'next', type: 'flow.next' },
      ],
    },
  }
  const target = { event: 'click', nodeId: 'next' } as const
  expect((await engine.dispatch(doc, target)).diagnostic?.code).toBe('denied')
  expect(allow).toHaveBeenCalledWith('two', expect.objectContaining(target))
  expect(notify).not.toHaveBeenCalled()
  expect(flow.goTo).not.toHaveBeenCalled()
  release()
  expect(engine.check(doc, target)?.code).toBe('missing_capability')
})
