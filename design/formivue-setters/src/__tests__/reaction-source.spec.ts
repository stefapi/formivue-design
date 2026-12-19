import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { expect, test, vi, onTestFinished } from 'vitest'
import { TreeNode } from '@formivue-design/core'
import {
  ReactionSequenceEditor,
  ReactionEditor,
  reactionTemplate,
} from '../reaction-editor'
import type { LoadMonaco } from '@formivue-design/structure-editor/vue'

const price = { scope: 'field', path: 'price', type: 'number' } as const
const context = { sources: [price], valueType: 'number' as const }
const threshold = reactionTemplate('threshold', price)
const initial = [{ reaction: threshold }]
const doc = (entries: unknown[]) => JSON.stringify({ entries, version: 1 })
const title = (value: string) => ({
  reaction: {
    dependencies: [],
    fulfill: [{ property: 'title', value: { kind: 'literal', value } }],
  },
})

async function setup(loadMonaco?: LoadMonaco, owner?: TreeNode) {
  const view = mount(ReactionSequenceEditor, {
    props: { context, initial, loadMonaco, owner },
  })
  onTestFinished(() => view.unmount())
  await nextTick()
  const click = async (label: string) => {
    await view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
    await nextTick()
  }
  const source = () => view.get<HTMLTextAreaElement>('.fv-rx-footer textarea')
  const edit = async (text: string) => {
    await source().setValue(text)
    await nextTick()
  }
  return { view, click, source, edit }
}

test('replaces the full sequence atomically and keeps accepted formatting until a visual change', async () => {
  const { view, source, edit, click } = await setup()
  const next = doc([title('First'), ...initial])
  await edit(next)
  expect(source().element.value).toBe(next)
  expect(view.findAll('.fv-rx-order [aria-pressed]')).toHaveLength(2)
  await view
    .findAll('[role=treeitem]')
    .find((el) => el.text().includes('fulfill'))!
    .get('.fv-structure-toggle')
    .trigger('click')
  expect(
    view.findAll('[role=treeitem]').some((n) => n.text().includes('title')),
  ).toBe(true)
  for (const invalid of [
    '{"entries":',
    '{"entries":[],"version":1,"version":1}',
    doc([
      title('not applied'),
      {
        ...initial[0],
        target: { kind: 'ref', scope: 'field', path: 'missing' },
      },
    ]),
    doc([
      title('not applied'),
      {
        reaction: { dependencies: [], fulfill: [] },
        request: { connector: 'missing', mode: 'manual', debounceMs: 0 },
      },
    ]),
    doc([title('{{danger()}}')]),
    doc([
      title('not applied'),
      {
        reaction: {
          ...threshold,
          dependencies: [
            {
              name: 'input',
              source: { kind: 'ref', scope: 'field', path: 'absent' },
            },
          ],
        },
      },
    ]),
  ]) {
    await edit(invalid)
    expect(source().attributes('aria-invalid')).toBe('true')
    expect(source().element.value).toBe(invalid)
    expect(view.findAll('.fv-rx-order [aria-pressed]')).toHaveLength(2)
    await click('Save reactions')
    expect(view.emitted('confirm')).toBeUndefined()
  }
  await click('Restore last valid JSON')
  expect(source().element.value).toBe(next)
  await click('Move down')
  expect(JSON.parse(source().element.value).entries).toEqual([
    ...initial,
    title('First'),
  ])
  await click('Save reactions')
  expect(view.emitted('confirm')).toEqual([[[...initial, title('First')]]])
  expect(initial[0].reaction).toEqual(threshold)
})

test('synchronizes selected condition and visual controls in both directions and refuses an invalid type', async () => {
  const { view, edit, source, click } = await setup()
  const condition = view
    .findAll('[role=treeitem]')
    .find((n) => n.get('.fv-structure-name').text().includes('when'))!
  await condition.trigger('click')
  const expression = () =>
    view.get<HTMLTextAreaElement>('.fv-expression textarea')
  const right = () =>
    view.get<HTMLInputElement>('.fv-expression [data-path="/right"] input')
  await right().setValue('35')
  expect(
    JSON.parse(source().element.value).entries[0].reaction.when.right.value,
  ).toBe(35)
  const next = JSON.parse(source().element.value)
  next.entries[0].reaction.when.right.value = 17
  await edit(JSON.stringify(next))
  expect(right().element.value).toBe('17')
  const before = expression().element.value
  await expression().setValue('{"kind":"literal","value":2}')
  expect(expression().attributes('aria-invalid')).toBe('true')
  await view.findAll('[role=treeitem]')[0].trigger('click')
  expect(expression().element.value).toBe('{"kind":"literal","value":2}')
  expect(right().element.value).toBe('17')
  await click('Review errors')
  expect(view.emitted('confirm')).toBeUndefined()
  await click('Restore last valid JSON')
  expect(expression().element.value).toBe(before)
  await expression().setValue('{"kind":"literal","value":true}')
  await nextTick()
  expect(JSON.parse(source().element.value).entries[0].reaction.when).toEqual({
    kind: 'literal',
    value: true,
  })
  expect(view.get('.fv-expression output').text()).toContain('true')
  await click('Save reactions')
  expect(view.emitted('confirm')).toHaveLength(1)
})

test('accepts a pasted document on an empty field and leaves opaque JavaScript untouched', async () => {
  const execute = vi.fn()
  const owner = new TreeNode({
    componentName: 'Field',
    props: { name: 'note', 'x-reactions': [execute, '{{danger()}}'] },
  })
  const view = mount(ReactionSequenceEditor, { props: { context, owner } })
  onTestFinished(() => view.unmount())
  await view
    .findAll('button')
    .find((b) => b.text() === 'Edit JSON')!
    .trigger('click')
  await view.get('.fv-rx-footer textarea').setValue(doc([title('Ready')]))
  await flushPromises()
  expect(view.text()).not.toContain('danger()')
  await view.get('.fv-rx-footer .fv-rx-primary').trigger('click')
  expect(view.emitted('confirm')).toEqual([[[title('Ready')]]])
  expect(execute).not.toHaveBeenCalled()
  expect(owner.props['x-reactions'][1]).toBe('{{danger()}}')
})

test('falls back to the textarea and retains drafts when the optional loader fails', async () => {
  const loader = vi.fn(async () => {
    throw new Error('offline')
  })
  const { view, click, source, edit } = await setup(loader)
  expect(loader).not.toHaveBeenCalled()
  await edit('{')
  await click('Monaco')
  await flushPromises()
  expect(loader).toHaveBeenCalledTimes(1)
  expect(view.text()).toContain('Monaco unavailable')
  expect(source().element.value).toBe('{')
  await click('Restore last valid JSON')
  expect(JSON.parse(source().element.value).entries).toEqual(initial)
})

test('the single editor restores the prior document after an invalid tree or text change', async () => {
  const view = mount(ReactionEditor, { props: { context, initial: threshold } })
  onTestFinished(() => view.unmount())
  const source = () => view.get<HTMLTextAreaElement>('.fv-rx-footer textarea')
  const text = JSON.stringify(title('New').reaction)
  await source().setValue(text)
  expect(source().element.value).toBe(text)
  await source().setValue('{"dependencies":[],"fulfill":[]}')
  expect(source().attributes('aria-invalid')).toBe('true')
  await view
    .findAll('button')
    .find((b) => b.text() === 'Restore last valid JSON')!
    .trigger('click')
  expect(source().element.value).toBe(text)
  await view.get('.fv-rx-footer .fv-rx-primary').trigger('click')
  expect(view.emitted('confirm')).toEqual([[title('New').reaction]])
})

test('Monaco uses the live document, preserves its model through edits and cleans up on toggle', async () => {
  let text = ''
  let notify = () => {}
  const dispose = vi.fn()
  const create = vi.fn(
    (_host: HTMLElement, options: Record<string, unknown>) => {
      text = String(options.value)
      return {
        getValue: () => text,
        setValue: (next: string) => {
          text = next
          notify()
        },
        onDidChangeModelContent: (listener: () => void) => {
          notify = listener
          return { dispose: vi.fn() }
        },
        getModel: () => ({
          dispose: vi.fn(),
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
  const load = vi.fn(async () => ({ editor: { create } }))
  const { view, click, source } = await setup(load)
  expect(load).not.toHaveBeenCalled()
  await click('Monaco')
  await flushPromises()
  expect(JSON.parse(text).entries).toEqual(initial)
  text = doc([title('First'), title('Second')])
  notify()
  await flushPromises()
  expect(text).toBe(doc([title('First'), title('Second')]))
  expect(create).toHaveBeenCalledTimes(1)
  expect(dispose).not.toHaveBeenCalled()
  await click('Move down')
  expect(JSON.parse(text).entries).toEqual([title('Second'), title('First')])
  text = '{'
  notify()
  await nextTick()
  expect(view.get('.fv-rx-footer [role=alert]').text()).toContain(
    'Invalid JSON',
  )
  await click('Monaco')
  expect(source().element.value).toBe('{')
  expect(dispose).toHaveBeenCalledTimes(1)
})

test('restores a visual draft after deleting the last action without committing invalid input', async () => {
  const view = mount(ReactionEditor, {
    props: { context, initial: title('Keep').reaction },
  })
  onTestFinished(() => view.unmount())
  const action = () =>
    view.findAll('[role=treeitem]').find((el) => el.text().includes('title'))
  await view
    .findAll('[role=treeitem]')
    .find((el) => el.text().includes('fulfill'))!
    .get('.fv-structure-toggle')
    .trigger('click')
  await action()!.trigger('click')
  await view
    .findAll('button')
    .find((b) => b.text() === 'Remove')!
    .trigger('click')
  expect(view.find('.fv-rx-footer textarea').exists()).toBe(false)
  await view
    .findAll('button')
    .find((b) => b.text() === 'Restore last valid JSON')!
    .trigger('click')
  expect(
    JSON.parse(
      view.get<HTMLTextAreaElement>('.fv-rx-footer textarea').element.value,
    ),
  ).toEqual(title('Keep').reaction)
  expect(view.emitted('confirm')).toBeUndefined()
})
