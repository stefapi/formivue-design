import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('local offices follow the destination and estimated expenses follow editable rows', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('external request'))
  const app = mount(App, { attachTo: document.body })
  const click = async (label: string) => {
    const button = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(button()).toBeDefined())
    await button()!.trigger('click')
  }
  const options = async (key: string) => {
    await app.get('[id$=".' + key + '"]').trigger('pointerdown')
    await flushPromises()
    return [...document.body.querySelectorAll('[role=option]')]
  }
  const choose = async (option: Element) => {
    option.dispatchEvent(new PointerEvent('pointerdown'))
    option.dispatchEvent(new PointerEvent('pointerup'))
    await flushPromises()
  }
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    const read = () =>
      app.get<HTMLInputElement>('[id$=".expenseTotal"]').element.value
    await vi.waitFor(() => expect(read()).toBe('250'))
    const quantity = app.findAll<HTMLInputElement>(
      'input[aria-label="Quantity"]',
    )[0]
    await quantity.setValue('3')
    await quantity.trigger('blur')
    await vi.waitFor(() => expect(read()).toBe('345'))
    await app.get('[aria-label="Move down"]').trigger('click')
    await flushPromises()
    expect(
      app.findAll<HTMLInputElement>('input[aria-label="Unit price (€)"]')[1]
        .element.value,
    ).toBe('95')
    await app.get('[aria-label="Remove expense"]').trigger('click')
    await vi.waitFor(() => expect(read()).toBe('285'))
    await click('Enable automatic loading · Local offices')
    await vi.waitFor(() => expect(app.text()).toContain('Updated'))
    const lyon = await options('office')
    expect(lyon.map((o) => o.textContent.trim())).toEqual([
      'Part-Dieu',
      'Confluence',
    ])
    await choose(lyon[0])
    await choose((await options('city'))[1])
    await vi.waitFor(() => expect(app.text()).toContain('Updated'))
    expect(app.get('[id$=".office"]').text()).not.toContain('Part-Dieu')
    const madrid = await options('office')
    expect(madrid.map((o) => o.textContent.trim())).toEqual([
      'Atocha',
      'Castellana',
    ])
    await choose(madrid[0])
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-simulation [role=alert]').exists()).toBe(true),
    )
    await app.get('[id$=".contact"]').setValue('Alex')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(app.get('.fv-wf-simulation [role=status]').text()).toContain(
        'Manager',
      ),
    )
    expect(network).not.toHaveBeenCalled()
  } finally {
    app.unmount()
    network.mockRestore()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})
