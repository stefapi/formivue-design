import { test, expect, vi } from 'vitest'
import { createForm } from '@formivue/core'
import { createDesigner } from '@formivue-design/core'
import {
  transformToTreeNode,
  transformToSchema,
} from '@formivue-design/formivue-transformer'
import { useDocumentProject } from '@formivue-design/data-model'
import {
  validateConnectorDocument,
  type ConnectorDocument,
  type RestConnector,
} from '@formivue/connectors'
import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import { formConnectors } from '../service/form-connectors'
import { PreviewToolsKey } from '../service/preview-tools'
import { ConnectorActions } from '../widgets/ConnectorActions'
import { PreviewWidget } from '../widgets/PreviewWidget'
import { simulationSession } from '../service/rule-simulation'

const connector: RestConnector = {
  id: 'cities',
  name: 'Cities',
  method: 'GET',
  url: '/cities',
  parameters: [{ name: 'country', field: 'country' }],
  output: {
    kind: 'options',
    field: 'city',
    path: 'cities',
    label: 'name',
    value: 'id',
  },
}

test('round-trips an archive and loads choice options through the scoped simulation transport', async () => {
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          layout: {
            type: 'void',
            'x-component': 'FormLayout',
            properties: {
              country: { type: 'string', 'x-component': 'Input' },
              city: { type: 'string', 'x-component': 'Select' },
            },
          },
        },
      },
    }),
  )
  const original = JSON.stringify(transformToSchema(tree))
  const model = useDocumentProject({
    extensionValidators: { connectors: validateConnectorDocument },
    applyPreview: vi.fn(),
  })
  model.setExtension('connectors', { version: '1.0', connectors: [connector] })
  const archive = model.readArchive(model.exportArchive(tree.serialize()))
  const document = archive.state.extensions.connectors as ConnectorDocument
  const simulation = simulationSession({ country: 'FR', city: 'lyon' }, [
    {
      method: 'GET',
      url: '/cities?country=FR',
      status: 200,
      body: { cities: [{ id: 'lyon', name: 'Lyon' }] },
    },
  ])
  const network = vi.spyOn(globalThis, 'fetch')
  const view = mount(PreviewWidget, {
    props: { tree, simulation },
    global: {
      provide: {
        [PreviewToolsKey as symbol]: (form, http) =>
          h(ConnectorActions, { form, transport: http.fetch, document }),
      },
    },
  })
  try {
    await flushPromises()
    expect(view.text()).not.toContain('Lyon')
    await view
      .findAll('button')
      .find((button) => button.text().includes('Cities'))
      .trigger('click')
    await flushPromises()
    expect(view.get('[role=combobox]').text()).toBe('Lyon')
    expect(network).not.toHaveBeenCalled()
    expect(JSON.stringify(transformToSchema(tree))).toBe(original)
  } finally {
    view.unmount()
    network.mockRestore()
  }
})
test('ignores stale requests, preserves manual input and restores previous choices on disposal', async () => {
  const form = createForm()
  const country = form.createField({ name: 'country', value: 'FR' })
  const city = form.createField({
    name: 'city',
    dataSource: [{ label: 'Old', value: 1 }],
  })
  const pending: Array<(response: Response) => void> = []
  const session = formConnectors(
    form,
    () => new Promise<Response>((resolve) => pending.push(resolve)),
  )
  const send = (data: unknown) =>
    pending.shift()(new Response(JSON.stringify(data)))
  const scalar: RestConnector = {
    ...connector,
    output: { kind: 'value', field: 'city', path: 'id' },
  }
  const first = session.run(scalar)
  const next = session.run(scalar)
  send({ id: 'stale' })
  send({ id: 'new' })
  expect(await first).toBe(false)
  expect(await next).toBe(true)
  expect(city.value).toBe('new')
  const third = session.run(scalar)
  city.setValue('edited')
  send({ id: 'other' })
  expect(await third).toBe(false)
  const fourth = session.run(connector)
  country.setValue('ES')
  send({ cities: [] })
  expect(await fourth).toBe(false)
  const fifth = session.run(connector)
  send({ cities: [{ name: 'Madrid', id: 2 }] })
  expect(await fifth).toBe(true)
  expect(city.dataSource[0].label).toBe('Madrid')
  session.dispose()
  expect(city.dataSource[0].label).toBe('Old')
})

test('configures a connector through the toolbar and runs it explicitly in standard preview', async () => {
  const { App } = await import('../app')
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: { title: { type: 'string', 'x-component': 'Input' } },
      },
    }),
  )
  const storage = 'formivue-document-project'
  const canvas = 'formivue-vue-schema'
  localStorage.setItem(canvas, JSON.stringify({ canvas: tree.serialize() }))
  const show = HTMLDialogElement.prototype.showModal
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = vi.fn()
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify({ title: 'Loaded' })))
  const mountApp = () => mount(App, { attachTo: document.body })
  let app = mountApp()
  async function click(label: string) {
    const find = () =>
      app.findAll('button').find((button) => button.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find().trigger('click')
  }
  try {
    await click('Connectors (0)')
    await click('Add connector')
    const get = (name: string) =>
      app
        .findAll('.fv-rest-editor label')
        .find((l) => l.element.firstChild.textContent === name)
        .get('input,select')
    await get('URL').setValue('/example')
    await app.get('[aria-label="Target field"]').trigger('click')
    await app.get('[role=option][data-path="title"]').trigger('click')
    await get('JSON path (blank for root)').setValue('title')
    await app
      .get('dialog[aria-label=Connectors]')
      .findAll('button')
      .find((b) => b.text() === 'Apply')
      .trigger('click')
    expect(
      JSON.parse(localStorage.getItem(storage)).extensions.connectors
        .connectors[0].url,
    ).toBe('/example')
    app.unmount()
    app = mountApp()
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() => expect(app.find('form input').exists()).toBe(true))
    expect(network).not.toHaveBeenCalled()
    await click('Run · API 1')
    await vi.waitFor(() =>
      expect(app.get<HTMLInputElement>('form input').element.value).toBe(
        'Loaded',
      ),
    )
    expect(network).toHaveBeenCalledTimes(1)
  } finally {
    app.unmount()
    network.mockRestore()
    localStorage.removeItem(storage)
    localStorage.removeItem(canvas)
    HTMLDialogElement.prototype.showModal = show
    HTMLDialogElement.prototype.close = close
  }
})

test('advanced mentions map the active query and prefix through the simulated project connector', async () => {
  const { SuggestionSourcesKey } = await import('../service/suggestions')
  const { AdvancedMaterials, AdvancedPreviewFrame } =
    await import('@formivue-design/shadcn-advanced-runtime')
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({
    id: 'comments',
  }).operation
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          note: {
            type: 'string',
            'x-component': 'Mentions',
            'x-component-props': {
              remote: true,
              connector: 'people',
              debounce: 0,
              prefixes: ['@'],
            },
          },
        },
      },
    }),
  )
  const doc: ConnectorDocument = {
    version: '1.0',
    connectors: [
      {
        id: 'people',
        name: 'People',
        method: 'GET',
        url: '/people',
        parameters: [
          { name: 'q', field: 'note' },
          { name: 'prefix', value: '$prefix' },
        ],
        output: {
          kind: 'options',
          field: 'note',
          path: '',
          label: 'name',
          value: 'id',
        },
      },
    ],
  }
  const simulation = simulationSession({}, [
    {
      method: 'GET',
      url: '/people?q=ali&prefix=%40',
      status: 200,
      body: [{ name: 'Alice Martin', id: 'alice' }],
    },
  ])
  const network = vi.spyOn(globalThis, 'fetch')
  const view = mount(PreviewWidget, {
    props: {
      tree,
      simulation,
      materials: AdvancedMaterials,
      frame: AdvancedPreviewFrame,
    },
    global: { provide: { [SuggestionSourcesKey as symbol]: () => doc } },
  })
  try {
    const input = view.get<HTMLTextAreaElement>('textarea')
    await input.setValue('Merci @ali')
    await vi.waitFor(() =>
      expect(view.get('[role=option]').text()).toContain('Alice Martin'),
    )
    await view.get('[role=option]').trigger('click')
    expect(input.element.value).toBe('Merci @alice ')
    expect(network).not.toHaveBeenCalled()
  } finally {
    view.unmount()
    designer.unmount()
    network.mockRestore()
  }
})

test('suggestion sources reject stale parent values and never overwrite free text', async () => {
  const { previewSuggestions } = await import('../service/suggestions')
  const form = createForm()
  const country = form.createField({ name: 'country', value: 'FR' })
  const city = form.createField({ name: 'city', value: 'Free text' })
  const request = {
    query: 'evry',
    prefix: '',
    field: 'city',
    connector: 'cities',
    signal: new AbortController().signal,
  }
  const load = previewSuggestions(
    () => ({ version: '1.0', connectors: [connector] }),
    () => form,
    async () =>
      new Response(
        JSON.stringify({
          cities: [
            { name: 'Évry', id: 1 },
            { name: 'Lyon', id: 2 },
          ],
        }),
      ),
  )
  const first = load(request)
  country.setValue('ES')
  await expect(first).rejects.toThrow('Stale suggestions')
  country.setValue('FR')
  expect(await load(request)).toEqual([{ label: 'Évry', value: 1 }])
  expect(city.value).toBe('Free text')
})

test('filters connector drafts, focuses the editor and keeps hidden mappings intact', async () => {
  const { ConnectorWorkspace } = await import('../widgets/ConnectorWorkspace')
  const original: ConnectorDocument = {
    version: '1.0',
    connectors: [connector],
  }
  const view = mount(ConnectorWorkspace, {
    attachTo: document.body,
    props: {
      modelValue: original,
      fields: [
        { path: 'city', label: 'Destination', options: true },
        { path: 'country', label: 'Pays', options: false },
      ],
      'onUpdate:modelValue': (modelValue: ConnectorDocument) =>
        view.setProps({ modelValue }),
    },
  })
  const network = vi.spyOn(globalThis, 'fetch')
  const name = () => view.get<HTMLInputElement>('.fv-rest-request input')
  const search = () => view.get<HTMLInputElement>('input[type=search]')
  try {
    await name().setValue('Cités')
    await view.get('.connector-add').trigger('click')
    await flushPromises()
    expect(view.findAll('fieldset')).toHaveLength(1)
    expect(name().element).toBe(document.activeElement)
    expect(view.find('[role=alert]').exists()).toBe(true)
    await search().setValue('cites')
    expect(view.findAll('.connector-links button')).toHaveLength(1)
    await search().trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(name().element.value).toBe('Cités')
    expect(name().element).toBe(document.activeElement)
    expect(view.get('.fv-rest-binding').text()).toContain('cities → city')
    await view.get('.connector-issue').trigger('click')
    expect(search().element.value).toBe('')
    await view.get('.fv-rest-request button').trigger('click')
    expect(view.props('modelValue').connectors).toEqual([
      { ...connector, name: 'Cités' },
    ])
    expect(connector.name).toBe('Cities')
    await search().setValue('destination')
    expect(view.findAll('.connector-links button')).toHaveLength(1)
    await search().setValue('absent')
    expect(view.find('.connector-links [role=status]').exists()).toBe(true)
    await search().trigger('keydown', { key: 'Escape' })
    expect(search().element.value).toBe('')
    await view.get('.fv-rest-request button').trigger('click')
    await view.get('.connector-example').trigger('click')
    expect(view.props('modelValue').connectors[0]).toMatchObject({
      url: '/formivue-cities.json',
      output: connector.output,
    })
    await view.get('.fv-rest-parameters > button').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(
      view.get('.fv-rest-param input').element,
    )
    expect(network).not.toHaveBeenCalled()
  } finally {
    view.unmount()
    network.mockRestore()
  }
})

test('preview tests use current fields and session headers without applying the response', async () => {
  const form = createForm()
  form.createField({ name: 'country', value: 'ES' })
  const city = form.createField({ name: 'city', value: 'paris' })
  const transport = vi.fn(async () => new Response('{"city":"madrid"}'))
  const view = mount(ConnectorActions, {
    props: {
      form,
      transport,
      document: {
        version: '1.0',
        connectors: [
          {
            ...connector,
            headers: [{ name: 'X-API-Key', secret: true }],
            output: { kind: 'value', field: 'city', path: 'city' },
          },
        ],
      },
    },
  })
  try {
    await view.get('input[type=password]').setValue('example-only')
    await view.get('.fv-rest-testbar button').trigger('click')
    await flushPromises()
    expect(view.get('pre').text()).toContain('madrid')
    expect(city.value).toBe('paris')
    expect(transport).toHaveBeenCalledWith(
      '/cities?country=ES',
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-API-Key': 'example-only' }),
      }),
    )
    await view.get('button').trigger('click')
    await flushPromises()
    expect(city.value).toBe('madrid')
    transport.mockResolvedValueOnce(new Response('oops', { status: 403 }))
    await view.get('.fv-rest-testbar button').trigger('click')
    await flushPromises()
    expect(view.get('[role=alert]').text()).toBe('HTTP 403')
    expect(view.find('pre').exists()).toBe(false)
  } finally {
    view.unmount()
    form.onUnmount()
  }
})

test('ignores a custom POST response after a row changes in place', async () => {
  const form = createForm()
  form.createArrayField({ name: 'rows', value: [{ amount: 10 }] })
  const target = form.createField({ name: 'total', value: 0 })
  let finish: (response: Response) => void
  const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve
      }),
  )
  const session = formConnectors(form, send)
  try {
    const pending = session.run({
      ...connector,
      method: 'POST',
      parameters: [],
      body: { kind: 'json', value: { kind: 'field', path: 'rows' } },
      output: { kind: 'value', field: 'total', path: 'result' },
    })
    expect(send.mock.calls[0][1].body).toBe('[{"amount":10}]')
    form.setValuesIn('rows.0.amount', 20)
    finish!(new Response('{"result":10}'))
    expect(await pending).toBe(false)
    expect(target.value).toBe(0)
  } finally {
    session.dispose()
    form.onUnmount()
  }
})

test('POST reads the current ArrayField order and relative values after moves and deletions', async () => {
  const form = createForm()
  const rows = form.createArrayField({
    name: 'lines',
    value: [
      { id: 'a', qty: 1 },
      { id: 'b', qty: 2 },
      { id: 'c', qty: 3 },
    ],
  })
  const target = form.createField({ name: 'response', value: 0 })
  const sent: unknown[] = []
  const session = formConnectors(form, async (_url, init) => {
    sent.push(JSON.parse(String(init.body)))
    return new Response('{"count":2}')
  })
  try {
    await rows.move(2, 0)
    await rows.remove(1)
    await session.run({
      ...connector,
      method: 'POST',
      parameters: [],
      output: { kind: 'value', field: 'response', path: 'count' },
      body: {
        kind: 'json',
        value: {
          kind: 'map',
          source: { kind: 'field', path: 'lines' },
          template: {
            kind: 'object',
            properties: {
              sku: { kind: 'row', path: 'id' },
              total: {
                kind: 'formula',
                op: 'multiply',
                left: { kind: 'row', path: 'qty' },
                right: { kind: 'literal', value: 10 },
              },
            },
          },
        },
      },
    })
    expect(sent).toEqual([
      [
        { sku: 'c', total: 30 },
        { sku: 'b', total: 20 },
      ],
    ])
    expect(target.value).toBe(2)
  } finally {
    session.dispose()
    form.onUnmount()
  }
})

test('restricted remote reaction loads mapped options only after enabling preview and follows the field condition', async () => {
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          country: { type: 'string', 'x-component': 'Input' },
          city: {
            type: 'string',
            'x-component': 'Select',
            'x-declarative-reactions': {
              version: 1,
              entries: [
                {
                  request: { connector: 'cities', mode: 'auto', debounceMs: 0 },
                  reaction: {
                    dependencies: [],
                    fulfill: [],
                    when: {
                      kind: 'not',
                      value: {
                        kind: 'empty',
                        value: { kind: 'ref', scope: 'field', path: 'country' },
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    }),
  )
  const document: ConnectorDocument = {
    version: '1.0',
    connectors: [connector],
  }
  const send = vi.fn(async (url: string) =>
    Response.json({
      cities: [{ id: 'choice', name: url.endsWith('FR') ? 'Lyon' : 'Madrid' }],
    }),
  )
  let form: ReturnType<typeof createForm>
  const view = mount(PreviewWidget, {
    props: { tree },
    global: {
      provide: {
        [PreviewToolsKey as symbol]: (current: typeof form) => {
          form = current
          return h(ConnectorActions, { form, transport: send, document })
        },
      },
    },
  })
  try {
    await flushPromises()
    expect(send).not.toHaveBeenCalled()
    const action = () =>
      view.findAll('button').find((b) => b.text().includes('Cities'))!
    await action().trigger('click')
    expect(send).not.toHaveBeenCalled()
    form!.setValuesIn('country', 'FR')
    await flushPromises()
    expect(send.mock.calls[0][0]).toBe('/cities?country=FR')
    expect(form!.query('city').get('dataSource')).toEqual([
      { value: 'choice', label: 'Lyon' },
    ])
    form!.setValuesIn('country', 'ES')
    await flushPromises()
    expect(form!.query('city').get('dataSource')).toEqual([
      { value: 'choice', label: 'Madrid' },
    ])
    await action().trigger('click')
    form!.setValuesIn('country', 'FR')
    await flushPromises()
    expect(send).toHaveBeenCalledTimes(2)
  } finally {
    view.unmount()
  }
})

test('manual reaction builds a custom POST body from the latest inputs and cancels on nested edits', async () => {
  const { Schema } = await import('@formivue/json-schema')
  const form = createForm({ values: { items: [{ qty: 2 }] } })
  const target = form.createField(
    new Schema({
      name: 'receipt',
      'x-declarative-reactions': {
        version: 1,
        entries: [
          {
            request: { connector: 'submit', mode: 'manual', debounceMs: 0 },
            reaction: { dependencies: [], fulfill: [] },
          },
        ],
      },
    }).toFieldProps(),
  )
  const document: ConnectorDocument = {
    version: '1.0',
    connectors: [
      {
        id: 'submit',
        name: 'Submit',
        method: 'POST',
        url: '/submit',
        parameters: [],
        body: {
          kind: 'json',
          value: {
            kind: 'object',
            properties: { lines: { kind: 'field', path: 'items' } },
          },
        },
        output: { kind: 'value', field: 'receipt', path: 'data.receipt' },
      },
    ],
  }
  const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () => Response.json({ data: { receipt: 'ok' } }),
  )
  const view = mount(ConnectorActions, {
    props: { form, document, transport: send },
  })
  try {
    expect(send).not.toHaveBeenCalled()
    await view.get('button').trigger('click')
    form.setValuesIn('items.0.qty', 4)
    await flushPromises()
    expect(send.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(target.value).toBeUndefined()
    expect(send).toHaveBeenCalledTimes(1)
    await view.get('button').trigger('click')
    await flushPromises()
    expect(JSON.parse(String(send.mock.calls[1][1].body))).toEqual({
      lines: [{ qty: 4 }],
    })
    expect(target.value).toBe('ok')
  } finally {
    view.unmount()
  }
})

test('scoped POST waits for host publication and cancels when it is cleared', async () => {
  const { Schema, setReactionContext } = await import('@formivue/json-schema')
  const form = createForm({ values: { $steps: { review: { actor: 'fake' } } } })
  const target = form.createField(
    new Schema({
      name: 'receipt',
      'x-declarative-reactions': {
        version: 1,
        entries: [
          {
            request: { connector: 'submit', mode: 'manual', debounceMs: 0 },
            reaction: { dependencies: [], fulfill: [] },
          },
        ],
      },
    }).toFieldProps(),
  )
  const document: ConnectorDocument = {
    version: '1.0',
    connectors: [
      {
        id: 'submit',
        name: 'Submit',
        method: 'POST',
        url: '/submit',
        parameters: [],
        body: {
          kind: 'json',
          value: {
            kind: 'object',
            properties: {
              actor: { kind: 'field', path: '$steps.review.actor' },
            },
          },
        },
        output: { kind: 'value', field: 'receipt', path: 'data.receipt' },
      },
    ],
  }
  const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () => Response.json({ data: { receipt: 'ok' } }),
  )
  const view = mount(ConnectorActions, {
    props: { form, document, transport: send },
  })
  try {
    expect(view.get('button').attributes('disabled')).toBeDefined()
    setReactionContext(form, { '$steps.review.actor': 'Sam' })
    await flushPromises()
    expect(send).not.toHaveBeenCalled()
    await view.get('button').trigger('click')
    setReactionContext(form)
    await flushPromises()
    expect(JSON.parse(String(send.mock.calls[0][1].body))).toEqual({
      actor: 'Sam',
    })
    expect(send.mock.calls[0][1].signal.aborted).toBe(true)
    expect(target.value).toBeUndefined()
  } finally {
    view.unmount()
  }
})

test('preview waits for a button click, cancels and retries a serialized connector action', async () => {
  const { createActionRegistry } = await import('@formivue/actions')
  const { PreviewConnectorsKey } = await import('../service/preview-tools')
  const { SuggestionSourcesKey } = await import('../service/suggestions')
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'form' }).operation
  const schema = {
    type: 'object',
    properties: {
      city: { type: 'string', 'x-component': 'Input' },
      load: {
        type: 'void',
        'x-component': 'Button',
        'x-actions': {
          version: 1 as const,
          events: {
            click: [
              {
                type: 'connector.run' as const,
                id: 'load',
                connector: 'cities',
              },
            ],
          },
        },
      },
    },
  }
  tree.from(transformToTreeNode({ schema }))
  const serialized = JSON.parse(JSON.stringify(transformToSchema(tree)))
  tree.from(transformToTreeNode(serialized))
  const document: ConnectorDocument = {
    version: '1.0',
    connectors: [
      {
        ...connector,
        parameters: [],
        output: { kind: 'value', field: 'city', path: 'city' },
      },
    ],
  }
  const calls: { signal: AbortSignal; finish: (value: Response) => void }[] = []
  const view = mount(PreviewWidget, {
    props: { tree },
    global: {
      provide: {
        [SuggestionSourcesKey as symbol]: () => document,
        [PreviewConnectorsKey as symbol]: (form, doc) => {
          const registry = createActionRegistry()
          const session = formConnectors(
            form,
            (_, init) =>
              new Promise((resolve) =>
                calls.push({ signal: init.signal, finish: resolve }),
              ),
          )
          session.register(registry, doc)
          return { session, registry }
        },
      },
    },
  })
  try {
    await flushPromises()
    expect(calls).toHaveLength(0)
    await view.get('[data-action-button]').trigger('click')
    await flushPromises()
    expect(calls).toHaveLength(1)
    await view.get('[data-action-cancel-request]').trigger('click')
    await flushPromises()
    expect(calls[0].signal.aborted).toBe(true)
    await view.get('[data-action-button]').trigger('click')
    await flushPromises()
    calls[1].finish(Response.json({ city: 'Lyon' }))
    calls[0].finish(Response.json({ city: 'Paris' }))
    await flushPromises()
    expect(view.get('input').element.value).toBe('Lyon')
    expect(view.find('[data-action-cancel-request]').exists()).toBe(false)
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('a pending manual request can be cancelled even if the transport never settles', async () => {
  const form = createForm()
  form.createField({ name: 'country', value: 'FR' })
  form.createField({ name: 'city' })
  let signal: AbortSignal
  const view = mount(ConnectorActions, {
    props: {
      form,
      document: { version: '1.0', connectors: [connector] },
      transport: (_, init) => {
        signal = init.signal
        return new Promise(() => {})
      },
    },
  })
  try {
    const button = () =>
      view.findAll('button').find((b) => b.text().includes('Cities'))
    await button().trigger('click')
    expect(signal.aborted).toBe(false)
    await button().trigger('click')
    await flushPromises()
    expect(signal.aborted).toBe(true)
    expect(view.text()).toContain('Cancelled')
  } finally {
    view.unmount()
    form.onUnmount()
  }
})
