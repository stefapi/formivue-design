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
