import type { StructureNode } from './projection'
import type { StructureCommand } from './session'

export type TreeCommand = Extract<
  StructureCommand<never>,
  { type: 'move' | 'duplicate' | 'reorder' | 'remove' }
>
export type TreeResult =
  | { status: 'valid' | 'draft'; id: string }
  | { status: 'rejected'; reason: string }
export type Placement = 'before' | 'after' | 'inside'
export interface Location {
  node: StructureNode
  parent?: Location
}
function indexOf(entry: Location) {
  return (
    entry.parent?.node.children.findIndex((n) => n.id === entry.node.id) ?? -1
  )
}
function occupied(parent: StructureNode, collection?: string) {
  const names = new Set<string>()
  for (const { slot } of parent.children)
    if (slot.kind === 'property' && slot.collection === collection)
      names.add(slot.name)
  return names
}

export function duplicate(source: Location): TreeCommand | undefined {
  const { node, parent } = source
  const { slot, id } = node
  if (
    !parent?.node.capabilities.includes('add') ||
    !node.capabilities.includes('duplicate')
  )
    return
  const at = indexOf(source) + 1
  if (slot.kind === 'item')
    return {
      type: 'duplicate',
      id,
      at,
      slot: { ...slot, index: slot.index + 1 },
    }
  if (slot.kind === 'property') {
    const names = occupied(parent.node, slot.collection)
    let suffix = 2
    while (names.has(slot.name + '_' + suffix)) suffix++
    return {
      type: 'duplicate',
      id,
      at,
      slot: { ...slot, name: slot.name + '_' + suffix },
    }
  }
}

// All input methods resolve the destination against the unfiltered siblings.
// The session expects a final index after removal of the source.
export function placement(
  source: Location,
  target: Location,
  where: Placement,
): TreeCommand | undefined {
  const { id, slot, capabilities } = source.node
  const parent = where === 'inside' ? target : target.parent
  if (
    !source.parent ||
    !parent ||
    target.node.id === id ||
    slot.kind === 'fixed' ||
    slot.kind === 'root'
  )
    return
  for (let p: Location | undefined = parent; p; p = p.parent)
    if (p.node.id === id) return
  const dest = parent.node
  const anchor = target.node.slot
  const destination = dest.dropSlot ?? slot
  if (
    where !== 'inside' &&
    (anchor.kind !== destination.kind ||
      anchor.collection !== destination.collection)
  )
    return
  const siblings = dest.children
  let at =
    where === 'inside'
      ? siblings.length
      : indexOf(target) + (where === 'after' ? 1 : 0)
  if (parent.node.id === source.parent.node.id) {
    if (!capabilities.includes('reorder')) return
    const from = indexOf(source)
    if (at > from) at--
    if (at === from) return
    const crossed = siblings.slice(Math.min(from, at), Math.max(from, at) + 1)
    if (
      crossed.some(
        (n) =>
          n.slot.kind !== slot.kind || n.slot.collection !== slot.collection,
      )
    )
      return
    return { type: 'reorder', id, at }
  }
  if (!capabilities.includes('move') || !dest.capabilities.includes('add'))
    return
  if (
    where === 'inside' &&
    !dest.dropSlot &&
    dest.kind !== source.parent.node.kind
  )
    return
  if (destination.kind === 'item')
    return {
      type: 'move',
      id,
      parentId: dest.id,
      at,
      slot: { kind: 'item', collection: destination.collection, index: at },
    }
  const names = occupied(dest, destination.collection)
  let name = slot.kind === 'property' ? slot.name : 'key'
  if (slot.kind === 'item') {
    let n = 2
    while (names.has(name)) name = 'key' + n++
  } else if (names.has(name)) return
  return {
    type: 'move',
    id,
    parentId: dest.id,
    at,
    slot: { kind: 'property', collection: destination.collection, name },
  }
}

export function actions(entry: Location) {
  const { node, parent } = entry
  const siblings = parent?.node.children ?? []
  const at = indexOf(entry)
  const previous = siblings[at - 1]
  const next = siblings[at + 1]
  return {
    duplicate: duplicate(entry),
    up: previous && placement(entry, { node: previous, parent }, 'before'),
    down: next && placement(entry, { node: next, parent }, 'after'),
    indent: previous && placement(entry, { node: previous, parent }, 'inside'),
    outdent: parent && placement(entry, parent, 'after'),
    remove: node.capabilities.includes('remove')
      ? { type: 'remove' as const, id: node.id }
      : undefined,
  }
}
