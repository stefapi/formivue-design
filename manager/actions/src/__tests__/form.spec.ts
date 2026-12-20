// @vitest-environment node
import { createForm } from '@formivue/core'
import { expect, test, vi } from 'vitest'
import { createActionEngine, type ActionStep } from '../'
import { registerFormActions } from '../form'

const target = { nodeId: 'save', event: 'click' } as const
const doc = (...steps: ActionStep[]) => ({
  version: 1,
  events: { click: steps },
})
const validate = { id: 'check', type: 'form.validate' } as const
const submit = { id: 'save', type: 'form.submit' } as const
const literal = (value: number | string | boolean | null) =>
  ({ kind: 'literal', value }) as const
const ref = (path: string) => ({ kind: 'ref', scope: 'field', path }) as const
function fixture() {
  const form = createForm({ initialValues: { city: 'Paris', amount: 20 } })
  const city = form.createField({ name: 'city', required: true })
  const amount = form.createField({ name: 'amount' })
  const engine = createActionEngine()
  const onSubmit = vi.fn(async () => {})
  const remove = registerFormActions(engine.registry, form, { onSubmit })
  const run = (...steps: ActionStep[]) => engine.dispatch(doc(...steps), target)
  return { form, city, amount, engine, onSubmit, remove, run }
}
test('submits once through core validation and keeps values out of the action report', async () => {
  const { form, run, onSubmit } = fixture()
  const check = vi.spyOn(form, 'validate')
  const result = await run(submit)
  expect(result.status).toBe('success')
  expect(check).toHaveBeenCalledTimes(1)
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith(
    { city: 'Paris', amount: 20 },
    expect.objectContaining(target),
  )
  expect(JSON.stringify(result)).not.toContain('Paris')
})
test('invalid data stops the sequence and reports the first field', async () => {
  const { city, run, onSubmit } = fixture()
  city.setValue('')
  const result = await run(validate, submit)
  expect(result.results.check).toMatchObject({
    status: 'failed',
    error: { code: 'validation_failed', field: 'city' },
  })
  expect(result.results.save).toBeUndefined()
  expect(onSubmit).not.toHaveBeenCalled()
  expect(city.invalid).toBe(true)
  expect((await run({ id: 'clear', type: 'form.clearErrors' })).status).toBe(
    'success',
  )
  expect(city.invalid).toBe(false)
  expect((await run(submit)).status).toBe('failed')
  expect(onSubmit).not.toHaveBeenCalled()
})
test('revalidates changes and conceals delivery errors', async () => {
  const { run, onSubmit, city } = fixture()
  const result = await run(
    validate,
    { id: 'edit', type: 'field.setValue', field: 'city', value: literal('') },
    submit,
  )
  expect(result.results.check.status).toBe('success')
  expect(result.results.save.status).toBe('failed')
  expect(onSubmit).not.toHaveBeenCalled()
  city.setValue('Nantes')
  onSubmit.mockRejectedValueOnce(new Error('private'))
  expect((await run(submit)).results.save).toEqual({
    status: 'failed',
    error: { code: 'submit_failed' },
  })
  expect((await run(submit)).status).toBe('success')
})
test('field validation and resets stay scoped to the requested target', async () => {
  const { city, amount, run, form } = fixture()
  city.setValue('')
  amount.setValue(42)
  expect(
    (await run({ id: 'one', type: 'field.validate', field: 'amount' })).status,
  ).toBe('success')
  expect(
    (await run({ id: 'one', type: 'field.validate', field: 'city' })).status,
  ).toBe('failed')
  await run({ id: 'undo', type: 'field.reset', field: 'city' })
  expect(form.values).toEqual({ city: 'Paris', amount: 42 })
  expect(city.invalid).toBe(false)
  await run({ id: 'undo', type: 'form.reset' })
  expect(form.values).toEqual({ city: 'Paris', amount: 20 })
})
test('evaluates a patch before committing and aborts unresolved expressions without partial edits', async () => {
  const { engine, form } = fixture()
  const run = (path: string) =>
    engine.dispatch(
      doc({
        id: 'patch',
        type: 'form.patch',
        values: {
          city: literal('Lyon'),
          amount: ref(path),
        },
      }),
      { ...target, read: (r) => form.getValuesIn(r.path) },
    )
  expect((await run('unknown')).status).toBe('failed')
  expect(form.values).toEqual({ city: 'Paris', amount: 20 })
  expect((await run('city')).status).toBe('success')
  expect(form.values).toEqual({ city: 'Lyon', amount: 'Paris' })
})
test('limits state keys, checks all values before writing and handles focus through the field', async () => {
  const { city, run } = fixture()
  const state = { id: 'state', type: 'field.setState', field: 'city' } as const
  const focus = { id: 'focus', type: 'field.focus', field: 'city' } as const
  const fn = vi.fn()
  expect((await run(focus)).diagnostic?.code).toBe('denied')
  city.inject({ focus: fn })
  expect(
    (
      await run({
        ...state,
        state: { title: literal('Ville'), required: literal('false') },
      })
    ).status,
  ).toBe('failed')
  expect(city.title).not.toBe('Ville')
  expect(
    (
      await run({
        ...state,
        state: {
          title: literal('Ville'),
          required: literal(false),
          disabled: literal(true),
        },
      })
    ).status,
  ).toBe('success')
  expect(city.title).toBe('Ville')
  expect(city.required).toBe(false)
  expect((await run(focus)).status).toBe('failed')
  expect(fn).not.toHaveBeenCalled()
  expect(
    (await run({ ...state, state: { pattern: literal('editable') } }, focus))
      .status,
  ).toBe('success')
  expect(fn).toHaveBeenCalledOnce()
  const rejected: Record<string, ReturnType<typeof literal>>[] = [
    { validator: literal('no') },
    { visible: literal(true), hidden: literal(false) },
  ]
  for (const bad of rejected) {
    expect((await run({ ...state, state: bad })).diagnostic?.code).toBe(
      'denied',
    )
  }
})
test('refuses missing, void and structural value targets before earlier commands run', async () => {
  const { city, form, run } = fixture()
  form.createVoidField({ name: 'card' })
  form.createObjectField({ name: 'metadata' })
  form.createArrayField({ name: 'rows' })
  for (const field of ['card', 'metadata', 'rows', 'unknown']) {
    const result = await run(
      {
        id: 'edit',
        type: 'field.setValue',
        field: 'city',
        value: literal('Nice'),
      },
      { id: 'patch', type: 'form.patch', values: { [field]: literal(1) } },
    )
    expect(result.diagnostic).toMatchObject({ code: 'denied', stepId: 'patch' })
    expect(city.value).toBe('Paris')
  }
})
test('uses current nested addresses after moving and removing rows', async () => {
  const { form, run } = fixture()
  const rows = form.createArrayField({
    name: 'lines',
    value: [{ price: 1 }, { price: 2 }, { price: 3 }],
  })
  for (const i of [0, 1, 2])
    form.createField({ basePath: 'lines.' + i, name: 'price' })
  const edit = {
    id: 'edit',
    type: 'field.setValue',
    field: 'lines.1.price',
    value: literal(9),
  } as const
  await rows.move(1, 0)
  expect((await run(edit)).status).toBe('success')
  expect(rows.value).toEqual([{ price: 2 }, { price: 9 }, { price: 3 }])
  await rows.remove(0)
  expect((await run(edit)).status).toBe('success')
  expect(rows.value).toEqual([{ price: 9 }, { price: 9 }])
  expect((await run({ ...edit, field: 'lines.2.price' })).status).toBe('failed')
})
test('registers atomically and leaves submission disabled without a host', async () => {
  const { form, engine, remove } = fixture()
  remove()
  const prior = engine.registry.register('field.focus', () => ({
    status: 'success',
  }))
  expect(() => registerFormActions(engine.registry, form)).toThrow(/Duplicate/)
  expect(engine.registry.resolve('form.validate')).toBeUndefined()
  prior()
  registerFormActions(engine.registry, form, {
    allow: (step) => step.type !== 'form.reset',
  })
  expect(engine.check(doc(submit), target)?.code).toBe('missing_capability')
  expect(
    engine.check(doc({ id: 'reset', type: 'form.reset' }), target)?.code,
  ).toBe('denied')
  form.onUnmount()
  expect(engine.check(doc(validate), target)?.code).toBe('denied')
})
test.each(['cancel', 'edit', 'unmount'])(
  'blocks delivery during pending validation on %s',
  async (reason) => {
    const { form, engine, city, onSubmit, run } = fixture()
    let release!: () => void
    const wait = new Promise<void>((resolve) => {
      release = resolve
    })
    let start!: () => void
    const started = new Promise<void>((resolve) => {
      start = resolve
    })
    vi.spyOn(form, 'validate').mockImplementationOnce(() => {
      start()
      return wait
    })
    const pending = run(submit)
    await started
    expect(
      (await engine.dispatch(doc(submit), { ...target, nodeId: 'other' }))
        .results.save,
    ).toMatchObject({ error: { code: 'submit_busy' } })
    if (reason === 'cancel') engine.cancel(target)
    else if (reason === 'edit') city.setValue('Nice')
    else form.onUnmount()
    release()
    expect((await pending).status).toBe(
      reason === 'cancel' ? 'cancelled' : 'stale',
    )
    await wait
    expect(onSubmit).not.toHaveBeenCalled()
  },
)

test('does not continue on a verdict for an earlier revision', async () => {
  const { form, city, run, onSubmit } = fixture()
  vi.spyOn(form, 'validate').mockImplementationOnce(async () => {
    city.setValue('Nantes')
  })
  const result = await run(validate, submit)
  expect(result.status).toBe('stale')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('permits a host focus adapter and resolves fields inside a void container', async () => {
  const { form, engine, remove, run } = fixture()
  remove()
  form.createVoidField({ name: 'layout' })
  const name = form.createField({ name: 'name', basePath: 'layout' })
  const focus = vi.fn(() => true)
  registerFormActions(engine.registry, form, { focus })
  const result = await run(
    {
      id: 'name',
      type: 'field.setValue',
      field: 'layout.name',
      value: literal('Alice'),
    },
    { id: 'focus', type: 'field.focus', field: 'name' },
  )
  expect(result.status).toBe('success')
  expect(name.value).toBe('Alice')
  expect(focus).toHaveBeenCalledWith(name, expect.objectContaining(target))
  expect(
    (
      await run({
        id: 'patch',
        type: 'form.patch',
        values: { name: literal('one'), 'layout.name': literal('two') },
      })
    ).diagnostic?.code,
  ).toBe('denied')
})
