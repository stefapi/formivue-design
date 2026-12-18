import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { test, expect } from 'vitest'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider, type ISchema } from '@formivue/vue'
import { createDesigner, TreeNode } from '@formivue-design/core'
import { ComponentTreeWidget, Designer, Workspace } from '@formivue-design/vue'
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { Materials } from '@formivue-design/formivue-runtime'
import { Form, Field, NumberPicker } from '../index'

const picker = (format: string): ISchema => ({
  type: 'number',
  'x-component': 'NumberPicker',
  'x-component-props': {
    format,
    locale: 'fr-FR',
    precision: 2,
    ...(format === 'currency' ? { currency: 'EUR' } : {}),
  },
})

test('the designer renders formatted numeric defaults and updates formatting', async () => {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree } = engine.workbench.ensureWorkspace({ id: 'amounts' }).operation
  tree.append(
    new TreeNode({
      id: 'amount',
      componentName: 'Field',
      props: { ...picker('currency'), default: 1234.567 },
    }),
  )
  const view = mount(() =>
    h(Designer, { engine }, () =>
      h(Workspace, { id: 'amounts' }, () =>
        h(ComponentTreeWidget, { components: { Form, Field, NumberPicker } }),
      ),
    ),
  )
  try {
    expect(view.get('input').element.value).toBe('1 234,57 €')
    tree.findById('amount').props['x-component-props'].format = 'decimal'
    await nextTick()
    expect(view.get('input').element.value).toBe('1 234,57')
  } finally {
    view.unmount()
    engine.unmount()
  }
})

test.each(['ArrayCards', 'ArrayTable'])(
  '%s keeps localized numeric data through export, edits, row operations and readPretty',
  async (component) => {
    const control = (name: string): ISchema => ({
      type: 'void',
      'x-component': component + '.' + name,
    })
    const fields: Record<string, ISchema> = {
      amount: picker('currency'),
      rate: picker('percent'),
      move: control('MoveDown'),
      remove: control('Remove'),
      copy: control('Copy'),
    }
    const properties =
      component === 'ArrayCards'
        ? fields
        : Object.fromEntries(
            Object.entries(fields).map(([name, node]) => [
              name + 'Column',
              { ...control('Column'), properties: { [name]: node } },
            ]),
          )
    const tree = new TreeNode(
      transformToTreeNode({
        schema: {
          type: 'object',
          properties: {
            lines: {
              type: 'array',
              'x-component': component,
              items: { type: 'object', properties },
            },
          },
        },
      }),
    )
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm({
      initialValues: {
        lines: [
          { amount: 1234.567, rate: 0.125 },
          { amount: 0, rate: 0.2 },
        ],
      },
    })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const values = () => view.findAll('input').map((i) => i.element.value)
    try {
      await nextTick()
      expect(values()).toEqual(['1 234,57 €', '12,50 %', '0,00 €', '20,00 %'])
      await view.get('[aria-label="Move down"]').trigger('click')
      expect(values()).toEqual(['0,00 €', '20,00 %', '1 234,57 €', '12,50 %'])
      await view.get('[aria-label="Duplicate"]').trigger('click')
      const rate = view.findAll('input')[3]
      await rate.trigger('focus')
      await rate.setValue('17,25')
      await rate.trigger('blur')
      expect(values()[3]).toBe('17,25 %')
      await view.get('[aria-label="Remove"]').trigger('click')
      expect(await form.submit()).toEqual({
        lines: [
          { amount: 0, rate: 0.1725 },
          { amount: 1234.567, rate: 0.125 },
        ],
      })
      form.setPattern('readPretty')
      await nextTick()
      expect(view.text()).toContain('1 234,57 €')
      expect(view.text()).toContain('17,25 %')
    } finally {
      view.unmount()
    }
  },
)
