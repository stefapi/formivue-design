import { expect, test } from 'vitest'
import {
  createStructureSession,
  type StructureSessionAdapter,
  type StructureSeed,
  type StructureDraft,
} from '../index'

const property = (name: string) => ({ kind: 'property', name }) as const
const item = (index: number) => ({ kind: 'item', index }) as const
const initial: StructureSeed<string> = {
  value: 'object',
  children: [
    {
      slot: property('rows'),
      value: 'array',
      children: ['A', 'B', 'C'].map((value, index) => ({
        slot: item(index),
        value: 'object',
        children: [{ slot: property('name'), value }],
      })),
    },
    { slot: property('other'), value: 'array' },
    { slot: { kind: 'fixed', name: 'source' }, value: 'field' },
  ],
}
function serialize(row: StructureDraft<string>): StructureSeed<string> {
  return {
    value: row.value,
    children: row.children.map((child) => {
      if (child.slot.kind === 'root') throw new Error('Invalid slot')
      return { ...serialize(child), slot: child.slot }
    }),
  }
}
const adapter: StructureSessionAdapter<StructureSeed<string>, string> = {
  open: (document) => document,
  describeNode: ({ value }, ancestors) => ({
    kind: value,
    label: ancestors.map((n) => n.value).join('/'),
    capabilities: [
      'inspect',
      'edit',
      'changeType',
      'rename',
      'remove',
      'duplicate',
      'move',
      'reorder',
      ...(['object', 'array'].includes(value) ? ['add' as const] : []),
    ],
  }),
  validate(root) {
    if (root.children.some((n) => n.slot.kind === 'item'))
      return { status: 'rejected', reason: 'object-key-required' }
    if (root.children.some((n) => n.value === ''))
      return {
        status: 'draft',
        issues: [
          {
            id: root.id,
            code: 'empty',
            severity: 'error',
            message: 'Missing value',
          },
        ],
      }
    return { status: 'valid', document: serialize(root) }
  },
}
const open = () => createStructureSession(adapter, initial, undefined)

test('moves, sorts and removes rows without detaching their fields', () => {
  const s = open()
  const [rows, other] = s.root.children
  const [a, b, c] = rows.children
  const field = a.children[0]
  expect(s.dispatch({ type: 'reorder', id: a.id, at: 2 }).status).toBe('valid')
  expect(s.root.children[0].children.map((n) => n.id)).toEqual([
    b.id,
    c.id,
    a.id,
  ])
  s.dispatch({ type: 'remove', id: b.id })
  expect(s.root.children[0].children[1].children[0]).toMatchObject({
    id: field.id,
    path: ['rows', 1, 'name'],
    kind: 'A',
  })
  s.dispatch({ type: 'move', id: a.id, parentId: other.id, slot: item(0) })
  s.dispatch({ type: 'rename', id: other.id, name: 'new/~' })
  expect(s.root.children[1].children[0].children[0]).toMatchObject({
    id: field.id,
    path: ['new/~', 0, 'name'],
  })
  expect(s.document.children![0].children![0].children![0].value).toBe('C')
  expect(initial.children![0].children).toHaveLength(3)
})

test('allocates fresh descendant identities for copies and keeps the replaced row identity', () => {
  const s = open()
  const rows = s.root.children[0]
  s.dispatch({ type: 'duplicate', id: rows.id, slot: property('copy'), at: 1 })
  const copy = s.root.children[1]
  expect(copy.id).not.toBe(rows.id)
  expect(copy.children[0].children[0].id).not.toBe(
    rows.children[0].children[0].id,
  )
  s.dispatch({ type: 'changeType', id: copy.id, node: { value: 'array' } })
  expect(s.root.children[1]).toMatchObject({ id: copy.id, children: [] })
  expect(s.root.children[0]).toEqual(rows)
})

test('keeps duplicate keys independently editable until a valid document can be published', () => {
  const s = open()
  const [first, second] = s.root.children
  expect(
    s.dispatch({ type: 'rename', id: second.id, name: 'rows' }).status,
  ).toBe('draft')
  expect(s.root.children[1].diagnostics[0].code).toBe('duplicate-property')
  expect(s.root.children[0].id).toBe(first.id)
  expect(s.document).toEqual(initial)
  s.dispatch({
    type: 'add',
    id: second.id,
    slot: item(0),
    node: { value: 'pending' },
  })
  expect(s.valid).toBe(false)
  expect(s.document).toEqual(initial)
  expect(
    s.dispatch({ type: 'rename', id: second.id, name: 'fresh' }).status,
  ).toBe('valid')
  expect(s.document.children![1].children![0].value).toBe('pending')
  expect(s.root.children[1].diagnostics).toEqual([])
})

test('discards to the last accepted snapshot without reusing abandoned IDs', () => {
  const s = open()
  s.dispatch({ type: 'rename', id: s.root.children[0].id, name: 'accepted' })
  const saved = s.root
  const add = () =>
    s.dispatch({
      type: 'add',
      id: s.root.id,
      slot: property('new'),
      node: { value: '' },
    })
  add()
  const abandoned = s.root.children[3].id
  expect(s.root.diagnostics[0].code).toBe('empty')
  s.discard()
  expect(s.valid).toBe(true)
  expect(s.root).toEqual(saved)
  add()
  expect(s.root.children[3].id).not.toBe(abandoned)
})

test('rejects cycles, stale IDs, bad positions, fixed removals and domain vetoes atomically', () => {
  const s = open()
  const before = s.root
  const [rows, , fixed] = before.children
  for (const command of [
    {
      type: 'move',
      id: rows.id,
      parentId: rows.children[0].id,
      slot: property('loop'),
    },
    { type: 'remove', id: 'gone' },
    { type: 'remove', id: fixed.id },
    { type: 'reorder', id: rows.id, at: -1 },
    { type: 'move', id: rows.id, parentId: fixed.id, slot: item(0) },
    { type: 'add', id: before.id, node: { value: 'wrong' }, slot: item(0) },
  ] as const) {
    expect(s.dispatch(command).status).toBe('rejected')
    expect(s.root).toEqual(before)
    expect(s.document).toEqual(initial)
  }
})

test('enforces read-only sessions at dispatch and isolates returned snapshots', () => {
  const s = createStructureSession(adapter, initial, undefined, {
    readOnly: true,
  })
  const row = s.root.children[0]
  expect(
    s.dispatch({ type: 'edit', id: row.id, value: 'changed' }).status,
  ).toBe('rejected')
  Object.assign(row, { kind: 'changed' })
  Object.assign(s.document, { value: 'changed' })
  Object.assign(s.draft, { value: 'changed' })
  expect(s.document).toEqual(initial)
  expect(s.root.children[0].kind).toBe('array')
  expect(s.draft.value).toBe('object')
})
