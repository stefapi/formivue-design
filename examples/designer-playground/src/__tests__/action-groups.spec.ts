import { h } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { createDesigner, GlobalRegistry, TreeNode } from '@formivue-design/core'
import { Designer, Workspace, ComponentTreeWidget } from '@formivue-design/vue'
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import {
  Form,
  Field,
  Button,
  Submit,
  Reset,
  Materials,
  FormActionProvider,
} from '@formivue-design/formivue-vue'
import { AdvancedDesignerComponents as groups } from '@formivue-design/shadcn-advanced-designer/actions'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/actions'

GlobalRegistry.registerDesignerBehaviors({
  Form,
  Field,
  Button,
  Submit,
  Reset,
  ...groups,
})
function fixture() {
  const bar = groups.ActionBar.Resource[0].node.children[0].serialize()
  bar.children = [groups.ButtonGroup, groups.DropdownButton].map((c) =>
    c.Resource[0].node.children[0].serialize(),
  )
  return new TreeNode({ componentName: 'Form', children: [bar] })
}

test('canvas exposes each command as an inert, individually selectable field', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const canvas = engine.workbench.ensureWorkspace({ id: 'form' }).operation.tree
  canvas.from(fixture().serialize())
  const [group, dropdown] = canvas.children[0].children
  expect(group.allowAppend(dropdown.children)).toBe(true)
  expect(group.allowAppend([dropdown])).toBe(false)
  const view = mount(Designer, {
    props: { engine },
    slots: {
      default: () =>
        h(Workspace, { id: 'form' }, () =>
          h(ComponentTreeWidget, {
            components: { Form, Field, Button, Submit, Reset, ...groups },
          }),
        ),
    },
  })
  try {
    await flushPromises()
    const commands = view.findAll('[data-action-button]')
    expect(commands.map((c) => c.attributes('data-designer-node-id'))).toEqual(
      [...group.children, ...dropdown.children].map((c) => c.id),
    )
    expect(commands.every((c) => c.attributes('tabindex') === '-1')).toBe(true)
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test('reordered commands retain targets through JSON and closing the menu preserves pending submit', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const root = engine.workbench.ensureWorkspace({ id: 'reorder' }).operation
    .tree
  root.from(fixture().serialize())
  const [group, menu] = root.children[0].children
  menu.props['x-component-props'].label = 'Autres actions'
  const [first, submit] = group.children
  const [second, reset] = menu.children
  for (const [command, field, value] of [
    [first, 'city', 'Paris'],
    [second, 'country', 'France'],
  ] as const) {
    command.props['x-component-props'].label = value
    command.props['x-actions'] = {
      version: 1,
      events: {
        click: [
          {
            id: 'set',
            type: 'field.setValue',
            field,
            value: { kind: 'literal', value },
          },
        ],
      },
    }
  }
  menu.append(submit)
  group.prepend(second)
  reset.remove()
  const documentSchema = JSON.parse(JSON.stringify(transformToSchema(root)))
  const { schema } = transformToSchema(transformToTreeNode(documentSchema))
  const { SchemaField } = createSchemaField({
    components: { ...Materials, ...AdvancedMaterials },
  })
  const form = createForm({ initialValues: { city: '', country: '' } })
  for (const name of ['city', 'country']) form.createField({ name })
  let finish!: () => void
  const pending = new Promise<void>((resolve) => {
    finish = resolve
  })
  const onSubmit = vi.fn(() => pending)
  const result = vi.fn()
  const view = mount(FormProvider, {
    attachTo: document.body,
    props: { form },
    slots: {
      default: () =>
        h(FormActionProvider, { options: { onSubmit }, onResult: result }, () =>
          h(SchemaField, { schema }),
        ),
    },
  })
  try {
    await flushPromises()
    const buttons = view.findAll('[data-action-group] button')
    expect(buttons.map((b) => b.text())).toEqual(['France', 'Paris'])
    await buttons[0].trigger('click')
    await flushPromises()
    expect(form.values).toEqual({ country: 'France', city: '' })
    await buttons[1].trigger('click')
    await flushPromises()
    expect(form.values.city).toBe('Paris')
    const trigger = view.get('[aria-expanded]')
    const send = view.get('[data-action-button="Submit"]')
    expect(trigger.text()).toBe('Autres actions')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-keyshortcuts')).toContain('ArrowDown')
    await trigger.trigger('click', { detail: 0 })
    expect(document.activeElement).toBe(send.element)
    await send.trigger('keydown', { key: 'Escape' })
    expect(document.activeElement).toBe(trigger.element)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(send.element)
    await send.trigger('keydown', { key: 'Escape' })
    expect(document.activeElement).toBe(trigger.element)
    await trigger.trigger('click')
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await trigger.trigger('click')
    await send.trigger('click')
    await flushPromises()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(onSubmit).toHaveBeenCalledOnce()
    finish()
    await flushPromises()
    expect(result).toHaveBeenCalledTimes(3)
    expect(result.mock.calls[2][0].status).toBe('success')
  } finally {
    finish()
    view.unmount()
    engine.unmount()
  }
})
