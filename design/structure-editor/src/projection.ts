/** Segments address the source document, never a translated label or a dotted string. */
export type StructurePath = readonly (string | number)[]
export type StructureSlot =
  | { readonly kind: 'root' }
  | {
      readonly kind: 'property'
      readonly name: string
      readonly collection?: string
    }
  | {
      readonly kind: 'item'
      readonly index: number
      readonly collection?: string
    }
  | {
      readonly kind: 'fixed'
      readonly name: string
      readonly optional?: boolean
    }

export type StructureCapability =
  | 'inspect'
  | 'expand'
  | 'edit'
  | 'changeType'
  | 'rename'
  | 'add'
  | 'remove'
  | 'duplicate'
  | 'move'
  | 'reorder'

export interface StructureDiagnostic {
  readonly severity: 'error' | 'warning' | 'info'
  readonly code: string
  readonly message: string
  /** Local control name in the properties slot, independent of the node path. */
  readonly field?: string
}

/** Domain data stays in the source document. Descriptors contain presentation hints only. */
export type StructureChild<Details = unknown> = StructureDescriptor<Details> & {
  readonly slot: Exclude<StructureSlot, { kind: 'root' }>
}
export interface StructureDescriptor<Details = unknown> {
  readonly kind: string
  readonly label?: string
  /** Explicit opt-in for moves between named and indexed collections. */
  readonly dropSlot?: {
    readonly kind: 'property' | 'item'
    readonly collection?: string
  }
  readonly details?: Details
  readonly capabilities: readonly StructureCapability[]
  readonly diagnostics?: readonly StructureDiagnostic[]
  readonly children?: readonly StructureChild<Details>[]
}

export interface StructureNode<Details = unknown> extends Omit<
  StructureDescriptor<Details>,
  'children' | 'diagnostics'
> {
  readonly id: string
  readonly path: StructurePath
  readonly slot: StructureSlot
  readonly children: readonly StructureNode<Details>[]
  readonly diagnostics: readonly StructureDiagnostic[]
}

export interface StructureAdapter<Document, Context = void, Details = unknown> {
  readonly id: string
  readonly rootPath?: StructurePath
  readonly describe: (
    document: Document,
    context: Context,
  ) => StructureDescriptor<Details>
}

export interface StructureOptions {
  readonly readOnly?: boolean
  /** A session may preserve identity across moves. Default IDs only identify a snapshot. */
  readonly identify?: (path: StructurePath) => string
}

export function childPath(
  parent: StructurePath,
  slot: Exclude<StructureSlot, { kind: 'root' }>,
): StructurePath {
  if (slot.kind === 'fixed') return [...parent, slot.name]
  const path =
    slot.collection === undefined ? parent : [...parent, slot.collection]
  if (slot.kind === 'property') return [...path, slot.name]
  if (!Number.isSafeInteger(slot.index) || slot.index < 0)
    throw new Error('Invalid structure index')
  return [...path, slot.index]
}

export function permitted(
  slot: StructureSlot,
  action: StructureCapability,
  readOnly: boolean,
) {
  if (action === 'inspect' || action === 'expand') return true
  if (readOnly) return false
  if (action === 'rename') return slot.kind === 'property'
  if (action === 'remove')
    return (
      slot.kind !== 'root' && (slot.kind !== 'fixed' || slot.optional === true)
    )
  if (action === 'move' || action === 'duplicate' || action === 'reorder')
    return slot.kind === 'item' || slot.kind === 'property'
  return action === 'changeType' || action === 'edit' || action === 'add'
}

/** Materialize a read-only view. A capability describes the source only, not a valid drop target. */
export function projectStructure<Document, Context, Details>(
  adapter: StructureAdapter<Document, Context, Details>,
  document: Document,
  context: Context,
  options: StructureOptions = {},
): StructureNode<Details> {
  const ids = new Set<string>()
  function visit(
    descriptor: StructureDescriptor<Details>,
    path: StructurePath,
    slot: StructureSlot,
  ): StructureNode<Details> {
    const id = options.identify?.(path) ?? JSON.stringify(path)
    if (!id || ids.has(id))
      throw new Error('Missing or duplicate structure identity')
    ids.add(id)
    return {
      id,
      path,
      slot,
      kind: descriptor.kind,
      label: descriptor.label,
      dropSlot: descriptor.dropSlot,
      details: descriptor.details,
      diagnostics: descriptor.diagnostics ?? [],
      capabilities: descriptor.capabilities.filter((action) =>
        permitted(slot, action, !!options.readOnly),
      ),
      children: (descriptor.children ?? []).map((child) =>
        visit(child, childPath(path, child.slot), child.slot),
      ),
    }
  }
  return visit(
    adapter.describe(document, context),
    [...(adapter.rootPath ?? [])],
    { kind: 'root' },
  )
}

export function hasCapability(
  node: StructureNode,
  action: StructureCapability,
): boolean {
  return node.capabilities.includes(action)
}
