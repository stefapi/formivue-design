import { mount, flushPromises } from '@vue/test-utils'
import { h } from 'vue'
import { test, expect } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { createDesigner, TreeNode } from '@formivue-design/core'
import { ComponentTreeWidget, Designer, Workspace } from '@formivue-design/vue'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import { Materials } from '@formivue-design/formivue-runtime'
import { Form, Field, DatePicker, Upload } from '../index'

test('ISO weeks and file ordering on the designer canvas and after JSON export', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'files' }).operation
  const files = ['one', 'two'].map((uid) => ({
    uid,
    name: uid + '.png',
    url: '/' + uid + '.png',
    type: 'image/png',
  }))
  for (const props of [
    {
      name: 'dates',
      type: 'array',
      'x-component': 'DatePicker.RangePicker',
      'x-component-props': { picker: 'week', presets: true },
      default: ['2024-12-30', '2025-01-05'],
    },
    {
      name: 'photos',
      type: 'array',
      'x-component': 'Upload',
      'x-component-props': { gallery: true, reorderable: true },
      default: files,
    },
  ])
    tree.append(new TreeNode({ componentName: 'Field', props }))
  const canvas = mount(
    () =>
      h(Designer, { engine }, () =>
        h(Workspace, { id: 'files' }, () =>
          h(ComponentTreeWidget, {
            components: { Form, Field, DatePicker, Upload },
          }),
        ),
      ),
    { attachTo: document.body },
  )
  try {
    await flushPromises()
    expect(canvas.findAll('dialog img')).toHaveLength(2)
    await canvas.get('[data-slot=range-picker]').trigger('click')
    await flushPromises()
    expect(
      document.querySelector('[data-period="2024-12-30"]')?.textContent,
    ).toBe('W01')
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    canvas.unmount()
    const form = createForm()
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(
      () => h(FormProvider, { form }, () => h(SchemaField, { schema })),
      { attachTo: document.body },
    )
    try {
      await flushPromises()
      await view.get('[aria-label="Move later one.png"]').trigger('click')
      expect(form.values.photos).toEqual([files[1], files[0]])
      await view.get('[data-slot=range-picker]').trigger('click')
      await flushPromises()
      document
        .querySelector<HTMLButtonElement>('[data-period="2025-01-06"]')!
        .click()
      await flushPromises()
      expect(form.values.dates).toEqual(['2025-01-06', '2025-01-12'])
    } finally {
      view.unmount()
    }
  } finally {
    if (canvas.exists()) canvas.unmount()
    engine.unmount()
  }
})
