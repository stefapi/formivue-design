import {
  childPath,
  permitted,
  hasCapability,
  type StructureDescriptor,
  type StructureSlot,
  type StructurePath,
  type StructureNode,
  type StructureDiagnostic,
} from './projection'

type ChildSlot = Exclude<StructureSlot, { kind: 'root' }>
type MovableSlot = Exclude<ChildSlot, { kind: 'fixed' }>
export interface StructureSeed<V> {
  readonly value: V
  readonly children?: readonly (StructureSeed<V> & {
    readonly slot: ChildSlot
  })[]
}
export interface StructureDraft<V> {
  readonly id: string
  readonly value: V
  readonly slot: StructureSlot
  readonly children: readonly StructureDraft<V>[]
}

export type StructureCommand<V> = { id: string } & (
  | { type: 'edit'; value: V }
  | { type: 'changeType'; node: StructureSeed<V> }
  | { type: 'rename'; name: string }
  | { type: 'remove' }
  | { type: 'add'; node: StructureSeed<V>; slot: ChildSlot; at?: number }
  | { type: 'duplicate'; slot: MovableSlot; at?: number }
  | { type: 'move'; parentId: string; slot: MovableSlot; at?: number }
  | { type: 'reorder'; at: number }
)

export type StructureIssue = StructureDiagnostic & { readonly id: string }
type Rejection = { status: 'rejected'; reason: string }
export type StructureValidation<D> =
  | { status: 'valid'; document: D }
  | { status: 'draft'; issues: readonly StructureIssue[] }
  | Rejection

/** Values are structured-cloneable data. Keep document-specific rules in these hooks. */
export interface StructureSessionAdapter<D, V, C = void, T = unknown> {
  readonly rootPath?: StructurePath
  /** Rebuild derived rows from the accepted document, retaining identities by slot. */
  readonly reopenOnCommit?: boolean
  open(document: D, context: C): StructureSeed<V>
  describeNode(
    node: StructureDraft<V>,
    ancestors: readonly StructureDraft<V>[],
    context: C,
  ): Omit<StructureDescriptor<T>, 'children'>
  validate(
    root: StructureDraft<V>,
    previous: D,
    command: StructureCommand<V> | { type: 'refresh'; id: string },
    context: C,
    change: {
      readonly before: StructureDraft<V>
      readonly affectedId: string
      readonly sourcePath: StructurePath
      readonly sourceSlot: StructureSlot
    },
  ): StructureValidation<D>
}

interface Row<V> {
  id: string
  value: V
  slot: StructureSlot
  children: Row<V>[]
}

function locate<V>(
  row: Row<V>,
  id: string,
  parent?: Row<V>,
): { row: Row<V>; parent?: Row<V> } | undefined {
  if (row.id === id) return { row, parent }
  for (const child of row.children) {
    const found = locate(child, id, row)
    if (found) return found
  }
}

// Reindex each collection independently. Named rows may temporarily share a key.
function normalize<V>(row: Row<V>, issues: StructureIssue[]) {
  const counts = new Map<string | undefined, number>()
  const names = new Set<string>()
  for (const child of row.children) {
    const slot = child.slot
    if (slot.kind === 'item') {
      const index = counts.get(slot.collection) ?? 0
      child.slot = { ...slot, index }
      counts.set(slot.collection, index + 1)
    } else if (slot.kind === 'property') {
      const key = JSON.stringify([slot.collection, slot.name])
      if (names.has(key))
        issues.push({
          id: child.id,
          code: 'duplicate-property',
          field: 'name',
          severity: 'error',
          message: 'Duplicate property name',
        })
      names.add(key)
    }
    normalize(child, issues)
  }
}

export function createStructureSession<D, V, C, T>(
  adapter: StructureSessionAdapter<D, V, C, T>,
  initial: D,
  context: C,
  options: { readOnly?: boolean } = {},
) {
  let serial = 0
  function create(
    seed: StructureSeed<V>,
    slot: StructureSlot,
    id = String(++serial),
  ): Row<V> {
    return {
      id,
      slot,
      value: seed.value,
      children: (seed.children ?? []).map((child) => create(child, child.slot)),
    }
  }
  function reopen(next: D, previous: Row<V>) {
    function reconcile(
      seed: StructureSeed<V>,
      slot: StructureSlot,
      old?: Row<V>,
    ): Row<V> {
      if (!old) return create(seed, slot)
      const key = (slot: StructureSlot) =>
        slot.kind === 'root' ? '' : JSON.stringify(childPath([], slot))
      const children = new Map(
        old.children.map((child) => [key(child.slot), child]),
      )
      return {
        id: old.id,
        slot,
        value: seed.value,
        children: (seed.children ?? []).map((child) =>
          reconcile(child, child.slot, children.get(key(child.slot))),
        ),
      }
    }
    return reconcile(
      structuredClone(adapter.open(structuredClone(next), context)),
      { kind: 'root' },
      previous,
    )
  }
  function project(root: Row<V>, issues: readonly StructureIssue[]) {
    const nodes = new Map<string, StructureNode<T>>()
    const diagnostics = new Map<string, StructureDiagnostic[]>()
    for (const { id, ...issue } of issues) {
      const list = diagnostics.get(id) ?? []
      list.push(issue)
      diagnostics.set(id, list)
    }
    function visit(
      row: Row<V>,
      path: StructurePath,
      ancestors: Row<V>[],
    ): StructureNode<T> {
      const desc = adapter.describeNode(row, ancestors, context)
      const node: StructureNode<T> = {
        ...desc,
        id: row.id,
        slot: row.slot,
        path,
        capabilities: desc.capabilities.filter((action) =>
          permitted(row.slot, action, readOnly),
        ),
        diagnostics: [
          ...(desc.diagnostics ?? []),
          ...(diagnostics.get(row.id) ?? []),
        ],
        children: row.children.map((child) => {
          if (child.slot.kind === 'root')
            throw new Error('Unexpected root slot')
          return visit(child, childPath(path, child.slot), [...ancestors, row])
        }),
      }
      nodes.set(row.id, node)
      return node
    }
    return { root: visit(root, adapter.rootPath ?? [], []), nodes }
  }

  const readOnly = !!options.readOnly
  let document = structuredClone(initial)
  let draft = create(
    structuredClone(adapter.open(structuredClone(document), context)),
    { kind: 'root' },
  )
  let view = project(draft, [])
  let saved = { draft, view }
  const reject = (reason: string): Rejection => ({ status: 'rejected', reason })

  function dispatch(
    input: StructureCommand<V>,
  ): Rejection | { status: 'valid' | 'draft'; id: string } {
    const command = structuredClone(input)
    const source = view.nodes.get(command.id)
    if (!source || !hasCapability(source, command.type))
      return reject('forbidden')
    const candidate = structuredClone(draft)
    const { row, parent } = locate(candidate, command.id)!
    let changed = row
    switch (command.type) {
      case 'edit':
        row.value = command.value
        break
      case 'changeType':
        Object.assign(row, create(command.node, row.slot, row.id))
        break
      case 'rename':
        if (row.slot.kind !== 'property') return reject('invalid-slot')
        row.slot = { ...row.slot, name: command.name }
        break
      case 'remove':
        parent!.children.splice(parent!.children.indexOf(row), 1)
        changed = parent!
        break
      case 'add':
      case 'duplicate':
      case 'move':
      case 'reorder': {
        const target =
          command.type === 'add'
            ? row
            : command.type === 'move'
              ? locate(candidate, command.parentId)?.row
              : parent
        if (!target) return reject('missing-parent')
        if (
          command.type !== 'reorder' &&
          !hasCapability(view.nodes.get(target.id)!, 'add')
        )
          return reject('forbidden-target')
        if (
          command.type === 'move' &&
          target === parent &&
          !hasCapability(source, 'reorder')
        )
          return reject('forbidden-reorder')
        if (
          command.type === 'move' &&
          row.slot.kind === 'property' &&
          command.slot.kind === 'property' &&
          command.slot.name !== row.slot.name &&
          !hasCapability(source, 'rename')
        )
          return reject('forbidden-rename')
        if (command.type === 'move' && locate(row, target.id))
          return reject('cycle')
        const slot = command.type === 'reorder' ? row.slot : command.slot
        if (
          slot.kind === 'root' ||
          (slot.kind === 'fixed' &&
            (command.type !== 'add' ||
              target.children.some(
                (c) => c.slot.kind === 'fixed' && c.slot.name === slot.name,
              )))
        )
          return reject('invalid-slot')
        if (command.type === 'duplicate' || command.type === 'move') {
          const original =
            command.type === 'move' && target !== parent
              ? (view.nodes.get(target.id)?.dropSlot ?? row.slot)
              : row.slot
          if (
            (original.kind !== 'item' && original.kind !== 'property') ||
            slot.kind !== original.kind ||
            slot.collection !== original.collection
          )
            return reject('incompatible-slot')
          if (
            slot.kind === 'property' &&
            target.children.some(
              (child) =>
                (command.type === 'duplicate' || child !== row) &&
                child.slot.kind === 'property' &&
                child.slot.collection === slot.collection &&
                child.slot.name === slot.name,
            )
          )
            return reject('duplicate-property')
        }
        if (
          target === parent &&
          (command.type === 'move' || command.type === 'reorder')
        ) {
          const from = target.children.indexOf(row)
          const to =
            command.at ??
            (slot.kind === 'item' ? slot.index : target.children.length - 1)
          if (
            target.children
              .slice(Math.min(from, to), Math.max(from, to) + 1)
              .some(
                ({ slot: other }) =>
                  (other.kind !== 'item' && other.kind !== 'property') ||
                  other.kind !== slot.kind ||
                  other.collection !== slot.collection,
              )
          )
            return reject('incompatible-slot')
        }
        if (command.type === 'move' || command.type === 'reorder') {
          parent!.children.splice(parent!.children.indexOf(row), 1)
          row.slot = slot
        } else if (command.type === 'add') changed = create(command.node, slot)
        else {
          changed = structuredClone(row)
          changed.slot = slot
          function renew(node: Row<V>) {
            node.id = String(++serial)
            node.children.forEach(renew)
          }
          renew(changed)
        }
        const at =
          command.at ??
          (slot.kind === 'item' ? slot.index : target.children.length)
        if (!Number.isSafeInteger(at) || at < 0 || at > target.children.length)
          return reject('invalid-position')
        target.children.splice(at, 0, changed)
        break
      }
      default:
        return reject('unknown-command')
    }
    return publish(candidate, command, changed.id)
  }
  function publish(
    candidate: Row<V>,
    command: StructureCommand<V> | { type: 'refresh'; id: string },
    affectedId: string,
  ): Rejection | { status: 'valid' | 'draft'; id: string } {
    const issues: StructureIssue[] = []
    normalize(candidate, issues)
    const result = adapter.validate(
      candidate,
      structuredClone(document),
      command,
      context,
      {
        before: draft,
        affectedId,
        sourcePath: view.nodes.get(command.id)!.path,
        sourceSlot: view.nodes.get(command.id)!.slot,
      },
    )
    if (result.status === 'rejected') return result
    if (result.status === 'draft') issues.push(...result.issues)
    if (adapter.reopenOnCommit && result.status === 'valid' && !issues.length)
      candidate = reopen(
        result.document,
        command.type === 'changeType' ? draft : candidate,
      )
    const next = project(candidate, issues)
    if (result.status === 'valid' && !issues.length) {
      document = structuredClone(result.document)
      saved = { draft: candidate, view: next }
    }
    draft = candidate
    view = next
    return { status: saved.draft === draft ? 'valid' : 'draft', id: affectedId }
  }
  return {
    get root() {
      return structuredClone(view.root)
    },
    get draft(): StructureDraft<V> {
      return structuredClone(draft)
    },
    get document() {
      return structuredClone(document)
    },
    get valid() {
      return saved.draft === draft
    },
    dispatch,
    // Explicit replacement from a controlled editor (source text, advanced settings).
    replace(next: D) {
      const updated = reopen(next, draft)
      const projected = project(updated, [])
      document = structuredClone(next)
      draft = updated
      view = projected
      saved = { draft, view }
    },
    // Recheck the existing rows when the host changes the available fields.
    refresh() {
      return publish(
        structuredClone(draft),
        { type: 'refresh', id: draft.id },
        draft.id,
      )
    },
    discard() {
      draft = saved.draft
      view = saved.view
    },
  }
}
