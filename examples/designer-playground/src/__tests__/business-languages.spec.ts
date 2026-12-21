import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('switches travel form languages without resetting edits, expenses or the designer', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, { attachTo: document.body })
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".employee"]').exists()).toBe(true),
    )
    const employee = app.get<HTMLInputElement>('[id$=".employee"]')
    await employee.setValue('Nora Martin')
    const quantity = app.get<HTMLInputElement>('input[aria-label="Quantity"]')
    await quantity.setValue('3')
    await quantity.trigger('blur')
    const read = () =>
      app.get<HTMLInputElement>('[id$=".expenseTotal"]').element.value
    await vi.waitFor(() => expect(read()).toBe('345'))
    const preview = () => app.get('[data-studio-preview]')
    expect(preview().find('.preview-language').exists()).toBe(true)
    await preview().get('.preview-language [lang=fr]').trigger('click')
    await flushPromises()
    expect(preview().text()).toContain('Voyageur')
    expect(preview().text()).toContain('01 · Mission')
    expect(preview().text()).toContain('Quantité')
    expect(preview().find('[aria-label="Quantité"]').exists()).toBe(true)
    expect(preview().find('[aria-label="Supprimer la dépense"]').exists()).toBe(
      true,
    )
    expect(
      preview().get('.preview-language [lang=fr]').attributes('aria-pressed'),
    ).toBe('true')
    expect(preview().text()).toContain('Hôtel')
    expect(app.get('[id$=".reason"]').attributes('placeholder')).toContain(
      'mission',
    )
    await preview().get('.preview-language [lang=es]').trigger('click')
    await flushPromises()
    expect(preview().text()).toContain('Viajero')
    expect(preview().text()).toContain('Tren')
    expect(preview().text()).toContain('Cantidad')
    expect(read()).toBe('345')
    expect(app.get('[id$=".employee"]').element).toBe(employee.element)
    expect(employee.element.value).toBe('Nora Martin')
    expect(app.find('[aria-label="Exit preview"]').exists()).toBe(true)

    // Reopen the preview from an applied model, including a custom translation.
    const workbench = (globalThis as any).engine.workbench
    workbench.setWorkbenchType('JSONTREE')
    const selector = 'select[aria-label="JSON document"]'
    await vi.waitFor(() => expect(app.find(selector).exists()).toBe(true))
    await app.get(selector).setValue('dataSchema')
    const editor = app.get<HTMLTextAreaElement>('.project-files textarea')
    const schema = JSON.parse(editor.element.value)
    schema.properties.employee['x-i18n'].fr.title = 'Collaborateur'
    await editor.setValue(JSON.stringify(schema))
    await app
      .findAll('button')
      .find((button) => button.text() === 'Apply to preview')!
      .trigger('click')
    workbench.setWorkbenchType('PREVIEW')
    await vi.waitFor(() => expect(preview().text()).toContain('Viajero'))
    await preview().get('.preview-language [lang=fr]').trigger('click')
    await vi.waitFor(() => expect(preview().text()).toContain('Collaborateur'))
  } finally {
    app.unmount()
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
    history.replaceState(null, '', url)
  }
})
