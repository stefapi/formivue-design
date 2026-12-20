import { mount, flushPromises } from '@vue/test-utils'
import { test, expect } from 'vitest'
import { ActionBuilder, GlobalActionManager } from '../index'

const steps = [
  { id: 'one', type: 'form.validate' as const },
  { id: 'two', type: 'form.submit' as const },
]
test.each([
  ['fr', 'Étape déplacée', 'Étape dupliquée', 'Étape supprimée'],
  ['en', 'Step moved', 'Step duplicated', 'Step removed'],
  ['es', 'Paso movido', 'Paso duplicado', 'Paso eliminado'],
])(
  'announces step changes in %s and keeps the keyboard on the affected row',
  async (locale, moved, copy, removed) => {
    const view = mount(ActionBuilder, {
      attachTo: document.body,
      props: {
        inline: true,
        locale,
        fields: [],
        document: { version: 1, events: { click: steps } },
      },
    })
    const controls = (op: string) =>
      view.findAll<HTMLButtonElement>('[data-step-operation=' + op + ']')
    const announcement = () => view.get('.fv-actions-announcement').text()
    try {
      expect(controls('down')[0].attributes('aria-keyshortcuts')).toBe(
        'Alt+ArrowDown',
      )
      controls('edit')[0].element.focus()
      await controls('edit')[0].trigger('keydown', {
        altKey: true,
        key: 'ArrowDown',
      })
      await flushPromises()
      expect(announcement()).toContain(moved)
      expect(announcement()).toContain('2/2')
      expect(document.activeElement).toBe(controls('edit')[1].element)
      await controls('edit')[1].trigger('keydown', {
        altKey: true,
        key: 'ArrowDown',
      })
      await controls('duplicate')[1].trigger('click')
      await flushPromises()
      expect(announcement()).toContain(copy)
      expect(announcement()).toContain('3/3')
      expect(document.activeElement).toBe(controls('edit')[2].element)
      await controls('remove')[2].trigger('click')
      await flushPromises()
      expect(announcement()).toContain(removed)
      expect(document.activeElement).toBe(controls('edit')[1].element)
      await controls('remove')[0].trigger('click')
      await controls('remove')[0].trigger('click')
      await flushPromises()
      expect(document.activeElement).toBe(
        view.get('[data-action-sequence] > details > summary').element,
      )
      expect(
        view.get('[data-actions-apply]').attributes('disabled'),
      ).toBeDefined()
      expect(view.emitted('apply')).toBeUndefined()
    } finally {
      view.unmount()
    }
  },
)
test('keyboard navigation between modes skips disabled views without applying', async () => {
  const view = mount(ActionBuilder, {
    attachTo: document.body,
    props: {
      inline: true,
      fields: [],
      document: { version: 1, events: { click: steps } },
    },
  })
  const mode = (name: string) =>
    view.get<HTMLButtonElement>('[data-actions-' + name + ']')
  try {
    mode('panel').element.focus()
    await mode('panel').trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(mode('simulation').element)
    await mode('simulation').trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(mode('json').element)
    expect(mode('panel').attributes('aria-pressed')).toBe('true')
    await mode('json').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(mode('json').element)
    await mode('panel').trigger('click')
    await view.get('[data-step-operation=remove]').trigger('click')
    await view.get('[data-step-operation=remove]').trigger('click')
    await mode('panel').trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(mode('visual').element)
    expect(view.emitted('apply')).toBeUndefined()
  } finally {
    view.unmount()
  }
})
test('focus follows shared editing, cancellation and safe deletion', async () => {
  const view = mount(GlobalActionManager, {
    attachTo: document.body,
    props: {
      library: { version: 1, actions: [{ id: 'test', name: 'Review', steps }] },
      context: { locale: 'en', fields: [] },
      usages: [],
    },
  })
  const get = (key: string) => view.get('[data-global=' + key + ']')
  try {
    await get('edit').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(view.get('[data-global-name]').element)
    await view.get('[data-actions-cancel]').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(get('edit').element)
    await get('delete').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(get('cancel').element)
    await get('cancel').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(get('delete').element)
    expect(view.emitted('apply')).toBeUndefined()
  } finally {
    view.unmount()
  }
})
