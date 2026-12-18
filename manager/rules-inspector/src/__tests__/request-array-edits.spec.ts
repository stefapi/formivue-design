import { test, expect } from 'vitest'
import { remapRequestArrayOverrides } from '../index'

test('moves descendants through simultaneous changes at several levels with escaped keys', () => {
  const before = {
    'a/b~': [
      {
        id: 'x',
        rows: [
          { key: 'a', tags: [] },
          { key: 'b', tags: [2] },
        ],
      },
      { id: 'y', rows: [] },
    ],
  }
  const after = {
    'a/b~': [
      { id: 'y', rows: [] },
      { id: 'z', rows: [] },
      {
        id: 'x',
        rows: [
          { key: 'b', tags: [1, 2] },
          { key: 'c', tags: [] },
        ],
      },
    ],
  }
  const a = { ignoreArrayOrder: false },
    b = { allowExtraArrayItems: true }
  const options = {
    '/a~1b~0': a,
    '/a~1b~0/0/rows': b,
    '/a~1b~0/0/rows/0/tags': a,
    '/a~1b~0/0/rows/1/tags': b,
    '/a~1b~0/1/rows': a,
  }
  expect(remapRequestArrayOverrides(before, after, options)).toEqual({
    '/a~1b~0': a,
    '/a~1b~0/2/rows': b,
    '/a~1b~0/2/rows/0/tags': b,
    '/a~1b~0/0/rows': a,
  })
  expect(options['/a~1b~0/0/rows/0/tags']).toEqual(a)
})

test('matches unkeyed objects structurally and arrays of arrays by occurrence', () => {
  const option = { allowExtraArrayItems: false }
  expect(
    remapRequestArrayOverrides(
      [{ tags: [1], name: 'A' }, [1], [2], [1]],
      [[1], [1], { name: 'A', tags: [1] }, [2]],
      { '/0/tags': option, '/3': option },
    ),
  ).toEqual({ '/2/tags': option, '/1': option })
})

test('explicit keys take precedence over id at every depth and move child key definitions', () => {
  const old = [
    {
      id: 1,
      sku: 'A',
      lines: [
        { id: 1, ref: 0, tags: [] },
        { id: 2, ref: '0', tags: [] },
      ],
    },
    { id: 2, sku: 'B', lines: [] },
  ]
  const next = [
    { id: 1, sku: 'B', lines: [] },
    {
      id: 2,
      sku: 'A',
      lines: [
        { id: 1, ref: '0', tags: [1] },
        { id: 2, ref: 0, tags: [2] },
      ],
    },
  ]
  const options = {
    '': { identityKey: 'sku', ignoreArrayOrder: true },
    '/0/lines': { identityKey: 'ref' },
    '/0/lines/0/tags': { allowExtraArrayItems: true },
    '/1/lines': { ignoreArrayOrder: false },
  }
  expect(remapRequestArrayOverrides(old, next, options)).toEqual({
    '': options[''],
    '/0/lines': options['/1/lines'],
    '/1/lines': options['/0/lines'],
    '/1/lines/1/tags': options['/0/lines/0/tags'],
  })
  expect(
    remapRequestArrayOverrides(old, [{ ...old[0], sku: 'C' }], options),
  ).toEqual({ '': options[''] })
})

test('composite identities follow moved parents and children even when automatic ids disagree', () => {
  const before = [
    {
      id: 1,
      site: 'A',
      code: 1,
      lines: [
        { sku: 'x', size: 1, tags: [] },
        { sku: 'x', size: 2, tags: [] },
      ],
    },
    { id: 2, site: 'B', code: 1, lines: [] },
  ]
  const after = [
    { id: 1, site: 'B', code: 1, lines: [] },
    {
      id: 2,
      site: 'A',
      code: 1,
      lines: [
        { sku: 'x', size: 2, tags: [3] },
        { sku: 'y', size: 1, tags: [4] },
        { sku: 'x', size: 1, tags: [5] },
      ],
    },
  ]
  const root = { identityKey: ['site', 'code'] }
  const lines = { identityKey: ['sku', 'size'], ignoreArrayOrder: true }
  const tags = { allowExtraArrayItems: false }
  const settings = { '': root, '/0/lines': lines, '/0/lines/0/tags': tags }
  expect(remapRequestArrayOverrides(before, after, settings)).toEqual({
    '': root,
    '/1/lines': lines,
    '/1/lines/2/tags': tags,
  })
  expect(
    remapRequestArrayOverrides(before, [{ ...before[0], code: 2 }], settings),
  ).toEqual({ '': root })
})

test('nested fields track parent and child settings when both arrays change order', () => {
  const line = (size: number) => ({
    product: { info: { 'sku/~': 'same' } },
    size,
    tags: [],
  })
  const order = (code: string, lines: unknown[]) => ({
    customer: { code },
    'customer.code': 'literal',
    lines,
  })
  const before = [order('A', [line(1), line(2)]), order('B', [])]
  const after = [order('B', []), order('A', [line(2), line(3), line(1)])]
  const parent = { identityKey: { path: ['customer', 'code'] } }
  const child = {
    identityKey: [{ path: ['product', 'info', 'sku/~'] }, 'size'],
  }
  const tags = { allowExtraArrayItems: true }
  const options = { '': parent, '/0/lines': child, '/0/lines/0/tags': tags }
  expect(remapRequestArrayOverrides(before, after, options)).toEqual({
    '': parent,
    '/1/lines': child,
    '/1/lines/2/tags': tags,
  })
  expect(
    remapRequestArrayOverrides(before, [order('C', [line(1)])], options),
  ).toEqual({ '': parent })
})
