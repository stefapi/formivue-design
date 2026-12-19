import { flushPromises, mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createStructureSource, parseStructureJson } from '../index'
import { StructureSource } from '../vue'

test('retains the last accepted text for lossless recovery including null and escaped keys', () => {
  const state = createStructureSource<unknown>()
  const text = ' { "aa/b~1" : [false, null, "", 0, 1.20e-3] } '
  expect(state.read(text, parseStructureJson).value).toEqual({
    'aa/b~1': [false, null, '', 0, 0.0012],
  })
  for (const invalid of [
    '{"a":1,"\\u0061":2}',
    '9007199254740993',
    '[1,]',
    '/*x*/{}',
    '1e-500',
  ]) {
    expect(state.read(invalid, parseStructureJson).ok).toBe(false)
    expect(state.last).toBe(text)
  }
  expect(state.write(null)).toBe('null')
  expect(state.read('false', parseStructureJson).value).toBe(false)
})

test('loads Monaco only on request, synchronizes without echoes and cleans up on toggle', async () => {
  const dispose = vi.fn(),
    modelDispose = vi.fn(),
    unsubscribe = vi.fn(),
    onEdit = vi.fn()
  let value = ''
  let change = () => {}
  const create = vi.fn(
    (_host: HTMLElement, options: Record<string, unknown>) => {
      value = String(options.value)
      return {
        getValue: () => value,
        setValue: (newValue: string) => {
          value = newValue
          change()
        },
        onDidChangeModelContent: (listener: () => void) => {
          change = listener
          return { dispose: unsubscribe }
        },
        getModel: () => ({
          dispose: modelDispose,
          getOffsetAt: () => 0,
          getPositionAt: () => ({}),
        }),
        getSelection: () => ({
          getStartPosition: () => 0,
          getEndPosition: () => 0,
        }),
        executeEdits: vi.fn(),
        focus: vi.fn(),
        dispose,
      }
    },
  )
  let resolve!: () => void
  let gate = new Promise<void>((done) => {
    resolve = done
  })
  const loadMonaco = vi.fn(async () => {
    await gate
    return { editor: { create } }
  })
  const view = mount(StructureSource, {
    props: { source: '{}', loadMonaco, onEdit },
  })
  try {
    expect(loadMonaco).not.toHaveBeenCalled()
    const toggle = () => view.get('[aria-pressed]').trigger('click')
    await toggle()
    await view.setProps({ source: '{"draft":1}' })
    resolve()
    await flushPromises()
    expect(value).toBe('{"draft":1}')
    expect(view.find('textarea').exists()).toBe(false)
    value = '{"draft":2}'
    change()
    expect(onEdit).toHaveBeenLastCalledWith(value)
    await view.setProps({ source: '{"tree":true}' })
    expect(value).toBe('{"tree":true}')
    expect(onEdit).toHaveBeenCalledTimes(1)
    await toggle()
    expect(view.get('textarea').element.value).toBe(value)
    for (const cleanup of [dispose, modelDispose, unsubscribe])
      expect(cleanup).toHaveBeenCalledTimes(1)
    gate = new Promise<void>((done) => {
      resolve = done
    })
    await toggle()
    view.unmount()
    resolve()
    await flushPromises()
    expect(create).toHaveBeenCalledTimes(1)
  } finally {
    if (view.exists()) view.unmount()
  }
})
