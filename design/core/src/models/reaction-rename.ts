import {
  relocateReactions,
  type ReactionLocation,
  type ReactionRelocation,
} from '@formivue/json-schema'
import { toJS } from '@formivue/reactive'
import type { TreeNode } from './TreeNode'

const key = 'x-declarative-reactions'

export function renameCanvasReactions(field: TreeNode, previous: string) {
  const owners: TreeNode[] = []
  field.root.eachChildren((node) => {
    if (node.props[key] !== undefined) owners.push(node)
  })
  if (!owners.length) return
  const positions = new Map<TreeNode, ReactionRelocation>()
  function visit(parent: TreeNode, base: ReactionRelocation) {
    for (const node of parent.children) {
      const item = parent.props.type === 'array'
      const layout = node.props.type === 'void'
      function locate(scope: ReactionLocation, name: string): ReactionLocation {
        const part = item ? null : name
        return {
          layout,
          data: layout && !item ? scope.data : [...scope.data, part],
          address: [...scope.address, part],
        }
      }
      const name = node.props.name || node.id
      const position = {
        before: locate(base.before, node === field ? previous : name),
        after: locate(base.after, name),
      }
      positions.set(node, position)
      visit(node, position)
    }
  }
  const root = { data: [], address: [] }
  visit(field.root, { before: root, after: root })
  const locations = [...positions.values()]
  const edits = owners.map((node) =>
    relocateReactions(toJS(node.props[key]), positions.get(node)!, locations),
  )
  edits.forEach((value, i) => {
    if (value) owners[i].props[key] = value
  })
}
