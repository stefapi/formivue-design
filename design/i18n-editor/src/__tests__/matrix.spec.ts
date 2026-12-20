import { expect, test, vi } from 'vitest'
import { mount, DOMWrapper } from '@vue/test-utils'
import {
  createChoiceMatrix,
  TranslationMatrix,
} from '@formivue-design/i18n-editor'
import { compileFormDocuments } from '@formivue-design/formivue-transformer'

const i18n = {
  defaultLocale: 'fr',
  locales: ['fr', 'en', 'es'],
  fallbackLocale: 'en',
}
test('edits named choices through references with literal typed values and protects stale drafts', () => {
  const branches = [
    { $ref: '#/$defs/number' },
    {
      const: '1',
      title: 'Un',
      'x-i18n': { de: { title: 'Eins' }, en: { description: 'Keep' } },
    },
    { type: 'boolean' },
  ]
  const root = {
    $defs: {
      number: { const: 1, title: 'Un', 'x-i18n': { en: { title: 'One' } } },
    },
    oneOf: branches,
  }
  const matrix = createChoiceMatrix('oneOf', branches, {
    i18n,
    model: { root },
  })
  expect(matrix.rows.map((r) => r.value)).toEqual(['1', '"1"'])
  expect(matrix.rows[0].origins.value[2].text).toBe('One')
  matrix.rows[0].draft.setMode('en', 'hide')
  matrix.rows[1].draft.setText('en', 'String')
  expect(() => matrix.apply([...branches].reverse())).toThrow('changed')
  expect(() => matrix.apply(branches.slice(1))).toThrow('changed')
  expect(matrix.apply()).toEqual([
    { $ref: '#/$defs/number', 'x-i18n': { en: { title: '' } } },
    {
      const: '1',
      title: 'Un',
      'x-i18n': {
        de: { title: 'Eins' },
        en: { description: 'Keep', title: 'String' },
      },
    },
    branches[2],
  ])
  expect(root.$defs.number['x-i18n'].en.title).toBe('One')
})
test('matches UI labels to the typed model and restores a standalone label after removing the last annotation', () => {
  const root = {
    type: 'object',
    properties: {
      choice: {
        oneOf: [
          { const: 1, 'x-i18n': { en: { title: 'Number' } } },
          { const: '1', 'x-i18n': { en: { title: 'String' } } },
        ],
      },
    },
  }
  const items = [
    { value: '1', label: 'UI', 'x-i18n': { fr: { label: 'Local' } } },
    { value: 1 },
  ]
  const matrix = createChoiceMatrix('options', items, {
    i18n,
    model: { root, binding: ['choice'] },
  })
  expect(matrix.rows.map((r) => r.origins.value[1].text)).toEqual([
    'String',
    'Number',
  ])
  matrix.rows[0].draft.setMode('fr', 'inherit')
  matrix.rows[1].draft.setText('en', 'Custom')
  expect(matrix.rows[0].origins.value[1].text).toBe('UI')
  const options = matrix.apply()
  const dataSchema = JSON.parse(JSON.stringify(root))
  const ui = JSON.parse(
    JSON.stringify({
      version: 1,
      i18n,
      nodes: [
        {
          id: 'choice',
          key: 'choice',
          component: 'Select',
          kind: 'field',
          bind: '/choice',
          options,
        },
      ],
    }),
  )
  expect(
    compileFormDocuments({ dataSchema, ui }, { locale: 'en' }).schema.properties
      .choice.enum,
  ).toEqual([
    { value: '1', label: 'UI' },
    { value: 1, label: 'Custom' },
  ])
})
test('validates all rows, cancels and applies an atomic nested edit', async () => {
  const items = [
    {
      value: 1,
      label: 'Root',
      children: [{ value: false, label: 'Leaf', custom: true }],
    },
  ]
  const view = mount(TranslationMatrix, {
    attachTo: document.body,
    props: { items, kind: 'options', options: { i18n } },
  })
  const body = new DOMWrapper(document.body)
  const open = async () => {
    await view.get('button').trigger('click')
    return vi.waitFor(() => body.get('[role=dialog]'))
  }
  try {
    const dialog = await open()
    const button = (name: string) =>
      body.findAll('button').find((el) => el.text() === name)!
    await dialog.get('input[lang=en]').setValue('Cancelled')
    await button('Cancel').trigger('click')
    expect(view.emitted('apply')).toBeUndefined()
    const again = await open()
    expect(again.findAll('tbody tr')).toHaveLength(2)
    await again.get('input[lang=fr]').setValue('Racine')
    const search = again.get('input[type=search]')
    await search.setValue('unmatched')
    expect(again.findAll('tbody tr')).toHaveLength(0)
    await search.setValue('FALSE')
    expect(again.findAll('tbody tr')).toHaveLength(1)
    await again.findAll('[data-matrix-jump] button')[1].trigger('click')
    expect(document.activeElement?.getAttribute('lang')).toBe('en')
    const input = again.get('[data-choice-path="/0/children/0"] input[lang=en]')
    await input.setValue('{{invalid}}')
    expect(button('Apply').attributes('disabled')).toBeDefined()
    const { default: axe } = await import('axe-core')
    expect((await axe.run(document.body)).violations.map((v) => v.id)).toEqual(
      [],
    )
    await input.setValue('Child')
    await button('Show all').trigger('click')
    expect(again.findAll('tbody tr')).toHaveLength(2)
    expect(again.get<HTMLInputElement>('input[lang=fr]').element.value).toBe(
      'Racine',
    )
    await button('Apply').trigger('click')
    expect(view.emitted('apply')).toEqual([
      [
        [
          {
            value: 1,
            label: 'Root',
            'x-i18n': { fr: { label: 'Racine' } },
            children: [
              {
                value: false,
                label: 'Leaf',
                custom: true,
                'x-i18n': { en: { label: 'Child' } },
              },
            ],
          },
        ],
      ],
    ])
    expect(items[0]).not.toHaveProperty('x-i18n')
  } finally {
    view.unmount()
  }
})

test('column matrix resolves mapped row titles through references and restores explicit titles', () => {
  const root = {
    type: 'object',
    properties: { list: { type: 'array', items: { $ref: '#/$defs/row' } } },
    $defs: {
      row: {
        type: 'object',
        properties: {
          address: {
            type: 'object',
            properties: {
              city: { type: 'string', 'x-i18n': { en: { title: 'City' } } },
            },
          },
        },
      },
    },
  }
  const leaf = {
    key: 'alias',
    title: 'Local',
    'x-i18n': { fr: { title: 'Ville' } },
    fixed: 'left',
  }
  const items = [
    {
      key: 'alias',
      title: 'Group',
      'x-i18n': { fr: { title: 'Groupe' } },
      children: [leaf],
    },
  ]
  const matrix = createChoiceMatrix('columns', items, {
    i18n,
    model: {
      root,
      rows: { path: ['list'], columns: { alias: ['address', 'city'] } },
    },
  })
  const [group, child] = matrix.rows
  expect(group.origins.value[1]).toMatchObject({
    text: 'Group',
    owner: 'column',
  })
  expect(child.parents).toEqual(['Group'])
  expect(child.origins.value[2]).toMatchObject({
    text: 'City',
    locale: 'en',
    owner: 'model',
    pointer: '/$defs/row/properties/address/properties/city',
  })
  child.draft.setMode('fr', 'inherit')
  expect(child.origins.value[1]).toMatchObject({
    text: 'Local',
    owner: 'column',
  })
  group.draft.setMode('es', 'hide')
  expect(matrix.apply()).toEqual([
    {
      ...items[0],
      'x-i18n': { fr: { title: 'Groupe' }, es: { title: '' } },
      children: [{ key: 'alias', title: 'Local', fixed: 'left' }],
    },
  ])
})
