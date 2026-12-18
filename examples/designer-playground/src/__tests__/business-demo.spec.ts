import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createWorkflow } from '@formivue/workflow'
import { App } from '../app'
import { readFileSync } from 'node:fs'

test('the travel example loads isolated project tools and replays its rules after reload', async () => {
  const url = location.href
  const project = 'formivue-document-project-business-demo'
  const canvas = 'formivue-vue-schema-business-demo'
  const original = localStorage.getItem('formivue-vue-schema')
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (path) => {
      return new Response(
        readFileSync(new URL('../../public' + path, import.meta.url), 'utf8'),
      )
    })
  history.replaceState(null, '', '?demo=business')
  let app = mount(App, { attachTo: document.body })
  const click = async (label: string) => {
    const button = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(button()).toBeDefined())
    await button()!.trigger('click')
  }
  try {
    expect(app.text()).toContain('Travel request')
    const { extensions } = JSON.parse(localStorage.getItem(project)!)
    expect(extensions.ruleScenarios).toHaveLength(2)
    expect(extensions.ruleBindings).toHaveLength(4)
    expect(
      createWorkflow(extensions.workflow).submit('user', { amount: 499 }).route,
    ).toEqual(['manager'])
    expect(
      createWorkflow(extensions.workflow).submit('user', { amount: 500 }).route,
    ).toEqual(['manager', 'finance'])
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() => expect(app.find('#city').exists()).toBe(true))
    await app.get('#city').trigger('pointerdown')
    await flushPromises()
    const choices = [...document.body.querySelectorAll('[role=option]')]
    expect(choices.map((option) => option.textContent.trim())).toEqual([
      'Lyon',
      'Madrid',
      'Paris',
    ])
    choices[1].dispatchEvent(new PointerEvent('pointerdown'))
    choices[1].dispatchEvent(new PointerEvent('pointerup'))
    await flushPromises()
    expect(fetch).not.toHaveBeenCalled()
    await app.get('#contact').setValue('Alex')
    await click('Run · Travel quote')
    await vi.waitFor(() =>
      expect(
        app.findAll<HTMLInputElement>('form input').map((i) => i.element.value),
      ).toContain('720'),
    )
    await click('Run · Destinations')
    await vi.waitFor(() => expect(app.text().match(/Updated/g)).toHaveLength(2))
    expect(fetch).toHaveBeenCalledTimes(2)
    const panel = () => app.get('.fv-wf-simulation')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(panel().find('[role=alert]').exists()).toBe(true),
    )
    expect(panel().find('[role=status]').exists()).toBe(false)
    await app.get('#reason').setValue('Annual meeting')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(panel().text()).toContain('Manager → Finance'),
    )
    expect(JSON.parse(panel().get('pre').text())).toMatchObject({
      amount: 720,
      reason: 'Annual meeting',
    })
    await panel()
      .get('.fv-wf-simulation > label input')
      .setValue('Reviewed by manager')
    await panel().get('.fv-wf-saves input').setValue('Madrid trip')
    await click('Approve')
    const saved = () =>
      JSON.parse(
        localStorage.getItem(
          'formivue-workflow-simulation:standard-business-demo:Madrid trip',
        )!,
      )
    expect(saved().snapshot.state.current.id).toBe('finance')
    expect(panel().get('[role=status]').text()).toContain('Finance')
    await panel()
      .get('.fv-wf-simulation > label input')
      .setValue('Pending review')
    await click('Save instance')
    app.unmount()
    app = mount(App, { attachTo: document.body })
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves select').exists()).toBe(true),
    )
    expect(panel().find('ol').exists()).toBe(false)
    await panel().get('.fv-wf-saves select').setValue('Madrid trip')
    await click('Resume')
    expect(panel().get('[role=status]').text()).toContain('Finance')
    expect(panel().get('ol').text()).toContain('Reviewed by manager')
    expect(
      panel().get<HTMLInputElement>('.fv-wf-simulation > label input').element
        .value,
    ).toBe('Pending review')
    expect(app.get<HTMLInputElement>('#reason').element.value).toBe(
      'Annual meeting',
    )
    expect(app.get<HTMLInputElement>('#amount').element.value).toBe('720')
    expect(app.get('#city').text()).toContain('Madrid')
    expect(app.get<HTMLInputElement>('#contact').element.value).toBe('Alex')
    expect(fetch).toHaveBeenCalledTimes(2)
    await click('Return for changes')
    await app.get('#amount').setValue('400')
    await app.get('#amount').trigger('blur')
    expect(JSON.parse(panel().get('pre').text()).amount).toBe(720)
    await click('Resubmit form')
    await vi.waitFor(() =>
      expect(JSON.parse(panel().get('pre').text()).amount).toBe(400),
    )
    await click('Approve')
    expect(panel().get('[role=status]').text()).toBe('Approved')
    expect(panel().findAll('ol li')).toHaveLength(5)
    expect(saved().snapshot.state.status).toBe('approved')
    expect(saved().snapshot.state.history).toHaveLength(5)
    expect(JSON.parse(saved().input)).toMatchObject({
      amount: 400,
      city: 'madrid',
      contact: 'Alex',
    })
    app.unmount()
    app = mount(App, { attachTo: document.body })
    await vi.waitFor(() => expect(app.find('dialog').exists()).toBe(true))
    app.get('dialog').element.showModal = vi.fn()
    await click('Simulator')
    await click('Replay all')
    await vi.waitFor(() =>
      expect(app.findAll('.fv-scenarios [data-status="matched"]')).toHaveLength(
        2,
      ),
    )
    expect(localStorage.getItem('formivue-vue-schema')).toBe(original)
  } finally {
    app.unmount()
    fetch.mockRestore()
    localStorage.removeItem(
      'formivue-workflow-simulation:standard-business-demo:Madrid trip',
    )
    localStorage.removeItem(project)
    localStorage.removeItem(canvas)
    history.replaceState(null, '', url)
  }
})
