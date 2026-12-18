import { mount } from '@vue/test-utils'
import { test, expect } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import {
  RequestExpectationEditor,
  readRequestExpectations,
  type RequestExpectationDraft,
} from '../index'

function editor() {
  const draft = ref<RequestExpectationDraft>({
    ordered: true,
    calls: [
      {
        url: '/save',
        method: 'POST',
        count: 1,
        body: [
          { id: 1, tags: [1] },
          { id: 2, tags: [2] },
        ],
        arrayOverrides: {
          '': { ignoreArrayOrder: true },
          '/0/tags': { ignoreArrayOrder: false },
          '/1/tags': { allowExtraArrayItems: true },
        },
      },
    ],
  })
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(RequestExpectationEditor, {
          modelValue: draft.value,
          'onUpdate:modelValue': (value: RequestExpectationDraft) =>
            (draft.value = value),
        }),
    }),
  )
  return {
    view,
    save: () => readRequestExpectations(draft.value).calls[0],
    click: (label: string, index = 0) =>
      view
        .findAll('button')
        .filter((b) => b.text() === label)
        [index].trigger('click'),
  }
}

test('remaps from the configured JSON through incomplete edits, insertions, moves and removals', async () => {
  const { view, save } = editor()
  const body = view.get('[aria-label="Request body"]')
  await body.setValue('[')
  expect(() => save()).toThrow('Invalid JSON')
  await body.setValue('[{"id":2,"tags":[2]}]')
  expect(save().arrayOverrides).toEqual({
    '': { ignoreArrayOrder: true },
    '/0/tags': { allowExtraArrayItems: true },
  })
  await body.setValue(
    '[{"id":3,"tags":[]},{"id":2,"tags":[2]},{"id":1,"tags":[3]}]',
  )
  expect(
    view.get<HTMLSelectElement>('[aria-label="/2/tags · Ignore array order"]')
      .element.value,
  ).toBe('false')
  expect(
    view.get<HTMLSelectElement>('[aria-label="/0/tags · Ignore array order"]')
      .element.value,
  ).toBe('inherit')
  await view.get('[aria-label="/0/tags · Ignore array order"]').setValue('true')
  expect(save().arrayOverrides).toEqual({
    '': { ignoreArrayOrder: true },
    '/0/tags': { ignoreArrayOrder: true },
    '/1/tags': { allowExtraArrayItems: true },
    '/2/tags': { ignoreArrayOrder: false },
  })
  await body.setValue('[]')
  expect(save().arrayOverrides).toEqual({ '': { ignoreArrayOrder: true } })
  view.unmount()
})

test('explicit edits distinguish identical rows and copies start with defaults', async () => {
  const { view, save, click } = editor()
  await click('Duplicate element')
  expect(save().arrayOverrides).toEqual({
    '': { ignoreArrayOrder: true },
    '/0/tags': { ignoreArrayOrder: false },
    '/2/tags': { allowExtraArrayItems: true },
  })
  await click('Move element down')
  expect(save().arrayOverrides).toEqual({
    '': { ignoreArrayOrder: true },
    '/1/tags': { ignoreArrayOrder: false },
    '/2/tags': { allowExtraArrayItems: true },
  })
  await click('Remove element', 1)
  expect(save().arrayOverrides).toEqual({
    '': { ignoreArrayOrder: true },
    '/1/tags': { allowExtraArrayItems: true },
  })
  view.unmount()
})

test('selects a per-array key, handles invalid intermediate edits and restores automatic mode', async () => {
  const { view, save } = editor()
  const body = view.get('[aria-label="Request body"]')
  const select = () =>
    view.get<HTMLSelectElement>(
      '[aria-label="Root array · Identification key"]',
    )
  await body.setValue(
    '[{"id":1,"sku":"A","tags":[]},{"id":2,"sku":"B","tags":[]}]',
  )
  await select().setValue('sku')
  expect(save().arrayOverrides['']).toEqual({
    identityKey: 'sku',
    ignoreArrayOrder: true,
  })
  await body.setValue(
    '[{"id":1,"sku":"B","tags":[]},{"id":2,"sku":"B","tags":[]}]',
  )
  expect(select().attributes('aria-invalid')).toBe('true')
  expect(() => save()).toThrow()
  await body.setValue(
    '[{"id":1,"sku":"B","tags":[3]},{"id":2,"sku":"A","tags":[4]}]',
  )
  expect(save().arrayOverrides).toEqual({
    '': { identityKey: 'sku', ignoreArrayOrder: true },
    '/0/tags': { allowExtraArrayItems: true },
    '/1/tags': { ignoreArrayOrder: false },
  })
  await select().setValue('')
  expect(save().arrayOverrides['']).toEqual({ ignoreArrayOrder: true })
  view.unmount()
})

test('builds a composite key from repeated fields and preserves nested settings across JSON edits', async () => {
  const { view, save } = editor()
  const body = view.get('[aria-label="Request body"]')
  const select = (name: string) =>
    view.get<HTMLSelectElement>('[aria-label="Root array · ' + name + '"]')
  const rows = [
    { id: 1, sku: 'a', size: 1, tags: [] },
    { id: 2, sku: 'a', size: 2, tags: [] },
    { id: 3, sku: 'b', size: 1, tags: [] },
  ]
  await body.setValue(JSON.stringify(rows))
  await select('Identification key').setValue('sku')
  expect(() => save()).toThrow()
  await select('Add key field').setValue('size')
  expect(save().arrayOverrides[''].identityKey).toEqual(['sku', 'size'])
  await body.setValue(
    JSON.stringify([
      { ...rows[1], id: 1, tags: [3] },
      { ...rows[0], id: 2, tags: [4] },
    ]),
  )
  expect(save().arrayOverrides).toEqual({
    '': { identityKey: ['sku', 'size'], ignoreArrayOrder: true },
    '/0/tags': { allowExtraArrayItems: true },
    '/1/tags': { ignoreArrayOrder: false },
  })
  await select('Identification key 2').setValue('')
  expect(() => save()).toThrow()
  await select('Identification key').setValue('id')
  expect(save().arrayOverrides[''].identityKey).toBe('id')
  view.unmount()
})

test('selects nested fields without conflating them with literal dotted keys', async () => {
  const { view, save } = editor()
  const body = view.get('[aria-label="Request body"]')
  const select = (name: string) =>
    view.get<HTMLSelectElement>('[aria-label="Root array · ' + name + '"]')
  const rows = [
    {
      id: 1,
      product: { code: 'A', optional: 'x' },
      'product.code': 1,
      tags: [1],
    },
    { id: 2, product: { code: 'B' }, 'product.code': 2, tags: [2] },
  ]
  await body.setValue(JSON.stringify(rows))
  const key = select('Identification key')
  const options = key.findAll('option').map((o) => o.text())
  expect(options).toContain('product.code')
  expect(options).toContain('["product.code"]')
  expect(options).not.toContain('product.optional')
  await key.setValue('product.code')
  expect(save().arrayOverrides[''].identityKey).toEqual({
    path: ['product', 'code'],
  })
  await select('Add key field').setValue('["product.code"]')
  expect(save().arrayOverrides[''].identityKey).toEqual([
    { path: ['product', 'code'] },
    'product.code',
  ])
  await body.setValue(
    JSON.stringify([
      { ...rows[1], id: 1, tags: [] },
      { ...rows[0], id: 2, tags: [] },
    ]),
  )
  expect(save().arrayOverrides['/1/tags']).toEqual({ ignoreArrayOrder: false })
  await body.setValue('[{"product":{},"product.code":1,"tags":[]}]')
  expect(select('Identification key').attributes('aria-invalid')).toBe('true')
  expect(() => save()).toThrow('product.code')
  view.unmount()
})

test('defines and removes nested duplicate keys without an expected example', async () => {
  const { view, save, click } = editor()
  await view.get('[aria-label="Request body"]').setValue('[]')
  await click('Set identification key')
  await view.get('.fv-manual-key input').setValue('id')
  await click('Add nested array')
  expect(() => save()).toThrow('Check array paths')
  const controls = view.get('.fv-duplicate-keys')
  await controls.get('input').setValue('/lines')
  await controls.get('.fv-manual-key input').setValue('product/sku')
  await click('Add key field', 1)
  await controls.findAll('.fv-manual-key input')[1].setValue('size')
  expect(save().arrayOverrides['']).toMatchObject({
    identityKey: 'id',
    duplicateKeys: [
      { path: '/lines', identityKey: [{ path: ['product', 'sku'] }, 'size'] },
    ],
  })
  await click('Remove field', 2)
  expect(save().arrayOverrides[''].duplicateKeys[0].identityKey).toEqual({
    path: ['product', 'sku'],
  })
  await click('Remove nested array')
  expect(save().arrayOverrides[''].duplicateKeys).toBeUndefined()
  view.unmount()
})
