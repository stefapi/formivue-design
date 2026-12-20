import { createActionRegistry } from '@formivue/actions'
import {
  connectorParameters,
  createConnectorActions,
} from '@formivue/actions/connectors'
import { ReactionRulesKey, ruleWriters } from './service/reaction-writers'
import {
  ReactionWorkflowKey,
  publishedSources,
  projectPublication,
} from './service/reaction-publication'
import {
  travelInput,
  travelConnectors,
  seedTravelSecrets,
} from './service/travel-connectors'
import {
  approvalDemo,
  orderConnectors,
  playgroundTransport,
} from './service/structure-demo'
import './business-tools.css'
import {
  defineAsyncComponent,
  defineComponent,
  h,
  inject,
  type Component,
} from 'vue'
import { SuggestionSourcesKey } from './service/suggestions'
import { connectorInputPaths } from '@formivue/connectors'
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

const DesignerReactionEditor = defineAsyncComponent(async () => {
  const [module] = await Promise.all([
    import('@formivue-design/formivue-setters/reaction-editor'),
    import('@formivue-design/formivue-setters/reaction-editor.css'),
    import('@formivue-design/formivue-setters/expressions.css'),
  ])
  return defineComponent({
    inheritAttrs: false,
    setup(_, { attrs }) {
      const sources = inject(SuggestionSourcesKey, undefined)
      const rules = inject(ReactionRulesKey, undefined)
      const workflow = inject(ReactionWorkflowKey, undefined)
      return () => {
        const published = publishedSources(workflow?.(), sources?.())
        const allowed = new Set(
          published.map((s) => '$' + s.scope + '.' + s.path),
        )
        return h(module.DesignerReactionEditor as Component, {
          published,
          writers: ruleWriters(rules?.()),
          ...attrs,
          connectors:
            sources?.()?.connectors.flatMap((item) => {
              const inputs = connectorInputPaths(item)
              if (
                inputs.some(
                  (path) => path.startsWith('$') && !allowed.has(path),
                )
              )
                return []
              const { id, name, method, output, body } = item
              return [{ id, name, method, inputs, output, body: body?.kind }]
            }) ?? [],
        })
      }
    },
  })
})

import { createBusinessJson } from './widgets/BusinessJson'
export default {
  publishedSources,
  createActionRegistry,
  connectorParameters,
  createConnectorActions,
  playgroundTransport,
  createBusinessJson,
  ReactionRulesKey,
  ReactionWorkflowKey,
  projectPublication,
  DesignerReactionEditor,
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
