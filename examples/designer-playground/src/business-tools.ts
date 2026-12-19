import {
  travelInput,
  travelConnectors,
  seedTravelSecrets,
} from './service/travel-connectors'
import { approvalDemo, orderConnectors } from './service/structure-demo'
import './business-tools.css'
import { defineAsyncComponent } from 'vue'
import {
  workflowExecutor,
  workflowResources,
} from './service/workflow-automation'
import { WorkflowWidget } from './widgets/WorkflowWidget'
import { localWorkflowSimulations } from './service/workflow-simulations'
import { FieldTools } from './widgets/FieldTools'
const ConnectorWidget = defineAsyncComponent(() =>
  import('./widgets/ConnectorWidget').then((m) => m.ConnectorWidget),
)
const ConnectorActions = defineAsyncComponent(() =>
  import('./widgets/ConnectorActions').then((m) => m.ConnectorActions),
)
const WorkflowSimulation = defineAsyncComponent(() =>
  import('@formivue-design/workflow-builder/simulation').then(
    (m) => m.WorkflowSimulation,
  ),
)
const RulesWidget = defineAsyncComponent(() =>
  import('./widgets/RulesWidget').then((m) => m.RulesWidget),
)

export default {
  travelInput,
  travelConnectors,
  seedTravelSecrets,
  approvalDemo,
  orderConnectors,
  ConnectorWidget,
  ConnectorActions,
  WorkflowSimulation,
  RulesWidget,
  WorkflowWidget,
  FieldTools,
  workflowResources,
  workflowExecutor,
  localWorkflowSimulations,
}
