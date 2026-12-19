import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-vue'
import { expect, test } from 'vitest'
import { TreeNode } from '@formivue-design/core'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import { parseMarkup } from '../service/markup'
import { transformToMarkupSchemaCode } from '../widgets/MarkupSchemaWidget'

function sample() {
  const tree = new TreeNode({
    componentName: 'Form',
    props: { layout: 'vertical' },
    children: [
      {
        componentName: 'Field',
        id: 'container',
        props: { type: 'void', 'x-component': 'Card' },
        children: [
          {
            componentName: 'Field',
            id: 'first',
            props: {
              type: 'string',
              name: 'city',
              title: 'A "quote" & <tag>',
              'x-component': 'Input',
              'x-component-props': {
                placeholder: '{a}\\b',
                options: [1, false, {}],
              },
            },
          },
        ],
      },
      {
        componentName: 'Field',
        id: 'second',
        props: { type: 'datetime', name: 'when' },
      },
    ],
  })
  const code = transformToMarkupSchemaCode(tree, false)
  const parse = (text: string) => parseMarkup(text, code, tree)
  return { tree, code, parse }
}

test('round-trips layout, unnamed fields, escaped props and datetime fields', () => {
  const { tree, code, parse } = sample()
  expect(code).toContain('<SchemaDateTimeField')
  const result = parse(code)
  expect(transformToSchema(result)).toEqual(transformToSchema(tree))
  expect(result.children[0].props.name).toBeUndefined()
})

test('applies nested moves, renames, additions and deletions as a single canvas change', () => {
  const { tree, code, parse } = sample()
  const date = code.match(/<SchemaDateTimeField .*?\/>/u)![0]
  const edited = code
    .replace('vertical', 'horizontal')
    .replace(date, '')
    .replace('<SchemaStringField', date + '\n<SchemaStringField')
    .replace('name="city"', 'name="town"')
    .replace(
      '</SchemaVoidField>',
      `<SchemaNumberField name="qty" minimum={0} required x-component="NumberPicker" /></SchemaVoidField>`,
    )
  const result = parse(edited)
  expect(result.props.layout).toBe('horizontal')
  expect(result.children).toHaveLength(1)
  expect(result.children[0].children.map((child) => child.id)).toEqual([
    'second',
    'first',
    undefined,
  ])
  tree.from(result)
  const regenerated = transformToMarkupSchemaCode(tree, false)
  expect(regenerated).toContain('name="town"')
  expect(regenerated).toContain('required={true}')
  expect(tree.children[0].children[2].id).toBeTruthy()
  const deleted = parseMarkup(regenerated.replace(date, ''), regenerated, tree)
  expect(deleted.children[0].children.map((node) => node.props.name)).toEqual([
    'town',
    'qty',
  ])
})

test('rejects invalid TSX, duplicate identities and executable values without mutating the tree', () => {
  const { tree, code, parse } = sample()
  const snapshot = tree.serialize()
  for (const text of [
    code.replace('createForm()', 'runSomething()'),
    code.replace('</SchemaVoidField>', '</SchemaObjectField>'),
    code.replace('key="first"', 'key="second"'),
    code.replace('key="first"', 'key="unknown"'),
    code.replace('name="city"', 'name="city" name="other"'),
    code.replace(
      '</SchemaField>',
      '<SchemaStringField name="when" /></SchemaField>',
    ),
    ...[
      'onClick="alert"',
      'title={run()}',
      '{...props}',
      'default={{"__proto__":{}}}',
      'default={{"foo":true}',
    ].map((attr) => code.replace('name="when"', attr + ' name="when"')),
  ])
    expect(() => parse(text)).toThrow()
  expect(tree.serialize()).toEqual(snapshot)
})

test('edited fields reach runtime materials inside their layout after JSON export', () => {
  const { tree, code, parse } = sample()
  tree.from(
    parse(code.replace('name="city"', 'name="town"').replace('{a}', 'Town')),
  )
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
  const { SchemaField } = createSchemaField({ components: Materials })
  const form = createForm({ initialValues: { town: 'Lyon' } })
  const runtime = mount({
    render: () =>
      h(FormProvider, { form }, { default: () => h(SchemaField, { schema }) }),
  })
  try {
    const input = runtime.get<HTMLInputElement>('input')
    expect(input.element.placeholder).toContain('Town')
    expect(input.element.value).toBe('Lyon')
  } finally {
    runtime.unmount()
  }
})
