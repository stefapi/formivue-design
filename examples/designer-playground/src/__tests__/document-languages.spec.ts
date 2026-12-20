import { readFileSync } from 'node:fs'
import { TreeNode } from '@formivue-design/core'
import {
  parseDocumentProject,
  stringifyDocumentProject,
  useDocumentProject,
} from '@formivue-design/data-model'
import {
  createFormDocument,
  createFormDocumentProject,
  createFormDocumentVariant,
  exportFormDocumentVariant,
  parseFormDocuments,
  renameFormDocumentProperty,
  stringifyFormDocuments,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { loadProfile } from '../load-profile'
import { bundles, resolveProfile } from '../profiles'
import { PreviewWidget } from '../widgets/PreviewWidget'
import { App } from '../app'

function example() {
  const read = (file: string) =>
    readFileSync(
      new URL('../../../multilingual/' + file, import.meta.url),
      'utf8',
    )
  return parseFormDocuments({
    ui: read('ui.json'),
    dataSchema: read('data.schema.json'),
    data: read('data.json'),
  })
}
function archive(base: FormDocuments) {
  const initial = createFormDocumentVariant(
    createFormDocumentProject(base),
    'UK',
  )
  const { project } = renameFormDocumentProperty(initial, 'UK', {
    path: ['city'],
    key: 'town',
  })
  const applied = exportFormDocumentVariant(project, 'UK')
  const canvas = {
    id: 'form',
    componentName: 'Form',
    props: base.ui.i18n ? { i18n: base.ui.i18n } : {},
    children: [],
  }
  const files = stringifyFormDocuments(applied)
  return stringifyDocumentProject(canvas, {
    version: 1,
    project,
    selected: 'UK',
    applied,
    drafts: { UK: { files, renames: project.variants[0].renames } },
    pendingReconciliation: { proposed: base, choices: {} },
  })
}
test.each(bundles)(
  '%s renders the published JSON example from a renamed archive without translating values',
  async (bundle) => {
    const profile = resolveProfile(new URLSearchParams({ bundle }))
    expect(profile.bundle).toBe(bundle)
    const { advanced } = await loadProfile(profile)
    const base = example()
    const saved = archive(base)
    const { state } = parseDocumentProject(saved, { locale: 'en-GB' })
    const source = exportFormDocumentVariant(state.project!, 'UK')
    expect(source).toEqual(state.applied)
    expect(source.ui.nodes[0].bind).toBe('/town')
    const session = createFormDocument(source)
    const view = mount(PreviewWidget, {
      props: {
        tree: new TreeNode({ componentName: 'Form' }),
        document: session,
        materials: advanced?.materials,
        frame: advanced?.previewFrame,
      },
    })
    try {
      await vi.waitFor(() => expect(view.text()).toContain('Train'))
      expect(view.text()).toContain('Ville de destination')
      session.setLocale('en-GB')
      await vi.waitFor(() => expect(view.text()).toContain('Rail'))
      expect(view.text()).toContain('Destination town or city')
      expect(view.get('input#town').attributes('placeholder')).toBe(
        'Enter a city',
      )
      session.setLocale('en-US')
      await vi.waitFor(() => expect(view.text()).toContain('Destination city'))
      session.setLocale('de')
      await vi.waitFor(() => expect(view.text()).toContain('Train'))
      expect(session.exportData()).toEqual({ town: 'Lyon', transport: 'train' })
      expect(session.exportDocuments()).toEqual(state.applied)
      expect(state.project!.base).toEqual(base)
    } finally {
      view.unmount()
      session.dispose()
    }
  },
)

test('reopens and re-exports multilingual and plain v1 projects without adding host settings', () => {
  const plain: FormDocuments = {
    ui: {
      version: 1,
      nodes: [
        {
          id: 'city',
          kind: 'field',
          component: 'Input',
          key: 'city',
          bind: '/city',
          props: { placeholder: 'Votre ville' },
        },
      ],
    },
    dataSchema: {
      type: 'object',
      properties: { city: { type: 'string', title: 'Ville' } },
    },
    data: { city: 'Lyon' },
  }
  for (const base of [plain, example()]) {
    const owner = useDocumentProject({
      documentOptions: { locale: 'en' },
      applyPreview: () => {},
    })
    const saved = archive(base)
    const restored = owner.readArchive(saved)
    owner.importArchive(restored)
    const reopened = owner.exportArchive(restored.canvas)
    expect(JSON.parse(reopened)).toEqual(JSON.parse(saved))
    expect(parseFormDocuments(owner.files.value!)).toEqual(
      restored.state.applied,
    )
    if (base === plain) {
      const session = createFormDocument(restored.state.applied!, {
        locale: 'en',
      })
      try {
        expect(session.schema.properties.town.title).toBe('Ville')
        session.setLocale('fr')
        expect(
          session.schema.properties.town['x-component-props'].placeholder,
        ).toBe('Votre ville')
        expect(JSON.stringify(session.exportDocuments())).not.toContain('i18n')
      } finally {
        session.dispose()
      }
    }
  }
})

test('reports invalid translations in archived variants and UI drafts while preserving unfinished JSON', () => {
  const parsed = JSON.parse(archive(example()))
  parsed.state.drafts.UK.files.ui = '{'
  expect(
    parseDocumentProject(JSON.stringify(parsed)).state.drafts.UK.files.ui,
  ).toBe('{')
  parsed.state.drafts.UK.files.ui = JSON.stringify({
    ...parsed.state.applied.ui,
    i18n: { locales: [] },
  })
  expect(() => parseDocumentProject(JSON.stringify(parsed))).toThrow(
    '/state/drafts/UK/files/ui/i18n/locales',
  )
  const bad = JSON.parse(archive(example()))
  bad.state.project.variants[0].dataSchema.$defs.city['x-i18n'].en.minLength =
    '2'
  expect(() => parseDocumentProject(JSON.stringify(bad))).toThrow(
    '/state/project/variants/0/dataSchema/$defs/city/x-i18n/en/minLength',
  )
})

test('uses the declared language order and default in a restored variant and its test data preview', async () => {
  const base = example()
  base.ui.i18n = {
    locales: ['pt-br', 'de', 'en-GB'],
    defaultLocale: 'de',
    fallbackLocale: 'en-GB',
  }
  base.ui.nodes[0]['x-i18n'] = {
    de: { field: { title: 'Stadt' } },
    'pt-BR': { field: { title: 'Cidade' } },
  }
  const saved = JSON.parse(archive(base)).state
  delete saved.pendingReconciliation
  const key = 'formivue-document-project'
  const previous = localStorage.getItem(key)
  localStorage.setItem(key, JSON.stringify(saved))
  const view = mount(App, { attachTo: document.body })
  const engine = (globalThis as any).engine
  const group = () => view.get('.preview-language')
  try {
    const source = view.get<HTMLSelectElement>('.studio-preview-source select')
    expect(source.element.value).toBe('canvas')
    await source.setValue('variant:UK')
    await vi.waitFor(() =>
      expect(
        group()
          .findAll('button')
          .map((b) => b.attributes('lang')),
      ).toEqual(['pt-BR', 'de', 'en-GB']),
    )
    expect(group().get('[aria-pressed=true]').attributes('lang')).toBe('de')
    expect(view.get('[data-studio-preview]').text()).toContain('Stadt')
    await group().get('[lang=pt-BR]').trigger('click')
    await vi.waitFor(() =>
      expect(view.get('[data-studio-preview]').text()).toContain('Cidade'),
    )
    engine.workbench.setWorkbenchType('DATAMODEL')
    const dataTab = () =>
      view
        .findAll('.data-model-tabs button')
        .find((b) => b.text() === 'Test data')
    await vi.waitFor(() => expect(dataTab()).toBeDefined())
    await dataTab()!.trigger('click')
    await vi.waitFor(() =>
      expect(group().get('[aria-pressed=true]').attributes('lang')).toBe(
        'pt-BR',
      ),
    )
    const field = view.get<HTMLInputElement>('input#town')
    await field.setValue('Porto')
    await group().get('[lang=de]').trigger('click')
    await vi.waitFor(() =>
      expect(view.get('[data-studio-preview]').text()).toContain('Stadt'),
    )
    expect(view.get<HTMLInputElement>('input#town').element.value).toBe('Porto')
    expect(JSON.parse(localStorage.getItem(key)!).project.base.ui).toEqual(
      base.ui,
    )
  } finally {
    view.unmount()
    engine.unmount()
    if (previous === null) localStorage.removeItem(key)
    else localStorage.setItem(key, previous)
  }
})

test('uses a compact picker for longer lists and hides it on single-language and unconfigured forms', async () => {
  const docs = example()
  const locales = ['fr', 'en', 'en-GB', 'es', 'ja', 'ar']
  docs.ui.i18n = { locales, defaultLocale: 'fr' }
  const session = createFormDocument(docs)
  const view = mount(PreviewWidget, {
    props: {
      studioPreview: true,
      tree: new TreeNode({ componentName: 'Form' }),
      document: session,
    },
  })
  const sessions = [session]
  try {
    const select = view.get('.preview-language select')
    expect(select.findAll('option').map((o) => o.attributes('value'))).toEqual(
      locales,
    )
    await select.setValue('en-GB')
    expect(session.locale).toBe('en-GB')
    expect(view.get('[data-studio-preview]').attributes('lang')).toBe('en-GB')
    expect(session.exportDocuments()).toEqual(docs)
    for (const i18n of [{ locales: ['en'], defaultLocale: 'en' }, undefined]) {
      if (i18n) docs.ui.i18n = i18n
      else delete docs.ui.i18n
      const next = createFormDocument(docs)
      sessions.push(next)
      await view.setProps({ document: next })
      expect(view.find('.preview-language').exists()).toBe(false)
    }
  } finally {
    view.unmount()
    sessions.forEach((s) => s.dispose())
  }
})

test('offers only the current canvas languages before a project is applied', async () => {
  const tree = new TreeNode({
    componentName: 'Form',
    props: { i18n: { defaultLocale: 'it', locales: ['it', 'de'] } },
    children: [
      {
        componentName: 'Field',
        props: {
          name: 'city',
          type: 'string',
          'x-component': 'Input',
          'x-decorator': 'FormItem',
          'x-i18n': {
            it: { title: 'Città' },
            de: { title: 'Stadt' },
            en: { title: 'City' },
          },
        },
      },
    ],
  })
  const view = mount(PreviewWidget, {
    props: { studioPreview: true, tree, canvasOptions: { locale: 'es' } },
  })
  try {
    expect(view.text()).toContain('Città')
    expect(
      view.findAll('.preview-language button').map((button) => button.text()),
    ).toEqual(['Italiano', 'Deutsch'])
    await view.get('.preview-language button[lang=de]').trigger('click')
    await vi.waitFor(() => expect(view.text()).toContain('Stadt'))
    expect(tree.props.i18n.defaultLocale).toBe('it')
  } finally {
    view.unmount()
  }
})
