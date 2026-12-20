import {
  relocateActions,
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
    if (node.props[key] !== undefined || node.props['x-actions'] !== undefined)
      owners.push(node)
  })
  const library = field.root.props['x-action-library']
  if (library === undefined && !owners.length) return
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

  const flow = field.parent?.props['x-component']
  const next = field.props.name || field.id
  const page =
    (flow === 'Stepper' || flow === 'Questionnaire') &&
    field.props['x-component'] === flow + 'Step'
      ? {
          from: previous,
          to: next,
          ambiguous: field.parent.children.some(
            (other) =>
              other !== field &&
              other.props['x-component'] === flow + 'Step' &&
              [previous, next].includes(other.props.name || other.id),
          ),
        }
      : undefined
  function pageFor(node: TreeNode) {
    if (!page) return
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent === field.parent) return page
      if (['Stepper', 'Questionnaire'].includes(parent.props['x-component']))
        return
    }
  }
  const catalog =
    library === undefined
      ? undefined
      : relocateActions(toJS(library), null, locations, undefined, page)
  const edits = owners.map((node) => {
    const location = positions.get(node)!
    const actions = node.props['x-actions']
    return {
      node,
      reactions:
        node.props[key] === undefined
          ? undefined
          : relocateReactions(toJS(node.props[key]), location, locations),
      actions:
        actions === undefined
          ? undefined
          : relocateActions(
              toJS(actions),
              location,
              locations,
              undefined,
              pageFor(node),
            ),
    }
  })
  if (catalog) field.root.props['x-action-library'] = catalog
  for (const { node, reactions, actions } of edits) {
    if (reactions) node.props[key] = reactions
    if (actions) node.props['x-actions'] = actions
  }
}
