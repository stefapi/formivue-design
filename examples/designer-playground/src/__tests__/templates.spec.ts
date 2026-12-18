import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('gallery opens isolated sample links and preserves the workspace', async () => {
  const app = mount(App, {
    attachTo: document.body,
    props: { bundle: 'light' },
  })
  try {
    await app
      .findAll('button')
      .find((b) => b.text() === 'Templates')!
      .trigger('click')
    await vi.waitFor(() =>
      expect(document.querySelectorAll('[role=dialog] a')).toHaveLength(3),
    )
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('[role=dialog] a'),
    )
    expect(links.map((a) => new URL(a.href).searchParams.get('demo'))).toEqual([
      'leave',
      'expenses',
      'audit',
    ])
    for (const a of links) {
      expect(a.target).toBe('_blank')
      expect(new URL(a.href).searchParams.get('bundle')).toBe('business')
    }
  } finally {
    app.unmount()
  }
})

test.each([
  ['leave', 'Leave request', 'employee', 'Camille Martin'],
  ['expenses', 'Expense report', 'employee', 'Sam Rivera'],
  ['audit', 'Quality audit', 'inspector', 'Lou Chen'],
])(
  '%s restores the canvas, sample data and both rule transitions',
  async (id, title, key, value) => {
    const url = location.href
    const canvas = 'formivue-vue-schema-template-' + id
    const project = 'formivue-document-project-template-' + id
    const original = localStorage.getItem('formivue-vue-schema')
    history.replaceState(null, '', '?demo=' + id)
    let app = mount(App, { attachTo: document.body })
    try {
      expect(app.text()).toContain(title)
      const saved = JSON.parse(localStorage.getItem(canvas)!)
      expect(saved.schema.properties[key].default).toBe(value)
      expect(
        JSON.parse(localStorage.getItem(project)!).extensions.ruleScenarios,
      ).toHaveLength(2)
      await app.get('[aria-label="Preview"]').trigger('click')
      await vi.waitFor(() =>
        expect(app.get<HTMLInputElement>('#' + key).element.value).toBe(value),
      )
      app.unmount()
      saved.schema.properties[key].default = 'Test'
      localStorage.setItem(canvas, JSON.stringify(saved))
      app = mount(App, { attachTo: document.body })
      await vi.waitFor(() => expect(app.find('dialog').exists()).toBe(true))
      app.get('dialog').element.showModal = vi.fn()
      for (const label of ['Simulator', 'Replay all']) {
        const button = () =>
          app.findAll('button').find((b) => b.text() === label)
        await vi.waitFor(() => expect(button()).toBeDefined())
        await button()!.trigger('click')
      }
      await vi.waitFor(() =>
        expect(
          app.findAll('.fv-scenarios [data-status="matched"]'),
        ).toHaveLength(2),
      )
      expect(
        JSON.parse(localStorage.getItem(canvas)!).schema.properties[key]
          .default,
      ).toBe('Test')
      expect(localStorage.getItem('formivue-vue-schema')).toBe(original)
    } finally {
      app.unmount()
      localStorage.removeItem(project)
      localStorage.removeItem(canvas)
      history.replaceState(null, '', url)
    }
  },
)
