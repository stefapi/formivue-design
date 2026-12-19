import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { test, vi, expect } from 'vitest'
import type { ConnectorDocument } from '@formivue/connectors'
import { ConnectorBuilder } from '../index'

function setup() {
  const model = ref<ConnectorDocument>({
    version: '1.0',
    connectors: [
      {
        id: 'one',
        name: 'Trip',
        method: 'POST',
        url: '/trip',
        parameters: [{ name: 'q', field: 'city' }],
        output: { kind: 'value', field: 'total', path: 'price' },
      },
    ],
  })
  const transport = vi.fn<
    (url: string, init: RequestInit) => Promise<Response>
  >(async () => new Response('{"price":10}'))
  const valid = vi.fn()
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(ConnectorBuilder, {
          modelValue: model.value,
          fields: [
            { path: 'city', type: 'string' },
            { path: 'photos', type: 'file' },
            { path: 'total', type: 'number' },
          ],
          transport,
          onBodyValidity: valid,
          'onUpdate:modelValue': (doc: ConnectorDocument) => {
            model.value = doc
          },
        }),
    }),
  )
  const item = () => model.value.connectors[0]
  const select = (kind: string) => view.get('.fv-format-select').setValue(kind)
  return { view, transport, valid, item, select }
}

test('retains drafts across formats and blocks malformed templates and unknown fields', async () => {
  const { view, item, valid, select } = setup()
  const mode = (i: number) =>
    view.findAll('.fv-body-modes button')[i].trigger('click')
  const area = () => view.get<HTMLTextAreaElement>('.fv-format-editor textarea')
  await mode(2)
  await view.get('.fv-body-code textarea').setValue('{"x":true}')
  await select('text')
  await area().setValue('City ')
  await view.get('.fv-format-editor select').setValue('city')
  expect(item().body).toEqual({ kind: 'text', template: 'City {{city}}' })
  await select('xml')
  await area().setValue('<trip>')
  expect(valid).toHaveBeenLastCalledWith('one', false)
  expect(view.find('.fv-rest-test').exists()).toBe(false)
  await area().setValue('<trip>{{missing}}</trip>')
  expect(view.get('.fv-format-editor [role=alert]').text()).toContain('missing')
  await area().setValue('<trip>{{city}}</trip>')
  expect(valid).toHaveBeenLastCalledWith('one', true)
  await select('urlencoded')
  expect(item().body).toEqual({
    kind: 'urlencoded',
    parts: [{ kind: 'field', name: 'q', path: 'city' }],
  })
  await select('text')
  expect(area().element.value).toBe('City {{city}}')
  await mode(2)
  expect(
    JSON.parse(
      view.get<HTMLTextAreaElement>('.fv-body-code textarea').element.value,
    ),
  ).toEqual({ x: true })
  await mode(0)
  expect(item().parameters).toEqual([{ name: 'q', field: 'city' }])
  view.unmount()
})

test('keeps test files local, previews metadata and sends multipart only on explicit test', async () => {
  const { view, transport, item, select } = setup()
  await select('multipart')
  await view.findAll('.fv-format-add button')[1].trigger('click')
  const file = new File(['content'], 'trip.pdf', { type: 'application/pdf' })
  const input = view.get('input[type=file]')
  Object.defineProperty(input.element, 'files', { value: [file] })
  await input.trigger('change')
  await view.get('.fv-rest-preview').trigger('click')
  await view.findAll('[role=tab]')[1].trigger('click')
  expect(view.get('pre').text()).toContain('trip.pdf')
  expect(view.get('pre').text()).not.toContain('content')
  expect(transport).not.toHaveBeenCalled()
  expect(JSON.stringify(item())).not.toMatch(/trip.pdf|content/)
  await view.get('.fv-rest-testbar button').trigger('click')
  await flushPromises()
  expect(transport).toHaveBeenCalledTimes(1)
  expect((transport.mock.calls[0][1].body as FormData).get('file')).toBe(file)
  await select('text')
  await select('multipart')
  await view.get('.fv-rest-testbar button').trigger('click')
  expect(transport).toHaveBeenCalledTimes(1)
  view.unmount()
})

test.each(['urlencoded', 'multipart'])(
  'preserves repeated names and local drafts in the %s tree',
  async (kind) => {
    const { view, item, select, valid } = setup()
    const rows = () => view.findAll('.fv-format-editor [role=treeitem]')
    const control = (name: string) =>
      view.get('.fv-format-editor [aria-label="' + name + '"]')
    try {
      await select(kind)
      await rows()[1].trigger('keydown', { key: 'd', ctrlKey: true })
      expect(rows()).toHaveLength(3)
      await control('Source').setValue('literal')
      await control('Value').setValue('second')
      const literal = { kind: 'literal', name: 'q', value: 'second' }
      const field = { kind: 'field', name: 'q', path: 'city' }
      expect(item().body).toEqual({ kind, parts: [field, literal] })
      await rows()[2].trigger('keydown', { key: 'ArrowUp', altKey: true })
      expect(item().body).toEqual({ kind, parts: [literal, field] })
      await control('Name').setValue('')
      expect(control('Name').attributes('aria-invalid')).toBe('true')
      expect(valid).toHaveBeenLastCalledWith('one', false)
      expect(view.find('.fv-rest-test').exists()).toBe(false)
      expect(item().body).toEqual({ kind, parts: [literal, field] })
      await select('xml')
      await select(kind)
      expect(control('Name').attributes('aria-invalid')).toBe('true')
      await control('Name').setValue('q')
      expect(valid).toHaveBeenLastCalledWith('one', true)
      await rows()[2].trigger('contextmenu')
      await view.get('[data-action=remove]').trigger('click')
      expect(item().body).toEqual({ kind, parts: [literal] })
    } finally {
      view.unmount()
    }
  },
)

test('keeps an incomplete file binding local until a compatible upload is selected', async () => {
  const { view, item, select } = setup()
  try {
    await select('urlencoded')
    const source = () => view.get('.fv-format-editor [aria-label="Source"]')
    expect(source().text()).not.toContain('File')
    await select('multipart')
    await source().setValue('file')
    const file = view.get('.fv-format-editor [aria-label="File"]')
    expect(file.attributes('aria-invalid')).toBe('true')
    expect(file.text()).not.toContain('city')
    expect(item().body).toEqual({
      kind: 'multipart',
      parts: [{ kind: 'field', name: 'q', path: 'city' }],
    })
    await file.setValue('photos')
    expect(item().body).toEqual({
      kind: 'multipart',
      parts: [{ kind: 'file', name: 'q', path: 'photos' }],
    })
    expect(view.find('.fv-rest-test').exists()).toBe(true)
  } finally {
    view.unmount()
  }
})
