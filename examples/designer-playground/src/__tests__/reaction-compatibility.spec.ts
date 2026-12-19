import { expect, test } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { TreeNode } from '@formivue-design/core'
import { Materials } from '@formivue-design/formivue-vue'
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'

test('trusted reactions survive the designer and JSON round trip and react inside layout fields', async () => {
  const reactions = [
    {
      dependencies: [
        { source: 'amount', name: 'budget', property: 'value', type: 'number' },
      ],
      when: '{{$deps.budget >= 500}}',
      fulfill: { state: { required: '{{true}}' } },
      otherwise: { state: { required: false } },
    },
    {
      dependencies: { label: 'amount#title' },
      fulfill: { state: { title: '{{$dependencies.label + " note"}}' } },
    },
    {
      dependencies: ['amount'],
      fulfill: { run: '$self.description = String($deps[0])' },
    },
  ]
  const source = {
    schema: {
      type: 'object' as const,
      properties: {
        layout: {
          type: 'void' as const,
          'x-component': 'FormLayout',
          properties: {
            amount: {
              type: 'number' as const,
              title: 'Budget',
              'x-component': 'NumberPicker',
            },
            note: {
              type: 'string' as const,
              'x-component': 'Input',
              'x-decorator': 'FormItem',
              'x-reactions': reactions,
            },
          },
        },
      },
    },
  }
  expect(() => transformToTreeNode(source)).toThrow(
    expect.objectContaining({
      issues: expect.arrayContaining([
        expect.objectContaining({ code: 'untrusted_rendering' }),
      ]),
    }),
  )
  const tree = new TreeNode(transformToTreeNode(source, { trusted: true }))
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
  expect(schema.properties.layout.properties.note['x-reactions']).toEqual(
    reactions,
  )
  const form = createForm({ values: { amount: 499 } })
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form }, () => h(SchemaField, { schema })),
    }),
  )
  try {
    await nextTick()
    expect(view.text()).toContain('Budget note')
    for (const [amount, required] of [
      [499, false],
      [500, true],
      [0, false],
    ] as const) {
      form.setValuesIn('amount', amount)
      await nextTick()
      expect(form.query('note').get('required')).toBe(required)
      expect(form.query('note').get('description')).toBe(String(amount))
    }
  } finally {
    view.unmount()
  }
})

test('restricted designer JSON runs declarative conditions in SchemaField inside a layout', async () => {
  const reactions = {
    version: 1 as const,
    entries: [
      {
        reaction: {
          dependencies: [],
          when: {
            kind: 'binary' as const,
            op: 'gte' as const,
            left: {
              kind: 'ref' as const,
              scope: 'field' as const,
              path: 'layout.amount',
            },
            right: { kind: 'literal' as const, value: 100 },
          },
          fulfill: [
            {
              property: 'title' as const,
              value: { kind: 'literal' as const, value: 'Justification' },
            },
          ],
          otherwise: [
            {
              property: 'title' as const,
              value: { kind: 'literal' as const, value: 'Note' },
            },
          ],
        },
      },
    ],
  }
  const tree = new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          layout: {
            type: 'void',
            'x-component': 'FormLayout',
            properties: {
              amount: { type: 'number', 'x-component': 'NumberPicker' },
              note: {
                type: 'string',
                'x-component': 'Input',
                'x-decorator': 'FormItem',
                'x-declarative-reactions': reactions,
              },
            },
          },
        },
      },
    }),
  )
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
  expect(
    schema.properties.layout.properties.note['x-declarative-reactions'],
  ).toEqual(reactions)
  tree.children[0].children[0].setProps({ name: 'cost' })
  const renamed = JSON.parse(JSON.stringify(transformToSchema(tree))).schema
  const form = createForm({ values: { cost: 50 } })
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form }, () => h(SchemaField, { schema: renamed })),
    }),
  )
  try {
    await nextTick()
    expect(view.text()).toContain('Note')
    form.setValuesIn('cost', 150)
    await nextTick()
    expect(view.text()).toContain('Justification')
    form.setValuesIn('cost', 0)
    await nextTick()
    expect(view.text()).toContain('Note')
  } finally {
    view.unmount()
  }
})

test('a visual ArrayTable total survives restricted import and updates in Materials', async () => {
  const { reactionTemplate, fieldContext } =
    await import('@formivue-design/formivue-setters/reaction-editor')
  const tree = new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          lines: {
            type: 'array',
            'x-component': 'ArrayTable',
            items: {
              type: 'object',
              properties: {
                column: {
                  type: 'void',
                  'x-component': 'ArrayTable.Column',
                  properties: {
                    amount: { type: 'number', 'x-component': 'NumberPicker' },
                  },
                },
              },
            },
          },
          total: { type: 'number', 'x-component': 'NumberPicker' },
        },
      },
    }),
  )
  const total = tree.children.find((n) => n.props.name === 'total')!
  const source = fieldContext(total).sources.find(
    (s) => s.path === 'lines.*.amount',
  )
  expect(source).toBeDefined()
  total.setProps({
    'x-declarative-reactions': {
      version: 1,
      entries: [{ reaction: reactionTemplate('total', source) }],
    },
  })
  const restored = new TreeNode(
    transformToTreeNode(JSON.parse(JSON.stringify(transformToSchema(tree)))),
  )
  const { schema } = transformToSchema(restored)
  const form = createForm({
    values: { lines: [{ amount: 1.005 }, { amount: 2 }] },
  })
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form }, () => h(SchemaField, { schema })),
    }),
  )
  try {
    await nextTick()
    expect(form.getValuesIn('total')).toBe(3.01)
    const lines = form
      .query('lines')
      .take() as import('@formivue/core').ArrayField
    await lines.move(0, 1)
    form.setValuesIn('lines.1.amount', 4)
    await nextTick()
    expect(form.getValuesIn('total')).toBe(6)
    await lines.remove(0)
    await nextTick()
    expect(form.getValuesIn('total')).toBe(4)
  } finally {
    view.unmount()
  }
})

test('pasted reaction JSON is committed explicitly and runs after restricted layout import', async () => {
  const { DesignerReactionEditor } =
    await import('@formivue-design/formivue-setters/reaction-editor')
  const tree = new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          layout: {
            type: 'void',
            'x-component': 'FormLayout',
            properties: {
              note: {
                type: 'string',
                'x-component': 'Input',
                'x-decorator': 'FormItem',
              },
            },
          },
        },
      },
    }),
  )
  const target = tree.children[0].children[0]
  const editor = mount(DesignerReactionEditor, {
    props: { target },
    attachTo: document.body,
  })
  const doc = {
    version: 1,
    entries: [
      {
        reaction: {
          dependencies: [],
          fulfill: [
            {
              property: 'title',
              value: { kind: 'literal', value: 'From JSON' },
            },
          ],
        },
      },
    ],
  }
  try {
    await nextTick()
    const click = async (label: string) => {
      Array.from(
        document.querySelectorAll<HTMLButtonElement>('.fv-rx-footer button'),
      )
        .find((el) => el.textContent === label)!
        .click()
      await nextTick()
    }
    await click('Edit JSON')
    const area = document.querySelector<HTMLTextAreaElement>(
      '.fv-rx-footer textarea',
    )!
    area.value = JSON.stringify(doc)
    area.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    expect(target.props['x-declarative-reactions']).toBeUndefined()
    await click('Save reactions')
    await nextTick()
    expect(target.props['x-declarative-reactions']).toEqual(doc)
  } finally {
    editor.unmount()
  }
  const restored = new TreeNode(
    transformToTreeNode(JSON.parse(JSON.stringify(transformToSchema(tree)))),
  )
  const { schema } = transformToSchema(restored)
  const form = createForm()
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(() =>
    h(FormProvider, { form }, () => h(SchemaField, { schema })),
  )
  try {
    await nextTick()
    expect(view.text()).toContain('From JSON')
  } finally {
    view.unmount()
  }
})
