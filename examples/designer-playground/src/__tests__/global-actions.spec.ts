import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createDesigner, TreeNode } from '@formivue-design/core'
import {
  transformToSchema,
  transformToTreeNode,
  splitFormSchema,
  createFormDocument,
} from '@formivue-design/formivue-transformer'
import { createStandardPlayground } from '../standard-extensions'
import { GlobalActionsWidget } from '../widgets/GlobalActionsWidget'
import { PreviewWidget } from '../widgets/PreviewWidget'

const library = {
  version: 1,
  actions: [
    {
      id: 'base',
      name: 'Base',
      steps: [{ id: 'review', type: 'form.validate' }],
    },
    {
      id: 'save',
      name: 'Save',
      steps: [{ id: 'use', type: 'action.call', action: 'base' }],
    },
  ],
}
const source = () => ({
  componentName: 'Form',
  props: { 'x-action-library': JSON.parse(JSON.stringify(library)) },
  children: [
    {
      componentName: 'Field',
      props: {
        type: 'void',
        name: 'invoice',
        'x-component': 'Button',
        'x-actions': {
          version: 1,
          events: {
            click: [
              {
                id: 'group',
                type: 'sequence',
                steps: [{ id: 'apply', type: 'action.call', action: 'save' }],
              },
            ],
          },
        },
      },
    },
  ],
})
test('the manager protects transitive usages, navigates to callers, edits, duplicates, deletes and detects stale drafts', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace().operation
  tree.from(source())
  const navigate = vi.fn()
  const view = mount(GlobalActionsWidget, {
    props: {
      tree,
      manager: createStandardPlayground().settings.GlobalActionManager,
      settings: () => ({}),
      onNavigate: navigate,
    },
    attachTo: document.body,
  })
  const find = (s: string) => document.querySelector<HTMLButtonElement>(s)
  const click = async (s: string) => {
    expect(find(s), s).toBeTruthy()
    find(s).click()
    await flushPromises()
  }
  const input = async (s: string, value: string) => {
    const el = find(s)
    el.value = value
    el.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
  }
  const list = () => tree.props['x-action-library'].actions
  try {
    await click('[data-global-open]')
    expect(find('[data-global=delete]').disabled).toBe(true)
    expect(find('[data-global=caller]').textContent).toContain('Save')
    await click('[data-global=navigate]')
    expect(navigate).toHaveBeenCalledWith(tree.children[0].id)
    await click('[data-global-open]')
    await click('[data-global=edit]')
    expect(find('[data-global=parameter]').disabled).toBe(true)
    expect(find('[data-action-add="action.call"]').disabled).toBe(true)
    expect(find('[data-action-add="action.call"]').textContent).toContain(
      'cycle',
    )
    await input('[data-global-name]', 'Review')
    await click('[data-actions-apply]')
    expect(list()[0]).toMatchObject({ name: 'Review', id: 'base' })
    await click('[data-global=duplicate]')
    await click('[data-actions-apply]')
    expect(list()).toHaveLength(3)
    await click('[data-global=delete]')
    await click('[data-global=confirm]')
    expect(list()).toHaveLength(2)
    await click('[data-global=new]')
    await input('[data-global-name]', 'Notify')
    await click('[data-actions-apply]')
    expect(list()[2].name).toBe('Notify')
    await input('[data-global-dialog] input[type=search]', 'Review')
    expect(find('[data-global-dialog] h3').textContent).toBe('Review')
    await click('[data-global=edit]')
    tree.setProps({ 'x-action-library': library })
    await flushPromises()
    expect(find('[data-actions-apply]').disabled).toBe(true)
  } finally {
    view.unmount()
    engine.unmount()
  }
})
test('two buttons reuse an isolated sequence with distinct inputs after schema and document serialization', async () => {
  const tree = new TreeNode({
    componentName: 'Form',
    props: {
      'x-action-library': {
        version: 1,
        actions: [
          {
            id: 'write',
            name: 'Write',
            inputs: { text: 'string' },
            steps: [
              {
                id: 'apply',
                type: 'field.setValue',
                field: 'city',
                value: { kind: 'ref', scope: 'event', path: 'payload.text' },
              },
            ],
          },
        ],
      },
    },
    children: [
      {
        componentName: 'Field',
        props: { name: 'city', type: 'string', 'x-component': 'Input' },
      },
      ...['Lyon', 'Paris'].map((city) => ({
        componentName: 'Field',
        props: {
          name: city,
          type: 'void',
          'x-component': 'Button',
          'x-actions': {
            version: 1,
            events: {
              click: [
                {
                  id: 'apply',
                  type: 'action.call',
                  action: 'write',
                  input: { text: { kind: 'literal', value: city } },
                },
              ],
            },
          },
        },
      })),
    ],
  })
  const schema = JSON.parse(JSON.stringify(transformToSchema(tree)))
  const restored = new TreeNode(transformToTreeNode(schema))
  const docs = splitFormSchema(schema)
  const session = createFormDocument(JSON.parse(JSON.stringify(docs)))
  const view = mount(PreviewWidget, {
    props: { tree: restored, document: session },
  })
  try {
    expect(view.find('[x-action-library]').exists()).toBe(false)
    const buttons = view.findAll('[data-action-button]')
    for (const [i, name] of ['Lyon', 'Paris'].entries()) {
      await buttons[i].trigger('click')
      await flushPromises()
      expect(view.get('input').element.value).toBe(name)
      expect(session.exportData()).toEqual({ city: name })
    }
  } finally {
    view.unmount()
    session.dispose()
  }
})
