import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { test, expect } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { createDesigner, TreeNode } from '@formivue-design/core'
import { ComponentTreeWidget, Designer, Workspace } from '@formivue-design/vue'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import { Materials } from '@formivue-design/formivue-runtime'
import { Form, Field, TreeSelect } from '../index'

test('TreeSelect keeps nested defaults and settings on the canvas and after JSON export', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'cities' }).operation
  const settings = {
    multiple: true,
    showTags: true,
    leavesOnly: true,
    virtual: true,
    allowCreate: true,
    maxCount: 2,
  }
  tree.append(
    new TreeNode({
      id: 'city',
      componentName: 'Field',
      props: {
        type: 'array',
        name: 'city',
        'x-component': 'TreeSelect',
        'x-component-props': settings,
        default: [1],
        enum: [
          {
            label: 'France',
            value: 'fr',
            children: [
              { label: 'Évry', value: 1 },
              { label: 'Paris', value: 2 },
            ],
          },
        ],
      },
    }),
  )
  const canvas = mount(() =>
    h(Designer, { engine }, () =>
      h(Workspace, { id: 'cities' }, () =>
        h(ComponentTreeWidget, { components: { Form, Field, TreeSelect } }),
      ),
    ),
  )
  try {
    await nextTick()
    expect(canvas.get('[role="combobox"]').text()).toContain('Évry')
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    expect(schema.properties.city['x-component-props']).toMatchObject(settings)
    const form = createForm()
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    try {
      await nextTick()
      expect(view.get('[role="combobox"] span span').text()).toBe('Évry')
      await view.get('[role="combobox"]').trigger('click')
      await nextTick()
      const rows = document.querySelectorAll<HTMLElement>('[role="treeitem"]')
      rows[2].click()
      await nextTick()
      expect(form.values.city).toEqual([1, 2, 'fr'])
    } finally {
      view.unmount()
    }
  } finally {
    canvas.unmount()
    engine.unmount()
  }
})
