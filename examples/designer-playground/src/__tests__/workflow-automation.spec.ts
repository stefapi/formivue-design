import { mount } from '@vue/test-utils'
import { test, expect, vi } from 'vitest'
import quote from '../../public/travel-quote.json'
import { createWorkflow } from '@formivue/workflow'
import { workflowExecutor } from '../service/workflow-automation'
import { App } from '../app'

test('runs a mapped REST response through the actual rule engine in isolated workflow data', async () => {
  const flow = createWorkflow({
    name: 'Calculation',
    version: '2.0',
    steps: [
      { kind: 'connector', ref: 'quote', id: 'load', name: 'Load' },
      { kind: 'rule', ref: 'multiply', id: 'calc', name: 'Calculate' },
      { id: 'review', name: 'Review', role: 'finance' },
    ],
    transitions: [
      { from: null, on: 'submit', to: 'load' },
      { from: 'load', on: 'success', to: 'calc' },
      {
        from: 'calc',
        on: 'success',
        to: 'review',
        when: { field: 'total', operator: 'gt', value: 100 },
      },
    ],
  })
  const transport = vi.fn(async () => new Response('{"quote":{"price":60}}'))
  const execute = workflowExecutor({
    transport,
    connectors: {
      version: '1.0',
      connectors: [
        {
          id: 'quote',
          name: 'Quote',
          url: '/quote',
          method: 'POST',
          parameters: [{ field: 'units', name: 'qty' }],
          output: { kind: 'value', field: 'unitPrice', path: 'quote.price' },
        },
      ],
    },
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'multiply',
          name: 'Total',
          when: { always: true },
          then: [
            {
              action: 'setValue',
              target: 'total',
              value: {
                formula: 'multiply',
                left: { field: 'units' },
                right: { field: 'unitPrice' },
              },
            },
          ],
        },
      ],
    },
  })
  flow.submit('Sam', { units: 2 })
  const result = await flow.runAutomatic({ units: 2 }, execute)
  expect(transport).toHaveBeenCalledWith(
    '/quote',
    expect.objectContaining({ body: '{"qty":2}' }),
  )
  expect(result.values).toMatchObject({ total: 120, unitPrice: 60, units: 2 })
  expect(result.state.current.id).toBe('review')
})
test('links the project connector and rule from the graph and restores results without another request', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const show = HTMLDialogElement.prototype.showModal
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = vi.fn()
  const consent = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => new Response(JSON.stringify(quote)))
  const open = () => mount(App, { attachTo: document.body })
  let app = open()
  const click = async (label: string) => {
    const find = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
  }
  let name = ''
  try {
    await click('Workflow (10)')
    await vi.waitFor(() => expect(app.find('.fv-wf-node').exists()).toBe(true))
    await app.get('.fv-wf-node').trigger('click')
    await click('+ REST connector')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-inspector select').exists()).toBe(true),
    )
    await app.get('.fv-wf-inspector select').setValue('quote')
    expect(
      app.get<HTMLInputElement>('.fv-wf-inspector input').element.value,
    ).toBe('Travel quote')
    await click('+ Business rule')
    await app
      .get('dialog[aria-label=Workflow]')
      .findAll('button')
      .find((b) => b.text() === 'Apply')!
      .trigger('click')
    await app.get('[aria-label="Preview"]').trigger('click')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(app.get('.fv-wf-simulation [role=status]').text()).toContain(
        'Manager',
      ),
    )
    expect(network).toHaveBeenCalledTimes(1)
    expect(app.get<HTMLInputElement>('[id$=".amount"]').element.value).toBe(
      '720',
    )
    expect(app.findAll('.fv-wf-simulation ol li')).toHaveLength(3)
    name = app.get<HTMLInputElement>('.fv-wf-saves input').element.value
    expect(name).toBeTruthy()
    app.unmount()
    app = open()
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves select').exists()).toBe(true),
    )
    await app.get('.fv-wf-saves select').setValue(name)
    await click('Resume')
    await click('Approve')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toContain(
      'Finance',
    )
    expect(network).toHaveBeenCalledTimes(1)
  } finally {
    app.unmount()
    consent.mockRestore()
    network.mockRestore()
    history.replaceState(null, '', url)
    HTMLDialogElement.prototype.showModal = show
    HTMLDialogElement.prototype.close = close
    localStorage.removeItem(
      'formivue-workflow-simulation:standard-business-demo-v8:' + name,
    )
    localStorage.removeItem('formivue-document-project-business-demo-v8')
    localStorage.removeItem('formivue-vue-schema-business-demo-v8')
  }
}, 20000)
