import type { TreeNode } from '@formivue-design/core'
import { actionCalls, parseActionDocument } from '@formivue/actions'

export function findActionUsages(tree: TreeNode) {
  const usages: {
    nodeId: string
    action: string
    event: string
    label: string
  }[] = []
  function visit(node: TreeNode) {
    const doc = node.props['x-actions']
    if (doc) {
      const label = String(
        node.props['x-component-props']?.label ||
          node.props.title ||
          node.props.name ||
          node.props['x-component'] ||
          node.id,
      )
      for (const [event, list] of Object.entries(
        parseActionDocument(doc).events,
      ))
        for (const call of actionCalls(list))
          usages.push({ nodeId: node.id, label, event, action: call.action })
    }
    node.children.forEach(visit)
  }
  visit(tree)
  return usages
}
