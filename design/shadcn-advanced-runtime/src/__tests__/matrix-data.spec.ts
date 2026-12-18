import { expect, test } from 'vitest'
import { importCells, validMatrix, validChoice } from '../matrix-data'

const rows = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
]
const columns = [
  { id: 'note', label: 'Note' },
  { id: 'qty', label: 'Quantity', type: 'number' as const, min: 0, max: 10 },
]

test('CSV resolves reordered IDs and quoted multiline text without mutating the source', () => {
  const original = { a: { note: 'keep', qty: 1 } }
  expect(
    importCells(
      '\uFEFFid,qty,note\r\nb,2,"line 1,\n""line 2"""\r\n',
      rows,
      columns,
      original,
      false,
    ),
  ).toEqual({
    ...original,
    b: { qty: 2, note: 'line 1,\n"line 2"' },
  })
  expect(importCells('0', rows, columns, original, false, [0, 1])).toEqual({
    a: { note: 'keep', qty: 0 },
  })
  expect(original.a.qty).toBe(1)
})
test.each([
  'id,qty\na,1\nb,11',
  'id,qty\na,1\na,2',
  'id,note\na,"open',
  'id,qty\nunknown,3',
  'id,qty,qty\na,1,2',
  'id,__proto__\na,value',
  'id,qty\na,2,extra',
  'id,qty\na,',
])('rejects invalid CSV without partial updates — %s', (text) => {
  const value = { a: { qty: 4 } }
  expect(() => importCells(text, rows, columns, value, true)).toThrow()
  expect(value).toEqual({ a: { qty: 4 } })
})
test('rejects oversized pastes, unsafe or duplicate IDs and invalid choices', () => {
  expect(() => importCells('1\t2', rows, columns, {}, false, [0, 1])).toThrow()
  expect(validMatrix([...rows, rows[0]], columns)).toBe(false)
  expect(validMatrix([{ id: 'constructor', label: 'Invalid' }], columns)).toBe(
    false,
  )
  expect(validChoice(['a', 'a'], rows, true, true)).toBe(false)
  expect(validChoice('unknown', rows, false, false)).toBe(false)
})
