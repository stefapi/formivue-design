import { createForm } from '@formivue/core'
import { expect, test } from 'vitest'
import {
  Schema,
  compileDeclarativeReactions,
  setReactionContext,
  type ReactionEntry,
  type ReactionDocument,
} from '../index'

const self = { kind: 'ref', scope: 'self', path: 'value' } as const
const price = { kind: 'ref', scope: 'field', path: 'price' } as const
const target = { kind: 'ref', scope: 'field', path: 'total' } as const
const literal = (value: string | boolean | number) =>
  ({ kind: 'literal', value }) as const
const title = (text: string): ReactionDocument => ({
  dependencies: [],
  fulfill: [{ property: 'title', value: literal(text) }],
})
const required: ReactionDocument = {
  dependencies: [{ name: 'amount', source: price }],
  when: {
    kind: 'binary',
    op: 'gte',
    left: { kind: 'ref', scope: 'dependency', path: 'amount' },
    right: literal(100),
  },
  fulfill: [{ property: 'required', value: literal(true) }],
  otherwise: [{ property: 'required', value: literal(false) }],
}
const double: ReactionDocument = {
  dependencies: [],
  fulfill: [
    {
      property: 'value',
      value: { kind: 'binary', op: 'multiply', left: self, right: literal(2) },
    },
  ],
}
function props(name: string, entries: ReactionEntry[]) {
  return new Schema({
    name,
    'x-declarative-reactions': { version: 1, entries },
  }).toFieldProps()
}

test('observes reads, switches branches and stops observing on disposal', () => {
  const form = createForm()
  const source = form.createField({ name: 'price', value: 20 })
  const note = form.createField(
    props('note', [
      { reaction: required },
      { reaction: title('disabled'), effects: [] },
    ]),
  )
  expect(note.required).toBe(false)
  expect(note.title).not.toBe('disabled')
  source.setValue(110)
  expect(note.required).toBe(true)
  source.setValue(1)
  expect(note.required).toBe(false)
  note.dispose()
  source.setValue(200)
  expect(note.required).toBe(false)
})

test('applies ordered defaults to a late target and removes event listeners', () => {
  const form = createForm()
  const source = form.createField({
    ...props('price', [
      { reaction: double, target },
      { reaction: title('first'), target, effects: [] },
      { reaction: title('last'), target, effects: ['onFieldValueChange'] },
      { reaction: title('mounted'), effects: ['onFieldMount'] },
    ]),
    value: 12,
  })
  const total = form.createField({ name: 'total' })
  expect(total.value).toBe(24)
  expect(total.title).toBe('first')
  source.onMount()
  expect(source.title).toBe('mounted')
  source.setValue(14)
  expect(total.value).toBe(28)
  expect(total.title).toBe('last')
  source.dispose()
  source.setValue(20)
  expect(total.value).toBe(28)
})

test('drops pending target writes on destroy', () => {
  const form = createForm()
  const source = form.createField(
    props('price', [{ target, reaction: title('obsolete') }]),
  )
  source.destroy()
  expect(form.createField({ name: 'total' }).title).not.toBe('obsolete')
})

test('checks inactive branches, scopes, shapes and version before registering effects', () => {
  const compile = (entry: unknown) =>
    compileDeclarativeReactions({ version: 1, entries: [entry] })
  for (const entry of [
    { reaction: required, run: 'unsafe' },
    { reaction: required, effects: ['onFieldSubmit'] },
    { reaction: required, target: { ...target, path: '*' } },
    { reaction: required, target: { ...target, scope: 'steps' } },
    { reaction: { ...required, dependencies: [] } },
    {
      reaction: {
        ...required,
        dependencies: [{ name: 'amount', source: price, property: 'form' }],
      },
    },
    {
      reaction: {
        ...required,
        otherwise: [{ property: 'visible', value: literal('yes') }],
      },
    },
    {
      reaction: {
        ...required,
        otherwise: [{ property: 'componentProps', value: literal('x') }],
      },
    },
    { reaction: title('{{ unsafe() }}') },
    { reaction: { ...title('ok'), when: () => true } },
  ])
    expect(() => compile(entry)).toThrow()
  expect(() =>
    compileDeclarativeReactions({ version: 2, entries: [] }),
  ).toThrow()
  expect(() =>
    compileDeclarativeReactions({
      version: 1,
      entries: Array(65).fill({ reaction: required }),
    }),
  ).toThrow()
})

test('waits for a source declared later and recovers after a missing value without partial writes', () => {
  const form = createForm()
  const reaction: ReactionDocument = {
    dependencies: [{ name: 'amount', source: price }],
    fulfill: [
      ...title('resolved').fulfill,
      {
        property: 'value',
        value: { kind: 'ref', scope: 'dependency', path: 'amount' },
      },
    ],
  }
  const note = form.createField(props('note', [{ reaction }]))
  expect(note.title).not.toBe('resolved')
  const source = form.createField({ name: 'price', value: 55 })
  expect(note.value).toBe(55)
  expect(note.title).toBe('resolved')
  source.setValue(111)
  expect(note.value).toBe(111)
})

test('observes field properties and stops on form unmount', () => {
  const form = createForm()
  const source = form.createField({ name: 'price', title: 'Current' })
  const note = form.createField(
    props('note', [
      {
        reaction: {
          dependencies: [{ name: 'name', source: price, property: 'title' }],
          fulfill: [
            {
              property: 'title',
              value: { kind: 'ref', scope: 'dependency', path: 'name' },
            },
          ],
        },
      },
    ]),
  )
  expect(note.title).toBe('Current')
  source.setTitle('Updated')
  expect(note.title).toBe('Updated')
  form.onUnmount()
  source.setTitle('Stopped')
  expect(note.title).toBe('Updated')
})

test('rejects accessor metadata without reading it', () => {
  let reads = 0
  const entry = Object.defineProperty({ reaction: required }, 'target', {
    get() {
      reads++
      return target
    },
  })
  expect(() =>
    compileDeclarativeReactions({ version: 1, entries: [entry] }),
  ).toThrow()
  expect(reads).toBe(0)
})

test('tracks child subtotals and global totals through insertion, duplication, moves and removal', async () => {
  const form = createForm({
    values: {
      orders: [
        { lines: [{ unit: 2.005 }, { unit: 3 }] },
        { lines: [{ unit: 5 }] },
      ],
    },
  })
  const orders = form.createArrayField({ name: 'orders' })
  const total = (scope: 'field' | 'row', path: string): ReactionEntry => ({
    reaction: {
      dependencies: [],
      fulfill: [
        {
          property: 'value',
          value: {
            kind: 'round',
            mode: 'halfUp',
            decimals: 2,
            value: {
              kind: 'aggregate',
              op: 'sum',
              source: { kind: 'ref', scope, path },
            },
          },
        },
      ],
    },
  })
  const grand = form.createField(
    props('grand', [total('field', 'orders.*.lines.*.unit')]),
  )
  const subtotal = (i: number) =>
    form.createField({
      ...props('subtotal', [total('row', 'lines.*.unit')]),
      basePath: 'orders.' + i,
    })
  const first = subtotal(0),
    second = subtotal(1)
  expect([grand.value, first.value, second.value]).toEqual([10.01, 5.01, 5])
  const lines = form.createArrayField({ basePath: 'orders.0', name: 'lines' })
  await lines.insert(0, { unit: 10 })
  expect([grand.value, first.value]).toEqual([20.01, 15.01])
  await orders.move(0, 1)
  expect(form.query('orders.1.subtotal').take()).toBe(first)
  await lines.remove(1)
  expect([grand.value, first.value, second.value]).toEqual([18, 13, 5])
  await orders.insert(0, JSON.parse(JSON.stringify(orders.value[1])))
  const copy = subtotal(0)
  form.setValuesIn('orders.0.lines.0.unit', 20)
  expect([grand.value, first.value, second.value, copy.value]).toEqual([
    41, 13, 5, 23,
  ])
  await orders.remove(1)
  expect(form.query('orders.1.subtotal').take()).toBe(first)
  expect(grand.value).toBe(36)
  await orders.remove(1)
  await orders.remove(0)
  expect(grand.value).toBe(0)
})

test('resolves parent values and keeps event targets attached to the moved nested row', async () => {
  const form = createForm({
    values: {
      orders: [
        { rate: 2, lines: [{ unit: 3 }, { unit: 4 }] },
        { rate: 9, lines: [] },
      ],
    },
  })
  const orders = form.createArrayField({ name: 'orders' })
  const lines = form.createArrayField({ name: 'lines', basePath: 'orders.0' })
  const row = (path: string) => ({ kind: 'ref', scope: 'row', path }) as const
  const basePath = 'orders.0.lines.0'
  const unit = form.createField({
    ...props('unit', [{ target: row('copy'), reaction: double }]),
    basePath,
  })
  const copy = form.createField({ name: 'copy', basePath })
  const converted = form.createField({
    ...props('converted', [
      {
        reaction: {
          dependencies: [],
          fulfill: [
            {
              property: 'value',
              value: {
                kind: 'binary',
                op: 'multiply',
                left: row('unit'),
                right: row('^.rate'),
              },
            },
          ],
        },
      },
    ]),
    basePath,
  })
  expect([copy.value, converted.value]).toEqual([6, 6])
  await lines.move(0, 1)
  await orders.move(0, 1)
  form.setValuesIn('orders.1.rate', 3)
  unit.setValue(8)
  expect(form.query('orders.1.lines.1.unit').take()).toBe(unit)
  expect([copy.value, converted.value]).toEqual([16, 24])
  expect(form.getValuesIn('orders.1.lines.0.copy')).toBeUndefined()
})

test('context and step aliases are read-only, scoped to a form and replaced atomically', () => {
  const who = { kind: 'ref', scope: 'context', path: 'user.name' } as const
  const cost = {
    kind: 'ref',
    scope: 'steps',
    path: 'price.value.total',
  } as const
  const form = createForm({
    values: {
      $context: { user: { name: 'spoof' } },
      $steps: { price: { value: { total: 42 } } },
    },
  })
  const config = props('note', [
    {
      reaction: {
        dependencies: [{ name: 'cost', source: cost }],
        when: { kind: 'not', value: { kind: 'empty', value: who } },
        fulfill: [
          { property: 'title', value: who },
          {
            property: 'value',
            value: { kind: 'ref', scope: 'dependency', path: 'cost' },
          },
        ],
        otherwise: [
          { property: 'title', value: literal('missing') },
          { property: 'value', value: literal(0) },
        ],
      },
    },
  ])
  const note = form.createField(config)
  expect(note.title).toBe('missing')
  const other = createForm().createField(config)
  setReactionContext(form, {
    '$context.user.name': 'Ada',
    '$steps.price.value.total': 15,
  })
  expect(note.title).toBe('Ada')
  expect(note.value).toBe(15)
  expect(other.title).toBe('missing')
  for (const key of [
    'name',
    '$steps.price.comment',
    '$context.__proto__.x',
    '$steps.price.actor.name',
  ]) {
    expect(() => setReactionContext(form, { [key]: 'bad' })).toThrow()
  }
  expect(() =>
    setReactionContext(form, { '$context.user.name': NaN }),
  ).toThrow()
  expect(note.title).toBe('Ada')
  setReactionContext(form)
  expect(note.title).toBe('missing')
  expect(note.value).toBe(0)
  for (const entry of [
    { target: who, reaction: required },
    {
      reaction: {
        ...required,
        dependencies: [{ name: 'amount', source: cost, property: 'visible' }],
      },
    },
  ]) {
    expect(() =>
      compileDeclarativeReactions({ version: 1, entries: [entry] }),
    ).toThrow()
  }
})

test('manual reactions read current values only on dispatch, choose a branch and expire with the field', async () => {
  const { createActionEngine } = await import('@formivue/actions')
  const { registerReactionActions } = await import('../index')
  const form = createForm()
  const engine = createActionEngine()
  registerReactionActions(engine.registry, form)
  const click = { event: 'click', nodeId: 'check' } as const
  const doc = {
    version: 1,
    events: {
      click: [
        { id: 'run', type: 'reaction.run', field: 'note', reaction: 'limit' },
      ],
    },
  }
  expect(engine.check(doc, click)?.code).toBe('denied')
  const source = form.createField({ name: 'price', value: 200 })
  const field = form.createField(
    props('note', [{ id: 'limit', mode: 'manual', reaction: required }]),
  )
  expect(field.required).toBe(false)
  expect(await engine.dispatch(doc, click)).toMatchObject({
    status: 'success',
    results: {
      run: { data: { branch: 'fulfill', matched: true, applied: 1 } },
    },
  })
  expect(field.required).toBe(true)
  source.setValue(20)
  expect(field.required).toBe(true)
  expect(await engine.dispatch(doc, click)).toMatchObject({
    status: 'success',
    results: { run: { data: { branch: 'otherwise', matched: false } } },
  })
  expect(field.required).toBe(false)
  field.dispose()
  expect(engine.check(doc, click)?.code).toBe('denied')
})
test('mixed reactions retain automatic triggers. A missing manual destination never queues a later write', async () => {
  const { createActionEngine } = await import('@formivue/actions')
  const { registerReactionActions } = await import('../index')
  const form = createForm()
  const engine = createActionEngine()
  registerReactionActions(engine.registry, form)
  const source = form.createField({ name: 'price', value: 200 })
  const field = form.createField(
    props('note', [
      { id: 'limit', mode: 'mixed', reaction: required },
      { id: 'late', mode: 'manual', target, reaction: title('New') },
    ]),
  )
  const run = (reaction: string) =>
    engine.dispatch(
      {
        version: 1,
        events: {
          click: [{ id: 'run', type: 'reaction.run', field: 'note', reaction }],
        },
      },
      { nodeId: 'check', event: 'click' },
    )
  expect(field.required).toBe(true)
  field.required = false
  expect((await run('limit')).status).toBe('success')
  expect(field.required).toBe(true)
  source.setValue(10)
  expect(field.required).toBe(false)
  expect((await run('late')).status).toBe('failed')
  const total = form.createField({ name: 'total', title: 'Old' })
  expect(total.title).toBe('Old')
  expect((await run('late')).status).toBe('success')
  expect(total.title).toBe('New')
})
test('requires unique, explicit, callable IDs and separates remote requests', () => {
  const entry = { id: 'go', mode: 'manual', reaction: required }
  for (const entries of [
    [entry, entry],
    [{ ...entry, id: '__proto__' }],
    [{ mode: 'manual', reaction: required }],
    [{ ...entry, mode: 'unknown' }],
    [{ ...entry, request: { connector: 'go', mode: 'manual', debounceMs: 0 } }],
  ]) {
    expect(() => compileDeclarativeReactions({ version: 1, entries })).toThrow()
  }
})
