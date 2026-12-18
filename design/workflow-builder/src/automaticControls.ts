import { h } from 'vue'
import {
  toWorkflowGraph,
  type AutomaticStep,
  type WorkflowDocument,
  type WorkflowGraph,
  type WorkflowTransition,
} from '@formivue/workflow/document'
import { button } from './controls'
import type { WorkflowResources } from './fields'
import type { translate } from './labels'

export function automaticControls(
  doc: WorkflowDocument,
  from: string | null,
  resources: WorkflowResources | undefined,
  t: ReturnType<typeof translate>,
  update: (next: WorkflowGraph, selected: string) => void,
  disabled = false,
) {
  if (!resources) return []
  function insert(kind: AutomaticStep['kind']) {
    const resource = resources[kind][0]
    const graph = doc.version === '1.0' ? toWorkflowGraph(doc) : doc
    const steps = graph.steps.slice()
    const index = steps.findIndex((step) => step.id === from)
    let n = 1
    while (steps.some((step) => step.id === kind + '-' + n)) n++
    const node: AutomaticStep = {
      id: kind + '-' + n,
      kind,
      name: resource.name,
      ref: resource.id,
    }
    const on =
      from === null ? 'submit' : steps[index].kind ? 'success' : 'approve'
    // Keep existing conditions and traversal limits after the new operation.
    const transitions = graph.transitions.map((edge): WorkflowTransition =>
      edge.from === from && edge.on === on
        ? { ...edge, from: node.id, on: 'success' }
        : edge,
    )
    transitions.push({ from, on, to: node.id })
    steps.splice(index + 1, 0, node)
    update({ ...graph, steps, transitions }, node.id)
  }
  return [
    ...(['rule', 'connector'] as const).map((kind) =>
      button(
        '+ ' + t(kind),
        () => insert(kind),
        disabled || !resources[kind].length,
      ),
    ),
    doc.version === '1.0' &&
    (resources.rule.length || resources.connector.length)
      ? h('small', t('insertFirst'))
      : null,
    !resources.rule.length && h('small', t('noRules')),
    !resources.connector.length && h('small', t('noConnectors')),
  ]
}
