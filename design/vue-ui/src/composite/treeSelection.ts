import type { ITreeOption } from './shared'

type Value = ITreeOption['value']

export const normalizeLabel = (label: string) =>
  String(label).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

// Disabled nodes form boundaries. Their descendants remain independently accessible.
const children = (node: ITreeOption) =>
  node.children?.filter((child) => !child.disabled) ?? []

export function treeSelection(options: ITreeOption[], values: Value[]) {
  const nodes = new Map<Value, ITreeOption>()
  const parents = new Map<Value, ITreeOption>()
  const selected = new Set(values)
  const partial = new Set<Value>()
  function visit(node: ITreeOption, parent?: ITreeOption) {
    nodes.set(node.value, node)
    if (parent && !node.disabled && !parent.disabled)
      parents.set(node.value, parent)
    node.children?.forEach((child) => visit(child, node))
    const branch = children(node)
    if (node.disabled || !branch.length) return
    if (
      branch.every(
        (child) => selected.has(child.value) && !partial.has(child.value),
      )
    ) {
      selected.add(node.value)
    } else if (
      branch.some(
        (child) => selected.has(child.value) || partial.has(child.value),
      )
    )
      partial.add(node.value)
  }
  options.forEach((node) => visit(node))

  function toggle(
    value: Value,
    remove = selected.has(value) && !partial.has(value),
  ) {
    const next = new Set(selected)
    function update(id: Value) {
      if (remove) next.delete(id)
      else next.add(id)
      const node = nodes.get(id)
      if (node) children(node).forEach((child) => update(child.value))
    }
    update(value)
    // Only reconcile the affected path, keeping unrelated and off-page values.
    let parent = parents.get(value)
    while (parent) {
      if (children(parent).every((child) => next.has(child.value)))
        next.add(parent.value)
      else next.delete(parent.value)
      parent = parents.get(parent.value)
    }
    return [...next]
  }
  const leaves = (ids: Value[]) =>
    ids.filter((id) => {
      const node = nodes.get(id)
      return !node || !children(node).length
    })
  return { nodes, selected, partial, toggle, leaves }
}
