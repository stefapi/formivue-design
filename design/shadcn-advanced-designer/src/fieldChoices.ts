import type { TreeNode } from '@formivue-design/core'
export function fieldSources(
  root: TreeNode,
  prefix = '',
  scalar = false,
): { label: string; value: string; node: TreeNode }[] {
  return root.children.flatMap((node) => {
    const props = node.props
    if (props.type === 'void') return fieldSources(node, prefix, scalar)
    const value = prefix + (props.name || node.id)
    if (props.type === 'object') return fieldSources(node, value + '.', scalar)
    if (
      (scalar && props.type === 'array') ||
      ['Password', 'InputOTP', 'ArrayCards', 'ArrayTable'].includes(
        props['x-component'],
      )
    )
      return []
    return [
      {
        value,
        node,
        label: props.title ? props.title + ' (' + value + ')' : value,
      },
    ]
  })
}

export function choices(root: TreeNode, scalar = false) {
  return fieldSources(root, '', scalar).map(({ value, label }) => ({
    value,
    label,
  }))
}
