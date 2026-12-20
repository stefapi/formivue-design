import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { createDesigner } from '@formivue-design/core'
import { Button } from '@formivue-design/vue-ui'
import { createStudioActions, StudioPreview } from '../../../shared/studio'

function studio(name: string) {
  const engine = createDesigner()
  const tree = (id: string) =>
    engine.workbench.ensureWorkspace({ id }).operation.tree
  const actions = createStudioActions(Button, name, ['form-1', 'form-2'], tree)
  return { tree, actions }
}

test('saving both workspaces restores their own trees and keeps other studios separate', async () => {
  const key = 'formivue:demo:test'
  const { tree, actions } = studio('test')
  const app = mount(actions)
  try {
    tree('form-1').children[0].setProps({ title: 'First' })
    tree('form-2').children[0].setProps({ title: 'Second' })
    await app.get('button').trigger('click')
    const restored = studio('test')
    expect(restored.tree('form-1').children[0].props.title).toBe('First')
    expect(restored.tree('form-2').children[0].props.title).toBe('Second')
    expect(studio('other').tree('form-1').children[0].props.title).not.toBe(
      'First',
    )
  } finally {
    app.unmount()
    localStorage.removeItem(key)
  }
})

test('an unreadable save is reported and left intact', () => {
  const key = 'formivue:demo:broken'
  localStorage.setItem(key, '{')
  const { actions } = studio('broken')
  const app = mount(actions)
  try {
    expect(app.get('[role=status]').text()).toContain('Could not restore')
    expect(localStorage.getItem(key)).toBe('{')
  } finally {
    app.unmount()
    localStorage.removeItem(key)
  }
})

test('preview values follow field IDs and stay separate from the canvas and adjacent previews', async () => {
  const field = (id: string) => ({
    id,
    componentName: 'Field',
    props: { title: id, default: id },
  })
  const nodes = [field('city'), field('email')]
  const first = mount(StudioPreview, { props: { nodes } })
  const second = mount(StudioPreview, { props: { nodes } })
  try {
    await first.get('input').setValue('Madrid')
    await first.setProps({ nodes: [nodes[1], nodes[0]] })
    expect(JSON.parse(first.get('pre').text())).toEqual({
      city: 'Madrid',
      email: 'email',
    })
    expect(nodes[0].props.default).toBe('city')
    expect(second.get('pre').text()).not.toContain('Madrid')
    await first.get('button').trigger('click')
    expect(first.get('pre').text()).not.toContain('Madrid')
  } finally {
    first.unmount()
    second.unmount()
  }
})
