import { createForm } from '@formivue/core'
import { afterEach, expect, test, vi } from 'vitest'
import {
  createReactionSources,
  compileDeclarativeReactions,
  Schema,
  type ReactionRequest,
  type ReactionSource,
} from '../index'

const request: ReactionRequest = {
  connector: 'cities',
  mode: 'auto',
  debounceMs: 100,
}
const manual: ReactionRequest = { ...request, mode: 'manual', debounceMs: 0 }
function props(config = request) {
  return new Schema({
    name: 'city',
    'x-declarative-reactions': {
      version: 1,
      entries: [
        {
          request: config,
          reaction: {
            dependencies: [],
            fulfill: [],
            when: { kind: 'ref', scope: 'field', path: 'active' },
          },
        },
      ],
    },
  }).toFieldProps()
}
function setup(
  config = request,
  method: ReactionSource['method'] = 'GET',
  kind: ReactionSource['output']['kind'] = 'value',
) {
  const form = createForm({ values: { country: 'FR', active: true } })
  const complete: ((value: string) => void)[] = []
  const execute = vi.fn<ReactionSource['execute']>(
    (read) =>
      new Promise((resolve) => {
        read('country')
        complete.push((value) =>
          resolve(
            kind === 'value'
              ? { kind, value }
              : { kind, options: [{ label: value, value }] },
          ),
        )
      }),
  )
  const source: ReactionSource = {
    id: 'cities',
    method,
    output: { field: 'city', kind },
    inputs: ['country'],
    execute,
  }
  const notify = vi.fn()
  const session = createReactionSources(form, [source], notify)
  const field = form.createField(props(config))
  return { field, form, notify, session, execute, complete }
}
afterEach(() => vi.useRealTimers())

test('explicit activation, debounce, latest response wins, cancellation and unmount', async () => {
  vi.useFakeTimers()
  const { form, field, session, execute, complete, notify } = setup()
  await vi.advanceTimersByTimeAsync(500)
  expect(execute).not.toHaveBeenCalled()
  session.run('cities')
  form.setValuesIn('country', 'DE')
  await vi.advanceTimersByTimeAsync(99)
  expect(execute).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(execute).toHaveBeenCalledTimes(1)
  expect(field.loading).toBe(true)
  form.setValuesIn('country', 'ES')
  expect(execute.mock.calls[0][1].aborted).toBe(true)
  expect(field.loading).toBe(false)
  await vi.advanceTimersByTimeAsync(100)
  complete[1]('Madrid')
  await Promise.resolve()
  complete[0]('Berlin')
  await Promise.resolve()
  expect(field.value).toBe('Madrid')
  expect(field.loading).toBe(false)
  form.setValuesIn('country', 'IT')
  session.cancel('cities')
  await vi.advanceTimersByTimeAsync(100)
  expect(execute).toHaveBeenCalledTimes(2)
  session.run('cities')
  await vi.advanceTimersByTimeAsync(100)
  form.onUnmount()
  expect(execute.mock.calls[2][1].aborted).toBe(true)
  expect(field.loading).toBe(false)
  expect(notify).toHaveBeenLastCalledWith('cities')
})

test('rechecks conditions, restores original options and cancels in-flight reads', async () => {
  const { form, field, session, execute, complete } = setup(
    { ...request, debounceMs: 0 },
    'GET',
    'options',
  )
  const original = [{ value: 'local', label: 'local' }]
  field.setDataSource(original)
  form.setValuesIn('active', false)
  session.run('cities')
  expect(execute).not.toHaveBeenCalled()
  form.setValuesIn('active', true)
  complete[0]('Lyon')
  await Promise.resolve()
  expect(field.dataSource).toEqual([{ label: 'Lyon', value: 'Lyon' }])
  form.setValuesIn('country', 'ES')
  form.setValuesIn('active', false)
  expect(execute.mock.calls[1][1].aborted).toBe(true)
  complete[1]('Madrid')
  await Promise.resolve()
  expect(field.dataSource).toEqual(original)
  session.dispose()
})

test('POST always requires a manual action and preserves edits while pending', async () => {
  const blocked = setup(request, 'POST')
  blocked.session.run('cities')
  expect(blocked.execute).not.toHaveBeenCalled()
  expect(blocked.notify).toHaveBeenLastCalledWith(
    'cities',
    expect.objectContaining({ status: 'unavailable' }),
  )
  const { form, session, field, execute, complete, notify } = setup(
    manual,
    'POST',
  )
  form.setValuesIn('country', 'IT')
  expect(execute).not.toHaveBeenCalled()
  session.run('cities')
  field.setValue('typed')
  complete[0]('Rome')
  await Promise.resolve()
  expect(field.value).toBe('typed')
  expect(notify).toHaveBeenLastCalledWith(
    'cities',
    expect.objectContaining({ status: 'stale' }),
  )
  session.run('cities')
  form.setValuesIn('country', 'ES')
  expect(execute.mock.calls[1][1].aborted).toBe(true)
  expect(execute).toHaveBeenCalledTimes(2)
  execute.mockRejectedValueOnce(new Error('secret'))
  session.run('cities')
  await Promise.resolve()
  expect(field.loading).toBe(false)
  expect(notify).toHaveBeenLastCalledWith(
    'cities',
    expect.objectContaining({ status: 'failed' }),
  )
  expect(JSON.stringify(notify.mock.calls)).not.toContain('secret')
})
test('request metadata cannot embed network settings or executable code', () => {
  for (const invalid of [
    { ...request, url: '/api' },
    { ...request, headers: {} },
    { ...request, run: 'code' },
    { ...request, debounceMs: -1 },
    { ...request, debounceMs: 60001 },
    { ...manual, debounceMs: 10 },
  ]) {
    expect(() =>
      compileDeclarativeReactions({
        version: 1,
        entries: [
          { request: invalid, reaction: { dependencies: [], fulfill: [] } },
        ],
      }),
    ).toThrow()
  }
})

test('unmounting a field aborts the active request and a late option list cannot replace manual options', async () => {
  const { field, session, execute, complete, notify } = setup(
    { ...request, debounceMs: 0 },
    'GET',
    'options',
  )
  session.run('cities')
  const manual = [{ value: 'hand', label: 'Hand' }]
  field.setDataSource(manual)
  complete[0]('Lyon')
  await Promise.resolve()
  expect(field.dataSource).toEqual(manual)
  expect(notify).toHaveBeenLastCalledWith(
    'cities',
    expect.objectContaining({ status: 'stale' }),
  )
  session.run('cities')
  field.onUnmount()
  expect(execute.mock.calls[1][1].aborted).toBe(true)
  expect(field.loading).toBe(false)
  session.dispose()
})
