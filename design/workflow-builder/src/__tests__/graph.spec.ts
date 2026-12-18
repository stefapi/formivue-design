import { mount, flushPromises } from '@vue/test-utils'
import { h, defineComponent, ref } from 'vue'
import { expect, test } from 'vitest'
import type { WorkflowDocument } from '@formivue/workflow'
import {
  WorkflowBuilder,
  WorkflowSimulation,
  createWorkflowDocument,
} from '../index'

test('draws a conditional loop, edits its bound and runs it in visit order', async () => {
  const doc = ref<WorkflowDocument>(createWorkflowDocument())
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(WorkflowBuilder, {
          modelValue: doc.value,
          fields: [{ path: 'amount', type: 'number' }],
          'onUpdate:modelValue': (next: WorkflowDocument) => (doc.value = next),
        }),
    }),
  )
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  await click('Edit as graph')
  await click('Add approval')
  expect(view.findAll('.fv-wf-map svg g > g')).toHaveLength(2)
  const nodes = () => view.findAll('.fv-wf-node')
  await nodes()[2].trigger('click')
  await click('Connect to…')
  await nodes()[1].trigger('click')
  const link = () => view.get('.fv-wf-link')
  await link().findAll('select')[2].setValue('amount')
  await link().findAll('select')[3].setValue('gte')
  await link().get('input[type=number]').setValue('500')
  const limit = () => link().findAll('input[type=number]')[1]
  await limit().setValue('')
  expect(view.find('[role=alert]').exists()).toBe(true)
  expect(view.find('.fv-wf-simulation').exists()).toBe(false)
  await limit().setValue('1')
  const saved = JSON.parse(
    view.get<HTMLTextAreaElement>('[aria-label="workflow.json"]').element.value,
  )
  expect(saved.transitions[2]).toMatchObject({
    from: 'step-2',
    on: 'approve',
    to: 'step-1',
    limit: 1,
    when: { field: 'amount', operator: 'gte', value: 500 },
  })
  await view.get('.fv-wf-simulation textarea').setValue('{"amount":700}')
  await click('Submit')
  await click('Approve')
  await click('Approve')
  expect(view.get('.fv-wf-simulation').text()).toContain(
    'Approval 1 → Approval 2 → Approval 1',
  )
  await click('Approve')
  await click('Approve')
  expect(view.get('[role=status]').text()).toBe('Approved')
  await view.get('[aria-label="workflow.json"]').setValue('{}')
  await click('Load JSON')
  expect(view.get('[role=alert]').text()).toContain('Invalid workflow JSON')
  expect(doc.value).toEqual(saved)
  view.unmount()
})

test('retries only the failed step after a human approval', async () => {
  const calls: string[] = []
  const view = mount(WorkflowSimulation, {
    props: {
      document: {
        version: '2.0',
        name: 'Publish',
        steps: [
          { id: 'check', name: 'Review', role: 'editor' },
          { id: 'post', name: 'Publish', kind: 'connector', ref: 'submit' },
        ],
        transitions: [
          { from: null, on: 'submit', to: 'check' },
          { from: 'check', on: 'approve', to: 'post' },
        ],
      },
      execute: async (step, values) => {
        calls.push(step.ref)
        if (calls.length === 1) throw new Error('offline')
        return values
      },
    },
  })
  async function click(label: string) {
    await view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
    await flushPromises()
  }
  await click('Submit')
  expect(calls).toEqual([])
  await click('Approve')
  expect(view.get('[role=status]').text()).toContain('Automatic step failed')
  await click('Retry step')
  expect(calls).toEqual(['submit', 'submit'])
  expect(view.get('[role=status]').text()).toBe('Approved')
  expect(view.findAll('ol li')).toHaveLength(4)
  view.unmount()
})
