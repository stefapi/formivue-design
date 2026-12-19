import { expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-vue'
import { TreeNode } from '@formivue-design/core'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import { FieldTools, fieldDetails } from '../widgets/FieldTools'

test('cancel and apply a label on the selected field, then render the saved schema', async () => {
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: {
          type: 'string',
          name: 'city',
          title: 'City',
          'x-component': 'Input',
          'x-decorator': 'FormItem',
        },
      },
    ],
  })
  const node = tree.children[0]
  const wrapper = mount(FieldTools, {
    props: { node, context: () => ({ path: 'city' }) },
    attachTo: document.body,
  })
  const input = () =>
    document.querySelector<HTMLInputElement>(
      '[data-slot=popover-content] input',
    )
  try {
    await wrapper.get('button').trigger('click')
    await vi.waitFor(() => expect(input()).toBeTruthy())
    input().value = 'Cancelled'
    input().dispatchEvent(new Event('input', { bubbles: true }))
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )
    await vi.waitFor(() => expect(input()).toBeFalsy())
    expect(node.props.title).toBe('City')
    await wrapper.get('button').trigger('click')
    await vi.waitFor(() => expect(input()).toBeTruthy())
    input().value = 'Town'
    input().dispatchEvent(new Event('input', { bubbles: true }))
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    )
    expect(node.props.title).toBe('Town')
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const { SchemaField } = createSchemaField({ components: Materials })
    const form = createForm()
    const runtime = mount(
      defineComponent({
        setup: () => () =>
          h(FormProvider, { form }, () => h(SchemaField, { schema })),
      }),
    )
    try {
      expect(runtime.text()).toContain('Town')
    } finally {
      runtime.unmount()
    }
  } finally {
    wrapper.unmount()
  }
})

test('links rules and connector parameters by path and prefers diagnostic component IDs', () => {
  const node = new TreeNode({
    componentName: 'Field',
    id: 'city',
    props: { 'x-component-props': { remote: true, connector: 'missing' } },
  })
  const result = fieldDetails(node, {
    path: 'address.city',
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'one',
          name: 'Ship',
          when: { field: 'country', operator: 'eq', value: 'FR' },
          then: [
            { action: 'setRequired', target: 'address.city', value: true },
          ],
        },
      ],
    },
    connectors: {
      version: '1.0',
      connectors: [
        {
          id: 'zip',
          name: 'Postal codes',
          method: 'GET',
          url: '/zip',
          parameters: [{ field: 'address.city', name: 'c' }],
          output: { kind: 'value', field: 'zip', path: 'code' },
        },
      ],
    },
    issues: [
      { componentId: 'other', path: '/address/city', message: 'Unrelated' },
      { path: '/address/city', message: 'Invalid city' },
    ],
  })
  expect(result.rules).toEqual(['Ship'])
  node.props['x-declarative-reactions'] = {
    version: 1,
    entries: [
      {
        reaction: {
          dependencies: [],
          fulfill: [
            { property: 'visible', value: { kind: 'literal', value: true } },
          ],
        },
      },
    ],
  }
  expect(fieldDetails(node, {}).rules).toEqual(['Reactions × 1'])
  expect(result.connectors).toEqual(['Postal codes'])
  expect(result.errors).toHaveLength(2)
  expect(result.errors).toContain('Invalid city')
  expect(result.errors).not.toContain('Unrelated')
})
