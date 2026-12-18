import { h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { Materials } from '@formivue-design/formivue-vue'
import { TreeNode, type ITreeNode } from '@formivue-design/core'
import { richTextRuntime } from '../index'

function renderExport(children: ITreeNode[], body = '') {
  const tree = new TreeNode({ componentName: 'Form', children })
  const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
  const { schema } = transformToSchema(transformToTreeNode(exported))
  const form = createForm({ initialValues: { body } })
  const { SchemaField } = createSchemaField({
    components: { ...Materials, ...richTextRuntime.materials },
  })
  const view = mount(
    {
      render: () => h(FormProvider, { form }, () => h(SchemaField, { schema })),
    },
    { attachTo: document.body },
  )
  return { view, form }
}

describe('RichText', () => {
  const unsafe =
    '<p style="color:red" onclick="alert(1)">Hello <strong>world</strong><script>alert(1)</script><img src="bad"><a href="javascript:alert(1)">bad</a><a href="https://example.org/">safe</a></p>'
  const rich = (settings = {}, pattern = 'editable'): ITreeNode => ({
    componentName: 'Field',
    props: {
      name: 'body',
      'x-component': 'RichText',
      type: 'string',
      title: 'Body',
      required: true,
      'x-pattern': pattern,
      'x-component-props': settings,
    },
  })
  test.each(['readPretty', 'readOnly', 'disabled'])(
    'the optional binding keeps %s static and safe',
    async (pattern) => {
      const { view } = renderExport([rich({}, pattern)], unsafe)
      try {
        await flushPromises()
        expect(view.get('strong').text()).toBe('world')
        expect(
          view
            .find('.ProseMirror,script,img,[onclick],[role="alert"]')
            .exists(),
        ).toBe(false)
        expect(view.findAll('a[href]')).toHaveLength(1)
      } finally {
        view.unmount()
      }
    },
  )
  test.each([{ toolbar: false, toolbarItems: ['bold'] }, { toolbarItems: [] }])(
    'hides all buttons without disabling editing for %j',
    async (settings) => {
      const { view } = renderExport([rich(settings)])
      try {
        await vi.waitFor(
          () => expect(view.find('.ProseMirror').exists()).toBe(true),
          { timeout: 5000 },
        )
        expect(view.find('[role="group"]').exists()).toBe(false)
        expect(view.find('button').exists()).toBe(false)
      } finally {
        view.unmount()
      }
    },
  )
  test('filters pasted markup, updates form values and validates visible characters', async () => {
    const { view, form } = renderExport([
      rich({ maxLength: 5, showCount: true }),
    ])
    try {
      await vi.waitFor(
        () => expect(view.find('.ProseMirror').exists()).toBe(true),
        { timeout: 5000 },
      )
      expect(view.findAll('[role=group] button')).toHaveLength(14)
      const pad = view.get('.ProseMirror')
      expect(pad.attributes('aria-label')).toBe('Body')
      await pad.trigger('paste', {
        clipboardData: {
          getData: (type: string) =>
            type === 'text/html'
              ? unsafe
              : type === 'text/plain'
                ? 'Hello worldbadsafe'
                : '',
          files: [],
        },
      })
      await flushPromises()
      expect(form.values.body).toContain('<strong>world</strong>')
      expect(form.values.body).not.toMatch(/script|onclick|style=|<img/)
      expect(form.values.body).toContain('href="https://example.org/"')
      expect(view.text()).toContain('18 / 5')
      expect(
        view.get('button[aria-label="Undo"]').attributes('disabled'),
      ).toBeUndefined()
      await expect(form.validate()).rejects.toBeTruthy()
      form.setValuesIn('body', '<p><em>Good</em></p>')
      await vi.waitFor(() =>
        expect(view.get('.ProseMirror em').text()).toBe('Good'),
      )
      await form.validate()
      form.setValuesIn('body', '<p><br></p>')
      await flushPromises()
      await expect(form.validate()).rejects.toBeTruthy()
      await form.reset()
      await vi.waitFor(() => expect(view.get('.ProseMirror').text()).toBe(''))
      expect(view.findAll('.ProseMirror')).toHaveLength(1)
      expect(
        view.get('button[aria-label="Undo"]').attributes('disabled'),
      ).toBeDefined()
    } finally {
      view.unmount()
    }
  })
})
