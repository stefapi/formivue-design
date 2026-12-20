import { flushPromises, mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { renameActionStep, type ActionDocument } from '@formivue/actions'
import { ActionBuilder, GlobalActionManager } from '../index'

const doc: ActionDocument = {
  version: 1,
  events: {
    click: [{ id: 'check', type: 'form.validate' }],
    blur: [{ id: 'blur', type: 'form.reset' }],
  },
}
test('syncs both directions, restores exact text on error, preserves other events and isolates conflicts', async () => {
  const loadMonaco = vi.fn(async () => {
    throw new Error('offline')
  })
  const view = mount(ActionBuilder, {
    props: { document: doc, fields: [], loadMonaco },
  })
  try {
    const open = () => view.get('[data-actions-json]').trigger('click')
    const apply = () => view.get('[data-actions-apply]')
    await open()
    const text = () => view.get('textarea')
    expect(loadMonaco).not.toHaveBeenCalled()
    await view
      .findAll('button')
      .find((b) => b.text() === 'Monaco')!
      .trigger('click')
    await flushPromises()
    expect(loadMonaco).toHaveBeenCalledOnce()
    const accepted = '  ' + JSON.stringify({ ...doc, policy: 'queue' })
    await text().setValue(accepted)
    for (const raw of [
      '{',
      accepted.replace('"version":1', '"version":1,"version":1'),
      accepted.replace('"form.validate"', '"field.reset","field":"ghost"'),
    ]) {
      await text().setValue(raw)
      expect(apply().attributes('disabled')).toBeDefined()
      expect(
        view.get('[data-actions-visual]').attributes('disabled'),
      ).toBeDefined()
    }
    await view
      .findAll('button')
      .find((b) => b.text().includes('Restore last'))!
      .trigger('click')
    expect(text().element.value).toBe(accepted)
    await view.get('[data-actions-visual]').trigger('click')
    await view.findAll('[role=treeitem]')[1].trigger('click')
    await view.get('[data-action-identifier]').setValue('review')
    await view.findAll('[role=treeitem]')[0].trigger('click')
    await view.get('[data-action-add="command"]').trigger('click')
    await open()
    const edited = JSON.parse(text().element.value)
    expect(edited.events.click).toHaveLength(2)
    expect(edited.events.click[0].id).toBe('review')
    expect(edited.events.blur).toEqual(doc.events.blur)
    expect(edited.policy).toBe('queue')
    await apply().trigger('click')
    expect(view.emitted('apply')).toEqual([[edited]])
    await view.setProps({ document: { ...doc, policy: 'parallel' } })
    expect(apply().attributes('disabled')).toBeDefined()
  } finally {
    view.unmount()
  }
})
test('keeps global usage contracts and rejects cyclic JSON', async () => {
  const action = { name: 'Check', id: 'check', steps: doc.events.click! }
  const library = { version: 1 as const, actions: [action] }
  const view = mount(GlobalActionManager, {
    props: {
      library,
      context: { fields: [], locale: 'en' },
      usages: [
        { nodeId: 'btn', action: 'check', label: 'Button', event: 'click' },
      ],
    },
  })
  try {
    await view.get('[data-global=json]').trigger('click')
    const apply = () => view.get('[data-global=apply]')
    for (const actions of [
      [],
      [{ ...action, inputs: { n: 'number' } }],
      [
        {
          ...action,
          steps: [{ id: 'loop', type: 'action.call', action: 'check' }],
        },
      ],
    ]) {
      await view
        .get('textarea')
        .setValue(JSON.stringify({ version: 1, actions }))
      expect(apply().attributes('disabled')).toBeDefined()
    }
    const next = { version: 1, actions: [{ ...action, name: 'Verify' }] }
    await view.get('textarea').setValue(JSON.stringify(next))
    await apply().trigger('click')
    expect(view.emitted('apply')).toEqual([[next]])
  } finally {
    view.unmount()
  }
})
test('renames scoped results in nested steps and refuses dotted producer capture', () => {
  const input: ActionDocument = {
    version: 1,
    events: {
      click: [
        { type: 'form.validate', id: 'old' },
        { type: 'form.validate', id: 'next.data' },
        {
          type: 'sequence',
          id: 'group',
          steps: [
            {
              id: 'write',
              type: 'field.setValue',
              field: 'old',
              value: { kind: 'ref', scope: 'results', path: 'old.data.data' },
            },
          ],
        },
      ],
    },
  }
  expect(
    renameActionStep(input, 'old', 'fresh').events.click![2],
  ).toMatchObject({
    steps: [{ field: 'old', value: { path: 'fresh.data.data' } }],
  })
  expect(() => renameActionStep(input, 'old', 'next')).toThrow()
  expect(() => renameActionStep(input, 'old', 'group')).toThrow()
})
