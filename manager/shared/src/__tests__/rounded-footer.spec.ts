import { expect, test } from 'vitest'
import {
  createRoundedFooterSummary,
  distributeFooterRounding,
  footerRoundingChanges,
  type GroupKey,
} from '../index'

function group(...values: number[]) {
  const summary = createRoundedFooterSummary('sum', { decimals: 2 })
  values.forEach(summary.add)
  return summary
}

test('distributes multiple cents in signed remainder order, skipping empty groups', () => {
  const groups = new Map<GroupKey, ReturnType<typeof group>>([
    ['empty', group(NaN)],
    [null, group(1.002)],
    [false, group(1.004)],
    ['a', group(1.003)],
  ])
  const changes = distributeFooterRounding('305e-2', groups)
  expect(changes).toEqual(
    new Map<GroupKey, string>([
      [null, '101e-2'],
      [false, '102e-2'],
      ['a', '102e-2'],
    ]),
  )
  expect(groups.get(false)?.result()).toBe('100e-2')
  expect(distributeFooterRounding('3000e-3', groups).size).toBe(0)
  expect(distributeFooterRounding(null, groups).size).toBe(0)
})

test('subtracts the spare cent from the most over-rounded group and keeps typed keys distinct', () => {
  const groups = new Map<GroupKey, ReturnType<typeof group>>([
    [1, group(1.008)],
    ['1', group(1.005)],
  ])
  expect(distributeFooterRounding('2010e-3', groups)).toEqual(
    new Map([['1', '100e-2']]),
  )
})

test('prorates signed corrections by magnitude and assigns remaining units by fractional quota', () => {
  const groups = new Map([
    ['small', group(-1)],
    ['large', group(3)],
    ['zero', group(0)],
  ])
  const options = { method: 'proportional' } as const
  expect(distributeFooterRounding('205e-2', groups, options)).toEqual(
    new Map([
      ['large', '304e-2'],
      ['small', '-99e-2'],
    ]),
  )
  expect(distributeFooterRounding('195e-2', groups, options)).toEqual(
    new Map([
      ['large', '296e-2'],
      ['small', '-101e-2'],
    ]),
  )
  const zeros = new Map([
    ['B', group(0)],
    ['A', group(0)],
  ])
  expect(distributeFooterRounding('1e-2', zeros, options)).toEqual(
    new Map([['A', '1e-2']]),
  )
})

test('targets the exact group key or falls back to largest remainders for absent or empty groups', () => {
  const groups = new Map<GroupKey, ReturnType<typeof group>>([
    ['0', group(1.004)],
    [0, group(2.003)],
    [null, group(3.002)],
    [false, group(NaN)],
  ])
  const distribute = (group: GroupKey) =>
    distributeFooterRounding('603e-2', groups, { method: 'designated', group })
  expect(distribute(0)).toEqual(new Map([[0, '203e-2']]))
  expect(distribute(null)).toEqual(new Map([[null, '303e-2']]))
  expect(distribute(false)).toEqual(distribute('missing'))
  expect(distribute('missing')).toEqual(
    distributeFooterRounding('603e-2', groups),
  )
})

test('exposes signed shares at allocation precision alongside adjusted subtotals', () => {
  const groups = new Map([
    ['A', group(1)],
    ['B', group(3)],
  ])
  expect(
    footerRoundingChanges('3995e-3', groups, { method: 'proportional' }),
  ).toEqual(
    new Map([
      ['A', { adjusted: '999e-3', adjustment: '-1e-3' }],
      ['B', { adjusted: '2996e-3', adjustment: '-4e-3' }],
    ]),
  )
  expect(
    footerRoundingChanges('401e-2', groups, {
      method: 'designated',
      group: 'B',
    }),
  ).toEqual(new Map([['B', { adjusted: '301e-2', adjustment: '1e-2' }]]))
})
