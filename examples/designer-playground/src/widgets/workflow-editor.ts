import { toWorkflowGraph } from '@formivue/workflow/document'
import { defineAsyncComponent } from 'vue'
import {
  createWorkflowBuilder,
  createWorkflowDocument,
} from '@formivue-design/workflow-builder/editor'
export const createGraph = (locale: string) =>
  toWorkflowGraph(createWorkflowDocument(locale))
export { validWorkflowDraft } from '@formivue-design/workflow-builder/editor'

export const WorkflowBuilder = createWorkflowBuilder({
  graph: defineAsyncComponent(() =>
    import('@formivue-design/workflow-builder/graph').then(
      (m) => m.WorkflowGraphEditor,
    ),
  ),
  simulation: defineAsyncComponent(() =>
    import('@formivue-design/workflow-builder/simulation').then(
      (m) => m.WorkflowSimulation,
    ),
  ),
})
