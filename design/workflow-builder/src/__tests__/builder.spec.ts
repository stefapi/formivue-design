import { mount } from '@vue/test-utils'
import { h, ref, defineComponent } from 'vue'
import { test, expect } from 'vitest'
import {
  WorkflowBuilder,
  WorkflowSimulation,
  createWorkflowDocument,
} from '../index'
import type { WorkflowDocument } from '@formivue/workflow'

test('edits a controlled circuit and simulates conditional approval, correction and rejection', async () => {
  const doc = ref(createWorkflowDocument('fr'))
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(WorkflowBuilder, {
          locale: 'fr',
          modelValue: doc.value,
          fields: [
            { path: 'amount', type: 'number' },
            { path: 'lines.*.price' },
          ],
          'onUpdate:modelValue': (next: WorkflowDocument) => {
            doc.value = next
          },
        }),
    }),
  )
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label && !b.element.disabled)
      .trigger('click')
  await click('Ajouter une validation')
  const second = view.findAll('li')[1]
  await second.findAll('input')[0].setValue('Finance')
  await second.findAll('input')[1].setValue('finance')
  expect(second.text()).not.toContain('price')
  await second.get('select').setValue('amount')
  await second.findAll('select')[1].setValue('gt')
  await second.get('input[type=number]').setValue('100')
  expect(doc.value.steps[1]).toMatchObject({
    role: 'finance',
    when: { field: 'amount', operator: 'gt', value: 100 },
  })
  await click('Monter')
  expect(doc.value.steps[0].name).toBe('Finance')
  await click('Descendre')
  expect(JSON.parse(view.get('textarea').element.value)).toEqual({
    amount: 100,
  })
  await view.get('textarea').setValue('{"amount":120}')
  await click('Soumettre')
  await click('Approuver')
  expect(view.get('[role=status]').text()).toContain('Finance')
  await view.get('.fv-wf-simulation input').setValue('Justificatif')
  await click('Renvoyer pour correction')
  expect(view.text()).toContain('Justificatif')
  await view.get('textarea').setValue('{"amount":25}')
  await click('Soumettre')
  await click('Approuver')
  expect(view.get('[role=status]').text()).toBe('Approuvé')
  expect(view.text()).toContain('Ignorées · Finance')
  await click('Recommencer')
  await click('Soumettre')
  await click('Refuser')
  expect(view.get('[role=status]').text()).toBe('Refusé')
  await click('Supprimer')
  expect(view.find('[role=alert]').exists()).toBe(true)
  expect(view.find('.fv-wf-simulation').exists()).toBe(false)
  view.unmount()
})

test('isolates named saves and preserves the current simulation on errors or conflicts', async () => {
  const entries = new Map<string, string>([['broken', '{']])
  const store = {
    list: () => [...entries.keys()],
    read: (key: string) => entries.get(key) ?? null,
    write: (key: string, source: string) => {
      if (key === 'full') throw new Error('quota')
      entries.set(key, source)
    },
    remove: (key: string) => entries.delete(key),
  }
  const view = mount(WorkflowBuilder, {
    props: { modelValue: createWorkflowDocument(), simulationStore: store },
  })
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)
      .trigger('click')
  const name = () => view.get('.fv-wf-saves input')
  const load = async (key: string) => {
    await view.get('.fv-wf-saves select').setValue(key)
    await click('Resume')
  }
  await view.get('textarea').setValue('{"note":"sample"}')
  await name().setValue('first')
  await click('Save instance')
  await click('Submit')
  await view.get('.fv-wf-simulation > label input').setValue('Pending comment')
  await name().setValue('second')
  await click('Save instance')
  await load('broken')
  expect(view.get('[role=alert]').text()).toContain('Invalid')
  expect(view.get('[role=status]').text()).toContain('Awaiting')
  await name().setValue('full')
  await click('Save instance')
  expect(view.get('[role=alert]').text()).toContain('Storage')
  await load('first')
  expect(view.get('textarea').element.value).toContain('sample')
  await name().setValue('second')
  await click('Save instance')
  expect(view.get('[role=alert]').text()).toContain('in use')
  await load('second')
  expect(
    view.get<HTMLInputElement>('.fv-wf-simulation > label input').element.value,
  ).toBe('Pending comment')
  await click('Return for changes')
  await click('Save instance')
  await click('Restart')
  await load('second')
  expect(view.get('[role=status]').text()).toContain('Returned')
  expect(view.get('textarea').element.value).toContain('sample')
  await click('Submit')
  expect(view.get('.fv-wf-simulation ol').text()).toContain('Pending comment')
  entries.set('second', 'changed elsewhere')
  await click('Save instance')
  expect(entries.get('second')).toBe('changed elsewhere')
  await view.setProps({
    modelValue: { ...createWorkflowDocument(), name: 'Changed' },
  })
  await load('first')
  expect(view.get('[role=alert]').text()).toContain('different workflow')
  view.unmount()
})

test('ignores double submissions and obsolete form validations', async () => {
  let finish: (value: object) => void
  let calls = 0
  const view = mount(WorkflowSimulation, {
    props: {
      document: createWorkflowDocument(),
      readValues: () => {
        calls++
        return new Promise<object>((resolve) => {
          finish = resolve
        })
      },
    },
  })
  const start = view.get('button')
  await Promise.all([start.trigger('click'), start.trigger('click')])
  expect(calls).toBe(1)
  expect(start.attributes('disabled')).toBeDefined()
  await view.setProps({
    document: { ...createWorkflowDocument(), name: 'Changed' },
  })
  finish!({ amount: 100 })
  await Promise.resolve()
  expect(view.find('[role=status]').exists()).toBe(false)
  expect(start.attributes('disabled')).toBeUndefined()
  view.unmount()
})

test('a preview rejects invalid saved input before replacing the form or the active decision history', async () => {
  const entries = new Map<string, string>()
  const restored: object[] = []
  const view = mount(WorkflowSimulation, {
    props: {
      document: createWorkflowDocument(),
      readValues: () => ({ amount: 300 }),
      restoreValues: (values) => restored.push(values),
      store: {
        list: () => [...entries.keys()],
        read: (key) => entries.get(key) ?? null,
        write: (key, value) => entries.set(key, value),
        remove: (key) => entries.delete(key),
      },
    },
  })
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  await click('Start workflow')
  await view.get('.fv-wf-saves input').setValue('Draft')
  await click('Save instance')
  const saved = JSON.parse(entries.get('Draft')!)
  await click('Approve')
  for (const input of ['null', '[]', '{']) {
    entries.set('Draft', JSON.stringify({ ...saved, input }))
    await click('Resume')
    expect(view.get('[role=alert]').text()).toContain('Invalid save')
    expect(view.get('[role=status]').text()).toBe('Approved')
    expect(restored).toEqual([])
  }
  view.unmount()
})

test('autosaves decisions and corrected submissions under a stable key, including after resume', async () => {
  const entries = new Map<string, string>()
  const store = {
    list: () => [...entries.keys()],
    read: (key: string) => entries.get(key) ?? null,
    write: (key: string, source: string) => entries.set(key, source),
    remove: (key: string) => entries.delete(key),
  }
  const doc = createWorkflowDocument()
  const open = () =>
    mount(WorkflowSimulation, { props: { document: doc, store } })
  let view = open()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  await view.get('textarea').setValue('{"amount":700}')
  await click('Submit')
  await view.get('.fv-wf-simulation > label input').setValue('Check amount')
  await click('Return for changes')
  expect(entries.size).toBe(1)
  const [key] = entries.keys()
  const saved = () => JSON.parse(entries.get(key)!)
  expect(saved().snapshot.state.status).toBe('returned')
  expect(saved().snapshot.state.history[1].comment).toBe('Check amount')
  expect(saved().comment).toBe('')
  expect(view.text()).toContain('Instance autosaved')
  view.unmount()
  view = open()
  await view.get('.fv-wf-saves select').setValue(key)
  await click('Resume')
  await view.get('textarea').setValue('{"amount":400}')
  await click('Submit')
  expect(JSON.parse(saved().input)).toEqual({ amount: 400 })
  expect(saved().snapshot.state.status).toBe('pending')
  await click('Reject')
  expect(saved().snapshot.state.status).toBe('rejected')
  expect(saved().snapshot.state.history.map((e) => e.action)).toEqual([
    'submit',
    'return',
    'submit',
    'reject',
  ])
  expect(entries.size).toBe(1)
  await click('Restart')
  await click('Submit')
  await click('Approve')
  expect(entries.size).toBe(2)
  expect(saved().snapshot.state.status).toBe('rejected')
  view.unmount()
})

test('failed autosaves preserve the decision and never overwrite another writer', async () => {
  const entries = new Map<string, string>()
  let full = true
  const view = mount(WorkflowSimulation, {
    props: {
      document: createWorkflowDocument(),
      store: {
        list: () => [...entries.keys()],
        read: (key) => entries.get(key) ?? null,
        write: (key, value) => {
          if (full) throw new Error('quota')
          entries.set(key, value)
        },
        remove: (key) => entries.delete(key),
      },
    },
  })
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  await view.get('.fv-wf-saves input').setValue('Report')
  await click('Submit')
  await click('Return for changes')
  expect(view.get('[role=alert]').text()).toContain('Storage')
  expect(view.get('[role=status]').text()).toBe('Returned for changes')
  full = false
  await click('Save instance')
  await click('Submit')
  entries.set('Report', 'other writer')
  await click('Approve')
  expect(entries.get('Report')).toBe('other writer')
  expect(view.get('[role=alert]').text()).toContain('in use')
  expect(view.get('[role=status]').text()).toBe('Approved')
  await view.get('.fv-wf-saves input').setValue('Copy')
  await click('Save instance')
  expect(JSON.parse(entries.get('Copy')!).snapshot.state.status).toBe(
    'approved',
  )
  view.unmount()
})
