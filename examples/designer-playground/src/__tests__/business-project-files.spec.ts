import { compileScript, parse } from 'vue/compiler-sfc'
import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'

test('project files expose saved extensions and compare the canvas without overwriting JSON drafts', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, { attachTo: document.body })
  const engine = (globalThis as any).engine
  const project = 'formivue-document-project-business-demo-v8'
  try {
    const { extensions } = JSON.parse(localStorage.getItem(project)!)
    const select = 'select[aria-label="JSON document"]'
    const file = () => app.get<HTMLTextAreaElement>('.project-files textarea')
    const action = async (label: string) => {
      const button = app
        .findAll('.project-files button')
        .find((b) => b.text() === label)
      expect(button, label).toBeDefined()
      await button!.trigger('click')
    }
    engine.workbench.setWorkbenchType('JSONTREE')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    expect(app.text()).toContain('Matches canvas')
    engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(false))
    const card = engine.getCurrentTree().children[0]
    card.setProps({ ...card.props, title: 'Updated mission' })
    engine.workbench.setWorkbenchType('JSONTREE')
    await vi.waitFor(() => expect(app.text()).toContain('ui.json differs'))
    await action('Sync from canvas')
    await vi.waitFor(() =>
      expect(file().element.value).toContain('Updated mission'),
    )
    expect(app.text()).toContain('Matches canvas')
    await app.get(select).setValue('data')
    await file().setValue('{"unfinished":')
    for (const key of [
      'rules',
      'connectors',
      'workflow',
      'ruleBindings',
      'ruleScenarios',
    ]) {
      await app.get(select).setValue(key)
      expect(file().element.readOnly).toBe(false)
      expect(JSON.parse(file().element.value)).toEqual(extensions[key])
      expect(file().element.value).not.toContain('demo-travel-')
    }
    await action('Vue TSX')
    await vi.waitFor(() => expect(app.text()).toContain('Vue TSX generated'))
    const snapshot = JSON.parse(
      JSON.stringify(engine.getCurrentTree().serialize()),
    )
    const original = file().element.value
    expect(original).toContain('Updated mission')
    expect(file().element.readOnly).toBe(false)
    await file().setValue(original.replace('Updated mission', 'Mission TSX'))
    await action('Apply TSX')
    expect(app.get('.vue-source span').text()).toBe('Synced with canvas')
    expect(engine.getCurrentTree().children[0].props.title).toBe('Mission TSX')
    expect(engine.getCurrentTree().children[0].id).toBe(card.id)
    snapshot.children[0].props.title = 'Mission TSX'
    expect(
      JSON.parse(JSON.stringify(engine.getCurrentTree().serialize())),
    ).toEqual(snapshot)
    engine.getCurrentTree().children[0].setProps({ title: 'From canvas' })
    await vi.waitFor(() =>
      expect(file().element.value).toContain('From canvas'),
    )
    await action('Form.vue')
    expect(file().attributes('aria-label')).toBe('Form.vue')
    const vue = file().element.value
    expect(vue).toContain('<script setup>')
    expect(vue).toContain('From canvas')
    const { descriptor, errors } = parse(vue, { filename: 'Form.vue' })
    expect(errors).toEqual([])
    expect(
      compileScript(descriptor, { id: 'travel', inlineTemplate: true }).content,
    ).toContain('From canvas')
    const create = URL.createObjectURL
    const revoke = URL.revokeObjectURL
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    URL.createObjectURL = () => 'blob:travel'
    URL.revokeObjectURL = vi.fn()
    try {
      await action('Download Form.vue')
      expect(click.mock.contexts[0]).toMatchObject({ download: 'Form.vue' })
      await vi.waitFor(() =>
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:travel'),
      )
    } finally {
      click.mockRestore()
      URL.createObjectURL = create
      URL.revokeObjectURL = revoke
    }
    await file().setValue(vue.replace('From canvas', 'Vue mission'))
    await action('Apply .vue')
    expect(app.get('.vue-source span').text()).toBe('Synced with canvas')
    expect(engine.getCurrentTree().children[0].props.title).toBe('Vue mission')
    await file().setValue('unfinished SFC')
    await action('Vue TSX')
    expect(file().element.value).toContain('Vue mission')
    await file().setValue('incomplete')
    await action('Form.vue')
    expect(file().element.value).toBe('unfinished SFC')
    await action('Discard draft')
    await action('Vue TSX')
    expect(file().element.value).toBe('incomplete')
    await action('Apply TSX')
    expect(app.find('.vue-source [role=alert]').exists()).toBe(true)
    await action('Form')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    engine.getCurrentTree().children[0].setProps({ title: 'Updated mission' })
    await action('Vue TSX')
    await vi.waitFor(() => expect(file().element.value).toBe('incomplete'))
    expect(app.get('.vue-source [role=alert]').text()).toContain(
      'Canvas changed',
    )
    await action('Discard draft')
    expect(file().element.value).toContain('Updated mission')
    await action('Form')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    const ui = JSON.parse(file().element.value)
    ui.nodes[0].key = 'otherKey'
    await file().setValue(JSON.stringify(ui))
    expect(app.text()).toContain('ui.json differs')
    await action('View canvas JSON')
    expect(file().element.readOnly).toBe(true)
    expect(JSON.parse(file().element.value).nodes[0].key).not.toBe('otherKey')
    await action('Back to files')
    expect(JSON.parse(file().element.value)).toEqual(ui)
    await app.get(select).setValue('data')
    expect(file().element.value).toBe('{"unfinished":')
  } finally {
    app.unmount()
    engine.unmount()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
}, 20000)
