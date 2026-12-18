import { expect, test } from 'vitest'
import { footerDisplay } from '../array-base/footer-format'
import type { FooterFormat, NumberAggregate } from '@formivue/shared'

function display(
  values: unknown[],
  settings: FooterFormat,
  op: NumberAggregate = 'sum',
) {
  const summary = footerDisplay(op, { locale: 'en-US' }, settings)()
  values.forEach((value) => summary.add(value))
  return summary.text()
}

test.each([
  ['halfEven', '1.00', '-1.00'],
  ['halfUp', '1.01', '-1.01'],
  ['floor', '1.00', '-1.01'],
  ['ceil', '1.01', '-1.00'],
  ['trunc', '1.00', '-1.00'],
] as const)(
  'rounds positives and negatives with %s after aggregation',
  (roundingMode, positive, negative) => {
    const settings = { precision: 2, roundingMode }
    expect(display([0.1, 0.905], settings)).toBe(positive)
    expect(display([-1, -1.01, null], settings, 'average')).toBe(negative)
    expect(display([0.1, 0.2], settings)).toBe('0.30')
  },
)

test('applies decimal places after scaling percentages and handles empty and extreme values', () => {
  const settings: FooterFormat = {
    format: 'percent',
    precision: 1,
    roundingMode: 'halfEven',
  }
  expect(display([0.1245], settings)).toBe('12.4%')
  expect(display([0.1255], settings)).toBe('12.6%')
  expect(display([0.1255, 0.1245], settings, 'min')).toBe('12.4%')
  expect(display([0.1255, 0.1245], settings, 'max')).toBe('12.6%')
  expect(display([1e-8], { precision: 10, roundingMode: 'ceil' })).toBe(
    '0.0000000100',
  )
  expect(display([1e21, 0.125, -1e21], { precision: 2 })).toBe('0.13')
  expect(display([null, Infinity], settings, 'average')).toBe('—')
  expect(display([], settings)).toBe('0.0%')
  expect(display([Number.MAX_VALUE, Number.MAX_VALUE], { precision: 2 })).toBe(
    '—',
  )
  expect(display([-0.001], { precision: 0, roundingMode: 'trunc' })).toBe('0')
})

test.each([
  ['halfEven', '2.00', '-2.00'],
  ['halfUp', '2.02', '-2.02'],
  ['floor', '2.00', '-2.02'],
  ['ceil', '2.02', '-2.00'],
  ['trunc', '2.00', '-2.00'],
] as const)(
  'rounds each row with %s independently of final rounding',
  (roundingMode, positive, negative) => {
    const settings: FooterFormat = {
      precision: 2,
      roundingMode,
      roundingStage: 'row',
    }
    expect(display([1.005, 1.005], settings)).toBe(positive)
    expect(display([-1.005, -1.005], settings)).toBe(negative)
    expect(
      display([1.005, 1.005], { ...settings, roundingStage: 'final' }),
    ).toBe('2.01')
  },
)

test('row rounding handles average precision, ratios, missing values and counts', () => {
  const settings: FooterFormat = { precision: 2, roundingStage: 'row' }
  expect(display([1.004, 1.005, null, Infinity], settings, 'average')).toBe(
    '1.01',
  )
  expect(display([1.004, 1.005], { precision: 2 }, 'average')).toBe('1.00')
  expect(
    display([0.1245, 0.1245], { ...settings, format: 'percent', precision: 1 }),
  ).toBe('25.0%')
  expect(
    display([1e-8, 1e-8], { ...settings, precision: 7, roundingMode: 'ceil' }),
  ).toBe('0.0000002')
  expect(display([-1.005, 1.004], settings, 'min')).toBe('-1.01')
  expect(display([-1.005, 1.004], settings, 'max')).toBe('1.00')
  expect(display([null, Infinity], settings, 'average')).toBe('—')
  expect(display([null, Infinity], { roundingStage: 'row' }, 'count')).toBe('2')
})

test('formats signed adjustments in the subtotal unit and retains finer allocation precision', () => {
  const percent = footerDisplay(
    'sum',
    { locale: 'en-US' },
    { format: 'percent', precision: 1 },
  )()
  expect(percent.text('1e-3', true)).toBe('+0.1%')
  expect(percent.text('-1e-4', true)).toBe('-0.01%')
  expect(percent.text('0', true)).toBe('0.0%')
  expect(percent.text('1e-3')).toBe('0.1%')
  const usd = footerDisplay(
    'sum',
    { locale: 'en-US' },
    { format: 'currency', currency: 'USD', precision: 2 },
  )()
  expect(usd.text('1e-2', true)).toBe('+$0.01')
  expect(usd.text('-1e-3', true)).toBe('-$0.001')
})
