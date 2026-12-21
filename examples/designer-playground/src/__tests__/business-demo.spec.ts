import { travelInput } from '../service/travel-connectors'
import { playgroundTransport } from '../service/structure-demo'
import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createWorkflow } from '@formivue/workflow'
import { workflowExecutor } from '../service/workflow-automation'
import { App } from '../app'

test('the travel preview deposits a local file and completes the four POSTs after finance approval', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('unexpected network'))
  const app = mount(App, { attachTo: document.body })
  const click = async (label: string) => {
    const find = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
  }
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".amount"]').exists()).toBe(true),
    )
    const file = app.get('form input[type=file]')
    Object.defineProperty(file.element, 'files', {
      value: [new File(['test'], 'proof.txt')],
    })
    await file.trigger('change')
    await click('Run · Submit receipts · Multipart')
    const read = (key: string) =>
      app.get<HTMLInputElement>('[id$=".' + key + '"]').element.value
    await vi.waitFor(() => expect(read('proofReference')).toBe('DOC-1 · 4 B'))
    const amount = app.get('[id$=".amount"]')
    await amount.setValue('720')
    await amount.trigger('blur')
    await app.get('[id$=".reason"]').setValue('Annual meeting')
    await click('Start workflow')
    await click('Approve')
    await click('Approve')
    await vi.waitFor(() =>
      expect(app.get('.fv-wf-simulation [role=status]').text()).toBe(
        'Approved',
      ),
    )
    expect(read('reservation')).toBe('TRV-LYON-720')
    expect(read('ticketNumber')).toBe('TKT-TRV-LYON-720')
    expect(read('ledgerEntry')).toBe('EXP-TRV-LYON-720')
    expect(read('notification')).toContain(
      'Camille Martin · lyon · TKT-TRV-LYON-720',
    )
    expect(network).not.toHaveBeenCalled()
    for (const key of Object.keys(localStorage).filter((key) =>
      key.includes('business-demo-v8'),
    ))
      expect(localStorage.getItem(key)).not.toContain('demo-travel-')
  } finally {
    app.unmount()
    network.mockRestore()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})

test('offers editable POST samples in the designer and routes unavailable seats to the travel desk', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const show = HTMLDialogElement.prototype.showModal
  HTMLDialogElement.prototype.showModal = vi.fn()
  const app = mount(App, { attachTo: document.body })
  try {
    const find = () =>
      app.findAll('button').find((b) => b.text() === 'Connectors (9)')
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
    await vi.waitFor(() =>
      expect(app.findAll('.connector-links button')).toHaveLength(9),
    )
    const entry = app
      .findAll('.connector-links button')
      .find((b) => b.text().includes('Reserve trip'))!
    await entry.trigger('click')
    expect(app.get('.fv-rest-testbar').text()).toContain('Local simulation')
    expect(
      app
        .get('dialog[aria-label=Connectors]')
        .findAll('button')
        .find((b) => b.text() === 'Apply')!
        .attributes('disabled'),
    ).toBeUndefined()
    await app.get('.fv-rest-testbar button').trigger('click')
    await flushPromises()
    await app
      .findAll('.fv-rest-test [role=tab]')
      .find((b) => b.text() === 'Response')!
      .trigger('click')
    expect(app.get('.fv-rest-test [role=tabpanel]').text()).toContain(
      'TRV-MADRID-720',
    )
    const { extensions } = JSON.parse(
      localStorage.getItem('formivue-document-project-business-demo-v8')!,
    )
    const values = { ...travelInput(), amount: 999 }
    const flow = createWorkflow(extensions.workflow)
    flow.submit('Camille', values)
    for (const role of ['manager', 'finance'])
      flow.decide(role, 'approve', { id: role, roles: [role] })
    const transport = vi.fn(playgroundTransport)
    const result = await flow.runAutomatic(
      values,
      workflowExecutor({ ...extensions, transport }),
    )
    expect(result.state.current?.id).toBe('support')
    expect(transport).toHaveBeenCalledTimes(1)
    expect(JSON.parse(String(transport.mock.calls[0][1].body))).toMatchObject({
      trip: {
        services: [{ code: 'hotel' }, { code: 'metro' }],
        contact: 'Alex',
      },
      approval: { requester: 'Camille', reviewers: ['manager', 'finance'] },
      budget: { balance: 639 },
    })
    expect(flow.snapshot().results).toBeUndefined()
  } finally {
    app.unmount()
    HTMLDialogElement.prototype.showModal = show
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})
