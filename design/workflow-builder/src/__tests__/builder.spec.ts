import { mount } from '@vue/test-utils'
import { h, ref, defineComponent } from 'vue'
import { test, expect } from 'vitest'
import { WorkflowBuilder, createWorkflowDocument } from '../index'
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
