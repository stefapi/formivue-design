import { createDesigner } from '@formivue-design/core'
import {
  useDocumentPreview,
  useDocumentProject,
} from '@formivue-design/data-model'
import {
  parseFormDocuments,
  materializeFormDocumentVariant,
} from '@formivue-design/formivue-transformer'
import { test, expect } from 'vitest'

function setup(explicitPreviewOnly = false, preserveVariantDataDrafts = false) {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { operation, history } = engine.workbench.ensureWorkspace({
    id: 'translations',
  })
  const tree = operation.tree
  tree.from({
    componentName: 'Form',
    props: { i18n: { locales: ['fr', 'en'], defaultLocale: 'fr' } },
    children: [
      {
        id: 'city',
        componentName: 'Field',
        props: {
          type: 'string',
          name: 'city',
          title: 'Ville',
          'x-component': 'Input',
          'x-i18n': { en: { title: 'City' } },
        },
      },
    ],
  })
  operation.snapshotNow('start')
  const preview = useDocumentPreview({ locale: 'en' })
  const model = useDocumentProject({
    explicitPreviewOnly,
    preserveVariantDataDrafts,
    applyPreview: preview.apply,
    applyTranslationPreview: preview.applyTranslations,
    clearTranslationPreview: preview.clear,
  })
  model.generate(tree)
  const read = () => parseFormDocuments(model.files.value)
  model.apply(read())
  const disconnect = model.connectTranslations(tree)
  const field = () => tree.children[0]
  const translate = (title?: string) =>
    model.commitTranslation(field(), {
      'x-i18n': title ? { en: { field: { title } } } : undefined,
    })
  const title = () => preview.document.value.schema.properties.city.title
  return {
    model,
    tree,
    history,
    preview,
    read,
    field,
    translate,
    title,
    disconnect,
  }
}

test('commits translations atomically, navigates several steps and retains live values', () => {
  const { model, history, preview, read, field, translate, title } = setup()
  const start = history.current
  preview.document.value.form.setValues({ city: 'Lyon' })
  translate('Town')
  expect(history.current).toBe(start + 1)
  expect(title()).toBe('Town')
  expect(read().ui.nodes[0]['x-i18n'].en.field.title).toBe('Town')
  expect(field().props['x-i18n'].en.title).toBe('City')
  const docs = read()
  delete docs.ui.nodes[0]['x-i18n']
  docs.dataSchema.properties.city['x-i18n'] = { en: { title: 'Municipality' } }
  model.edit({
    ...model.files.value,
    ui: JSON.stringify(docs.ui),
    dataSchema: JSON.stringify(docs.dataSchema),
  })
  model.apply(read())
  expect(model.hasDraft.value).toBe(false)
  expect(field().props['x-i18n']).toEqual({ en: { title: 'Municipality' } })
  expect(title()).toBe('Municipality')
  history.undo()
  expect(title()).toBe('Town')
  history.undo()
  expect(title()).toBe('City')
  expect(field().props['x-i18n']).toEqual({ en: { title: 'City' } })
  history.goTo(start + 2)
  expect(title()).toBe('Municipality')
  expect(preview.document.value.exportDocuments().data.city).toBe('Lyon')
  expect(read().ui.nodes[0]['x-i18n']).toBeUndefined()
  history.undo()
  history.redo()
  expect(title()).toBe('Municipality')
  preview.clear()
})

test('blocks a conflicting commit and history navigation without overwriting invalid JSON', () => {
  const { model, history, preview, field, translate, title } = setup()
  translate('Town')
  const current = history.current
  const draft = { ...model.files.value, ui: '{' }
  model.edit(draft)
  expect(() => translate('Place')).toThrow()
  history.undo()
  expect(history.current).toBe(current)
  expect(model.translationError.value).toBe(true)
  expect(model.files.value).toEqual(draft)
  expect(field().props['x-i18n'].en.field.title).toBe('Town')
  expect(title()).toBe('Town')
  model.resetDraft()
  expect(model.translationBlocker.value).toBeUndefined()
  history.undo()
  expect(title()).toBe('City')
  preview.clear()
})

test('shares removals with variants and never revives them on canvas regeneration', () => {
  const { tree, model, translate, preview, read } = setup()
  translate('Town')
  model.addVariant('local', false)
  expect(read().ui.nodes[0]['x-i18n']).toBeDefined()
  translate()
  model.generate(tree)
  expect(
    materializeFormDocumentVariant(model.project.value, 'local').ui.nodes[0][
      'x-i18n'
    ],
  ).toBeUndefined()
  expect(model.project.value.base.ui.nodes[0]['x-i18n']).toBeUndefined()
  preview.clear()
})

test('rejects invalid language settings before changing any surface or history', () => {
  const { model, tree, history, preview, title } = setup()
  const files = model.files.value
  const version = history.current
  expect(() =>
    model.commitTranslation(tree, {
      i18n: { locales: [], defaultLocale: 'fr' },
    }),
  ).toThrow()
  expect(model.files.value).toEqual(files)
  expect(tree.props.i18n.locales).toEqual(['fr', 'en'])
  expect(title()).toBe('City')
  expect(history.current).toBe(version)
  model.commitTranslation(tree, {
    i18n: { locales: ['en', 'fr'], defaultLocale: 'en' },
  })
  expect(JSON.parse(model.files.value.ui).i18n.defaultLocale).toBe('en')
  history.undo()
  expect(tree.props.i18n.defaultLocale).toBe('fr')
  preview.clear()
})

test('keeps variant schema translations local and blocks conflicts in another variant', () => {
  const { model, field, history, preview, read, title, translate } = setup()
  model.addVariant('local', false)
  const docs = read()
  docs.dataSchema.properties.city['x-i18n'] = { en: { title: 'Local' } }
  model.apply(docs)
  expect(title()).toBe('Local')
  expect(field().props['x-i18n'].en.title).toBe('City')
  history.undo()
  expect(title()).toBe('City')
  history.redo()
  expect(title()).toBe('Local')
  const unfinished = { ...model.files.value, dataSchema: '{' }
  model.edit(unfinished)
  model.choose('')
  expect(model.translationBlocker.value).toEqual({
    kind: 'drafts',
    drafts: ['local'],
  })
  expect(() => translate('Town')).toThrow()
  expect(read().ui.nodes[0]['x-i18n']).toBeUndefined()
  model.choose('local')
  expect(model.files.value).toEqual(unfinished)
  preview.clear()
})

test('retains the correct snapshot after undo, branching and redoing', () => {
  const { history, preview, translate, field } = setup()
  translate('A')
  translate('B')
  history.undo()
  translate('C')
  expect(history.allowRedo).toBe(false)
  history.undo()
  expect(field().props['x-i18n'].en.field.title).toBe('A')
  history.redo()
  expect(field().props['x-i18n'].en.field.title).toBe('C')
  preview.clear()
})

test('updates nested options and removes their last annotation from variant exports', () => {
  const { model, field, history, preview, tree, read } = setup()
  const options = [
    {
      label: 'France',
      value: 'fr',
      children: [{ label: 'Paris', value: 'paris' }],
    },
  ]
  field().setProps({ 'x-component-props': { options } })
  model.generate(tree)
  model.addVariant('local', false)
  const items = JSON.parse(JSON.stringify(options))
  items[0].children[0]['x-i18n'] = { en: { label: 'Paris city' } }
  model.commitTranslation(field(), { 'x-component-props': { options: items } })
  expect(read().ui.nodes[0].props.options).toEqual(items)
  const active = read()
  active.ui.nodes[0].props.options = options
  model.apply(active)
  expect(field().props['x-component-props'].options).toEqual(options)
  expect(model.project.value.base.ui.nodes[0].props.options).toEqual(options)
  history.undo()
  expect(field().props['x-component-props'].options).toEqual(items)
  expect(read().ui.nodes[0].props.options).toEqual(items)
  preview.clear()
})

test('keeps the previous preview and the submitted draft if the host rejects publication', () => {
  const { tree, field, history, preview, title, disconnect } = setup()
  disconnect()
  const model = useDocumentProject({
    applyPreview: preview.apply,
    applyTranslationPreview() {
      throw new Error('Preview unavailable')
    },
  })
  model.generate(tree)
  const detach = model.connectTranslations(tree)
  const previous = model.project.value
  const version = history.current
  const docs = parseFormDocuments(model.files.value)
  docs.ui.nodes[0]['x-i18n'] = { en: { field: { title: 'Town' } } }
  const draft = { ...model.files.value, ui: JSON.stringify(docs.ui) }
  model.edit(draft)
  expect(() => model.apply(docs)).toThrow('Preview unavailable')
  expect(model.files.value).toEqual(draft)
  expect(model.project.value).toBe(previous)
  expect(field().props['x-i18n']).toEqual({ en: { title: 'City' } })
  expect(title()).toBe('City')
  expect(history.current).toBe(version)
  detach()
  preview.clear()
})

test('exports a cleared UI annotation without reviving it in an archived variant', () => {
  const { model, tree, preview, translate } = setup()
  translate('Town')
  model.addVariant('local', false)
  translate()
  const { state, canvas } = model.readArchive(
    model.exportArchive(tree.serialize()),
  )
  expect(canvas.children[0].props['x-i18n']).toEqual({ en: { title: 'City' } })
  expect(state.applied.ui.nodes[0]['x-i18n']).toBeUndefined()
  expect(
    materializeFormDocumentVariant(state.project, 'local').ui.nodes[0][
      'x-i18n'
    ],
  ).toBeUndefined()
  preview.clear()
})

test('explicit previews stay on the canvas through translation edits and history', () => {
  const { preview, model, history, translate, read, title, disconnect } =
    setup(true)
  try {
    preview.clear()
    translate('Town')
    expect(preview.document.value).toBeFalsy()
    history.undo()
    expect(preview.document.value).toBeFalsy()
    history.redo()
    expect(preview.document.value).toBeFalsy()
    model.apply(read())
    expect(title()).toBe('Town')
  } finally {
    disconnect()
    preview.clear()
  }
})

test('keeps variant data text through translations and history but protects definition edits', () => {
  const { model, history, translate, preview, disconnect } = setup(true, true)
  try {
    model.addVariant('Paris', false)
    const data = '{ "city" : "Paris" }'
    model.edit({ ...model.files.value, data })
    model.choose('')
    const draft = () =>
      model.previewSources.value
        .find((source) => source.id === 'draft:Paris')!
        .read()
    expect(model.translationBlocker.value).toBeUndefined()
    translate('Town')
    expect(draft().ui.nodes[0]['x-i18n'].en.field.title).toBe('Town')
    history.undo()
    expect(draft().ui.nodes[0]['x-i18n']).toBeUndefined()
    history.redo()
    expect(draft().ui.nodes[0]['x-i18n'].en.field.title).toBe('Town')
    model.choose('Paris')
    expect(model.files.value.data).toBe(data)
    model.edit({ ...model.files.value, ui: '{' })
    model.choose('')
    expect(() => translate('Place')).toThrow()
    model.choose('Paris')
    expect(model.files.value.ui).toBe('{')
  } finally {
    disconnect()
    preview.clear()
  }
})
