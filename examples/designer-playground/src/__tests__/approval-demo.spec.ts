import { mount } from '@vue/test-utils'
import { App } from '../app'
import { expect, test, vi } from 'vitest'
import { createWorkflow, restoreWorkflow } from '@formivue/workflow'
import { validConnectorDraft } from '@formivue-design/connector-builder'
import { workflowFields } from '../widgets/ConnectorWidget'
import { approvalDemo, playgroundTransport } from '../service/structure-demo'
import { workflowExecutor } from '../service/workflow-automation'

test.each([40, 0])(
  'resumes a mapped order after approval and routes confirmation for total %i',
  async (amount) => {
    const { workflow, connectors } = approvalDemo()
    expect(
      validConnectorDraft(connectors, [
        ...workflowFields(workflow, connectors),
        ...['account', 'amount', 'note'].map((path) => ({ path })),
      ]),
    ).toBe(true)
    const transport = vi.fn(playgroundTransport)
    const execute = workflowExecutor({
      connectors,
      context: { locale: 'fr-FR', internal: 'private' },
      transport,
    })
    const flow = createWorkflow(workflow)
    flow.submit('Ada')
    const { values, state } = await flow.runAutomatic(
      { account: 'A', amount },
      execute,
    )
    expect(state.current?.id).toBe('review')
    const snapshot = JSON.stringify(flow.snapshot())
    expect(snapshot).not.toContain('private')
    const next = restoreWorkflow(JSON.parse(snapshot), workflow)
    next.decide('review', 'approve', { id: 'Sam', roles: ['manager'] })
    const result = await next.runAutomatic(
      { ...values, note: 'edited' },
      execute,
    )
    expect(transport).toHaveBeenCalledTimes(2)
    expect(JSON.parse(String(transport.mock.calls[1][1].body))).toEqual({
      order: values.note,
      requester: 'Ada',
      reviewer: 'Sam',
      locale: 'fr-FR',
      total: amount,
    })
    if (amount) {
      expect(result.state.status).toBe('approved')
      expect(result.values.note).toBe(values.note + ' · Ada → Sam (fr-FR)')
    } else {
      expect(result.state.current?.id).toBe('manual')
      expect(result.values.note).toBe('edited')
      expect(next.snapshot().results).toEqual({ order: values.note })
    }
  },
)
test('unavailable workflow variables take the failure route without sending a request', async () => {
  const { workflow, connectors } = approvalDemo()
  if (workflow.steps[0].kind === 'connector') workflow.steps[0].ref = 'confirm'
  workflow.transitions.push({ from: 'order', on: 'failure', to: 'manual' })
  const transport = vi.fn(playgroundTransport)
  const instance = createWorkflow(workflow)
  instance.submit('Ada')
  const result = await instance.runAutomatic(
    { amount: 1, $steps: { order: { value: 'spoof' } } },
    workflowExecutor({ connectors, transport }),
  )
  expect(result.state.current?.id).toBe('manual')
  expect(transport).not.toHaveBeenCalled()
})

test('runs the local approval demo in preview without contacting a server', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=approval')
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('unexpected network'))
  const open = () => mount(App, { attachTo: document.body })
  let app = open()
  const click = async (label: string) => {
    const find = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
  }
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    await click('Start workflow')
    const status = () => app.get('.fv-wf-simulation [role=status]').text()
    await vi.waitFor(() => expect(status()).toContain('Manager approval'))
    const name = app.get<HTMLInputElement>('.fv-wf-saves input').element.value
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
    await vi.waitFor(() => expect(status()).toContain('Approved'))
    expect(app.get<HTMLInputElement>('#note').element.value).toContain(
      'requester → manager',
    )
    expect(network).not.toHaveBeenCalled()
  } finally {
    app.unmount()
    network.mockRestore()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('approval-demo-')) localStorage.removeItem(key)
  }
})

test('only mapped scalar results and decisions from the active submission reach reactions', async () => {
  const { projectPublication, publishedSources } =
    await import('../service/reaction-publication')
  const { workflow, connectors } = approvalDemo()
  const instance = createWorkflow(workflow)
  expect(
    projectPublication(workflow, connectors, instance.publication),
  ).toEqual({})
  instance.submit('Ada')
  await instance.runAutomatic(
    { account: 'A', amount: 40 },
    workflowExecutor({ connectors, transport: playgroundTransport }),
  )
  const resumed = restoreWorkflow(
    JSON.parse(JSON.stringify(instance.snapshot())),
    workflow,
  )
  const project = () =>
    projectPublication(workflow, connectors, resumed.publication)
  expect(project()).toMatchObject({
    '$context.requester': 'Ada',
    '$context.stepId': 'review',
    '$steps.order.value': instance.snapshot().results.order,
    '$steps.order.status': 'success',
  })
  expect(publishedSources(workflow, connectors)).toContainEqual(
    expect.objectContaining({ scope: 'steps', path: 'order.value' }),
  )
  resumed.decide(
    'review',
    'return',
    { id: 'Sam', roles: ['manager'] },
    'private',
  )
  expect(project()['$steps.review.actor']).toBe('Sam')
  expect(JSON.stringify(project())).not.toContain('private')
  resumed.submit('Ada')
  expect(project()['$steps.review.actor']).toBeUndefined()
  expect(project()['$steps.order.value']).toBeUndefined()
})
