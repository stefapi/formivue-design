import { previewHostCatalog } from '../service/host-actions'
import { PreviewWidget } from '../widgets/PreviewWidget'
import { test, expect, vi } from 'vitest'
import { h } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { createDesigner, GlobalRegistry, TreeNode } from '@formivue-design/core'
import { Designer } from '@formivue-design/vue'
import { Button, Field } from '@formivue-design/formivue-vue'
import { SettingsForm } from '@formivue-design/vue-settings-form'
import { createStandardPlayground } from '../standard-extensions'

test('the standard profile opens advanced actions in the selected button and publishes once', async () => {
  GlobalRegistry.registerDesignerBehaviors({ Button, Field })
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree, selection } = engine.workbench.ensureWorkspace().operation
  tree.from({
    componentName: 'Form',
    props: {
      'x-action-library': {
        version: 1,
        actions: [
          {
            id: 'review',
            name: 'Review',
            steps: [{ id: 'check', type: 'form.validate' }],
          },
        ],
      },
    },
    children: [Button.Resource[0].node.children[0].serialize()],
  })
  let node = tree.children[0]
  selection.select(node)
  const view = mount(Designer, {
    props: { engine },
    slots: {
      default: () =>
        h(SettingsForm, {
          profile: 'business',
          actionHost: previewHostCatalog(),
          components: createStandardPlayground().settings,
        }),
    },
    attachTo: document.body,
  })
  const get = (selector: string) =>
    document.querySelector<HTMLButtonElement>(selector)
  const open = async () => {
    await view.get('[data-action-advanced]').trigger('click')
    await vi.waitFor(() => expect(get('[data-action-add="stop"]')).toBeTruthy())
    expect(get('[data-action-add="action.call"]')).toBeTruthy()
    expect(get('[data-action-add="host.call"]')).toBeTruthy()
    expect(get('[data-action-add="host.emit"]')).toBeTruthy()
    get('[data-action-add="stop"]').click()
    await flushPromises()
  }
  try {
    await flushPromises()
    const catalog = view.get('[data-action-catalog]')
    await catalog.get('input').setValue('global')
    await catalog.get('[data-action-add="action.call"]').trigger('click')
    await vi.waitFor(() => expect(get('[data-actions-apply]')).toBeTruthy())
    expect(view.get('[data-action-sequence]').text()).toContain('Review')
    expect(node.props['x-actions'].events.click).toHaveLength(1)
    get('[data-actions-cancel]').click()
    await flushPromises()
    expect(node.props['x-actions'].events.click).toHaveLength(1)
    expect(get('[data-actions-dialog]')).toBeNull()
    const { operation, history } = engine.workbench.currentWorkspace
    operation.snapshotNow('before')
    const before = history.current
    await view.get('[data-step-operation="duplicate"]').trigger('click')
    expect(view.findAll('[data-action-sequence] > ol > li')).toHaveLength(2)
    await view.get('[data-action-control="command"]').setValue('form.submit')
    await view
      .get('[data-current] [data-step-operation="up"]')
      .trigger('keydown', { altKey: true, key: 'ArrowUp' })
    expect(view.get('[data-action-sequence] > ol > li').text()).toContain(
      'Submit',
    )
    await view.get('[data-action-add="form.reset"]').trigger('click')
    await view
      .get('[data-current] [data-step-operation="remove"]')
      .trigger('click')
    await view.get('[data-actions-visual]').trigger('click')
    await vi.waitFor(() => expect(get('[role=treeitem]')).toBeTruthy())
    get('[data-actions-json]').click()
    await flushPromises()
    const source = document.querySelector<HTMLTextAreaElement>(
      '.fv-actions-source textarea',
    )
    expect(JSON.parse(source.value).events.click[0].type).toBe('form.submit')
    get('[data-actions-panel]').click()
    await flushPromises()
    expect(view.find('[data-action-sequence]').exists()).toBe(true)
    expect(history.current).toBe(before)
    expect(node.props['x-actions'].events.click).toHaveLength(1)
    await view.get('[data-actions-apply]').trigger('click')
    await flushPromises()
    expect(node.props['x-actions'].events.click).toEqual([
      { id: 'step_1', type: 'form.submit' },
      { id: 'default', type: 'form.validate' },
    ])
    expect(history.current).toBe(before + 1)
    history.undo()
    selection.select(operation.tree.children[0])
    await flushPromises()
    expect(operation.tree.children[0].props['x-actions'].events.click).toEqual([
      { id: 'default', type: 'form.validate' },
    ])
    await vi.waitFor(() =>
      expect(view.findAll('[data-action-step]')).toHaveLength(1),
    )
    node = operation.tree.children[0]
    await view.get('[data-action-setting="command"]').setValue('form.reset')
    await view.get('[data-action-advanced]').trigger('click')
    await vi.waitFor(() => expect(get('[data-actions-json]')).toBeTruthy())
    get('[data-actions-json]').click()
    await flushPromises()
    expect(
      JSON.parse(
        document.querySelector<HTMLTextAreaElement>(
          '.fv-actions-source textarea',
        ).value,
      ).events.click[0].type,
    ).toBe('form.reset')
    get('[data-actions-cancel]').click()
    await flushPromises()
    expect(node.props['x-actions'].events.click[0].type).toBe('form.validate')
    await open()
    expect(node.props['x-actions'].events.click).toHaveLength(1)
    get('[data-actions-cancel]').click()
    await flushPromises()
    expect(node.props['x-actions'].events.click).toHaveLength(1)
    await open()
    get('[data-actions-apply]').click()
    await flushPromises()
    expect(node.props['x-actions'].events.click).toEqual([
      { id: 'default', type: 'form.validate' },
      { id: 'step_1', type: 'stop' },
    ])
    await open()
    node.props['x-actions'] = {
      version: 1,
      events: { click: [{ id: 'ext', type: 'form.reset' }] },
    }
    await vi.waitFor(() =>
      expect(get('[data-actions-apply]').disabled).toBe(true),
    )
    get('[data-actions-cancel]').click()
    expect(node.props['x-actions'].events.click[0].id).toBe('ext')
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('preview executes a serialized named call then renders the event as text only after activation', async () => {
  const steps = [
    {
      id: 'price',
      type: 'host.call',
      handler: 'preview.formatAmount',
      input: { amount: { kind: 'literal', value: 129 } },
    },
    {
      id: 'show',
      type: 'host.emit',
      event: 'preview.message',
      input: {
        message: {
          kind: 'ref',
          scope: 'results',
          path: 'price.data.formatted',
        },
      },
    },
  ]
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      steps,
      [{ ...steps[0], handler: 'unknown' }],
      [
        {
          ...steps[1],
          input: { message: { kind: 'literal', value: '<b>Receipt</b>' } },
        },
      ],
    ].map((click, index) => ({
      componentName: 'Field',
      props: {
        name: 'button' + index,
        type: 'void',
        'x-component': 'Button',
        'x-actions': JSON.parse(
          JSON.stringify({ version: 1, events: { click } }),
        ),
      },
    })),
  })
  const view = mount(PreviewWidget, { props: { tree } })
  try {
    await flushPromises()
    expect(view.find('[data-host-message]').exists()).toBe(false)
    const buttons = view.findAll('[data-action-button]')
    expect(buttons[1].attributes('disabled')).toBeDefined()
    await buttons[0].trigger('click')
    await flushPromises()
    expect(view.get('[data-host-message]').text()).toContain('129')
    expect(view.get('[data-host-message]').text()).toContain('€')
    await buttons[2].trigger('click')
    await flushPromises()
    expect(view.get('[data-host-message]').text()).toBe('<b>Receipt</b>')
    expect(view.find('[data-host-message] b').exists()).toBe(false)
  } finally {
    view.unmount()
  }
})

test('the property panel creates and reuses a definition transactionally, including undo and concurrent changes', async () => {
  GlobalRegistry.registerDesignerBehaviors({ Button, Field })
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { operation, history } = engine.workbench.ensureWorkspace()
  const { tree, selection } = operation
  tree.from({
    componentName: 'Form',
    children: [Button.Resource[0].node.children[0].serialize()],
  })
  const node = tree.children[0]
  selection.select(node)
  const components = createStandardPlayground().settings
  const view = mount(Designer, {
    props: { engine },
    slots: {
      default: () => h(SettingsForm, { profile: 'business', components }),
    },
  })
  const click = async (selector: string) => {
    await view.get(selector).trigger('click')
    await flushPromises()
  }
  const apply = () => click('[data-actions-apply]')
  const cancel = () => click('[data-actions-cancel]')
  const create = async () => {
    await click('[data-global-create]')
    await view.get('[data-global-name]').setValue('Travel checks')
    await apply()
    expect(view.get('[data-action-control="global"]').text()).toContain(
      'Travel checks',
    )
    expect(tree.props['x-action-library']).toBeUndefined()
  }
  try {
    await flushPromises()
    operation.snapshotNow('start')
    const before = history.current
    await create()
    await cancel()
    expect(tree.props['x-action-library']).toBeUndefined()
    expect(node.props['x-actions'].events.click).toHaveLength(1)
    await create()
    await apply()
    expect(history.current).toBe(before + 1)
    expect(tree.props['x-action-library'].actions[0].name).toBe('Travel checks')
    expect(node.props['x-actions'].events.click[1]).toMatchObject({
      type: 'action.call',
      action: 'action_1',
    })
    await click('[data-action-step="step_1"] [data-step-operation="edit"]')
    await click('[data-global-definition]')
    await view.get('[data-global-name]').setValue('Revised')
    await apply()
    await apply()
    expect(history.current).toBe(before + 2)
    expect(tree.props['x-action-library'].actions[0].name).toBe('Revised')
    await click('[data-action-step="step_1"] [data-step-operation="edit"]')
    await click('[data-global-definition]')
    tree.props['x-action-library'].actions[0].name = 'External'
    await vi.waitFor(() =>
      expect(
        view.get('[data-actions-apply]').attributes('disabled'),
      ).toBeDefined(),
    )
    await cancel()
    await cancel()
    expect(tree.props['x-action-library'].actions[0].name).toBe('External')
    history.undo()
    expect(tree.props['x-action-library'].actions[0].name).toBe('Travel checks')
    history.undo()
    expect(tree.props['x-action-library']).toBeUndefined()
    expect(tree.children[0].props['x-actions'].events.click).toHaveLength(1)
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('keyboard edits return focus to the launcher and a new selection cannot inherit a pending draft', async () => {
  GlobalRegistry.registerDesignerBehaviors({ Button, Field })
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree, selection } = engine.workbench.ensureWorkspace().operation
  const make = () => Button.Resource[0].node.children[0].serialize()
  const first = make(),
    second = make()
  first.id = 'first-button'
  second.id = 'second-button'
  first.props['x-actions'] = {
    version: 1,
    events: {
      click: [
        { id: 'one', type: 'form.validate' },
        { id: 'two', type: 'form.submit' },
      ],
    },
  }
  tree.from({ componentName: 'Form', children: [first, second] })
  const [a, b] = tree.children
  selection.select(a)
  const components = createStandardPlayground().settings
  const view = mount(Designer, {
    props: { engine },
    slots: {
      default: () => h(SettingsForm, { profile: 'business', components }),
    },
    attachTo: document.body,
  })
  const edit = () => view.get<HTMLButtonElement>('[data-step-operation=edit]')
  try {
    await flushPromises()
    edit().element.focus()
    await edit().trigger('keydown', { altKey: true, key: 'ArrowDown' })
    await vi.waitFor(() =>
      expect(view.get('.fv-actions-announcement').text()).toContain('2/2'),
    )
    await view.get('[data-actions-cancel]').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(edit().element)
    await edit().trigger('click')
    await flushPromises()
    await view.get('[data-action-control=command]').setValue('form.reset')
    const previousApply = view.get<HTMLButtonElement>(
      '[data-actions-apply]',
    ).element
    selection.select(b)
    previousApply.click()
    await vi.waitFor(() =>
      expect(view.find('[data-actions-apply]').exists()).toBe(false),
    )
    expect(view.findAll('[data-action-step]')).toHaveLength(1)
    expect(b.props['x-actions'].events.click[0].type).toBe('form.validate')
    selection.select(a)
    await vi.waitFor(() =>
      expect(view.findAll('[data-action-step]')).toHaveLength(2),
    )
    expect(view.find('[data-action-sequence]').exists()).toBe(false)
    expect(a.props['x-actions'].events.click.map((step) => step.type)).toEqual([
      'form.validate',
      'form.submit',
    ])
  } finally {
    view.unmount()
    engine.unmount()
  }
})
