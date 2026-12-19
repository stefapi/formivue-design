import { mount, flushPromises } from '@vue/test-utils'
import { h, ref, defineComponent } from 'vue'
import { expect, test, vi } from 'vitest'
import type { ConnectorDocument } from '@formivue/connectors'
import { ConnectorBuilder, validConnectorDraft } from '../index'
test('edits an independent data source, query binding and response mapping', async () => {
  const model = ref<ConnectorDocument>({ version: '1.0', connectors: [] })
  const fields = [
    { path: 'city', options: true },
    { path: 'country', options: false },
  ]
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(ConnectorBuilder, {
          fields,
          locale: 'fr',
          modelValue: model.value,
          'onUpdate:modelValue': (doc: ConnectorDocument) => {
            model.value = doc
          },
        }),
    }),
  )
  const click = (name: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === name)
      .trigger('click')
  const get = (name: string) =>
    view
      .findAll('label')
      .find((l) => l.element.firstChild.textContent === name)
      .get('input,select')
  await click('Ajouter un connecteur')
  expect(validConnectorDraft(model.value, fields)).toBe(false)
  await get('URL').setValue('/api/cities')
  await click('Ajouter un paramètre')
  await get('Paramètre').setValue('country')
  await get('Source').setValue('field')
  await view.get('[aria-label="Champ du formulaire"]').trigger('click')
  await view.get('[data-path="country"][role=option]').trigger('click')
  await get('Résultat').setValue('options')
  await view.get('[aria-label="Champ cible"]').trigger('click')
  expect(view.find('[data-path="country"][role=option]').exists()).toBe(false)
  await view.get('[data-path="city"][role=option]').trigger('click')
  await get('Chemin du libellé').setValue('name')
  await get('Chemin de la valeur').setValue('id')
  expect(validConnectorDraft(model.value, fields)).toBe(true)
  expect(model.value.connectors[0]).toMatchObject({
    parameters: [{ name: 'country', field: 'country' }],
    output: { kind: 'options', field: 'city', label: 'name', value: 'id' },
  })
  await click('Supprimer')
  expect(model.value.connectors).toHaveLength(0)
  view.unmount()
})

test('tests before mapping, offers nested JSON paths and emits only the binding', async () => {
  const model = ref<ConnectorDocument>({
    version: '1.0',
    connectors: [
      {
        id: 'one',
        name: 'Cities',
        method: 'GET',
        url: '/cities',
        parameters: [{ name: 'limit', field: 'limit' }],
        output: { kind: 'value', field: '', path: '' },
      },
    ],
  })
  const transport = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          data: { items: [{ code: 1, info: { name: 'Lyon' } }], count: 1 },
          echo: 'private-test',
        }),
      ),
  )
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(ConnectorBuilder, {
          modelValue: model.value,
          fields: [
            { path: 'city', options: true },
            { path: 'limit', type: 'number', options: false },
          ],
          transport,
          'onUpdate:modelValue': (doc: ConnectorDocument) => {
            model.value = doc
          },
        }),
    }),
  )
  const run = async () => {
    await view.get('.fv-rest-testbar button').trigger('click')
    await flushPromises()
  }
  try {
    await view.get('.fv-rest-presets button').trigger('click')
    await run()
    expect(transport).not.toHaveBeenCalled()
    await view.get('input[type=password]').setValue('private-test')
    await view.get('.fv-rest-samples input').setValue('2')
    await run()
    expect(transport).toHaveBeenCalledWith(
      '/cities?limit=2',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer private-test',
        }),
      }),
    )
    expect(view.get('pre').text()).toContain('Lyon')
    expect(view.get('pre').text()).not.toContain('private-test')
    const choose = async (i: number, text: string) => {
      const select = view.findAll('.fv-rest-suggestions select')[i]
      const option = select.findAll('option').find((o) => o.text() === text)!
      await select.setValue(option.attributes('value'))
    }
    await choose(1, 'data.items')
    await choose(2, 'info.name')
    await view.get('[aria-label="Target field"]').trigger('click')
    await view.get('[role=option][data-path=city]').trigger('click')
    expect(model.value.connectors[0].output).toEqual({
      kind: 'options',
      field: 'city',
      path: 'data.items',
      label: 'info.name',
      value: 'code',
    })
    expect(view.get('[role=status]').text()).toContain('HTTP 200')
    await choose(0, 'data.count')
    expect(model.value.connectors[0].output).toEqual({
      kind: 'value',
      field: 'city',
      path: 'data.count',
    })
    expect(JSON.stringify(model.value)).not.toMatch(/private-test|Lyon/)
    expect(transport).toHaveBeenCalledTimes(1)
    await view.get('.fv-rest-request > label input').setValue('/other')
    expect(view.find('pre').exists()).toBe(false)
    expect(
      view.get<HTMLInputElement>('input[type=password]').element.value,
    ).toBe('')
  } finally {
    view.unmount()
  }
})

test('checks custom body bindings and sends typed test values from a restored definition', async () => {
  const modelValue: ConnectorDocument = {
    version: '1.0',
    connectors: [
      {
        id: 'one',
        name: 'Trip',
        method: 'POST',
        url: '/trip',
        parameters: [],
        body: {
          kind: 'json',
          value: {
            kind: 'object',
            properties: {
              amount: { kind: 'field', path: 'price' },
              expenses: { kind: 'field', path: 'rows' },
            },
          },
        },
        output: { kind: 'value', field: 'total', path: 'result' },
      },
    ],
  }
  const fields = [
    { path: 'price', type: 'number' as const },
    { path: 'total' },
    { path: 'rows', type: 'array' as const },
  ]
  expect(validConnectorDraft(modelValue, fields.slice(0, 2))).toBe(false)
  expect(validConnectorDraft(modelValue, fields)).toBe(true)
  const transport = vi.fn(async () => new Response('{"result":50}'))
  const view = mount(ConnectorBuilder, {
    props: {
      modelValue: JSON.parse(JSON.stringify(modelValue)),
      fields,
      transport,
    },
  })
  try {
    const inputs = view.findAll('.fv-rest-samples input')
    await inputs[0].setValue('50')
    await inputs[1].setValue('[{"qty":2}]')
    await view.get('.fv-rest-testbar button').trigger('click')
    await flushPromises()
    expect(transport).toHaveBeenCalledWith(
      '/trip',
      expect.objectContaining({ body: '{"amount":50,"expenses":[{"qty":2}]}' }),
    )
  } finally {
    view.unmount()
  }
})
