import { createDesigner } from '@formivue-design/core'
import {
  parseTranslationCsv,
  stringifyTranslationCsv,
  translationRows,
  TranslationCsvError,
  useDocumentProject,
  useDocumentPreview,
} from '@formivue-design/data-model'
import { parseFormDocuments } from '@formivue-design/formivue-transformer'
import { expect, test } from 'vitest'

function setup() {
  const { operation, history } = createDesigner({
    rootComponentName: 'Form',
  }).workbench.ensureWorkspace({ id: 'batch' })
  const tree = operation.tree
  tree.from({
    componentName: 'Form',
    props: {
      i18n: {
        locales: ['fr', 'en', 'es'],
        defaultLocale: 'fr',
        fallbackLocale: 'en',
      },
    },
    children: [
      {
        componentName: 'Field',
        id: 'city',
        props: {
          name: 'city',
          title: 'Ville',
          type: 'string',
          'x-component': 'Input',
          'x-component-props': { placeholder: 'Ville, pays' },
          'x-i18n': { en: { title: 'City' }, de: { title: 'Stadt' } },
        },
      },
      {
        componentName: 'Field',
        id: 'type',
        props: {
          name: 'type',
          title: 'Transport',
          type: 'string',
          'x-component': 'Select',
          enum: [
            { label: 'Train', value: 'train' },
            { label: 'Car', value: 'car' },
          ],
        },
      },
    ],
  })
  operation.snapshotNow('start')
  const preview = useDocumentPreview({ locale: 'en' })
  const model = useDocumentProject({
    applyPreview: preview.apply,
    applyTranslationPreview: preview.applyTranslations,
    translationReactionWrites: (node) =>
      new Set(node.id === 'type' ? ['title'] : []),
  })
  model.generate(tree)
  const read = () => parseFormDocuments(model.files.value)
  model.apply(read())
  model.connectTranslations(tree)
  const all = () =>
    translationRows(model.translationReport(tree).records, model.selected.value)
  const rows = all().filter((row) => row.locale === 'en')
  const title = rows.find((row) => row.kind === 'model')!
  const hint = rows.find((row) => row.property === 'props.placeholder')!
  const choice = rows.find((row) => row.kind === 'option')!
  return { tree, history, preview, model, read, all, rows, title, hint, choice }
}

test('round-trips CSV with multilingual text, spreadsheet prefixes, quotes and line breaks', () => {
  const { preview, rows } = setup()
  const values = [
    'Été, "été"\r\n東京\n2',
    ' =1+1',
    "'=literal",
    '@user',
    '+33',
    "'hello",
    '-1',
    '\t=2',
  ]
  const data = values.map((text) => ({ ...rows[0], text }))
  const csv = stringifyTranslationCsv(data)
  expect(csv.startsWith('\uFEFF')).toBe(true)
  expect(csv).toContain('"\' =1+1"')
  expect(parseTranslationCsv(csv)).toEqual(data)
  const [header] = csv.split('\r\n')
  expect(
    parseTranslationCsv(
      [header.replaceAll(',', ';'), Object.values(rows[0]).join(';')].join(
        '\n',
      ),
    ),
  ).toEqual([rows[0]])
  for (const bad of [
    '',
    'wrong,header',
    '"bad',
    header,
    header + '\nx,y',
    header + '\n"oops"x',
  ])
    expect(() => parseTranslationCsv(bad)).toThrow(TranslationCsvError)
  preview.clear()
})

test('reviews direct and inherited effects, commits a frozen batch and undoes all changes together', () => {
  const { tree, history, preview, model, read, all, title, hint, choice } =
    setup()
  const before = read()
  const start = history.current
  const batch = model.beginTranslationBatch()
  expect(
    batch.review(parseTranslationCsv(stringifyTranslationCsv(all()))).count,
  ).toBe(0)
  title.text = 'Town'
  hint.text = 'Town, "country"\nOptional'
  choice.action = 'hide'
  const result = batch.review([title, hint, choice])
  expect(result.issues).toEqual([])
  expect(result.count).toBe(3)
  expect(result.changes).toContainEqual(
    expect.objectContaining({
      direct: false,
      after: expect.objectContaining({
        locale: 'es',
        property: 'field.title',
        origin: expect.objectContaining({ text: 'Town' }),
      }),
    }),
  )
  expect(history.current).toBe(start)
  expect(read()).toEqual(before)
  title.text = 'Changed after preview'
  result.apply()
  expect(() => result.apply()).toThrow()
  expect(history.current).toBe(start + 1)
  expect(tree.children[0].props['x-i18n'].en).toEqual({
    title: 'Town',
    props: { placeholder: hint.text },
  })
  expect(tree.children[1].props.enum[0]['x-i18n'].en.label).toBe('')
  expect(read().ui.nodes[1].options[0].value).toBe('train')
  expect(preview.document.value.schema.properties.city.title).toBe('Town')
  expect(read().dataSchema.properties.city['x-i18n'].de.title).toBe('Stadt')
  history.undo()
  expect(read()).toEqual(before)
  expect(preview.document.value.schema.properties.city.title).toBe('City')
  history.redo()
  expect(preview.document.value.schema.properties.city.title).toBe('Town')
  preview.clear()
})

test('rejects duplicate, stale, protected, unknown and malformed rows without a partial commit', () => {
  const { tree, history, preview, model, read, rows, title, hint, choice } =
    setup()
  const before = read()
  const start = history.current
  const locked = rows.find(
    (row) => row.pointer === '/nodes/1' && row.property === 'field.title',
  )!
  const result = model
    .beginTranslationBatch()
    .review([
      { ...hint, text: 'Town' },
      hint,
      { ...choice, identity: 'other' },
      { ...title, current: 'Old' },
      { ...locked, text: 'Mode' },
      { ...title, locale: 'xx' },
      { ...hint, locale: 'fr', variant: 'elsewhere' },
      { ...hint, locale: 'es', state: 'missing', text: '{{code}}' },
    ])
  expect(result.issues.map((i) => i.code)).toEqual([
    'duplicate',
    'missing',
    'stale',
    'protected',
    'missing',
    'variant',
    'invalid',
  ])
  expect(result.issues[0].row).toBe(3)
  expect(result.count).toBe(0)
  expect(() => result.apply()).toThrow()
  expect(read()).toEqual(before)
  expect(history.current).toBe(start)
  expect(tree.children[0].props['x-i18n'].en.props).toBeUndefined()
  preview.clear()
})

test('checks drafts and canvas identity again after review and isolates variant model edits', () => {
  const { tree, model, preview, read, all, title } = setup()
  title.text = 'Town'
  const review = model.beginTranslationBatch().review([title])
  model.edit({ ...model.files.value, ui: '{' })
  expect(() => review.apply()).toThrow()
  expect(model.files.value.ui).toBe('{')
  model.resetDraft()
  tree.children[0].setProps({ title: 'Other' })
  expect(() => review.apply()).toThrow()
  tree.children[0].setProps({ title: 'Ville' })
  model.addVariant('local', false)
  expect(model.beginTranslationBatch().review([title]).issues[0].code).toBe(
    'variant',
  )
  const target = all().find(
    (row) => row.kind === 'model' && row.locale === 'en',
  )!
  const removal = model
    .beginTranslationBatch()
    .review([{ ...target, action: 'inherit' }])
  removal.apply()
  expect(read().dataSchema.properties.city['x-i18n'].en).toBeUndefined()
  expect(tree.children[0].props['x-i18n'].en.title).toBe('City')
  model.choose('')
  expect(read().dataSchema.properties.city['x-i18n'].en.title).toBe('City')
  preview.clear()
})

test('rolls back earlier writes if a later canvas mutation is vetoed', () => {
  const { tree, history, preview, model, read, hint, choice } = setup()
  const initial = read()
  const start = history.current
  const batch = model.beginTranslationBatch().review([
    { ...hint, text: 'City and country' },
    { ...choice, text: 'Rail' },
  ])
  const operation = tree.operation
  const dispatch = operation.dispatch.bind(operation)
  operation.dispatch = (event, callback) =>
    event.type === 'update:node:props' &&
    event.data?.target === tree.children[1]
      ? undefined
      : dispatch(event, callback)
  expect(() => batch.apply()).toThrow()
  expect(history.current).toBe(start)
  expect(history.locking).toBe(false)
  expect(tree.children[0].props['x-i18n'].en.props).toBeUndefined()
  expect(read()).toEqual(initial)
  expect(preview.document.value.exportDocuments()).toEqual(initial)
  preview.clear()
})

test('keeps duplicate labels tied to typed keys and rejects an export after a reorder', () => {
  const { tree, model, preview, all, read } = setup()
  const field = tree.children[0]
  const columns = [
    {
      title: 'Region',
      children: [
        { key: 'a', title: 'Code' },
        { key: 'b', title: 'Code' },
      ],
    },
  ]
  field.setProps({ 'x-component-props': { columns } })
  model.generate(tree)
  const rows = all().filter(
    (row) => row.kind === 'column' && row.locale === 'fr',
  )
  expect(rows).toHaveLength(3)
  const batch = model.beginTranslationBatch().review(
    rows.map((row, i) => ({
      ...row,
      text: ['Région', 'Premier', 'Second'][i],
    })),
  )
  expect(batch.count).toBe(3)
  batch.apply()
  const translated = read().ui.nodes[0].props.columns[0]
  expect(translated.children.map((child) => child['x-i18n'].fr.title)).toEqual([
    'Premier',
    'Second',
  ])
  const en = all().filter((row) => row.kind === 'column' && row.locale === 'en')
  const updated = JSON.parse(JSON.stringify(field.props['x-component-props']))
  updated.columns[0].children.reverse()
  field.setProps({ 'x-component-props': updated })
  model.generate(tree)
  const stale = model
    .beginTranslationBatch()
    .review([{ ...en[1], text: 'First' }])
  expect(stale.issues[0].code).toBe('missing')
  expect(stale.count).toBe(0)
  preview.clear()
})

test('reopens a translated variant and reimports its CSV without changes', () => {
  const { model, tree, all, read, preview } = setup()
  model.addVariant('local', false)
  const en = all().filter((row) => row.locale === 'en')
  model
    .beginTranslationBatch()
    .review([
      { ...en.find((row) => row.kind === 'model')!, text: 'Town' },
      {
        ...en.find((row) => row.property === 'props.placeholder')!,
        action: 'hide',
      },
      { ...en.find((row) => row.kind === 'option')!, text: 'Rail' },
    ])
    .apply()
  const csv = stringifyTranslationCsv(all())
  const saved = model.exportArchive(tree.serialize())
  const restored = setup()
  const archive = restored.model.readArchive(saved)
  restored.tree.from(archive.canvas)
  restored.model.importArchive(archive, restored.tree)
  restored.model.restorePreview()
  expect(restored.model.selected.value).toBe('local')
  expect(restored.read()).toEqual(read())
  expect(restored.read().dataSchema.properties.city['x-i18n']).toMatchObject({
    en: { title: 'Town' },
    de: { title: 'Stadt' },
  })
  expect(restored.all()).toEqual(all())
  const review = restored.model
    .beginTranslationBatch()
    .review(parseTranslationCsv(csv))
  expect(review.issues).toEqual([])
  expect(review.count).toBe(0)
  restored.model.choose('')
  expect(restored.read().dataSchema.properties.city['x-i18n'].en.title).toBe(
    'City',
  )
  restored.preview.clear()
  preview.clear()
})
