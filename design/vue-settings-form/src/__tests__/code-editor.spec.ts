import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { expect, test, vi } from 'vitest'
import { MonacoInput, provideCodeEditor } from '../index'

test('the plain editor keeps incomplete JSON local and accepts corrected values', async () => {
  const onChange = vi.fn()
  const wrapper = mount(MonacoInput, {
    props: { language: 'json', value: '{}', onChange },
  })
  const field = wrapper.get('textarea')
  await field.setValue('{')
  expect(field.attributes('aria-invalid')).toBe('true')
  expect(onChange).not.toHaveBeenCalled()
  await field.setValue('{"width": 10}')
  expect(onChange).toHaveBeenCalledWith('{"width": 10}')
  expect(field.attributes('aria-invalid')).toBe('false')
  await wrapper.setProps({ value: '[]' })
  expect(field.element.value).toBe('[]')
  wrapper.unmount()
})

test('the editor is scoped to its app and the fallback supports expressions and read-only views', async () => {
  const plugin = {
    install(app) {
      provideCodeEditor(app, {
        id: 'custom',
        settings: { MonacoInput: () => h('output', 'custom') },
      })
    },
  }
  const custom = mount(MonacoInput, { global: { plugins: [plugin] } })
  expect(custom.get('output').text()).toBe('custom')
  const onChange = vi.fn()
  const plain = mount(MonacoInput, {
    props: {
      language: 'javascript.expression',
      onChange,
      defaultValue: 'true',
    },
  })
  const field = plain.get('textarea')
  expect(field.element.value).toBe('true')
  await field.setValue('false')
  expect(onChange).toHaveBeenCalledWith('false')
  await plain.setProps({ options: { readOnly: true } })
  expect(field.element.readOnly).toBe(true)
  await field.setValue('true')
  expect(onChange).toHaveBeenCalledTimes(1)
  plain.unmount()
  custom.unmount()
})
