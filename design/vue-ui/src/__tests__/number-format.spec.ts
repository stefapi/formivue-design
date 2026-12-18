import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { NumberPicker, formatNumber } from '../index'

test.each([
  ['currency', 1234.567, '1 234,57 €', '1234,5678', 1234.5678],
  ['percent', 0.12567, '12,57 %', '12,345', 0.12345],
  ['decimal', -1234.567, '-1 234,57', '-23,456', -23.456],
] as const)(
  'formats and edits French %s without losing precision',
  async (format, value, display, text, expected) => {
    const onChange = vi.fn()
    const props = { value, format, locale: 'fr-FR', precision: 2, onChange }
    const view = mount(NumberPicker, { props })
    const input = view.get('input')
    expect(input.element.value).toBe(display)
    expect(input.attributes('aria-valuetext')).toBe(display)
    expect(formatNumber(value, props)).toBe(display)
    await input.trigger('focus')
    await input.trigger('blur')
    expect(onChange).not.toHaveBeenCalled()
    expect(input.element.value).toBe(display)
    await input.trigger('focus')
    await input.setValue(text)
    await input.trigger('blur')
    expect(onChange).toHaveBeenLastCalledWith(expected)
    await view.setProps({ value: expected })
    expect(input.element.value).toBe(formatNumber(expected, props))
    await input.trigger('focus')
    await input.setValue('')
    await input.trigger('blur')
    expect(onChange).toHaveBeenLastCalledWith(null)
    view.unmount()
  },
)
test('formats zero, currencies and grouping, tolerates incomplete settings', async () => {
  expect(formatNumber(0, { format: 'percent', locale: 'en-US' })).toBe('0%')
  expect(formatNumber(null, { format: 'currency' })).toBeUndefined()
  expect(formatNumber(1234.5, { locale: 'fr-FR', useGrouping: false })).toBe(
    '1234,5',
  )
  expect(
    formatNumber(1234, {
      format: 'currency',
      locale: 'en-US',
      currency: 'jpy',
    }),
  ).toBe('¥1,234')
  const view = mount(NumberPicker, {
    props: {
      format: 'currency',
      locale: 'bad_locale',
      currency: 'E',
      value: 1.2345,
      precision: -1,
    },
  })
  expect(view.get('input').element.value).toBe('€1.23')
  await view.setProps({ locale: 'en-US', currency: 'USD', precision: 3 })
  expect(view.get('input').element.value).toBe('$1.235')
  view.unmount()
})
