import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { test, expect, onTestFinished, vi } from 'vitest'
import {
  createStructureSession,
  type StructureSessionAdapter,
  type StructureSeed,
} from '../index'
import { StructureTree, type TreeCommand } from '../vue'

const property = (name: string) => ({ kind: 'property', name }) as const
const adapter: StructureSessionAdapter<null, string> = {
  open(): StructureSeed<string> {
    return {
      value: 'object',
      children: [
        {
          slot: property('client'),
          value: 'object',
          children: [{ slot: property('city'), value: 'string' }],
        },
        { slot: property('amount'), value: 'number' },
        { slot: property('amount_2'), value: 'number' },
        { slot: property('other'), value: 'object' },
        { slot: { kind: 'fixed', name: 'source' }, value: 'field' },
      ],
    }
  },
  describeNode: ({ value }) => ({
    kind: value,
    capabilities: [
      'inspect',
      'duplicate',
      'reorder',
      'move',
      'remove',
      'expand',
      ...(value === 'object' ? ['add' as const] : []),
    ],
  }),
  validate: (_root, _previous, command) =>
    command.type === 'move' &&
    command.slot.kind === 'property' &&
    command.slot.name === 'city'
      ? { status: 'rejected', reason: 'linked' }
      : { status: 'valid', document: null },
}

function setup(readOnly = false) {
  const s = createStructureSession(adapter, null, undefined)
  const dispatch = vi.fn((command: TreeCommand) => s.dispatch(command))
  const w = mount(StructureTree, {
    attachTo: document.body,
    props: { root: s.root, locale: 'fr', dispatch, readOnly },
  })
  onTestFinished(() => w.unmount())
  const rows = () => w.findAll('[role=treeitem]')
  const row = (name: string) =>
    rows().find((el) => el.get('.fv-structure-name').text() === name)!
  const update = async () => {
    await w.setProps({ root: s.root })
    await nextTick()
  }
  const click = async (action: string) =>
    w.get('[data-action="' + action + '"]').trigger('click')
  const key = async (name: string, key: string, mods = {}) => {
    await row(name).trigger('keydown', { key, ...mods })
    await nextTick()
  }
  return { s, w, dispatch, row, rows, update, click, key }
}

test('duplicates a named branch via context menu and avoids collisions with existing names', async () => {
  const { s, w, row, click, update } = setup()
  const original = s.root.children[0]
  await row('client').trigger('contextmenu')
  await nextTick()
  const buttons = w.findAll('[role=menuitem]')
  expect(document.activeElement).toBe(buttons[0].element)
  await buttons[0].trigger('keydown', { key: 'ArrowUp' })
  expect(document.activeElement).toBe(buttons.at(-1)?.element)
  await click('duplicate')
  await update()
  const copy = s.root.children[1]
  expect(copy.path).toEqual(['client_2'])
  expect(copy.children[0].id).not.toBe(original.children[0].id)
  expect(w.find('[role=menu]').exists()).toBe(false)
  await row('amount').trigger('keydown', { key: 'd', ctrlKey: true })
  await update()
  expect(s.root.children[3].path).toEqual(['amount_3'])
})

test('reorders, indents and outdents with Alt and the arrow keys', async () => {
  const { s, key, update, row } = setup()
  const id = s.root.children[1].id
  const alt = { altKey: true }
  await key('amount', 'ArrowDown', alt)
  await update()
  expect(s.root.children[2].id).toBe(id)
  await key('amount', 'ArrowUp', alt)
  await update()
  await key('amount', 'ArrowRight', alt)
  await update()
  expect(s.root.children[0].children[1].id).toBe(id)
  expect(document.activeElement).toBe(row('amount').element)
  await key('amount', 'ArrowLeft', alt)
  await update()
  expect(s.root.children[1].id).toBe(id)
})

test('offers target placement from the keyboard, with Escape to cancel', async () => {
  const { s, w, key, click, update } = setup()
  await key('amount', 'F10', { shiftKey: true })
  await click('move')
  await key('other', 'Escape')
  expect(w.emitted('command')).toBeUndefined()
  await key('amount', 'ContextMenu')
  await click('move')
  await key('other', 'Enter')
  await click('inside')
  await update()
  expect(s.root.children[2].children[0].path).toEqual(['other', 'amount'])
})

test('rejects external drops and cycles and resolves final sibling position for a local drop', async () => {
  const { s, row, dispatch, update } = setup()
  await row('other').trigger('drop')
  expect(dispatch).not.toHaveBeenCalled()
  await row('client').get('.fv-structure-toggle').trigger('click')
  await row('client').trigger('dragstart')
  await row('city').trigger('drop')
  expect(dispatch).not.toHaveBeenCalled()
  await row('amount').trigger('dragstart')
  await row('amount_2').trigger('dragover')
  expect(row('amount_2').attributes('data-drop')).toBe('after')
  await row('amount_2').trigger('drop')
  await update()
  expect(s.root.children[2].path).toEqual(['amount'])
  await row('amount').trigger('dragstart')
  await row('other').trigger('drop')
  await update()
  expect(s.root.children[2].children[0].path).toEqual(['other', 'amount'])
})

test('hides editing controls in read-only mode and protects fixed slots', async () => {
  const { w, key, row, dispatch } = setup(true)
  expect(w.find('.fv-structure-more').exists()).toBe(false)
  await key('amount', 'd', { ctrlKey: true })
  await row('amount').trigger('contextmenu')
  expect(w.find('[role=menu]').exists()).toBe(false)
  expect(dispatch).not.toHaveBeenCalled()
  await w.setProps({ readOnly: false })
  expect(row('source').find('button').exists()).toBe(false)
  expect(row('source').attributes('draggable')).toBe('false')
})

test('refuses colliding move and copy commands without altering the draft', () => {
  const { s } = setup()
  const before = s.draft
  const id = s.root.children[1].id
  expect(s.dispatch({ type: 'reorder', id, at: 4 })).toMatchObject({
    status: 'rejected',
  })
  expect(
    s.dispatch({ type: 'duplicate', id, slot: property('amount') }),
  ).toMatchObject({ status: 'rejected' })
  expect(
    s.dispatch({
      type: 'move',
      id,
      parentId: s.root.children[0].id,
      slot: property('city'),
    }),
  ).toMatchObject({ status: 'rejected' })
  expect(s.draft).toEqual(before)
})

test('keeps focus and state on a domain veto and dismisses a menu without dispatch', async () => {
  const { w, s, key, row, dispatch } = setup()
  const before = s.draft
  await row('client').get('.fv-structure-toggle').trigger('click')
  await row('city').get('button').trigger('click')
  await w.get('[role=menuitem]').trigger('keydown', { key: 'Escape' })
  await nextTick()
  expect(document.activeElement).toBe(row('city').element)
  expect(dispatch).not.toHaveBeenCalled()
  await key('city', 'ArrowLeft', { altKey: true })
  expect(w.get('[role=status]').text()).toContain('Action indisponible')
  expect(dispatch).toHaveBeenCalledTimes(1)
  expect(s.draft).toEqual(before)
  expect(document.activeElement).toBe(row('city').element)
})
