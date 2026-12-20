import { mount, flushPromises } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { ActionBuilder } from '../index'
test('simulates a valid draft offline, replays, masks and never publishes it', async () => {
  const view = mount(ActionBuilder, {
    props: {
      locale: 'fr',
      fields: [{ path: 'amount', label: 'Prix', type: 'number' }],
      document: {
        version: 1,
        events: {
          click: [
            {
              id: 'update',
              type: 'field.setValue',
              field: 'amount',
              value: { kind: 'literal', value: 245 },
            },
          ],
        },
      },
    },
  })
  try {
    await view.get('[data-actions-simulation]').trigger('click')
    const source = view.get('textarea')
    await source.setValue('{"values":{"amount":10}}')
    const run = async () => {
      await view.get('[data-action-run]').trigger('click')
      await flushPromises()
    }
    await run()
    expect(view.text()).toContain('Succès')
    expect(view.text()).not.toContain('245')
    await view.get('input[type=checkbox]').setValue(true)
    await run()
    expect(view.text()).toContain('10 → 245')
    await view.get('[data-action-replay]').trigger('click')
    await flushPromises()
    expect(view.text()).toContain('10 → 245')
    await source.setValue('{"values":{},"values":{}}')
    await run()
    expect(view.find('[role=alert]').exists()).toBe(true)
    expect(
      view.get('[data-action-replay]').attributes('disabled'),
    ).toBeDefined()
    await view.get('[data-actions-visual]').trigger('click')
    await view.get('[data-actions-simulation]').trigger('click')
    expect(view.get('textarea').element.value).toBe('{"values":{},"values":{}}')
    expect(view.emitted('apply')).toBeUndefined()
  } finally {
    view.unmount()
  }
})
