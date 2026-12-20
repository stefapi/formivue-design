import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { expect, vi, test, onTestFinished } from 'vitest'
import { ReactionSequenceEditor, reactionTemplate } from '../reaction-editor'
import {
  planReactionEvent,
  reactionTargets,
  reactionTriggers,
  reactionEffects,
  type ReactionContext,
  type ReactionEntry,
} from '../reaction-structure'

const price = { scope: 'field', path: 'price', type: 'number' } as const
const total = { scope: 'row', path: 'total', type: 'number' } as const
const target = { kind: 'ref', scope: 'row', path: 'total' } as const
const context: ReactionContext = {
  sources: [price],
  targets: [total],
  valueType: 'string',
}
const threshold = reactionTemplate('threshold', price)
const calculation = reactionTemplate('calculation', price)

test('distinguishes observation, empty lists and explicit source events', () => {
  expect(reactionTriggers({})).toEqual(['observe'])
  expect(reactionTriggers({ effects: [] })).toEqual([])
  for (const effects of [undefined, []])
    expect(reactionTriggers({ effects, target })).toEqual([
      'onFieldInit',
      'onFieldValueChange',
    ])
  for (const event of reactionEffects)
    expect(reactionTriggers({ target, effects: [event] })).toEqual([event])
  for (const effects of [['onFieldInit', 'onFieldInit'], ['unknown'], null])
    expect(() => reactionTriggers({ effects: effects as any })).toThrow()
})

test('filters by event in array order with local aliases, optional branches and typed conditions', () => {
  const second = structuredClone(threshold)
  second.dependencies[0].source = target
  const entries: ReactionEntry[] = [
    { reaction: threshold, effects: ['onFieldInit'] },
    { reaction: threshold, effects: [] },
    { reaction: second, target, effects: [] },
    { reaction: calculation, target },
    { reaction: threshold },
  ]
  const read = vi.fn((ref) => (ref.path === 'price' ? 200 : 50))
  const plan = () =>
    planReactionEvent(
      JSON.parse(JSON.stringify(entries)),
      'onFieldInit',
      { ...context, sources: [price, total] },
      read,
    )
  expect(
    plan().map(({ index, branch, actions }) => [
      index,
      branch,
      actions[0].property,
    ]),
  ).toEqual([
    [0, 'fulfill', 'required'],
    [2, 'otherwise', 'required'],
    [3, 'fulfill', 'value'],
  ])
  expect(read).toHaveBeenCalledTimes(2)
  delete second.otherwise
  expect(plan().map((r) => r.index)).toEqual([0, 3])
  expect(
    planReactionEvent(
      entries,
      'observe',
      { ...context, sources: [price, total] },
      read,
    ).map((r) => r.index),
  ).toEqual([4])
})

test('rejects invalid targets and mismatched types before reading any field', () => {
  expect(
    reactionTargets({
      sources: [price],
      targets: [
        total,
        total,
        { ...price, property: 'visible' },
        { ...price, scope: 'context' },
        { ...price, path: '*' },
      ],
    }),
  ).toEqual([])
  const read = vi.fn()
  for (const targets of [[], [{ ...total, type: 'boolean' }]]) {
    expect(() =>
      planReactionEvent(
        [{ reaction: threshold }, { target, reaction: calculation }],
        'observe',
        { ...context, targets },
        read,
      ),
    ).toThrow()
  }
  expect(read).not.toHaveBeenCalled()
})

async function setup(initial: ReactionEntry[]) {
  const view = mount(ReactionSequenceEditor, { props: { initial, context } })
  onTestFinished(() => view.unmount())
  await nextTick()
  const click = async (label: string) => {
    await view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
    await nextTick()
  }
  const json = () =>
    JSON.parse(
      view.get<HTMLTextAreaElement>('.fv-rx-footer textarea').element.value,
    ).entries
  return { view, click, json }
}

test('duplicates, retargets and reorders independent drafts and commits the whole list', async () => {
  const initial = [{ reaction: threshold }]
  const { view, click, json } = await setup(initial)
  await click('Duplicate reaction')
  const [other, explicit] = view.findAll('.fv-rx-config > label input')
  await explicit.setValue(true)
  expect(view.text()).toContain('No trigger')
  await other.setValue(true)
  expect(view.text()).toContain('Initialization, Value change')
  expect(json()[1]).toEqual({ target, effects: [], reaction: threshold })
  await view.findAll('.fv-rx-config fieldset input')[1].setValue(true)
  await click('Move up')
  const expected = [
    { target, effects: ['onFieldMount'], reaction: threshold },
    ...initial,
  ]
  expect(json()).toEqual(expected)
  await click('Save reactions')
  expect(view.emitted('confirm')).toEqual([[expected]])
  await click('Delete reaction')
  expect(json()).toEqual(initial)
  await click('Delete reaction')
  await click('Save reactions')
  expect(view.emitted('confirm')![1]).toEqual([[]])
  expect(initial).toEqual([{ reaction: threshold }])
})

test('rechecks hidden drafts when targets change and keeps pending edits across selection', async () => {
  const { view, click, json } = await setup([
    { reaction: threshold },
    { target, reaction: calculation },
  ])
  expect(json()).toHaveLength(2)
  await view.setProps({
    context: { ...context, targets: [{ ...total, type: 'string' }] },
  })
  await click('Review errors')
  expect(view.emitted('confirm')).toBeUndefined()
  expect(view.get('[aria-pressed=true]').text()).toContain('total')
  await view.setProps({ context: { ...context, targets: [] } })
  expect(view.text()).toContain('Unavailable target')
  await view.setProps({ context })
  await nextTick()
  expect(json()).toHaveLength(2)
  await click('Add reaction')
  await click('1 · This field')
  await click('Review errors')
  expect(view.get('[aria-pressed=true]').text()).toContain('3 ·')
  expect(view.emitted('confirm')).toBeUndefined()
  await click('Cancel')
  expect(view.emitted('cancel')).toHaveLength(1)
})

test('configures a standalone read, disallows automatic POST and blocks a removed source', async () => {
  const get = {
    id: 'lookup',
    name: 'Cities',
    method: 'GET' as const,
    inputs: ['country'],
    output: { field: 'city', path: 'items', kind: 'options' as const },
  }
  const post = { ...get, id: 'save', method: 'POST' as const, body: 'json' }
  const view = mount(ReactionSequenceEditor, {
    props: { context, connectors: [get, post] },
  })
  onTestFinished(() => view.unmount())
  const select = view.get('.fv-rx-config select')
  await select.setValue('lookup')
  await view.get('.fv-rx-remote input[type=checkbox]').setValue(true)
  await view.get('.fv-rx-remote input[type=number]').setValue('450')
  const json = () =>
    JSON.parse(
      view.get<HTMLTextAreaElement>('.fv-rx-footer textarea').element.value,
    )
  expect(json().entries[0].request).toEqual({
    connector: 'lookup',
    mode: 'auto',
    debounceMs: 450,
  })
  expect(view.text()).toContain('country')
  await select.setValue('save')
  expect(view.find('.fv-rx-remote input[type=checkbox]').exists()).toBe(false)
  expect(json().entries[0].request).toEqual({
    connector: 'save',
    mode: 'manual',
    debounceMs: 0,
  })
  await view.setProps({ connectors: [get] })
  expect(view.find('.fv-rx-footer textarea').exists()).toBe(false)
})

test('validates published paths against the host catalog and keeps them read-only', async () => {
  const cost = { scope: 'steps', path: 'price.value', type: 'number' } as const
  const user = { scope: 'context', path: 'user', type: 'string' } as const
  const entry: ReactionEntry = {
    reaction: {
      ...reactionTemplate('threshold', cost),
      fulfill: [
        {
          property: 'title',
          value: { kind: 'ref', scope: 'context', path: 'user' },
        },
      ],
    },
  }
  const { view, json, click } = await setup([entry])
  expect(view.find('.fv-rx-footer textarea').exists()).toBe(false)
  const sources = [cost, user]
  expect(reactionTargets({ sources, targets: sources })).toEqual([])
  await view.setProps({ context: { ...context, sources } })
  await nextTick()
  expect(json()).toEqual([entry])
  await view.setProps({ context: { ...context, sources: [user] } })
  await click('Review errors')
  expect(view.emitted('confirm')).toBeUndefined()
})

test('replays a draft without saving and discards stale traces on input changes', async () => {
  const { view, click, json } = await setup([{ reaction: threshold }])
  await click('Offline simulation')
  const box = view.get('.fv-rx-replay')
  await box.get('textarea').setValue(
    JSON.stringify({
      values: { price: 150 },
      properties: { 'self#required': false },
    }),
  )
  await click('Replay offline')
  expect(box.get('article').text()).toContain('price#value')
  expect(box.get('article').text()).toContain('true')
  await box.get('textarea').setValue('{')
  expect(box.find('article').exists()).toBe(false)
  await click('Replay offline')
  expect(box.find('[role=alert]').exists()).toBe(true)
  expect(view.emitted('confirm')).toBeUndefined()
  expect(json()).toEqual([{ reaction: threshold }])
})

test('keyboard selection and ordering keep focus on the same reaction', async () => {
  const initial = [{ reaction: threshold }, { target, reaction: calculation }]
  const view = mount(ReactionSequenceEditor, {
    attachTo: document.body,
    props: { initial, context },
  })
  onTestFinished(() => view.unmount())
  await nextTick()
  const current = () =>
    view.get<HTMLButtonElement>('.fv-rx-order [aria-pressed=true]')
  await current().trigger('keydown', { key: 'ArrowRight' })
  await nextTick()
  expect(current().text()).toContain('2 · total')
  expect(document.activeElement).toBe(current().element)
  await current().trigger('keydown', { key: 'ArrowLeft', altKey: true })
  await nextTick()
  expect(current().text()).toContain('1 · total')
  expect(document.activeElement).toBe(current().element)
  expect(view.findAll('.fv-rx-order [tabindex="0"]')).toHaveLength(1)
  expect(view.get('.fv-rx-heading span').text()).toBe('1 / 2')
  expect(view.emitted('confirm')).toBeUndefined()
})

test('names action triggers, copies them under independent IDs and preserves mixed mode in JSON', async () => {
  const { view, click, json } = await setup([{ reaction: threshold }])
  await view.get('[data-reaction-mode]').setValue('manual')
  await view.get('[data-reaction-id]').setValue('checkPrice')
  expect(json()[0]).toMatchObject({ mode: 'manual', id: 'checkPrice' })
  expect(planReactionEvent(json(), 'observe', context, () => 100)).toEqual([])
  await click('Duplicate reaction')
  expect(json()[1].id).not.toBe('checkPrice')
  await view.get('[data-reaction-id]').setValue('checkPrice')
  expect(view.find('.fv-rx-footer textarea').exists()).toBe(false)
  await view.get('[data-reaction-id]').setValue('second')
  await view.get('[data-reaction-mode]').setValue('mixed')
  await click('Move up')
  expect(json().map(({ mode, id }) => [mode, id])).toEqual([
    ['mixed', 'second'],
    ['manual', 'checkPrice'],
  ])
  await click('Save reactions')
  expect(view.emitted('confirm')[0][0]).toEqual(json())
})
