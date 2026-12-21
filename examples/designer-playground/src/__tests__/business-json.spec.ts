import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('business JSON and the three graphical editors commit in both directions without losing concurrent drafts', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const { showModal, close } = HTMLDialogElement.prototype
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = function () {
    this.dispatchEvent(new Event('close'))
  }
  const app = mount(App, { attachTo: document.body })
  const engine = (globalThis as any).engine
  const stored = () =>
    JSON.parse(
      localStorage.getItem('formivue-document-project-business-demo-v8')!,
    ).extensions
  const file = () => app.get<HTMLTextAreaElement>('.business-json textarea')
  const button = (label: string) =>
    app.findAll('button').find((b) => b.text() === label)
  const click = async (label: string) => {
    await vi.waitFor(() => expect(button(label), label).toBeDefined())
    await button(label)!.trigger('click')
  }
  try {
    engine.workbench.setWorkbenchType('JSONTREE')
    const selector = 'select[aria-label="JSON document"]'
    await vi.waitFor(() => expect(app.find(selector).exists()).toBe(true))
    for (const [key, tool] of [
      ['rules', 'Rules (5)'],
      ['connectors', 'Connectors (9)'],
      ['workflow', 'Workflow (10)'],
    ] as const) {
      await app.get(selector).setValue(key)
      const doc = stored()[key]
      const item = (value: any) => (key === 'workflow' ? value : value[key][0])
      await file().setValue('{')
      await click('Apply JSON')
      expect(app.get('.business-json [role=alert]').text()).toContain(
        'Invalid JSON',
      )
      await file().setValue('{}')
      await click('Apply JSON')
      await vi.waitFor(() =>
        expect(app.find('.business-json [role=alert]').exists()).toBe(true),
      )
      expect(stored()[key]).toEqual(doc)
      const invalid = structuredClone(doc)
      if (key === 'workflow')
        invalid.steps.find(
          (s: { kind?: string }) => s.kind === 'connector',
        ).ref = 'missing'
      else invalid[key] = []
      await file().setValue(JSON.stringify(invalid))
      await click('Apply JSON')
      await vi.waitFor(() =>
        expect(app.get('.business-json [role=alert]').text()).toContain(
          'Check fields',
        ),
      )
      expect(stored()[key]).toEqual(doc)
      item(doc).name = 'JSON ' + key
      await file().setValue(JSON.stringify(doc))
      await click('Format')
      expect(file().element.value).toBe(JSON.stringify(doc, null, 2))
      await click('Apply JSON')
      await vi.waitFor(() =>
        expect(
          item(stored()[key]).name,
          app.get('.business-json span').text(),
        ).toBe('JSON ' + key),
      )
      await click(tool)
      const name = () =>
        app
          .findAll<HTMLInputElement>('dialog input')
          .find((input) => input.element.value === 'JSON ' + key)
      await vi.waitFor(() => expect(name(), key).toBeDefined())
      await name()!.setValue('Visual ' + key)
      const apply = app
        .findAll('.' + key + '-dialog button')
        .find((b) => b.text() === 'Apply')!
      expect(apply.attributes('disabled')).toBeUndefined()
      await apply.trigger('click')
      await vi.waitFor(() =>
        expect(item(JSON.parse(file().element.value)).name).toBe(
          'Visual ' + key,
        ),
      )
    }
    await file().setValue('{"unfinished":')
    await app.get(selector).setValue('rules')
    await app.get(selector).setValue('workflow')
    expect(file().element.value).toBe('{"unfinished":')
    await click('Workflow (10)')
    const name = () =>
      app
        .findAll<HTMLInputElement>('dialog input')
        .find((i) => i.element.value === 'Visual workflow')
    await vi.waitFor(() => expect(name()).toBeDefined())
    await name()!.setValue('Concurrent')
    await app
      .findAll('.workflow-dialog button')
      .find((b) => b.text() === 'Apply')!
      .trigger('click')
    expect(app.get('.business-json [role=alert]').text()).toContain(
      'Project changed',
    )
    expect(button('Apply JSON')!.attributes('disabled')).toBeDefined()
    await click('Discard draft')
    expect(JSON.parse(file().element.value).name).toBe('Concurrent')
    expect(stored().ruleBindings.length).toBeGreaterThan(0)
    expect(stored().ruleScenarios).toHaveLength(4)
  } finally {
    app.unmount()
    engine.unmount()
    HTMLDialogElement.prototype.showModal = showModal
    HTMLDialogElement.prototype.close = close
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
}, 15000)
