import { h, type VNode } from 'vue'

export type ColumnTree<T> = T | { title: string; children: ColumnTree<T>[] }
interface Leaf<T> {
  column: T
  parents: { title: string }[]
}

export function columnLeaves<T extends { key: string; title: string }>(
  nodes: ColumnTree<T>[],
  parents: { title: string }[] = [],
): Leaf<T>[] {
  return nodes.flatMap((node) => {
    if (!node || typeof node !== 'object') return []
    if (
      'children' in node &&
      Array.isArray(node.children) &&
      node.children.length
    )
      return columnLeaves<T>(node.children, [...parents, node])
    return 'key' in node ? [{ column: node, parents }] : []
  })
}

// Build spans after filtering and pinning. Only adjacent siblings share a header.
export function headerRows<T>(
  leaves: Leaf<T>[],
  render: (column: T, rowspan: number) => VNode,
  leading?: VNode,
) {
  const height = leaves.reduce(
    (n, leaf) => Math.max(n, leaf.parents.length + 1),
    1,
  )
  const rows = Array.from({ length: height }, () => [] as VNode[])
  if (leading)
    rows[0].push(h('th', { rowspan: height, class: 'p-2' }, [leading]))
  leaves.forEach(({ column, parents }, index) => {
    parents.forEach((group, depth) => {
      if (leaves[index - 1]?.parents[depth] === group) return
      let end = index + 1
      while (leaves[end]?.parents[depth] === group) end++
      rows[depth].push(
        h(
          'th',
          {
            scope: 'colgroup',
            colspan: end - index,
            class:
              'border-b border-x bg-muted/60 px-3 py-2 text-center font-medium',
          },
          group.title,
        ),
      )
    })
    rows[parents.length].push(render(column, height - parents.length))
  })
  return rows.map((cells, i) => h('tr', { key: i }, cells))
}
