import { test, expect } from 'vitest'
import {
  createNumberSummary,
  summarizeRows,
  isRowFilter,
  type RowCondition,
} from '../index'

test.each<[RowCondition['operator'], RowCondition['value'], number]>([
  ['eq', 0, 1],
  ['neq', 0, 6],
  ['gt', 0, 1],
  ['gte', 0, 2],
  ['lt', 0, 0],
  ['lte', 0, 1],
  ['contains', '0', 1],
  ['empty', undefined, 3],
  ['notEmpty', undefined, 4],
])('applies %s to raw values before counting', (operator, value, count) => {
  const rows = [0, 1, '0', false, ' ', [], undefined].map((status) => ({
    status,
  }))
  const result = summarizeRows(
    rows,
    [['amount']],
    createNumberSummary,
    undefined,
    { mode: 'all', conditions: [{ field: 'status', operator, value }] },
  )
  expect(result.total[0].result().count).toBe(count)
})

test('filters reject unsafe paths and invalid operands', () => {
  for (const condition of [
    { field: 'constructor.name', operator: 'empty' },
    { field: 'items.*.price', operator: 'notEmpty' },
    { field: 'quantity', operator: 'gt', value: '2' },
    { field: 'quantity', operator: 'gte', value: Infinity },
    { field: 'quantity', operator: 'other', value: 1 },
  ])
    expect(isRowFilter({ mode: 'all', conditions: [condition] })).toBe(false)
})
