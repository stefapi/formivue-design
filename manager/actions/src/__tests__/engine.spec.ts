// @vitest-environment node
import { expect, test, vi } from 'vitest'
import {
  createActionRegistry,
  createActionEngine,
  type ActionContext,
  type ActionDocument,
  type ActionOutcome,
  type ActionStep,
} from '../'

const target = { nodeId: 'submit', event: 'click' } as const
const ok = { status: 'success' } as const
const validate = { id: 'validate', type: 'form.validate' } as const
const send = { id: 'send', type: 'workflow.submit' } as const
const notify = {
  id: 'notify',
  type: 'host.emit',
  event: 'travel.sent',
} as const
const document = (...steps: ActionStep[]): ActionDocument => ({
  version: 1,
  events: { click: steps },
})
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { resolve, promise }
}

test('forks capabilities and rejects duplicate or reserved registrations', async () => {
  const base = createActionRegistry()
  const remove = base.register('form.validate', () => ok)
  expect(() => base.register('form.validate', () => ok)).toThrow(/Duplicate/)
  expect(() => base.register('stop' as never, () => ok)).toThrow()
  const first = createActionEngine({ registry: base })
  remove()
  const second = createActionEngine({ registry: base })
  const doc = document(validate)
  expect(first.check(doc, target)).toBeUndefined()
  expect(second.check(doc, target)).toMatchObject({
    code: 'missing_capability',
    stepId: 'validate',
  })
  second.registry.register('form.validate', () => ({ status: 'cancelled' }))
  expect((await first.dispatch(doc, target)).status).toBe('success')
  expect((await second.dispatch(doc, target)).status).toBe('cancelled')
  first.dispose()
  expect((await second.dispatch(doc, target)).status).toBe('cancelled')
})

test('validates every branch of the selected event before the first effect', async () => {
  const engine = createActionEngine()
  const run = vi.fn(() => ok)
  engine.registry.register('form.validate', run)
  const doc = document(validate, {
    id: 'branch',
    type: 'condition',
    when: { kind: 'literal', value: false },
    then: [
      {
        id: 'recover',
        type: 'try',
        steps: [{ id: 'stop', type: 'stop' }],
        catch: [send],
      },
    ],
  })
  expect(engine.check(doc, target)).toEqual({
    code: 'missing_capability',
    type: 'workflow.submit',
    stepId: 'send',
  })
  expect(await engine.dispatch(doc, target)).toMatchObject({
    status: 'failed',
    diagnostic: engine.check(doc, target),
  })
  engine.registry.register('workflow.submit', run, () => false)
  expect((await engine.dispatch(doc, target)).diagnostic?.code).toBe('denied')
  expect((await engine.dispatch({ version: 2 }, target)).diagnostic).toEqual({
    code: 'invalid_document',
    path: '/version',
  })
  expect(
    (await engine.dispatch(doc, { ...target, event: 'reset' })).status,
  ).toBe('skipped')
  expect(run).not.toHaveBeenCalled()
  expect(
    (
      await engine.dispatch(
        { version: 1, events: { click: [validate], reset: [notify] } },
        target,
      )
    ).status,
  ).toBe('success')
})

test('isolates input snapshots, previous results and runtime expression reads', async () => {
  const engine = createActionEngine()
  const payload = { city: 'Paris' }
  const data = { total: 240 }
  const seen: ActionContext[] = []
  engine.registry.register('form.validate', (_, ctx) => {
    seen.push(ctx)
    return { status: 'success', data }
  })
  engine.registry.register(
    'host.emit',
    (step, ctx) => {
      seen.push(ctx)
      return { status: 'success', data: ctx.evaluate(step.input!.total) }
    },
    (step) => step.event === 'travel.sent',
  )
  const doc = document(validate, {
    id: 'if',
    type: 'condition',
    when: { kind: 'ref', scope: 'field', path: 'approved' },
    then: [
      {
        ...notify,
        input: { total: { kind: 'ref', scope: 'field', path: 'total' } },
      },
    ],
  })
  const pending = engine.dispatch(doc, {
    ...target,
    payload,
    read: (ref) => (ref.path === 'approved' ? true : 240),
  })
  payload.city = 'Nice'
  doc.events.click!.length = 0
  const result = await pending
  data.total = 500
  expect(result.results.notify).toEqual({ status: 'success', data: 240 })
  expect(seen[0].payload).toEqual({ city: 'Paris' })
  expect(seen[0].result('notify')).toBeUndefined()
  expect(seen[1].result('validate')).toEqual({
    status: 'success',
    data: { total: 240 },
  })
  expect(Object.isFrozen(seen[1].result('validate'))).toBe(true)
  expect(seen[1].isCurrent()).toBe(false)
})

test('handles errors without disclosing exceptions and unwinds cleanups in reverse order', async () => {
  const engine = createActionEngine()
  const log: string[] = []
  engine.registry.register('form.validate', (_, ctx) => {
    ctx.onCleanup(() => log.push('first'))
    ctx.onCleanup(() => log.push('second'))
    throw new Error('confidential')
  })
  engine.registry.register('workflow.submit', () => {
    log.push('catch')
    return ok
  })
  engine.registry.register('host.emit', () => {
    log.push('finally')
    return ok
  })
  const doc = document({
    id: 'recover',
    type: 'try',
    steps: [validate],
    catch: [send],
    finally: [notify],
  })
  const result = await engine.dispatch(doc, target)
  expect(result.status).toBe('success')
  expect(result.results.validate).toMatchObject({
    status: 'failed',
    error: { code: 'action_failed' },
  })
  expect(JSON.stringify(result)).not.toContain('confidential')
  expect(log).toEqual(['catch', 'finally', 'second', 'first'])
})

test.each(['failed', 'cancelled', 'skipped', 'stale'] as const)(
  'halts ordinary steps on %s',
  async (status) => {
    const engine = createActionEngine()
    const next = vi.fn(() => ok)
    engine.registry.register('form.validate', () => ({
      status,
      error: { code: 'invalid' },
    }))
    engine.registry.register('workflow.submit', next)
    const result = await engine.dispatch(
      document({ id: 'nested', type: 'sequence', steps: [validate] }, send),
      target,
    )
    expect(result).toMatchObject({ status, stepId: 'validate' })
    expect(next).not.toHaveBeenCalled()
  },
)

test('stop exits nested sequences and still runs finally', async () => {
  const engine = createActionEngine()
  engine.registry.register('host.emit', () => ok)
  const next = vi.fn(() => ok)
  engine.registry.register('workflow.submit', next)
  const result = await engine.dispatch(
    document(
      {
        id: 'guard',
        type: 'try',
        steps: [{ id: 'end', type: 'stop' }],
        finally: [notify],
      },
      send,
    ),
    target,
  )
  expect(result.results.notify).toEqual(ok)
  expect(next).not.toHaveBeenCalled()
})

test('parallel siblings read the same snapshot and join in declaration order', async () => {
  const engine = createActionEngine()
  const gate = deferred<ActionOutcome>()
  const started = deferred<boolean>()
  engine.registry.register('form.validate', () => gate.promise)
  engine.registry.register('workflow.submit', (_, ctx) => {
    started.resolve(ctx.result('validate') === undefined)
    return ok
  })
  const pending = engine.dispatch(
    document({ id: 'both', type: 'parallel', steps: [validate, send] }),
    target,
  )
  expect(await started.promise).toBe(true)
  gate.resolve(ok)
  expect(Object.keys((await pending).results)).toEqual([
    'validate',
    'send',
    'both',
  ])
})

test('drops duplicate activations only for the same node, row and event', async () => {
  const engine = createActionEngine()
  const gate = deferred<ActionOutcome>()
  const run = vi.fn(() => gate.promise)
  engine.registry.register('form.validate', run)
  const doc = document(validate)
  const first = engine.dispatch(doc, target)
  expect(await engine.dispatch(doc, target)).toMatchObject({
    status: 'skipped',
    diagnostic: { code: 'busy' },
  })
  const other = engine.dispatch(doc, { ...target, rowId: 'other' })
  engine.cancel(target)
  expect((await first).status).toBe('cancelled')
  gate.resolve(ok)
  expect((await other).status).toBe('success')
  expect(run).toHaveBeenCalledTimes(2)
})

test.each(['restart', 'queue', 'parallel'] as const)(
  'applies %s to pending work',
  async (policy) => {
    const engine = createActionEngine()
    const doc = { ...document(validate), policy }
    const gate = deferred<ActionOutcome>()
    const started = deferred<AbortSignal>()
    const log: number[] = []
    engine.registry.register('form.validate', (_, ctx) => {
      log.push(ctx.runId)
      started.resolve(ctx.signal)
      return ctx.runId === 1 ? gate.promise : ok
    })
    const first = engine.dispatch(doc, target)
    const signal = await started.promise
    const second = engine.dispatch(doc, target)
    await Promise.resolve()
    expect(signal.aborted).toBe(policy === 'restart')
    expect(log).toEqual(policy === 'queue' ? [1] : [1, 2])
    if (policy !== 'queue') expect((await second).status).toBe('success')
    gate.resolve(ok)
    expect((await first).status).toBe(
      policy === 'restart' ? 'cancelled' : 'success',
    )
    expect((await second).status).toBe('success')
    expect(log).toEqual([1, 2])
  },
)

test('rejects stale results after a revision change and rechecks permissions before use', async () => {
  const engine = createActionEngine()
  let current = true
  let allowed = true
  const next = vi.fn(() => ok)
  engine.registry.register('workflow.submit', next, () => allowed)
  const remove = engine.registry.register('form.validate', () => {
    current = false
    return ok
  })
  const doc = document(validate, send)
  expect(
    await engine.dispatch(doc, { ...target, isCurrent: () => current }),
  ).toMatchObject({ status: 'stale', results: {} })
  remove()
  engine.registry.register('form.validate', () => {
    allowed = false
    return ok
  })
  expect((await engine.dispatch(doc, target)).results.send).toMatchObject({
    status: 'failed',
    error: { code: 'denied' },
  })
  expect(next).not.toHaveBeenCalled()
})

test('disposal aborts a non-cooperative adapter and its queue, then blocks dispatch', async () => {
  const engine = createActionEngine()
  const started = deferred<AbortSignal>()
  const release = vi.fn()
  const doc = { ...document(validate), policy: 'queue' }
  const run = vi.fn((_, ctx: ActionContext) => {
    ctx.onCleanup(release)
    started.resolve(ctx.signal)
    return new Promise<ActionOutcome>(() => {})
  })
  engine.registry.register('form.validate', run)
  const first = engine.dispatch(doc, target)
  const signal = await started.promise
  const second = engine.dispatch(doc, target)
  engine.dispose()
  expect(signal.aborted).toBe(true)
  expect((await Promise.all([first, second])).map((r) => r.status)).toEqual([
    'cancelled',
    'cancelled',
  ])
  expect(release).toHaveBeenCalledTimes(1)
  expect(run).toHaveBeenCalledTimes(1)
  expect((await engine.dispatch(doc, target)).diagnostic?.code).toBe('disposed')
})

test('aborting queued work leaves the active request intact and revocation prevents later effects', async () => {
  const engine = createActionEngine()
  const gate = deferred<ActionOutcome>()
  const started = deferred<AbortSignal>()
  const doc = { ...document(validate, send), policy: 'queue' }
  const run = vi.fn((_, ctx: ActionContext) => {
    started.resolve(ctx.signal)
    return gate.promise
  })
  engine.registry.register('form.validate', run)
  const remove = engine.registry.register('workflow.submit', () => ok)
  const first = engine.dispatch(doc, target)
  const signal = await started.promise
  const controller = new AbortController()
  const second = engine.dispatch(doc, { ...target, signal: controller.signal })
  const third = engine.dispatch(doc, target)
  controller.abort()
  expect((await second).status).toBe('cancelled')
  expect(signal.aborted).toBe(false)
  remove()
  gate.resolve(ok)
  expect((await first).status).toBe('failed')
  expect((await third).diagnostic).toEqual({
    code: 'missing_capability',
    type: 'workflow.submit',
    stepId: 'send',
  })
  expect(run).toHaveBeenCalledTimes(1)
})

test('an aborted request cannot publish a late result or run another command', async () => {
  const engine = createActionEngine()
  const controller = new AbortController()
  const started = deferred<ActionContext>()
  const gate = deferred<ActionOutcome>()
  engine.registry.register('form.validate', (_, ctx) => {
    started.resolve(ctx)
    return gate.promise
  })
  const next = vi.fn(() => ok)
  engine.registry.register('workflow.submit', next)
  const pending = engine.dispatch(document(validate, send), {
    ...target,
    signal: controller.signal,
  })
  const ctx = await started.promise
  controller.abort()
  expect(await pending).toMatchObject({ status: 'cancelled', results: {} })
  expect(ctx.isCurrent()).toBe(false)
  gate.resolve(ok)
  await Promise.resolve()
  expect(next).not.toHaveBeenCalled()
})

test('refuses malformed targets, payloads and handler responses', async () => {
  const engine = createActionEngine()
  const run = vi.fn(() => ({ success: true }) as unknown as ActionOutcome)
  engine.registry.register('form.validate', run)
  const doc = document(validate)
  expect(engine.check(doc, { ...target, nodeId: ' ' })).toEqual({
    code: 'invalid_target',
  })
  expect(
    (await engine.dispatch(doc, { ...target, payload: NaN })).diagnostic?.code,
  ).toBe('invalid_target')
  expect(run).not.toHaveBeenCalled()
  expect((await engine.dispatch(doc, target)).results.validate).toMatchObject({
    status: 'failed',
    error: { code: 'invalid_result' },
  })
})

test('restricted sessions require an explicit host grant before any effect, even inside globals and recovery branches', async () => {
  const library = {
    version: 1 as const,
    actions: [
      {
        id: 'approval',
        name: 'Approval',
        steps: [
          {
            id: 'attempt',
            type: 'try' as const,
            steps: [validate],
            catch: [send],
          },
        ],
      },
    ],
  }
  const registry = createActionRegistry()
  const run = vi.fn(() => ok)
  registry.register('form.validate', run)
  registry.register('workflow.submit', run)
  const input = document(validate, {
    id: 'call',
    type: 'action.call',
    action: 'approval',
  })
  for (const authorize of [
    undefined,
    () => {
      throw Error('private')
    },
    (step: ActionStep) => step.type !== 'workflow.submit',
  ]) {
    const engine = createActionEngine({
      restricted: true,
      library,
      registry,
      authorize,
    })
    expect(engine.check(input, target)?.code).toBe('denied')
    expect((await engine.dispatch(input, target)).diagnostic?.code).toBe(
      'denied',
    )
    expect(run).not.toHaveBeenCalled()
    engine.dispose()
  }
  const allowed = createActionEngine({
    restricted: true,
    registry,
    library,
    authorize: () => true,
  })
  expect((await allowed.dispatch(input, target)).status).toBe('success')
  expect(run).toHaveBeenCalledTimes(2)
  allowed.dispose()
})
test('revocation between steps blocks delivery and cannot be bypassed by granting the session alone', async () => {
  let authorized = true
  const engine = createActionEngine({
    restricted: true,
    authorize: () => authorized,
  })
  const sendRequest = vi.fn(() => ok)
  engine.registry.register('form.validate', () => {
    authorized = false
    return ok
  })
  engine.registry.register('workflow.submit', sendRequest)
  expect((await engine.dispatch(document(validate, send), target)).status).toBe(
    'failed',
  )
  expect(sendRequest).not.toHaveBeenCalled()
  authorized = true
  engine.registry.register('host.emit', sendRequest, () => false)
  expect(engine.check(document(notify), target)?.code).toBe('denied')
  engine.dispose()
})
