import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-vue'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { expect, test } from 'vitest'
import { TreeNode } from '@formivue-design/core'
import {
  createExtensionRegistry,
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import {
  AdvancedBaseDesignerComponents,
  createAdvancedSources,
} from '@formivue-design/shadcn-advanced-designer'
import { AdvancedBaseMaterials } from '@formivue-design/shadcn-advanced-runtime'
import {
  advancedFamily as selection,
  createAdvancedExtension,
} from '@formivue-design/shadcn-advanced-designer/selection'
import { advancedFamily as inputs } from '@formivue-design/shadcn-advanced-designer/inputs'
import { advancedFamily as display } from '@formivue-design/shadcn-advanced-designer/display'
import { advancedFamily as data } from '@formivue-design/shadcn-advanced-designer/data'
import { advancedFamily as actions } from '@formivue-design/shadcn-advanced-designer/actions'
import { advancedFamily as navigation } from '@formivue-design/shadcn-advanced-designer/navigation'
import { advancedFamily as flow } from '@formivue-design/shadcn-advanced-designer/flow'
import { advancedFamily as signature } from '@formivue-design/shadcn-advanced-designer/signature'
import { advancedFamily as media } from '@formivue-design/shadcn-advanced-designer/media'
import { advancedFamily as location } from '@formivue-design/shadcn-advanced-designer/location'

test('the ten families compose the existing base registry and preserve palette order', () => {
  const all = createAdvancedExtension(
    selection,
    inputs,
    display,
    data,
    navigation,
    actions,
    flow,
    signature,
    media,
    location,
  )
  expect(all.components).toEqual(AdvancedBaseDesignerComponents)
  expect(all.materials).toEqual(AdvancedBaseMaterials)
  expect(all.palette.map((group) => group.sources)).toEqual(
    Object.values(createAdvancedSources()),
  )
  expect(() => createAdvancedExtension(selection, selection)).toThrow(
    /Duplicate/,
  )
})

test('only selected families contribute contracts and nested canvas nodes', () => {
  const registry = createExtensionRegistry([
    createAdvancedExtension(navigation, flow, signature, location),
  ])
  expect(registry.documentContracts.resolve('Signature')).toBeDefined()
  expect(registry.documentContracts.resolve('Matrix')).toBeUndefined()
  expect(registry.materials.MediaUpload).toBeUndefined()
  expect(
    registry.palette.filter((g) => g.title === 'sources.AdvancedInputs'),
  ).toHaveLength(1)
  const tree = new TreeNode({
    componentName: 'Form',
    children: registry.palette.flatMap((group) =>
      group.sources.map((source) =>
        source.Resource[0].node.children[0].serialize(),
      ),
    ),
  })
  const restored = new TreeNode(
    transformToTreeNode(JSON.parse(JSON.stringify(transformToSchema(tree)))),
  )
  const keys: string[] = []
  function check(node: TreeNode) {
    const key = node.props['x-component']
    keys.push(key)
    expect(registry.materials[key], key).toBeTruthy()
    expect(registry.components[key], key).toBeTruthy()
    node.children.forEach(check)
  }
  restored.children.forEach(check)
  expect(keys).toEqual(
    expect.arrayContaining([
      'CarouselSlide',
      'ResizablePanel',
      'StepperStep',
      'QuestionnaireStep',
      'Signature',
      'Address',
    ]),
  )
})

test.each([
  ['Questionnaire', 'QuestionnaireStep'],
  ['Stepper', 'StepperStep'],
  ['Carousel', 'CarouselSlide'],
])(
  'renders a nested input in %s with only the required families',
  async (container, child) => {
    const { materials } = createAdvancedExtension(
      container === 'Carousel' ? navigation : flow,
      inputs,
    )
    const { SchemaField } = createSchemaField({
      components: { ...Materials, ...materials },
    })
    const tree = new TreeNode({
      componentName: 'Form',
      children: [
        {
          componentName: 'Field',
          props: { name: 'survey', type: 'void', 'x-component': container },
          children: [
            {
              componentName: 'Field',
              props: { name: 'first', type: 'void', 'x-component': child },
              children: [
                {
                  componentName: 'Field',
                  props: {
                    name: 'city',
                    type: 'string',
                    'x-component': 'AutoComplete',
                    'x-component-props': { placeholder: 'City' },
                  },
                },
              ],
            },
          ],
        },
      ],
    })
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm()
    const view = mount(
      defineComponent({
        setup: () => () =>
          h(FormProvider, { form }, () => h(SchemaField, { schema })),
      }),
    )
    try {
      await flushPromises()
      await view.get('input[placeholder=City]').setValue('Lyon')
      await flushPromises()
      expect(form.values.city).toBe('Lyon')
    } finally {
      view.unmount()
    }
  },
)
