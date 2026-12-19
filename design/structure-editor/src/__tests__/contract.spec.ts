import { expect, test } from 'vitest'
import {
  projectStructure,
  hasCapability,
  type StructureAdapter,
  type StructureCapability,
} from '../index'

const all: StructureCapability[] = [
  'expand',
  'inspect',
  'add',
  'remove',
  'duplicate',
  'move',
  'reorder',
  'rename',
  'edit',
  'changeType',
]
const adapter: StructureAdapter<null> = {
  id: 'contract-test',
  describe: () => ({
    kind: 'container',
    capabilities: all,
    children: [
      {
        kind: 'operand',
        slot: { kind: 'fixed', name: 'left' },
        capabilities: all,
      },
      {
        kind: 'value',
        slot: { kind: 'property', name: '0' },
        capabilities: all,
      },
      { kind: 'value', slot: { kind: 'item', index: 0 }, capabilities: all },
      {
        kind: 'value',
        slot: { kind: 'property', name: 'a/b.~' },
        capabilities: [],
        diagnostics: [
          { code: 'missing', severity: 'error', message: 'Missing value' },
        ],
      },
    ],
  }),
}

test('protects the root and fixed operands even if an adapter offers destructive actions', () => {
  const root = projectStructure(adapter, null, undefined)
  const [fixed, named, indexed, none] = root.children
  for (const node of [root, fixed])
    for (const action of [
      'remove',
      'duplicate',
      'rename',
      'move',
      'reorder',
    ] as const)
      expect(hasCapability(node, action)).toBe(false)
  expect(hasCapability(named, 'rename')).toBe(true)
  expect(hasCapability(indexed, 'rename')).toBe(false)
  expect(named.id).not.toBe(indexed.id)
  expect(none.path).toEqual(['a/b.~'])
  expect(none.diagnostics[0].code).toBe('missing')
  expect(none.capabilities).toEqual([])
})

test('applies read-only mode recursively without changing the adapter', () => {
  const root = projectStructure(adapter, null, undefined, { readOnly: true })
  expect(root.capabilities).toEqual(['expand', 'inspect'])
  expect(root.children[2].capabilities).toEqual(['expand', 'inspect'])
  expect(root.children[3].capabilities).toEqual([])
  expect(
    projectStructure(adapter, null, undefined).children[2].capabilities,
  ).toContain('move')
})

test('allows host IDs and rejects collisions', () => {
  const root = projectStructure(adapter, null, undefined, {
    identify: (path) => 'session' + JSON.stringify(path),
  })
  expect(root.children[0].id).toBe('session["left"]')
  expect(() =>
    projectStructure(adapter, null, undefined, { identify: () => 'same' }),
  ).toThrow(/duplicate/)
})
