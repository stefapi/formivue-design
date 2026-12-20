import { mount, flushPromises } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { Materials } from '@formivue-design/formivue-vue'
import { createDesigner, TreeNode } from '@formivue-design/core'
import {
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { resolveProfile, hasBusinessTools, bundles } from '../profiles'
import { loadProfile } from '../load-profile'
import { missingBindings } from '../service/compatibility'
import { loadInitialSchema, saveSchema, saveCanvasSnapshot } from '../service'
import { PreviewWidget } from '../widgets/PreviewWidget'
import { transformToMarkupSchemaCode } from '../widgets/MarkupSchemaWidget'

// jsdom omits the SVG measurements used by the chart axes.
Object.assign(SVGElement.prototype, {
  getComputedTextLength: () => 24,
  getBBox: () => ({ x: 0, y: 0, width: 24, height: 12 }),
})

const legacy = {
  schema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        'x-component': 'Input',
        'x-decorator': 'FormItem',
        'x-component-props': { placeholder: 'Customer' },
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        'x-component': 'TagsInput',
        'x-component-props': { max: 4 },
      },
      sign: {
        type: 'string',
        'x-component': 'Signature',
        'x-component-props': { inkColor: '#305070' },
      },
      summary: {
        type: 'void',
        'x-component': 'BarChart',
        'x-component-props': {
          xKey: 'city',
          series: [{ key: 'count', title: 'Count' }],
          rows: [{ city: 'Lyon', count: 3 }],
        },
      },
    },
  },
}
const expected = {
  light: ['TagsInput', 'Signature', 'BarChart'],
  standard: ['Signature', 'BarChart'],
  business: ['BarChart'],
  full: [],
}

test.each(bundles)(
  '%s reopens the original chart workspace and preserves missing controls',
  async (bundle) => {
    const profile = resolveProfile(
      new URLSearchParams({ bundle, mode: 'charts', profile: 'business' }),
    )
    expect(profile.workspace).toEqual({
      advanced: true,
      charts: true,
      chartProfile: 'all',
    })
    const { advanced, editor } = await loadProfile(profile)
    expect(!!advanced?.settings.ActionBuilder).toBe(bundle !== 'light')
    expect(!!editor).toBe(bundle === 'full')
    expect(hasBusinessTools(bundle)).toBe(['business', 'full'].includes(bundle))
    const materials = { ...Materials, ...advanced?.materials }
    const engine = createDesigner({ rootComponentName: 'Form' })
    engine.workbench.ensureWorkspace({ id: 'form' })
    const key = 'formivue-vue-schema-advanced'
    localStorage.setItem(key, JSON.stringify(legacy))
    try {
      expect(loadInitialSchema(engine, true)).toBe(true)
      const tree = engine.getCurrentTree()
      expect(
        missingBindings(transformToSchema(tree).schema, materials),
      ).toEqual(expected[bundle])
      const markup = transformToMarkupSchemaCode(
        tree,
        !!advanced,
        !!advanced?.charts,
        'all',
        bundle,
      )
      expect(markup.includes('charts-runtime')).toBe(bundle === 'full')
      expect(markup.includes('rich-text-runtime')).toBe(
        hasBusinessTools(bundle),
      )
      expect(markup.includes('shadcn-advanced-runtime/inputs')).toBe(
        bundle === 'standard',
      )
      saveSchema(engine, true)
      const saved = JSON.parse(localStorage.getItem(key)!)
      expect(saved).toMatchObject(legacy)
      saveCanvasSnapshot(tree.serialize(), true, '')
      expect(loadInitialSchema(engine, true)).toBe(true)
      expect(
        JSON.parse(JSON.stringify(transformToSchema(engine.getCurrentTree()))),
      ).toEqual(saved)
      const view = mount(PreviewWidget, {
        props: {
          tree: engine.getCurrentTree(),
          materials: advanced?.materials,
          frame: advanced?.previewFrame,
        },
      })
      try {
        await flushPromises()
        if (bundle === 'full')
          expect(view.find('input[placeholder=Customer]').exists()).toBe(true)
        else
          for (const name of expected[bundle])
            expect(view.get('[role=alert]').text()).toContain(name)
      } finally {
        view.unmount()
      }
    } finally {
      engine.unmount()
      localStorage.removeItem(key)
    }
  },
)

test.each(bundles)('%s renders legacy standard fields', async (bundle) => {
  const { advanced } = await loadProfile(
    resolveProfile(new URLSearchParams({ bundle })),
  )
  const tree = new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: { name: legacy.schema.properties.name },
      },
    }),
  )
  const view = mount(PreviewWidget, {
    props: { tree, materials: advanced?.materials },
  })
  try {
    expect(view.get('input').attributes('placeholder')).toBe('Customer')
  } finally {
    view.unmount()
  }
})

test('mode defaults, settings visibility and chart workspaces stay independent', () => {
  expect(resolveProfile(new URLSearchParams('profile=business'))).toMatchObject(
    { bundle: undefined, code: true, advanced: false },
  )
  expect(resolveProfile(new URLSearchParams('mode=advanced'))).toMatchObject({
    advanced: true,
    charts: false,
    code: true,
  })
  expect(
    resolveProfile(
      new URLSearchParams('mode=charts&charts=network&bundle=light'),
    ),
  ).toMatchObject({
    advanced: false,
    charts: false,
    workspace: { chartProfile: 'network' },
  })
})

test('missing components are reported once, including nested array items and decorators', () => {
  expect(
    missingBindings(
      {
        items: {
          properties: {
            child: { 'x-component': 'Missing', 'x-decorator': 'Gone' },
            other: { 'x-component': 'Missing' },
          },
        },
        'x-component-props': { rows: [{ 'x-component': 'Data' }] },
      },
      Materials,
    ),
  ).toEqual(['Missing', 'Gone'])
})

test.each(bundles)(
  '%s displays legacy fields on the canvas before JSON export',
  async (bundle) => {
    const { App } = await import('../app')
    const config = resolveProfile(new URLSearchParams({ bundle }))
    const { advanced } = await loadProfile(config)
    const key = 'formivue-vue-schema'
    localStorage.setItem(key, JSON.stringify(legacy))
    const view = mount(App, {
      attachTo: document.body,
      props: { bundle, advanced, workspace: config.workspace },
    })
    const engine = (globalThis as any).engine
    try {
      await flushPromises()
      expect(
        view.find('.dn-component-tree input[placeholder=Customer]').exists(),
      ).toBe(true)
      expect(
        view
          .findAll('[data-missing-component]')
          .map((node) => node.attributes('data-missing-component')),
      ).toEqual(expected[bundle])
      const exported = JSON.parse(
        JSON.stringify(transformToSchema(engine.getCurrentTree())),
      )
      expect(exported).toMatchObject(legacy)
    } finally {
      view.unmount()
      engine?.unmount()
      localStorage.removeItem(key)
      localStorage.removeItem('formivue-document-project')
    }
  },
)
