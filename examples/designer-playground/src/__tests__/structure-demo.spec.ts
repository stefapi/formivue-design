import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { useDocumentProject } from '@formivue-design/data-model'
import {
  connectorRequest,
  executeConnector,
  validateConnectorDocument,
} from '@formivue/connectors'
import { App } from '../app'
import { bundles, hasBusinessTools, resolveProfile } from '../profiles'
import { loadProfile } from '../load-profile'
import { orderConnectors, playgroundTransport } from '../service/structure-demo'
import legacy from './fixtures/order-v1.json'

function project() {
  return useDocumentProject({
    applyPreview: vi.fn(),
    extensionValidators: { connectors: validateConnectorDocument },
  })
}

// The pre-tree archive contract at 411c387 has no body or headers. The variant
// contains a renamed field and a deliberately unfinished source draft.
test('imports and re-exports a v1 project without migrating its parameter POST or rewriting draft text', () => {
  const model = project()
  const before = JSON.stringify(legacy)
  const archive = model.readArchive(before)
  model.importArchive(archive)
  expect(JSON.parse(model.exportArchive(archive.canvas))).toEqual(legacy)
  const doc = model.extensions.value!.connectors
  validateConnectorDocument(doc)
  const request = connectorRequest(doc.connectors[0], () => 'ACME-01')
  expect(JSON.parse(String(request.init.body))).toEqual({
    client: 'ACME-01',
    channel: 'web',
  })
  model.choose('Customer API')
  expect(model.files.value!.dataSchema).toBe('{"type":"object","properties":')
  expect(JSON.parse(model.files.value!.data)).toEqual({
    customer_id: 'ACME-01',
    note: 'Standard',
  })
  expect(() =>
    model.readArchive(JSON.stringify({ ...legacy, version: 2 })),
  ).toThrow()
  expect(model.selected.value).toBe('Customer API')
})

test('replays the three archived order formats locally with identical response mapping', async () => {
  const model = project()
  model.importArchive(model.readArchive(JSON.stringify(legacy)))
  model.setExtension('connectors', orderConnectors())
  const archived = model.exportArchive(legacy.canvas)
  const next = project()
  next.importArchive(next.readArchive(archived))
  const doc = next.extensions.value!.connectors
  validateConnectorDocument(doc)
  expect(doc).toEqual(orderConnectors())
  const request = vi.spyOn(globalThis, 'fetch')
  try {
    for (const item of doc.connectors) {
      const value = await executeConnector(
        item,
        (path) => (path === 'account' ? 'ACME-01' : 40),
        playgroundTransport,
      )
      expect(value).toMatchObject({
        kind: 'value',
        value: 'ACME-01 · 40 € · web · priority',
      })
    }
    expect(request).not.toHaveBeenCalled()
  } finally {
    request.mockRestore()
  }
})

test.each(bundles)(
  '%s opens nested test data and exposes only its available editors',
  async (bundle) => {
    const previous = location.href
    const params = new URLSearchParams({ demo: 'structures', bundle })
    const config = resolveProfile(params)
    const { advanced, editor } = await loadProfile(config)
    history.replaceState(null, '', '?' + params)
    const view = mount(App, {
      attachTo: document.body,
      props: { workspace: config.workspace, advanced, bundle },
      global: { plugins: editor ? [editor.codeEditor] : [] },
    })
    try {
      await flushPromises()
      await vi.waitFor(() =>
        expect(view.find('.data-model-source-code').exists()).toBe(true),
      )
      const schema = JSON.parse(
        view.get<HTMLTextAreaElement>('.data-model-source-code').element.value,
      )
      expect(schema.properties.delivery.properties.express.examples).toEqual([
        false,
        true,
      ])
      expect(
        view
          .find('.data-model-source .fv-source-tools [aria-pressed]')
          .exists(),
      ).toBe(bundle === 'full')
      const stored = JSON.parse(
        localStorage.getItem(
          'formivue-document-project-structures-demo-' + bundle,
        )!,
      )
      expect(stored.extensions?.connectors).toEqual(
        hasBusinessTools(bundle) ? orderConnectors() : undefined,
      )
      await view
        .findAll('button')
        .find((b) => b.text() === 'Test data')!
        .trigger('click')
      const data = JSON.parse(
        view.get<HTMLTextAreaElement>('.fv-value-source textarea').element
          .value,
      )
      expect(data.delivery).toEqual({
        city: 'Lyon',
        parcels: [
          { sku: 'A-10', quantity: 2 },
          { sku: 'B-20', quantity: 1 },
        ],
      })
    } finally {
      view.unmount()
      history.replaceState(null, '', previous)
      for (const key of Object.keys(localStorage))
        if (key.endsWith('structures-demo-' + bundle))
          localStorage.removeItem(key)
    }
  },
)

test('the connector panel labels simulated tests and maps the local JSON response for each format', async () => {
  const { ConnectorWorkspace } = await import('../widgets/ConnectorWorkspace')
  const view = mount(ConnectorWorkspace, {
    props: {
      modelValue: orderConnectors(),
      fields: [
        { path: 'account', type: 'string' },
        { path: 'amount', type: 'number' },
        { path: 'note', type: 'string' },
      ],
    },
  })
  try {
    for (const entry of view.findAll('.connector-links button')) {
      await entry.trigger('click')
      expect(view.get('.fv-rest-testbar').text()).toContain('Local simulation')
      expect(view.find('.fv-rest-test').text()).not.toContain(
        'may change server data',
      )
      await view.get('.fv-rest-samples input[type=text]').setValue('ACME-01')
      await view.get('.fv-rest-samples input[type=number]').setValue('40')
      await view.get('.fv-rest-testbar button').trigger('click')
      await flushPromises()
      await view
        .findAll('.fv-rest-test [role=tab]')
        .find((tab) => tab.text() === 'Response')!
        .trigger('click')
      expect(view.get('.fv-rest-test [role=tabpanel]').text()).toContain(
        'ACME-01 · 40 € · web · priority',
      )
    }
  } finally {
    view.unmount()
  }
})
