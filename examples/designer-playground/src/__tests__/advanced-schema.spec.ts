import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { TreeNode } from '@formivue-design/core'
import {
  createExtensionRegistry,
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { Materials, AllSchemas } from '@formivue-design/formivue-vue'
import {
  AdvancedBaseDesignerComponents,
  createAdvancedSources,
  AdvancedDesignerComponents,
  AdvancedLocales,
  AdvancedSchemas,
  AdvancedSources,
} from '@formivue-design/shadcn-advanced-designer'
import {
  AdvancedBaseMaterials,
  AdvancedMaterials,
} from '@formivue-design/shadcn-advanced-runtime'
import {
  richTextDesigner,
  RichTextSources,
} from '@formivue-design/rich-text-designer'
import { richTextRuntime } from '@formivue-design/rich-text-runtime'
import {
  ChartDesignerComponents,
  ChartLocales,
  ChartSchemas,
  ChartSources,
} from '@formivue-design/charts-designer'
import {
  ChartMaterials,
  loadChartMappingDiagnostics,
  type ChartName,
} from '@formivue-design/charts-runtime'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { defineComponent, h } from 'vue'

const flow =
  'label previousText nextText initialStep finishText completedText validationText onSubmit'
const step = 'title description next branches fields'
const panel = 'title description triggerText closeText defaultOpen'
const transfer =
  'sourceTitle targetTitle searchable searchLabel emptyText addText removeText'
const suggestions =
  'placeholder minChars maxResults emptyText remote connector debounce loadingText retryText'
const schemaProperties = {
  Avatar: 'src alt fallback size',
  Badge: 'text variant',
  Descriptions: 'title fields staticItems columns bordered emptyText',
  Timeline: 'title workflow reverse events emptyText',
  Statistic:
    'title sourcePath emptyText amount format currency locale precision useGrouping prefix suffix',
  Progress:
    'title sourcePath emptyText current goalPath goal circular showPercent showValues locale',
  QRCode: 'title sourcePath emptyText content size level showText errorText',
  Result: 'workflow status title description',
  Carousel: 'label previousText nextText loop',
  CarouselSlide: 'title',
  Combobox: 'placeholder emptyText',
  AutoComplete: suggestions,
  Mentions: suggestions + ' prefixes rows',
  Calendar:
    'events initialDate locale sundayFirst todayText previousText nextText availableText busyText emptyText',
  Tour: 'steps startText previousText nextText finishText closeText',
  DataTable:
    'columns rows rowKey pageSize searchable multiSort detailsText label previousText nextText searchLabel emptyText',
  Drawer: panel,
  HoverCard: 'triggerText title message href',
  InputOTP: 'length mask',
  Questionnaire: flow,
  QuestionnaireStep: step,
  Resizable: 'direction height handleLabel',
  ResizablePanel: 'title defaultSize minSize maxSize',
  ButtonGroup: 'label align direction compact',
  DropdownButton: 'label align disabled',
  ActionBar: 'label align compact sticky',
  ScrollArea: 'height label',
  Sheet: panel + ' side',
  Stepper: flow + ' vertical showProgress',
  StepperStep: step,
  TagsInput: 'placeholder max delimiter',
  ToggleGroup: 'multiple variant',
  RangeSlider:
    'min max step handles minDistance marks vertical showValue showTooltip unit',
  MultiDatePicker: 'placeholder min max maxCount disabledDates locale',
  ColorPicker: 'alpha presets allowClear opacityLabel clearLabel',
  Address:
    'placeholder autocomplete provider minChars debounce maxResults showLine2 showRegion showCoordinates allowGeolocation locale',
  MediaUpload:
    'accept multiple maxCount maxSize gallery reorderable crop aspectRatio action method name withCredentials locale',
  RichText:
    'placeholder toolbar toolbarItems minHeight maxLength showCount locale',
  Signature:
    'allowType allowImport allowExport lockOnConfirm inkColor strokeWidth locale',
  Matrix: 'rows columns multiple configText errorText',
  MatrixTable:
    'rows columns allowPaste allowImport importText configText errorText',
  TreeTransfer: transfer,
  TableTransfer: transfer + ' columns pageSize',
}

type ComponentName = keyof typeof schemaProperties

describe('advanced schema contract', () => {
  test('the designer, property schemas, locales and runtime expose the same components', () => {
    const expected = Object.keys(schemaProperties).sort()
    for (const registry of [
      AdvancedDesignerComponents,
      AdvancedSchemas,
      AdvancedLocales,
      AdvancedMaterials,
    ]) {
      expect(Object.keys(registry).sort()).toEqual(expected)
    }
  })

  test.each(Object.entries(schemaProperties) as [ComponentName, string][])(
    '%s declares and translates each schema property',
    (name, expected) => {
      const schema = AdvancedSchemas[name]
      const keys = expected.split(' ').sort()
      expect(Object.keys(schema.properties).sort()).toEqual(keys)
      const designerProps = AdvancedDesignerComponents[name].Behavior[0]
        .designerProps as { propsSchema: { properties: Record<string, any> } }
      expect(
        designerProps.propsSchema.properties['component-group'].properties[
          'x-component-props'
        ],
      ).toBe(schema)
      for (const setting of Object.values(schema.properties)) {
        expect(
          setting.type || ('anyOf' in setting && setting.anyOf),
        ).toBeTruthy()
        expect(setting['x-component']).toBeTruthy()
      }
      for (const locale of Object.values(AdvancedLocales[name])) {
        expect(
          Object.keys(locale.settings['x-component-props']).sort(),
        ).toEqual(keys)
      }
    },
  )

  test('RichText can be omitted or registered exactly once with its contextual settings', () => {
    const base = {
      id: 'advanced',
      components: AdvancedBaseDesignerComponents,
      materials: AdvancedBaseMaterials,
    }
    expect(base.components).not.toHaveProperty('RichText')
    expect(base.materials).not.toHaveProperty('RichText')
    expect(createAdvancedSources().inputs).not.toContain(
      richTextDesigner.components.RichText,
    )
    const registry = createExtensionRegistry<
      unknown,
      unknown,
      (typeof richTextDesigner.sections)[number]
    >([base, richTextDesigner, richTextRuntime])
    expect(registry.materials.RichText).toBe(richTextRuntime.materials.RichText)
    expect(registry.components.RichText).toBe(
      AdvancedDesignerComponents.RichText,
    )
    expect(createAdvancedSources(RichTextSources.inputs)).toEqual(
      AdvancedSources,
    )
    const node = registry.palette[0].sources[0].Resource[0].node.children[0]
    const section = registry.sections[0]
    expect(section.match(node)).toBe(true)
    expect(
      section.match(
        new TreeNode({
          componentName: 'Field',
          props: { 'x-component': 'Input' },
        }),
      ),
    ).toBe(false)
    expect(section.paths).toEqual(
      Object.keys(AdvancedSchemas.RichText.properties).map(
        (key) => 'x-component-props.' + key,
      ),
    )
  })

  test('all palette resources retain their keys through JSON export and import', () => {
    const sources = Object.values(AdvancedSources).flat()
    expect(sources).toHaveLength(39)
    const root = new TreeNode({
      id: 'advanced-form',
      componentName: 'Form',
      children: sources.map((source) =>
        source.Resource[0].node.children[0].serialize(),
      ),
    })
    const visit = (node: TreeNode) => {
      const name = node.props['x-component'] as ComponentName
      const standard = ['Button', 'Submit', 'Reset'].includes(name)
      const bindings = standard ? Materials : AdvancedMaterials
      const schemas = standard ? AllSchemas : AdvancedSchemas
      expect(bindings[name], name).toBeTruthy()
      for (const key of Object.keys(node.props['x-component-props'] ?? {})) {
        expect(schemas[name].properties, `${name}.${key}`).toHaveProperty(key)
      }
      node.children.forEach(visit)
    }
    const questionnaire = root.children.find(
      (node) => node.props['x-component'] === 'Questionnaire',
    )
    questionnaire.props['x-component-props'].onSubmit = '{{submit}}'
    Object.assign(questionnaire.children[0].props['x-component-props'], {
      next: null,
      branches: [{ path: 'choice', equals: false, next: null }],
      fields: ['approval'],
    })
    root.children.forEach(visit)
    const exported = JSON.parse(JSON.stringify(transformToSchema(root)))
    const restored = new TreeNode(
      transformToTreeNode(exported, { trusted: true }),
    )
    expect(JSON.parse(JSON.stringify(transformToSchema(restored)))).toEqual(
      exported,
    )
    const tags = restored.children.find(
      (node) => node.props['x-component'] === 'TagsInput',
    )
    expect(tags.props.items).toEqual({ type: 'string' })
    expect(tags.children).toHaveLength(0)
  })

  test('rows, columns and flow settings declare their nested JSON keys', () => {
    const { rows, columns } = AdvancedSchemas.DataTable.properties
    expect(rows.items).toMatchObject({
      type: 'object',
      additionalProperties: {
        anyOf: expect.arrayContaining([{ type: 'null' }]),
      },
    })
    expect(columns.items).toMatchObject({
      type: 'object',
      required: ['title'],
      anyOf: [{ required: ['key'] }, { required: ['children'] }],
      properties: {
        key: { type: 'string' },
        title: { type: 'string' },
        sortable: { type: 'boolean' },
      },
    })
    for (const { properties } of [
      AdvancedSchemas.QuestionnaireStep,
      AdvancedSchemas.StepperStep,
    ]) {
      expect(properties.next.anyOf).toEqual([
        { type: 'string' },
        { type: 'null' },
      ])
      expect(properties.fields.items).toEqual({ type: 'string' })
      expect(properties.branches.items).toMatchObject({
        required: ['path', 'equals', 'next'],
        properties: {
          path: { type: 'string' },
          equals: {
            anyOf: expect.arrayContaining([
              { type: 'null' },
              { type: 'boolean' },
            ]),
          },
          next: { anyOf: [{ type: 'string' }, { type: 'null' }] },
        },
      })
    }
  })

  test('changing the Toggle Group mode exports a matching schema and default', async () => {
    const { SchemaField } = createSchemaField({ components: Materials })
    const form = createForm<Record<string, unknown>>({
      values: {
        type: 'string',
        default: 'a',
        'x-component-props': {},
      },
    })
    const schema = {
      type: 'object',
      properties: { 'x-component-props': AdvancedSchemas.ToggleGroup },
    }
    const view = mount(
      defineComponent({
        setup: () => () =>
          h(FormProvider, { form }, () => h(SchemaField, { schema })),
      }),
    )
    try {
      const toggle = view.get('button[role="switch"]')
      await toggle.trigger('click')
      await flushPromises()
      expect(form.values).toMatchObject({
        type: 'array',
        default: ['a'],
        items: { anyOf: [{ type: 'string' }, { type: 'number' }] },
        'x-component-props': { multiple: true },
      })
      const tree = new TreeNode({
        id: 'root',
        componentName: 'Form',
        children: [
          {
            id: 'choices',
            componentName: 'Field',
            props: { ...form.values, 'x-component': 'ToggleGroup' },
          },
        ],
      })
      const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
      expect(transformToTreeNode(exported).children[0].props.items).toEqual(
        form.values.items,
      )
      await toggle.trigger('click')
      await flushPromises()
      expect(form.values.type).toBe('string')
      expect(form.values.default).toBe('a')
      expect(form.values).not.toHaveProperty('items')
    } finally {
      view.unmount()
    }
  })
})

describe('chart schema contract', () => {
  const appearance = {
    BarChart: 'groupGap barGap barRadius',
    StackedBarChart: 'barMaxWidth barGap barRadius',
    LineChart: 'curve lineWidth showPoints pointSize',
    AreaChart: 'curve fillOpacity showOutline lineWidth',
    PieChart: 'sliceGap sliceRadius',
    DonutChart: 'ringWidth sliceGap sliceRadius centerLabel',
    ScatterChart: 'pointShape pointSize',
    BoxplotChart: 'boxWidth barRadius',
    TimelineChart: 'rowHeight lineWidth roundIntervals showRowLabels',
    SankeyChart: 'nodeAlign nodeWidth nodePadding',
    NetworkGraph: 'graphLayout nodeSize linkWidth showNodeLabels showArrows',
    ChordChart: 'nodeWidth sliceGap showNodeLabels',
    HeatmapChart: 'colorScale cellGap cellRadius showGridLabels',
    TreemapChart: 'tileGap tileRadius showGroupLabels',
    NestedDonutChart: 'layerGap showSegmentLabels centerLabel',
    RadialBarChart: 'scaleMax trackWidth trackGap showTracks centerLabel',
    CircularBarChart: 'scaleMax petalGap innerRadius sliceRadius showTracks',
    PointMap: 'markerSize showPointLabels fitToData',
    ChoroplethMap: 'colorScale reverseColorScale',
    FlowMap: 'linkWidth markerSize showPointLabels fitToData',
  } satisfies Record<keyof typeof ChartSchemas, string>
  const appearanceKeys = new Set(
    Object.values(appearance).flatMap((keys) => keys.split(' ')),
  )

  test('each palette material has a dedicated schema, locale and runtime component', () => {
    const keys = Object.keys(ChartDesignerComponents).sort()
    expect(keys).toHaveLength(20)
    expect(new Set(Object.values(ChartMaterials)).size).toBe(keys.length)
    for (const registry of [ChartLocales, ChartSchemas, ChartMaterials]) {
      expect(Object.keys(registry).sort()).toEqual(keys)
    }
    const sources = Object.values(ChartSources).flat()
    const root = new TreeNode({
      componentName: 'Form',
      children: sources.map((source) =>
        source.Resource[0].node.children[0].serialize(),
      ),
    })
    expect(
      root.children.map((node) => node.props['x-component']).sort(),
    ).toEqual(keys)
    const exported = JSON.parse(JSON.stringify(transformToSchema(root)))
    expect(
      JSON.parse(
        JSON.stringify(transformToSchema(transformToTreeNode(exported))),
      ),
    ).toEqual(exported)
    for (const node of root.children) {
      const name = node.props['x-component'] as keyof typeof ChartSchemas
      const schema = ChartSchemas[name]
      expect(Object.keys(schema.properties)).not.toContain('chartType')
      for (const props of [schema.properties, ChartMaterials[name].props]) {
        expect(
          Object.keys(props)
            .filter((key) => appearanceKeys.has(key))
            .sort(),
          name,
        ).toEqual(appearance[name].split(' ').sort())
      }
      expect(
        ChartDesignerComponents[name].Behavior[0].designerProps,
      ).toMatchObject({
        propsSchema: {
          properties: {
            'component-group': { properties: { 'x-component-props': schema } },
          },
        },
      })
      for (const locale of Object.values(ChartLocales[name])) {
        expect(
          Object.keys(locale.settings['x-component-props']).sort(),
        ).toEqual(Object.keys(schema.properties).sort())
      }
      for (const key of Object.keys(node.props['x-component-props'])) {
        expect(schema.properties).toHaveProperty(key)
      }
    }
  })

  test('every numeric chart setting has a default hint', () => {
    for (const [name, schema] of Object.entries(ChartSchemas)) {
      for (const [key, field] of Object.entries(schema.properties)) {
        if (field['x-component'] !== 'NumberPicker') continue
        expect(
          field['x-component-props']?.placeholder,
          `${name}.${key}`,
        ).toBeTruthy()
      }
    }
  })

  test('chart mapping diagnostics accept the sample data for every chart type', async () => {
    const sources = Object.values(ChartSources).flat()
    for (const source of sources) {
      const field = source.Resource[0].node.children[0].props
      const inspect = await loadChartMappingDiagnostics(
        field['x-component'] as ChartName,
      )
      const options = field['x-component-props']
      expect(inspect(options, options.rows), field['x-component']).toEqual({
        missingColumns: [],
        incomplete: false,
        ignored: 0,
        examples: [],
      })
    }
  })

  test('chart mapping diagnostics apply positivity to aggregated slices', async () => {
    const inspect = await loadChartMappingDiagnostics('PieChart')
    const options = { xKey: 'category', valueKey: 'value' }
    const rows = [
      { category: 'Kept', value: 8 },
      { category: 'Kept', value: -2 },
      { category: 'Excluded', value: 1 },
      { category: 'Excluded', value: -1 },
    ]
    expect(inspect(options, rows)).toMatchObject({
      ignored: 2,
      examples: [
        { row: 3, column: 'value', reason: 'positiveTotal' },
        { row: 4, column: 'value', reason: 'positiveTotal' },
      ],
    })
    rows[3].value = 2
    expect(inspect(options, rows).ignored).toBe(0)
  })

  test('choropleth mapping diagnostics recognize the country codes of the bundled map', async () => {
    const inspect = await loadChartMappingDiagnostics('ChoroplethMap')
    expect(
      inspect({ xKey: 'country', valueKey: 'value' }, [
        { country: ' fr ', value: 1 },
        { country: 'ZZ', value: 1 },
      ]),
    ).toMatchObject({
      ignored: 1,
      examples: [{ row: 2, column: 'country', value: 'ZZ', reason: 'country' }],
    })
  })
})

test('x-actions survives the canvas and JSON round trip without entering DOM or form data', async () => {
  const actions = {
    version: 1,
    events: {
      change: [{ id: 'notify', type: 'host.emit', event: 'travel.changed' }],
    },
  }
  const root = new TreeNode({
    id: 'root',
    componentName: 'Form',
    children: [
      {
        id: 'destination',
        componentName: 'Field',
        props: {
          name: 'destination',
          type: 'string',
          'x-component': 'Input',
          'x-actions': actions,
        },
      },
    ],
  })
  const exported = JSON.parse(JSON.stringify(transformToSchema(root)))
  const tree = transformToTreeNode(exported)
  expect(tree.children[0].props['x-actions']).toEqual(actions)
  const { schema } = transformToSchema(tree)
  const { SchemaField } = createSchemaField({ components: Materials })
  const form = createForm({ values: { destination: 'Paris' } })
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(FormProvider, { form }, () => h(SchemaField, { schema })),
    }),
  )
  try {
    await flushPromises()
    expect(view.get('input').element.value).toBe('Paris')
    expect(view.html()).not.toContain('x-actions')
    expect(form.values).toEqual({ destination: 'Paris' })
  } finally {
    view.unmount()
  }
})
