import { createWorkflowBuilder } from './editor'
import { WorkflowGraphEditor } from './graph'
import { WorkflowSimulation } from './simulation'
export * from './editor'
export * from './graph'
export { WorkflowSimulation } from './simulation'
export const WorkflowBuilder = createWorkflowBuilder({
  graph: WorkflowGraphEditor,
  simulation: WorkflowSimulation,
})
