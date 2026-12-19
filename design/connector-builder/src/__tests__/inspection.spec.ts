import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { ConnectorBuilder } from '../index'
import type {
  ConnectorDocument,
  ConnectorTransport,
} from '@formivue/connectors'

const modelValue: ConnectorDocument = {
  version: '1.0',
  connectors: [
    {
      id: 'one',
      name: 'Trip',
      method: 'POST',
      url: '/trip',
      parameters: [{ name: 'cost', field: 'amount' }],
      headers: [{ name: 'Authorization', secret: true, scheme: 'Bearer' }],
      output: { kind: 'value', field: 'total', path: 'result' },
    },
  ],
}
function setup(transport?: ConnectorTransport) {
  return mount(ConnectorBuilder, {
    props: {
      modelValue,
      fields: [{ path: 'amount', type: 'number' }, { path: 'total' }],
      locale: 'fr',
      transport,
    },
  })
}
test('offers an offline preview without a transport, with keyboard tabs and invalidation on input', async () => {
  const view = setup()
  const sample = view.get('.fv-rest-samples input')
  await sample.setValue(30)
  await view.get('.fv-rest-preview').trigger('click')
  const tabs = view.findAll('[role=tab]')
  expect(tabs.map((tab) => tab.text())).toEqual(['Requête', 'Corps', 'Réponse'])
  expect(view.get('[role=tabpanel]').text()).toContain('Bearer ••••')
  expect(view.text()).toContain('Secrets manquants')
  await tabs[0].trigger('keydown', { key: 'ArrowRight' })
  expect(JSON.parse(view.get('pre').text())).toEqual({ cost: 30 })
  await tabs[2].trigger('click')
  expect(view.get('[role=tabpanel]').text()).toContain('Lancez un test')
  await sample.setValue(45)
  expect(view.find('[role=tabpanel]').exists()).toBe(false)
  view.unmount()
})
test('keeps masked HTTP error details separate from mapping and resets on secret changes', async () => {
  const transport = vi.fn(
    async () =>
      new Response('{"token":"private","reason":"denied"}', { status: 401 }),
  )
  const view = setup(transport)
  await view.get('.fv-rest-samples input').setValue(10)
  const secret = view.get('input[type=password]')
  await secret.setValue('token-test')
  await view.get('.fv-rest-preview').trigger('click')
  expect(transport).not.toHaveBeenCalled()
  await view.get('.fv-rest-testbar button').trigger('click')
  await flushPromises()
  expect(view.get('[role=alert]').text()).toBe('HTTP 401')
  expect(view.get('[role=status]').text()).toMatch(/\d+ ms/)
  expect(view.get('pre').text()).toContain('denied')
  expect(view.text()).not.toMatch(/private|token-test/)
  expect(view.find('.fv-rest-suggestions').exists()).toBe(false)
  await secret.setValue('new-secret')
  expect(view.find('.fv-rest-inspector').exists()).toBe(false)
  view.unmount()
})
test('cancels a pending test and discards late results even when the transport ignores abort', async () => {
  let finish: (v: Response) => void
  const view = setup(
    () =>
      new Promise((r) => {
        finish = r
      }),
  )
  await view.get('.fv-rest-samples input').setValue(10)
  await view.get('input[type=password]').setValue('private')
  const button = view.get('.fv-rest-testbar button')
  await button.trigger('click')
  expect(button.text()).toBe('Annuler le test')
  await button.trigger('click')
  finish!(new Response('{"result":42}'))
  await flushPromises()
  expect(view.find('.fv-rest-inspector').exists()).toBe(false)
  expect(view.find('.fv-rest-test [role=alert]').exists()).toBe(false)
  view.unmount()
})

test('offers only usable response paths and keeps the original response for tab navigation', async () => {
  const transport = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          result: 42,
          token: 'hidden',
          echo: 'Bearer private-test',
          'private-test': 2,
        }),
      ),
  )
  const view = setup(transport)
  await view.get('.fv-rest-samples input').setValue(10)
  await view.get('input[type=password]').setValue('private-test')
  await view.get('.fv-rest-testbar button').trigger('click')
  await flushPromises()
  const tabs = view.findAll('[role=tab]')
  await tabs[0].trigger('click')
  expect(view.get('[role=tabpanel]').text()).toContain('Bearer ••••')
  await tabs[1].trigger('click')
  expect(JSON.parse(view.get('pre').text())).toEqual({ cost: 10 })
  await tabs[2].trigger('click')
  expect(view.get('pre').text()).not.toMatch(/hidden|private-test/)
  expect(
    view.findAll('.fv-rest-suggestions option').map((option) => option.text()),
  ).toEqual(['—', 'result'])
  expect(transport).toHaveBeenCalledTimes(1)
  view.unmount()
})
