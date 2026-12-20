import { mount, flushPromises } from '@vue/test-utils'
import { test, expect } from 'vitest'
import type { ActionDocument } from '@formivue/actions'
import { ActionBuilder } from '../index'

const document: ActionDocument = {
  version: 1,
  events: {
    click: [
      {
        id: 'group',
        type: 'sequence',
        steps: [{ id: 'check', type: 'form.validate' }],
      },
    ],
    change: [{ id: 'external', type: 'stop' }],
  },
}
function setup() {
  const view = mount(ActionBuilder, {
    props: { inline: true, document, fields: [] },
  })
  const click = async (target: string) => {
    await view.get('[data-actions-' + target + ']').trigger('click')
    await flushPromises()
  }
  return { view, click }
}
test('follows a nested step through a rename, JSON reorder, offline replay and a single apply', async () => {
  const { view, click } = setup()
  try {
    await view.get('[data-step-operation=edit]').trigger('click')
    await view.get('[data-step-operation=edit]').trigger('click')
    await view.get('[data-action-control=command]').setValue('form.reset')
    await click('visual')
    await view.get('[data-action-identifier]').setValue('clear')
    await click('json')
    const edited = JSON.parse(view.get('textarea').element.value)
    expect(edited.events.click[0].steps).toEqual([
      { id: 'clear', type: 'form.reset' },
    ])
    edited.events.click[0].steps.unshift({ id: 'first', type: 'form.validate' })
    edited.policy = 'queue'
    const text = '  ' + JSON.stringify(edited)
    await view.get('textarea').setValue(text)
    await click('simulation')
    expect(view.findAll('select option').map((o) => o.text())).toEqual([
      'click',
    ])
    const scenario = '  ' + view.get('textarea').element.value
    await view.get('textarea').setValue(scenario)
    await view.get('[data-action-run]').trigger('click')
    await flushPromises()
    expect(view.text()).toContain('clear')
    await view.get('[data-action-replay]').trigger('click')
    await flushPromises()
    await click('panel')
    expect(view.get('[data-action-control=command]').element).toHaveProperty(
      'value',
      'form.reset',
    )
    await click('visual')
    expect(view.get('[data-action-identifier]').element).toHaveProperty(
      'value',
      'clear',
    )
    await click('simulation')
    expect(view.get('textarea').element.value).toBe(scenario)
    await click('json')
    expect(view.get('textarea').element.value).toBe(text)
    expect(view.emitted('apply')).toBeUndefined()
    await click('apply')
    expect(view.emitted('apply')).toEqual([[edited]])
  } finally {
    view.unmount()
  }
})
test('keeps unsupported events intact, restores the last valid source and blocks a conflicting apply', async () => {
  const { view, click } = setup()
  try {
    await click('json')
    const valid = JSON.stringify({ ...document, policy: 'queue' })
    await view.get('textarea').setValue(valid)
    for (const events of [
      { click: document.events.click },
      { ...document.events, blur: [{ id: 'blur', type: 'form.validate' }] },
      { change: document.events.change },
    ]) {
      await view
        .get('textarea')
        .setValue(JSON.stringify({ version: 1, events }))
      for (const mode of ['visual', 'panel', 'simulation', 'apply'])
        expect(
          view.get('[data-actions-' + mode + ']').attributes('disabled'),
        ).toBeDefined()
    }
    await view
      .findAll('button')
      .find((b) => b.text().includes('Restore last'))!
      .trigger('click')
    expect(view.get('textarea').element.value).toBe(valid)
    await click('panel')
    await view.setProps({ conflict: true })
    await click('json')
    expect(view.get('textarea').element.value).toBe(valid)
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    expect(view.emitted('apply')).toBeUndefined()
  } finally {
    view.unmount()
  }
})

test('keeps the fixed branch of its owner across JSON changes and falls back when removed', async () => {
  const view = mount(ActionBuilder, {
    props: {
      inline: true,
      fields: [],
      document: {
        version: 1,
        events: {
          click: [
            {
              type: 'try',
              id: 'request',
              steps: [{ id: 'one', type: 'form.validate' }],
              catch: [{ id: 'done', type: 'stop' }],
            },
          ],
        },
      },
    },
  })
  try {
    await view.get('[data-action-branch=catch]').trigger('click')
    await view.get('[data-actions-json]').trigger('click')
    const doc = JSON.parse(view.get('textarea').element.value)
    doc.events.click.unshift({ id: 'extra', type: 'form.reset' })
    await view.get('textarea').setValue(JSON.stringify(doc))
    await view.get('[data-actions-panel]').trigger('click')
    expect(view.get('[data-action-sequence] > ol').text()).toContain('Stop')
    await view.get('[data-actions-json]').trigger('click')
    doc.events.click.pop()
    await view.get('textarea').setValue(JSON.stringify(doc))
    await view.get('[data-actions-visual]').trigger('click')
    expect(view.find('[data-action-control=policy]').exists()).toBe(true)
  } finally {
    view.unmount()
  }
})

test('validates JSON and simulates a new global call against the pending library', async () => {
  const view = mount(ActionBuilder, {
    props: { inline: true, fields: [], usages: [], document },
  })
  try {
    const click = async (key: string) =>
      view.get('[data-' + key + ']').trigger('click')
    await click('global-create')
    await view.get('[data-global-name]').setValue('Draft only')
    await click('actions-apply')
    await click('actions-json')
    const doc = JSON.parse(view.get('textarea').element.value)
    expect(doc.events.click[1].action).toBe('action_1')
    doc.policy = 'restart'
    await view.get('textarea').setValue(JSON.stringify(doc))
    await click('actions-simulation')
    const paths = Object.keys(
      JSON.parse(view.get('textarea').element.value).responses,
    )
    expect(
      paths.some((path) => path.startsWith(doc.events.click[1].id + '/')),
    ).toBe(true)
    await click('action-run')
    await flushPromises()
    expect(view.text()).toContain('Success')
    expect(view.emitted('apply')).toBeUndefined()
    await click('actions-panel')
    await click('actions-apply')
    expect(view.emitted('apply')?.[0]).toMatchObject([
      doc,
      { actions: [{ name: 'Draft only' }] },
    ])
  } finally {
    view.unmount()
  }
})
