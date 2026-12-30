import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('guide shortcuts select editable travel reactions', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, { attachTo: document.body })
  try {
    await flushPromises()
    const buttons = app.findAll('.travel-reactions button')
    expect(buttons).toHaveLength(5)
    for (const [index, button] of buttons.entries()) {
      await button.trigger('click')
      await vi.waitFor(() =>
        expect(app.find('[data-reaction-editor=open]').exists()).toBe(true),
      )
      await flushPromises()
      await app.get('[data-reaction-editor=open]').trigger('click')
      await vi.waitFor(() =>
        expect(
          document.querySelector('.fv-rx-order [aria-pressed=true]')
            ?.textContent,
        ).toContain(
          ['This field', 'office', 'Local offices', 'This field', 'This field'][
            index
          ],
        ),
      )
      await vi.waitFor(() =>
        expect(
          document.querySelector('.fv-rx-footer .fv-rx-primary')?.textContent,
        ).toBe('Save reactions'),
      )
      const cancel = [
        ...document.querySelectorAll<HTMLButtonElement>('.fv-rx-footer button'),
      ].find((b) => b.textContent === 'Cancel')!
      cancel.click()
      await flushPromises()
    }
  } finally {
    app.unmount()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
}, 20000)
