import { mount, flushPromises } from '@vue/test-utils'
import { expect, vi, test } from 'vitest'
import {
  AutoComplete,
  Mentions,
  SuggestionLoaderKey,
  type SuggestionRequest,
  type SuggestionOption,
} from '../index'

test('remote suggestions debounce input, ignore obsolete responses, retry and cancel on unmount', async () => {
  const pending: {
    request: SuggestionRequest
    resolve: (items: SuggestionOption[]) => void
    reject: () => void
  }[] = []
  const load = (request: SuggestionRequest) =>
    new Promise<SuggestionOption[]>((resolve, reject) =>
      pending.push({ request, resolve, reject }),
    )
  const view = mount(AutoComplete, {
    props: { remote: true, connector: 'cities', minChars: 2, debounce: 10 },
    global: { provide: { [SuggestionLoaderKey as symbol]: load } },
  })
  try {
    const input = view.get('input')
    await input.setValue('Pa')
    await input.setValue('Par')
    await vi.waitFor(() => expect(pending).toHaveLength(1))
    expect(pending[0].request.query).toBe('Par')
    await input.setValue('Paris')
    expect(pending[0].request.signal.aborted).toBe(true)
    await vi.waitFor(() => expect(pending).toHaveLength(2))
    pending[1].resolve([{ value: 1, label: 'Paris' }])
    await flushPromises()
    pending[0].resolve([{ value: 2, label: 'Parma' }])
    await flushPromises()
    expect(view.get('[role=option]').text()).toBe('Paris')
    await input.setValue('Lyon')
    await vi.waitFor(() => expect(pending).toHaveLength(3))
    pending[2].reject()
    await flushPromises()
    await view.get('button').trigger('click')
    await vi.waitFor(() => expect(pending).toHaveLength(4))
    pending[3].resolve([])
    await flushPromises()
    expect(view.text()).toContain('No suggestions')
    await input.setValue('Berlin')
    await vi.waitFor(() => expect(pending).toHaveLength(5))
  } finally {
    view.unmount()
  }
  expect(pending[4].request.signal.aborted).toBe(true)
})

test('remote mentions only send the active prefix and query', async () => {
  const load = vi.fn(async () => [{ value: 'eva', label: 'Éva' }])
  const view = mount(Mentions, {
    props: { remote: true, prefixes: ['$', '/'], debounce: 0 },
    global: { provide: { [SuggestionLoaderKey as symbol]: load } },
  })
  try {
    await view.get('textarea').setValue('Private note\n/ev')
    await vi.waitFor(() => expect(load).toHaveBeenCalledOnce())
    expect(load).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'ev', prefix: '/' }),
    )
    expect(JSON.stringify(load.mock.calls)).not.toContain('Private')
  } finally {
    view.unmount()
  }
})
