import { mount, DOMWrapper } from '@vue/test-utils'
import { test, expect, vi } from 'vitest'
import { App } from '../app'

const canvas = {
  componentName: 'Form',
  props: { i18n: { locales: ['fr', 'en'], defaultLocale: 'fr' } },
  children: [
    {
      componentName: 'Field',
      id: 'city',
      props: {
        type: 'string',
        name: 'city',
        title: 'Ville',
        'x-component': 'Input',
        'x-decorator': 'FormItem',
        'x-component-props': { placeholder: 'Précisez la ville' },
        'x-i18n': {
          en: { title: 'City', props: { placeholder: 'Enter a city' } },
        },
      },
    },
    {
      componentName: 'Field',
      id: 'travel',
      props: {
        type: 'string',
        name: 'travel',
        title: 'Transport',
        'x-component': 'Select',
        'x-decorator': 'FormItem',
        enum: [
          { label: 'Train', value: 'T' },
          { label: 'Avion', value: 'A' },
        ],
      },
    },
  ],
}
test.each([
  ['Précisez', '[data-translation-result="/nodes/0"]', 'input[lang=en]'],
  [
    'City',
    '[data-translation-definition="/properties/city"]',
    'input[lang=en]',
  ],
  ['City', '[data-translation-result="/properties/city"]', 'input[lang=en]'],
  [
    'Avion',
    '[data-translation-result="/nodes/1/options/1"]',
    '[data-choice-path="/1"] input[lang=en]',
  ],
])(
  'filters the global report and opens the requested language for %s',
  async (query, target, input) => {
    localStorage.setItem('formivue-vue-schema', JSON.stringify({ canvas }))
    const app = mount(App, { attachTo: document.body })
    const body = new DOMWrapper(document.body)
    try {
      await app.get('[data-translation-manager]').trigger('click')
      await vi.waitFor(() =>
        expect(body.findAll('[data-coverage]')).toHaveLength(2),
      )
      await body.get('[data-coverage=en]').trigger('click')
      await body
        .get('[role=dialog] input[type=search]')
        .setValue(query.toLowerCase().replace('é', 'e'))
      if (query === 'Précisez') {
        const filters = body.findAll('[role=dialog] select')
        await filters[1].setValue('ui')
        await filters[2].setValue('missing')
        expect(body.findAll('[data-translation-result]')).toHaveLength(0)
        await filters[2].setValue('explicit')
        expect(body.findAll('[data-translation-result]')).toHaveLength(1)
      }
      await body.get(target).trigger('click')
      await vi.waitFor(() => expect(body.find(input).exists()).toBe(true), {
        timeout: 3000,
      })
      await vi.waitFor(() =>
        expect(document.activeElement === body.get(input).element).toBe(true),
      )
    } finally {
      app.unmount()
      ;(globalThis as any).engine.unmount()
      localStorage.removeItem('formivue-vue-schema')
      localStorage.removeItem('formivue-document-project')
    }
  },
)

test('offers language configuration for a blank form without creating a project', async () => {
  const app = mount(App, { attachTo: document.body })
  const body = new DOMWrapper(document.body)
  try {
    await app.get('[data-translation-manager]').trigger('click')
    await vi.waitFor(() =>
      expect(body.get('[role=dialog]').text()).toContain('Form languages'),
    )
    expect(body.findAll('[data-coverage]')).toHaveLength(0)
    expect(localStorage.getItem('formivue-document-project')).toBeNull()
  } finally {
    app.unmount()
    ;(globalThis as any).engine.unmount()
    localStorage.removeItem('formivue-vue-schema')
  }
})

test('reports invalid JSON drafts without replacing their content', async () => {
  const key = 'formivue-document-project'
  const files = { ui: '{', dataSchema: '{}', data: '{}' }
  const saved = JSON.stringify({
    version: 1,
    selected: '',
    drafts: { '': { files, renames: [] } },
  })
  localStorage.setItem(key, saved)
  const app = mount(App, { attachTo: document.body })
  const body = new DOMWrapper(document.body)
  try {
    await app.get('[data-translation-manager]').trigger('click')
    await vi.waitFor(() =>
      expect(body.find('[role=dialog] [role=alert]').exists()).toBe(true),
    )
    expect(body.findAll('[data-coverage]')).toHaveLength(0)
    expect(JSON.parse(localStorage.getItem(key)!).drafts[''].files).toEqual(
      files,
    )
  } finally {
    app.unmount()
    ;(globalThis as any).engine.unmount()
    localStorage.removeItem(key)
    localStorage.removeItem('formivue-vue-schema')
  }
})

test('paginates the travel form report and resets the page when filtering', async () => {
  const { createStandardPlayground } = await import('../standard-extensions')
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, {
    attachTo: document.body,
    props: {
      workspace: { advanced: false, charts: false, chartProfile: 'all' },
      advanced: createStandardPlayground(),
    },
  })
  const body = new DOMWrapper(document.body)
  try {
    await app.get('[data-translation-manager]').trigger('click')
    await vi.waitFor(() =>
      expect(
        body
          .findAll('[data-coverage]')
          .map((card) => card.attributes('data-coverage')),
      ).toEqual(['en', 'fr', 'es']),
    )
    const dialog = body.get('[role=dialog]')
    expect(dialog.findAll('[data-translation-result]')).toHaveLength(30)
    await dialog
      .findAll('button')
      .find((button) => button.text() === 'Next')!
      .trigger('click')
    expect(dialog.get('[role=status]').text()).toContain('31–')
    await dialog.get('[data-coverage=fr]').trigger('click')
    expect(dialog.get('[role=status]').text()).toMatch(/^1–/)
  } finally {
    app.unmount()
    ;(globalThis as any).engine.unmount()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo')) localStorage.removeItem(key)
  }
})

test('previews filtered bulk edits, cancels and then imports CSV as one operation', async () => {
  const { parseTranslationCsv, stringifyTranslationCsv } =
    await import('@formivue-design/data-model')
  localStorage.setItem('formivue-vue-schema', JSON.stringify({ canvas }))
  const app = mount(App, { attachTo: document.body })
  const body = new DOMWrapper(document.body)
  const engine = (globalThis as any).engine
  const city = () =>
    engine.getCurrentTree().children[0].props['x-i18n'].en.props.placeholder
  const click = async (label: string) =>
    body
      .findAll('[role=dialog] button')
      .find((button) => button.text() === label)!
      .trigger('click')
  const create = vi.fn(() => 'blob:translations')
  const previous = URL
  class DownloadURL extends previous {
    static createObjectURL = create
    static revokeObjectURL = vi.fn()
  }
  vi.stubGlobal('URL', DownloadURL)
  const download = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(() => {})
  try {
    await app.get('[data-translation-manager]').trigger('click')
    await vi.waitFor(() => body.get('[data-coverage=en]'))
    await body.get('[data-coverage=en]').trigger('click')
    await body.get('[role=dialog] input[type=search]').setValue('placeholder')
    await click('Bulk edit')
    const panel = body.get('[data-translation-batch=edit]')
    expect(panel.findAll('textarea')).toHaveLength(1)
    await panel.get('textarea').setValue('Enter a town')
    await click('Preview')
    expect(body.get('[data-translation-batch=preview]').text()).toContain(
      'Enter a town',
    )
    expect(city()).toBe('Enter a city')
    await click('Cancel')
    expect(city()).toBe('Enter a city')
    await click('Export CSV')
    expect(download).toHaveBeenCalledOnce()
    const file = (create.mock.calls as unknown as [Blob][])[0][0]
    const source = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsText(file)
    })
    const rows = parseTranslationCsv(source)
    expect(rows).toHaveLength(1)
    expect(rows[0].locale).toBe('en')
    rows[0].text = 'Enter a town'
    const load = async (text: string) => {
      const input = body.get('[role=dialog] input[type=file]')
      Object.defineProperty(input.element, 'files', {
        configurable: true,
        value: [
          { arrayBuffer: async () => new TextEncoder().encode(text).buffer },
        ],
      })
      await input.trigger('change')
      await vi.waitFor(() => body.get('[data-translation-batch=preview]'))
    }
    await load(stringifyTranslationCsv([...rows, ...rows]))
    expect(body.get('[data-translation-batch=preview]').text()).toContain(
      'Duplicate target',
    )
    expect(city()).toBe('Enter a city')
    await click('Cancel')
    await load(stringifyTranslationCsv(rows))
    expect(city()).toBe('Enter a city')
    await click('Apply · 1')
    expect(city()).toBe('Enter a town')
    engine.workbench.currentWorkspace.history.undo()
    expect(city()).toBe('Enter a city')
  } finally {
    download.mockRestore()
    vi.unstubAllGlobals()
    app.unmount()
    engine.unmount()
    localStorage.removeItem('formivue-vue-schema')
    localStorage.removeItem('formivue-document-project')
  }
})

test.each([
  ['inherited', 0],
  ['fallback', 1],
  ['hidden', 2],
  ['', 3],
] as const)(
  'opens the workshop example for %s',
  async (state, index) => {
    const { resolveProfile } = await import('../profiles')
    const { loadProfile } = await import('../load-profile')
    const url = location.href
    const params = new URLSearchParams(
      'demo=business&translations=1&bundle=business',
    )
    const profile = resolveProfile(params)
    const { advanced } = await loadProfile(profile)
    history.replaceState(null, '', '?' + params)
    const app = mount(App, {
      attachTo: document.body,
      props: { advanced, workspace: profile.workspace, bundle: profile.bundle },
    })
    const body = new DOMWrapper(document.body)
    const engine = (globalThis as any).engine
    try {
      await app.findAll('.travel-translations button')[index].trigger('click')
      await vi.waitFor(() => body.get('[role=dialog] select'))
      const filters = body.findAll('[role=dialog] select')
      expect((filters[2].element as HTMLSelectElement).value).toBe(state)
      expect((filters[0].element as HTMLSelectElement).value).toBe(
        state === 'inherited' ? 'fr' : 'es',
      )
      const results = body.findAll('[data-translation-result]')
      expect(results.length).toBeGreaterThan(0)
      if (state === 'fallback') {
        expect(results[0].text()).toContain('Train')
        await results[0].trigger('click')
        const cell = '[data-choice-path="/0"] input[lang=es]'
        await vi.waitFor(() => body.get(cell), { timeout: 3000 })
        await body.get(cell).setValue('Tren')
        await body.get(cell).trigger('keydown', { key: 'Enter', ctrlKey: true })
        const rail = () =>
          engine
            .getCurrentTree()
            .find((node: { id: string }) => node.id === 'travel-transport')
            .props.enum[0]
        await vi.waitFor(() => expect(rail()['x-i18n'].es?.label).toBe('Tren'))
        expect(rail().value).toBe('rail')
        engine.workbench.currentWorkspace.history.undo()
        expect(rail()['x-i18n'].es).toBeUndefined()
      }
    } finally {
      app.unmount()
      engine.unmount()
      history.replaceState(null, '', url)
      for (const key of Object.keys(localStorage))
        if (key.includes('business-demo') && key.endsWith('translations'))
          localStorage.removeItem(key)
    }
  },
  20000,
)

test.each([undefined, { locales: ['fr'], defaultLocale: 'fr' }])(
  'keeps monolingual settings unchanged when inspecting translations %j',
  async (i18n) => {
    const plain = {
      ...canvas,
      props: i18n ? { i18n } : {},
      children: canvas.children.slice(1),
    }
    localStorage.setItem(
      'formivue-vue-schema',
      JSON.stringify({ canvas: plain }),
    )
    const app = mount(App, { attachTo: document.body })
    const body = new DOMWrapper(document.body)
    const engine = (globalThis as any).engine
    try {
      const before = engine.getCurrentTree().serialize()
      const saved = localStorage.getItem('formivue-document-project')
      await app.get('[data-translation-manager]').trigger('click')
      await vi.waitFor(() =>
        expect(body.get('[role=dialog]').text()).toContain('Form languages'),
      )
      expect(
        body
          .find(
            '[data-coverage], [data-translation-result], [role=dialog] input[type=file]',
          )
          .exists(),
      ).toBe(false)
      expect(engine.getCurrentTree().serialize()).toEqual(before)
      expect(before.props?.i18n).toEqual(i18n)
      expect(JSON.stringify(before)).not.toContain('x-i18n')
      expect(localStorage.getItem('formivue-document-project')).toBe(saved)
    } finally {
      app.unmount()
      engine.unmount()
      localStorage.removeItem('formivue-vue-schema')
      localStorage.removeItem('formivue-document-project')
    }
  },
)
