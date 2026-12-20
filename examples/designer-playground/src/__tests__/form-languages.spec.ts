import { mount, DOMWrapper } from '@vue/test-utils'
import { test, expect, vi } from 'vitest'
import { App } from '../app'
import { loadProfile } from '../load-profile'
import { resolveProfile } from '../profiles'

test.each(['', 'demo=business&bundle=business', 'draft'])(
  'checks for pending edits before saving form languages in %s',
  async (query) => {
    const url = location.href
    const params = new URLSearchParams(query === 'draft' ? '' : query)
    const profile = resolveProfile(params)
    const { advanced } = await loadProfile(profile)
    history.replaceState(null, '', '?' + params)
    const key = 'formivue-document-project'
    const files = { ui: '{', dataSchema: '{}', data: '{}' }
    if (query === 'draft')
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          selected: '',
          drafts: { '': { files, renames: [] } },
        }),
      )
    const app = mount(App, {
      attachTo: document.body,
      props: { advanced, workspace: profile.workspace, bundle: profile.bundle },
    })
    const body = new DOMWrapper(document.body)
    const engine = (globalThis as any).engine
    try {
      const tree = engine.getCurrentTree()
      tree.operation.selection.select(tree.id)
      const selector = 'button[aria-label="Form languages"]'
      await vi.waitFor(() => expect(body.find(selector).exists()).toBe(true))
      await body.get(selector).trigger('click')
      const dialog = '[data-translation-dialog=languages]'
      if (query === 'draft') {
        await vi.waitFor(() =>
          expect(body.find(dialog + ' [role=status]').exists()).toBe(true),
        )
        expect(body.get(dialog).text()).toContain('Base model')
        expect(body.get(dialog).text()).toContain('Apply to preview')
        expect(body.find(dialog + ' input').exists()).toBe(false)
        await body
          .findAll(dialog + ' button')
          .find((button) => button.text() === 'Open data model')!
          .trigger('click')
        expect(engine.workbench.type).toBe('DATAMODEL')
        expect(JSON.parse(localStorage.getItem(key)!).drafts[''].files).toEqual(
          files,
        )
        return
      }
      await vi.waitFor(() =>
        expect(body.find(dialog + ' input').exists()).toBe(true),
      )
      await body.get(dialog + ' input').setValue('it')
      const click = (label: string) =>
        body
          .findAll(dialog + ' button')
          .find((button) => button.text() === label)!
          .trigger('click')
      await click('Add')
      await click('Apply')
      expect(body.find(dialog + ' [role=alert]').exists()).toBe(false)
      expect(tree.props.i18n.locales).toContain('it')
    } finally {
      app.unmount()
      engine.unmount()
      history.replaceState(null, '', url)
      for (const key of Object.keys(localStorage))
        if (key.startsWith('formivue-')) localStorage.removeItem(key)
    }
  },
)
