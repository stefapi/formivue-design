import { expect, test } from 'vitest'
import {
  compileFormDocuments,
  createDocumentContractRegistry,
  createTranslationEditor,
  translationProperties,
  translationPreview,
  type UiDocumentNode,
} from '@formivue-design/formivue-transformer'

const i18n = { defaultLocale: 'fr', locales: ['fr', 'EN-gb'] }
const node: UiDocumentNode = {
  id: 'city',
  key: 'city',
  kind: 'field',
  component: 'Input',
  bind: '/city',
  props: { placeholder: 'Votre ville' },
}
test('the catalog follows the four runtime shapes and rejects arbitrary paths', () => {
  expect(translationProperties('model')).toEqual(['title', 'description'])
  expect(translationProperties('ui')).toEqual([
    'field.title',
    'field.description',
    'props.title',
    'props.description',
    'props.placeholder',
    'props.label',
    'props.aria-label',
    'props.tooltip',
    'props.help',
    'props.text',
  ])
  expect(translationProperties('option')).toEqual(['label'])
  expect(translationProperties('column')).toEqual(['title'])
  for (const property of [
    'value',
    'props.constructor',
    'props.text.extra',
    '__proto__',
  ])
    expect(() =>
      createTranslationEditor(
        { kind: 'ui', node, property: property as never },
        { i18n },
      ),
    ).toThrow('Property cannot be translated')
})

test('local edits preserve siblings, inactive languages, spelling and source literals', () => {
  const original = Object.freeze({
    ...node,
    'x-i18n': {
      es: { field: { title: 'Ciudad' } },
      'EN-GB': Object.freeze({
        field: { title: 'Town' },
        props: Object.freeze({ placeholder: 'Where?', help: 'Help' }),
      }),
    },
  })
  const editor = createTranslationEditor(
    { kind: 'ui', node: original, property: 'props.placeholder' },
    { i18n },
  )
  expect(editor.source).toBe('Votre ville')
  expect(editor.entries).toEqual([
    { locale: 'fr', mode: 'inherit' },
    { locale: 'en-GB', mode: 'override', text: 'Where?' },
  ])
  expect(
    editor.apply({ fr: { mode: 'hide' }, 'en-gb': { mode: 'inherit' } }),
  ).toEqual({
    ...node,
    'x-i18n': {
      fr: { props: { placeholder: '' } },
      es: original['x-i18n'].es,
      'EN-GB': { field: { title: 'Town' }, props: { help: 'Help' } },
    },
  })
  expect(editor.apply({})).toEqual(original)
})

test('model inheritance, explicit empty and UI override survive compilation', () => {
  const city = createTranslationEditor(
    {
      kind: 'model',
      node: { type: 'string', title: 'Ville' },
      property: 'title',
    },
    { i18n },
  ).apply({ 'en-GB': { mode: 'override', text: 'City' } })
  const title = (field: UiDocumentNode) =>
    compileFormDocuments(
      {
        dataSchema: { type: 'object', properties: { city } },
        ui: { version: 1, i18n, nodes: [field] },
      },
      { locale: 'en-GB' },
    ).schema.properties.city.title
  const edit = (field: UiDocumentNode) =>
    createTranslationEditor(
      { kind: 'ui', node: field, property: 'field.title' },
      { i18n },
    )
  const localized = edit(node).apply({
    'en-GB': { mode: 'override', text: 'Town' },
  })
  expect(title(localized)).toBe('Town')
  const hidden = edit(localized).apply({ 'en-GB': { mode: 'hide' } })
  expect(title(hidden)).toBe('')
  const reset = edit(hidden).apply({ 'en-GB': { mode: 'inherit' } })
  expect(reset).toEqual(node)
  expect(title(reset)).toBe('City')
})

test('item edits stay on the owner and never translate its value or child data', () => {
  const item = {
    label: 'Oui',
    value: 'Y',
    children: [{ label: 'A', value: 'A' }],
  }
  const changes = { fr: { mode: 'override', text: 'Oui !' } } as const
  expect(
    createTranslationEditor(
      { kind: 'option', node: item, property: 'label' },
      { i18n },
    ).apply(changes),
  ).toEqual({ ...item, 'x-i18n': { fr: { label: 'Oui !' } } })
  expect(
    createTranslationEditor(
      { kind: 'column', node: { key: 'yes' }, property: 'title' },
      { i18n },
    ).apply(changes),
  ).toEqual({ key: 'yes', 'x-i18n': { fr: { title: 'Oui !' } } })
})

test('protects expressions, non-text, dynamic sources and registered binding slots', () => {
  const contracts = createDocumentContractRegistry([
    {
      name: 'custom',
      components: {
        Status: { kind: 'void', bindings: { text: { types: ['string'] } } },
      },
    },
  ])
  const target = { kind: 'ui', node, property: 'props.text' } as const
  for (const [editor, reason] of [
    [createTranslationEditor(target), 'unconfigured'],
    [
      createTranslationEditor(target, { i18n, controlledBy: 'reaction' }),
      'reaction',
    ],
    [
      createTranslationEditor(
        { ...target, node: { ...node, component: 'Status' } },
        { i18n, contracts },
      ),
      'reserved',
    ],
    [
      createTranslationEditor(
        { ...target, node: { ...node, bindings: { text: { path: '/city' } } } },
        { i18n },
      ),
      'binding',
    ],
    [
      createTranslationEditor(
        { ...target, node: { ...node, props: { text: false } } },
        { i18n },
      ),
      'non-text',
    ],
    [
      createTranslationEditor(
        { ...target, node: { ...node, props: { text: '{{expr}}' } } },
        { i18n },
      ),
      'expression',
    ],
  ] as const) {
    expect(editor.disabledReason).toBe(reason)
    expect(() => editor.apply({ fr: { mode: 'hide' } })).toThrow('read-only')
  }
})

test('invalid batches fail atomically with document pointers', () => {
  const editor = createTranslationEditor(
    { kind: 'ui', node, property: 'props.placeholder' },
    { i18n, path: ['ui', 'nodes', 0] },
  )
  expect(() =>
    editor.apply({
      fr: { mode: 'hide' },
      'en-GB': { mode: 'override', text: '{{x}}' },
    }),
  ).toThrow('/ui/nodes/0/x-i18n/en-GB/props/placeholder')
  expect(() => editor.apply({ fr: { mode: 'override', text: '' } })).toThrow(
    'non-empty',
  )
  expect(() => editor.apply({ es: { mode: 'hide' } })).toThrow('Unknown')
  expect(() =>
    editor.apply({ fr: { mode: 'hide' }, FR: { mode: 'inherit' } }),
  ).toThrow('duplicate')
  expect(() => editor.apply({ bad_tag: { mode: 'hide' } })).toThrow(
    'Invalid locale',
  )
  expect(editor.apply({})).toEqual(node)
})

test('traces UI, composition, reference and language fallback in the same order as compilation', () => {
  const config = {
    locales: ['en-GB', 'en', 'fr', 'es', 'de'],
    defaultLocale: 'de',
    fallbackLocale: 'fr',
  }
  const city = {
    allOf: [{ $ref: '#/$defs/name' }, { 'x-i18n': { en: { title: 'Town' } } }],
  }
  const root = {
    type: 'object',
    properties: { city },
    $defs: {
      name: {
        type: 'string',
        title: 'Source',
        'x-i18n': { en: { title: 'City' }, es: { title: 'Ciudad' } },
      },
    },
  }
  const ui = {
    ...node,
    'x-i18n': {
      fr: { field: { title: 'Ville' } },
      de: { field: { title: '' } },
    },
  }
  const options = { i18n: config, model: { root, binding: ['city'] } }
  const target = { kind: 'ui', property: 'field.title', node: ui } as const
  const preview = translationPreview(target, options)
  const origins = preview()
  expect(origins.map((origin) => origin.text)).toEqual(
    config.locales.map(
      (locale) =>
        compileFormDocuments(
          { dataSchema: root, ui: { version: 1, i18n: config, nodes: [ui] } },
          { locale },
        ).schema.properties.city.title,
    ),
  )
  expect(origins[0]).toMatchObject({
    text: 'Town',
    owner: 'model',
    locale: 'en',
    route: ['allOf'],
    pointer: '/properties/city/allOf/1',
  })
  expect(origins[3]).toMatchObject({
    text: 'Ciudad',
    locale: 'es',
    route: ['allOf', 'reference'],
    pointer: '/$defs/name',
  })
  expect(origins[4]).toMatchObject({ text: '', locale: 'de', owner: 'ui' })
  expect(
    preview([{ locale: 'fr', mode: 'override', text: 'Bourg' }])[4],
  ).toMatchObject({ text: 'Bourg', locale: 'fr', owner: 'ui' })
  expect(preview([])[4]).toMatchObject({
    text: 'Source',
    pointer: '/$defs/name',
  })
  expect(
    translationPreview(
      { ...target, property: 'props.placeholder' },
      options,
    )()[0],
  ).toEqual({ owner: 'ui', text: 'Votre ville' })
})

test('inherits from registered resources and never changes their annotations', () => {
  const url = 'https://example.org/city'
  const remote = {
    type: 'string',
    title: 'Source',
    'x-i18n': { fr: { title: 'Ville' } },
  }
  const root = { $ref: url, 'x-i18n': { fr: { title: 'Commune' } } }
  const options = { i18n, model: { root, resources: { [url]: remote } } }
  const target = { kind: 'model', property: 'title', node: root } as const
  const editor = createTranslationEditor(target, options)
  const preview = translationPreview(target, options)
  expect(preview()[1]).toMatchObject({ text: 'Commune', locale: 'fr' })
  expect(preview([])[1]).toMatchObject({
    text: 'Ville',
    external: url,
    route: ['reference'],
  })
  expect(preview([{ locale: 'fr', mode: 'hide' }])[1].text).toBe('')
  expect(editor.apply({ fr: { mode: 'inherit' } })).toEqual({ $ref: url })
  expect(remote['x-i18n'].fr.title).toBe('Ville')
})

test('keeps reference steps crossed by a nested array binding', () => {
  const root = {
    type: 'object',
    properties: { list: { type: 'array', items: { $ref: '#/$defs/row' } } },
    $defs: {
      row: {
        type: 'object',
        properties: { city: { type: 'string', title: 'City' } },
      },
    },
  }
  const preview = translationPreview(
    { kind: 'ui', property: 'field.title', node },
    { i18n, model: { root, binding: ['list', null, 'city'] } },
  )
  expect(preview()[1]).toMatchObject({
    text: 'City',
    route: ['reference'],
    pointer: '/$defs/row/properties/city',
  })
})
