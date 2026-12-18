import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { toWorkflowGraph } from '@formivue/workflow/document'
import {
  WorkflowEditor,
  createWorkflowBuilder,
  createWorkflowDocument,
} from '../editor'
import { WorkflowGraphEditor } from '../graph'
import { WorkflowSimulation } from '../simulation'

test('sequential editing never converts a document without a graph editor', async () => {
  const doc = createWorkflowDocument()
  const view = mount(WorkflowEditor, {
    props: { modelValue: doc, resources: { rule: [], connector: [] } },
  })
  expect(view.text()).not.toContain('Edit as graph')
  expect(view.find('.fv-wf-simulation').exists()).toBe(false)
  const graph = toWorkflowGraph(doc)
  const original = JSON.stringify(graph)
  await view.setProps({ modelValue: graph })
  expect(view.get('[role=alert]').text()).toContain('graph editor')
  expect(view.find('.fv-wf-steps').exists()).toBe(false)
  expect(view.emitted('update:modelValue')).toBeUndefined()
  expect(JSON.stringify(graph)).toEqual(original)
  view.unmount()
})

test('graph editing and simulation can be requested independently', () => {
  const modelValue = toWorkflowGraph(createWorkflowDocument())
  const graph = mount(createWorkflowBuilder({ graph: WorkflowGraphEditor }), {
    props: { modelValue },
  })
  expect(graph.find('.fv-wf-graph').exists()).toBe(true)
  expect(graph.find('.fv-wf-simulation').exists()).toBe(false)
  graph.unmount()
  const simulation = mount(WorkflowSimulation, {
    props: { document: modelValue },
  })
  expect(simulation.find('.fv-wf-graph').exists()).toBe(false)
  expect(simulation.text()).toContain('Submit')
  simulation.unmount()
})
