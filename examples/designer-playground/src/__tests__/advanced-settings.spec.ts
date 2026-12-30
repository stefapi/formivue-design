import {
  useDocumentProject,
  useDocumentPreview,
  type DocumentProject,
} from '@formivue-design/data-model'
import { advancedDocumentContracts } from '@formivue-design/data-schema-advanced'
import { richTextRuntime } from '@formivue-design/rich-text-runtime'
import { richTextDesigner } from '@formivue-design/rich-text-designer'
import { codeEditor } from '@formivue-design/code-editor'
import {
  createDesigner,
  GlobalRegistry,
  TreeNode,
  type ITreeNode,
} from '@formivue-design/core'
import {
  createDocumentContractRegistry,
  splitFormSchema,
  transformToSchema,
} from '@formivue-design/formivue-transformer'
import {
  ArrayTable,
  DatePicker,
  Field,
  Form,
  Input,
  NumberPicker,
  Select,
  Text,
} from '@formivue-design/formivue-vue'
import { FormProvider } from '@formivue/vue'
import {
  DataSourceSetter,
  ReactionsSetter,
  ValidatorSetter,
} from '@formivue-design/formivue-setters'
import {
  AdvancedDesignerComponents,
  AdvancedSchemas,
} from '@formivue-design/shadcn-advanced-designer'
import {
  AdvancedMaterials,
  AdvancedPreviewFrame,
} from '@formivue-design/shadcn-advanced-runtime'
import {
  ComponentTreeWidget,
  Designer,
  ViewPanel,
  Workspace,
} from '@formivue-design/vue'
import { SettingsForm } from '@formivue-design/vue-settings-form'
import {
  ChartDesignerComponents,
  ChartDesignerLocale,
  ChartLocales,
  ChartSchemas,
  ChartSettingsSections,
  ChartSettingsComponents,
} from '@formivue-design/charts-designer'
import { ChartMaterials } from '@formivue-design/charts-runtime'
import {
  DOMWrapper,
  flushPromises,
  mount,
  type VueWrapper,
} from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { defineComponent, h, nextTick, type VNode } from 'vue'
import { PreviewWidget } from '../widgets/PreviewWidget'
import { SchemaEditorWidget } from '../widgets/SchemaEditorWidget'

// Keep the real expression editor, parser and commit path. Replace Monaco's
// browser adapter from code-editor so the test can type in jsdom.
vi.mock(
  '../../../../design/code-editor/node_modules/@monaco-editor/loader',
  () => ({
    default: {
      config: vi.fn(),
      init: async () => ({
        editor: {
          create: (host: HTMLElement, options: { value: string }) => {
            const input = document.createElement('textarea')
            input.setAttribute('data-monaco-test-input', '')
            input.value = options.value
            host.append(input)
            return {
              getModel: () => ({}),
              getValue: () => input.value,
              setValue: (value: string) => {
                input.value = value
              },
              onDidChangeModelContent: (change: () => void) =>
                input.addEventListener('input', change),
              deltaDecorations: () => [],
              dispose: () => input.remove(),
            }
          },
          defineTheme: vi.fn(),
          setModelMarkers: vi.fn(),
        },
        languages: {
          typescript: {
            typescriptDefaults: {
              setCompilerOptions: vi.fn(),
              setDiagnosticsOptions: vi.fn(),
            },
            ScriptTarget: {},
            ModuleResolutionKind: {},
            ModuleKind: {},
            JsxEmit: {},
          },
          registerDocumentFormattingEditProvider: vi.fn(),
        },
        Range: class {},
      }),
    },
  }),
)

const designerComponents = {
  ...AdvancedDesignerComponents,
  ...richTextDesigner.components,
  ...ChartDesignerComponents,
}
const schemas = { ...AdvancedSchemas, ...ChartSchemas }
const materials = {
  ...AdvancedMaterials,
  ...richTextRuntime.materials,
  ...ChartMaterials,
}
type Name = keyof typeof schemas
type Values = Record<string, unknown>

// Les graphiques résolvent leur locale `Intl` depuis la langue du designer
// (ChartDesignerLocale injecte GlobalRegistry.getDesignerLanguage()). Les
// attentes doivent donc formater avec cette même langue, et non avec la locale
// du système (`Intl.NumberFormat(undefined)` suit LANG, variable selon la
// machine : fr-FR, en-US…).
const CHART_LOCALE = 'en-US'

let cleanups: (() => void)[]
beforeEach(() => {
  cleanups = []
  GlobalRegistry.setDesignerLanguage('en-us')
  GlobalRegistry.registerDesignerBehaviors({
    ArrayTable,
    Field,
    ...designerComponents,
  })
})
afterEach(() => {
  for (const cleanup of cleanups.reverse()) cleanup()
})

function designerFor(
  name: Name,
  setup?: (node: TreeNode, root: TreeNode) => void,
  trusted = false,
  settingsScope = {},
  contracts = createDocumentContractRegistry([advancedDocumentContracts]),
  commitTranslation?: DocumentProject['commitTranslation'],
) {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { operation } = engine.workbench.ensureWorkspace({
    id: 'advanced-settings',
  })
  const root = operation.tree
  const [node] = root.append(
    designerComponents[name].Resource[0].node.children[0],
  )
  setup?.(node, root)
  const designer = mount(
    defineComponent({
      setup: () => () =>
        h(ChartDesignerLocale, null, () =>
          h(Designer, { engine }, () =>
            h(Workspace, { id: 'advanced-settings' }, () => [
              h(ViewPanel, { type: 'FORMIVUEDESIGN' }, () =>
                h(ComponentTreeWidget, {
                  components: {
                    Form,
                    Field,
                    ArrayTable,
                    Text,
                    Input,
                    NumberPicker,
                    Select,
                    DatePicker,
                    ...designerComponents,
                  },
                }),
              ),
              h(
                ViewPanel,
                { type: 'JSONTREE', scrollable: false },
                {
                  default: ({
                    tree,
                    onChange,
                  }: {
                    tree: TreeNode
                    onChange: (tree: ITreeNode) => void
                  }) => h(SchemaEditorWidget, { tree, onChange, trusted }),
                },
              ),
              h(
                ViewPanel,
                { type: 'PREVIEW', scrollable: false },
                {
                  default: ({ tree }: { tree: TreeNode }) =>
                    h(PreviewWidget, {
                      tree,
                      materials,
                      trusted,
                      frame: AdvancedPreviewFrame,
                    }),
                },
              ),
              h(SettingsForm, {
                commitTranslation,
                contracts,
                sections: [
                  ...ChartSettingsSections,
                  ...richTextDesigner.sections,
                ],
                scope: settingsScope,
                components: {
                  DataSourceSetter,
                  ReactionsSetter,
                  ValidatorSetter,
                  ...ChartSettingsComponents,
                },
              }),
            ]),
          ),
        ),
    }),
    { attachTo: document.body, global: { plugins: [codeEditor] } },
  )
  cleanups.push(() => {
    designer.unmount()
    engine.unmount()
  })
  return { designer, engine, node, operation, root }
}

async function selectSetting(item: DOMWrapper<Element>, label: string) {
  await item.get('[role="combobox"]').trigger('pointerdown')
  await flushPromises()
  const option = [...document.body.querySelectorAll('[role="option"]')].find(
    (entry) => entry.textContent?.trim().toLowerCase() === label.toLowerCase(),
  )
  expect(option, `Option ${label}`).toBeDefined()
  option.dispatchEvent(new PointerEvent('pointerdown'))
  option.dispatchEvent(new PointerEvent('pointerup'))
  await flushPromises()
}

async function editSettings(
  studio: ReturnType<typeof designerFor>,
  node: TreeNode,
  name: Name,
  values: Values,
  partial = false,
) {
  const schema = schemas[name].properties
  expect(node.props['x-component']).toBe(name)
  if (!partial)
    expect(Object.keys(values).sort()).toEqual(Object.keys(schema).sort())
  studio.engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
  studio.operation.selection.select(node.id)
  for (const [key, value] of Object.entries(values)) {
    const path = `x-component-props.${key}`
    const definition = schema[key]
    const selector = `label[for$="${path}"]`
    await vi.waitFor(() =>
      expect(studio.designer.find(selector).exists(), path).toBe(true),
    )
    const item = new DOMWrapper(
      studio.designer.get(selector).element.closest('[data-slot="form-item"]'),
    )
    if (definition['x-component'] === 'Switch') {
      const toggle = item.get('[role="switch"]')
      if ((toggle.attributes('aria-checked') === 'true') !== value)
        await toggle.trigger('click')
    } else if (definition['x-component'] === 'Select') {
      const localized =
        ChartLocales[name as keyof typeof ChartLocales]?.['en-US'].settings[
          'x-component-props'
        ][key]
      const option =
        typeof localized === 'object'
          ? localized.dataSource?.[definition.enum?.indexOf(value)]
          : undefined
      await selectSetting(item, option ?? String(value))
    } else if (
      definition['x-component-props']?.include?.includes('EXPRESSION') &&
      typeof value === 'string' &&
      value.startsWith('{{')
    ) {
      const trigger = item.get('.dn-poly-input-content button')
      await trigger.trigger('click')
      expect(trigger.attributes('aria-expanded'), trigger.html()).toBe('true')
      await vi.waitFor(() =>
        expect(
          document.querySelector('[data-monaco-test-input]'),
        ).not.toBeNull(),
      )
      const editor = new DOMWrapper(
        document.querySelector<HTMLTextAreaElement>('[data-monaco-test-input]'),
      )
      await editor.setValue(value.slice(2, -2))
      await vi.waitFor(
        () => expect(node.props['x-component-props'][key]).toBe(value),
        { timeout: 2500 },
      )
      await editor.trigger('keydown', { key: 'Escape' })
    } else if (definition['x-component'] === 'Checkbox.Group') {
      const boxes = item.findAll('[role="checkbox"]')
      expect(boxes).toHaveLength(definition.enum.length)
      expect(
        boxes.every((box) => box.attributes('aria-checked') === 'true'),
      ).toBe(true)
      expect(item.text()).toContain('Bold')
      for (const [index, box] of boxes.entries()) {
        const option = definition.enum[index] as { value: string }
        if (
          (box.attributes('aria-checked') === 'true') !==
          (value as string[]).includes(option.value)
        )
          await box.trigger('click')
      }
    } else if (definition.type === 'array') {
      if (!item.find('textarea').exists()) {
        await item.get('.dn-poly-input-controller').trigger('click')
        await nextTick()
      }
      await item.get('textarea').setValue(JSON.stringify(value))
    } else if (typeof value === 'number') {
      const input = item.get('input')
      await input.setValue(String(value))
      await input.trigger('blur')
    } else {
      await item.get('input, textarea').setValue(value)
    }
    expect(node.props['x-component-props'][key], `${name}.${key}`).toEqual(
      value,
    )
  }
}

async function previewAfterImport(studio: ReturnType<typeof designerFor>) {
  const { designer, engine, root } = studio
  engine.workbench.setWorkbenchType('JSONTREE')
  await vi.waitFor(
    () => expect(designer.find('[data-monaco-test-input]').exists()).toBe(true),
    { timeout: 5000 },
  )
  const editor = designer
    .getComponent(SchemaEditorWidget)
    .get<HTMLTextAreaElement>('[data-monaco-test-input]')
  const exported = editor.element.value
  expect(JSON.parse(exported)).toEqual(
    JSON.parse(JSON.stringify(transformToSchema(root))),
  )

  engine.setCurrentTree({ componentName: 'Form', id: root.id, children: [] })
  await nextTick()
  expect(root.children).toHaveLength(0)
  await editor.setValue(exported)
  await vi.waitFor(
    () =>
      expect(JSON.parse(JSON.stringify(transformToSchema(root)))).toEqual(
        JSON.parse(exported),
      ),
    { timeout: 2500 },
  )

  engine.workbench.setWorkbenchType('PREVIEW')
  await vi.waitFor(() =>
    expect(designer.findComponent(PreviewWidget).exists()).toBe(true),
  )
  return designer.findComponent(PreviewWidget)
}

function button(view: VueWrapper, label: string) {
  const match = view.findAll('button').find((entry) => entry.text() === label)
  expect(match, label).toBeDefined()
  return match
}

function child(
  name: string,
  component: string,
  fields: ITreeNode['props'] = {},
) {
  return new TreeNode({
    componentName: 'Field',
    props: { type: 'void', name, 'x-component': component, ...fields },
  })
}

function measureChartInJsdom() {
  const svg = SVGElement.prototype
  const measurements = {
    getBBox: () => ({ x: 0, y: 0, width: 24, height: 12 }),
    getTotalLength: () => 100,
    getPointAtLength: (length: number) => ({ x: length, y: 0 }),
    getComputedTextLength(this: SVGElement) {
      return (this.textContent?.length ?? 0) * 6
    },
  }
  for (const size of ['width', 'height']) {
    const svgRoot = SVGSVGElement.prototype
    if (Object.getOwnPropertyDescriptor(svgRoot, size)) continue
    Object.defineProperty(svgRoot, size, {
      configurable: true,
      get(this: SVGSVGElement) {
        return { baseVal: { value: Number(this.getAttribute(size)) } }
      },
    })
    cleanups.push(() => Reflect.deleteProperty(svgRoot, size))
  }
  for (const [key, value] of Object.entries(measurements)) {
    const original = Object.getOwnPropertyDescriptor(svg, key)
    Object.defineProperty(svg, key, { value, configurable: true })
    cleanups.push(() => {
      if (original) Object.defineProperty(svg, key, original)
      else Reflect.deleteProperty(svg, key)
    })
  }
  const getRect = HTMLElement.prototype.getBoundingClientRect
  const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
  bounds.mockImplementation(function (this: HTMLElement) {
    return this.matches('[data-vis-xy-container], [data-vis-single-container]')
      ? new DOMRect(0, 0, 480, 240)
      : getRect.call(this)
  })
  cleanups.push(() => bounds.mockRestore())
}

function appendSalesTable(
  root: TreeNode,
  rows: Record<string, string | number | null>[],
  columns: Record<string, { title: string; type: 'string' | 'number' }>,
) {
  const table = child('sales', 'ArrayTable', {
    type: 'array',
    title: 'Sales',
    default: rows,
  })
  const row = new TreeNode({
    componentName: 'Field',
    props: { type: 'object' },
  })
  for (const [key, { title, type }] of Object.entries(columns)) {
    const column = child(`${key}Column`, 'ArrayTable.Column', {
      'x-component-props': { title },
    })
    column.append(
      child(key, type === 'string' ? 'Input' : 'NumberPicker', { type, title }),
    )
    row.append(column)
  }
  const actions = child('actions', 'ArrayTable.Column', {
    'x-component-props': { title: 'Actions' },
  })
  actions.append(
    child('up', 'ArrayTable.MoveUp'),
    child('remove', 'ArrayTable.Remove'),
  )
  row.append(actions)
  table.append(row)
  root.append(table)
  return table
}

describe('advanced settings through the designer and JSON preview', () => {
  test('Avatar edits its image URL, alternative text, size and fallback', async () => {
    const studio = designerFor('Avatar')
    await editSettings(studio, studio.node, 'Avatar', {
      src: '/edited-avatar.png',
      alt: 'Edited profile',
      fallback: 'EP',
      size: 52,
    })
    const view = await previewAfterImport(studio)
    const avatar = view.get('[role="img"][aria-label="Edited profile"]')
    expect((avatar.element as HTMLElement).style.width).toBe('52px')
    expect((avatar.element as HTMLElement).style.height).toBe('52px')
    expect(avatar.get('img').attributes('src')).toBe('/edited-avatar.png')
    expect(avatar.text()).toContain('EP')
  })

  test('Badge edits text and variant', async () => {
    const studio = designerFor('Badge')
    await editSettings(studio, studio.node, 'Badge', {
      text: 'Edited badge',
      variant: 'outline',
    })
    const view = await previewAfterImport(studio)
    const badge = view.getComponent(AdvancedMaterials.Badge)
    expect(badge.text()).toBe('Edited badge')
    expect(badge.classes()).toContain('text-foreground')
  })

  test('Combobox edits the input hint and the empty result message', async () => {
    const studio = designerFor('Combobox')
    await editSettings(studio, studio.node, 'Combobox', {
      placeholder: 'Find an entry',
      emptyText: 'Nothing matched',
    })
    const view = await previewAfterImport(studio)
    await view
      .get('input[placeholder="Find an entry"]')
      .setValue('no such entry')
    await flushPromises()
    expect(view.text()).toContain('Nothing matched')
  })

  test('Tags Input edits its input hint, maximum and delimiter', async () => {
    const studio = designerFor('TagsInput')
    await editSettings(studio, studio.node, 'TagsInput', {
      placeholder: 'Type a keyword',
      max: 2,
      delimiter: ';',
    })
    const view = await previewAfterImport(studio)
    const input = view.get<HTMLInputElement>(
      'input[placeholder="Type a keyword"]',
    )
    for (const text of ['one', 'two', 'three']) {
      input.element.value = text + ';'
      input.element.dispatchEvent(
        new InputEvent('input', { data: ';', bubbles: true }),
      )
      await flushPromises()
    }
    expect(view.text()).toContain('one')
    expect(view.text()).toContain('two')
    expect(view.text()).not.toContain('three')
  })

  test('Input OTP edits its number of slots and masks them', async () => {
    const studio = designerFor('InputOTP')
    await editSettings(studio, studio.node, 'InputOTP', {
      length: 4,
      mask: true,
    })
    const view = await previewAfterImport(studio)
    expect(view.findAll('input[type="password"][aria-label]')).toHaveLength(4)
  })

  test('Toggle Group enables editing multiple selected options', async () => {
    const studio = designerFor('ToggleGroup')
    await editSettings(
      studio,
      studio.node,
      'ToggleGroup',
      { multiple: true },
      true,
    )
    expect(studio.node.props.type).toBe('array')
    await selectSetting(
      new DOMWrapper(
        studio.designer
          .get('label[for$="x-component-props.variant"]')
          .element.closest('[data-slot="form-item"]'),
      ),
      'Segmented',
    )
    expect(studio.designer.find('[data-variant=segmented]').exists()).toBe(true)
    const view = await previewAfterImport(studio)
    expect(view.find('[data-variant=segmented]').exists()).toBe(true)
    const choices = view.findAll('button[aria-pressed]')
    expect(choices).toHaveLength(2)
    await choices[0].trigger('click')
    await choices[1].trigger('click')
    expect(choices.map((item) => item.attributes('aria-pressed'))).toEqual([
      'true',
      'true',
    ])
  })

  test('Hover Card edits trigger text, link, title and message', async () => {
    const studio = designerFor('HoverCard')
    await editSettings(studio, studio.node, 'HoverCard', {
      triggerText: 'Show edited details',
      title: 'Information card',
      message: 'Edited card body',
      href: '/edited-details',
    })
    const view = await previewAfterImport(studio)
    const trigger = view.get('a[href="/edited-details"]')
    expect(trigger.text()).toBe('Show edited details')
    await trigger.trigger('focus')
    await vi.waitFor(() => {
      expect(view.text()).toContain('Information card')
      expect(view.text()).toContain('Edited card body')
    })
  })

  test('Hover Card opens its details before following a link on touchscreens', async () => {
    const matchMedia = window.matchMedia.bind(window)
    const media = vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const result = matchMedia(query)
      if (query === '(pointer: coarse)')
        Object.defineProperty(result, 'matches', { value: true })
      return result
    })
    cleanups.push(() => media.mockRestore())
    const studio = designerFor('HoverCard')
    await editSettings(studio, studio.node, 'HoverCard', {
      triggerText: 'View details',
      title: 'Touch details',
      message: 'Edited touch content',
      href: '/touch-details',
    })
    const view = await previewAfterImport(studio)
    expect(view.find('a[href="/touch-details"]').exists()).toBe(false)
    await button(view, 'View details').trigger('click')
    await vi.waitFor(() => {
      const details = view.get('[role="dialog"][aria-label="Touch details"]')
      expect(details.text()).toContain('Edited touch content')
      expect(details.get('a[href="/touch-details"]').text()).toBe(
        'View details',
      )
    })
  })

  test('Data Table edits its columns, rows, row keys, controls and messages', async () => {
    const studio = designerFor('DataTable')
    await editSettings(
      studio,
      studio.node,
      'DataTable',
      { searchable: false },
      true,
    )
    const withoutSearch = await previewAfterImport(studio)
    expect(withoutSearch.find('input[type="search"]').exists()).toBe(false)
    await editSettings(studio, studio.root.children[0], 'DataTable', {
      columns: [{ key: 'city', title: 'Edited city', sortable: false }],
      rows: [
        { recordId: 'r1', city: 'Annecy' },
        { recordId: 'r2', city: 'Brest' },
      ],
      rowKey: 'recordId',
      pageSize: 1,
      searchable: true,
      multiSort: true,
      detailsText: 'More info',
      label: 'Edited results',
      previousText: 'Earlier results',
      nextText: 'More results',
      searchLabel: 'Filter by city',
      emptyText: 'No edited results',
    })
    const view = await previewAfterImport(studio)
    expect(view.get('table[aria-label="Edited results"] th').text()).toBe(
      'Edited city',
    )
    expect(view.find('th button').exists()).toBe(false)
    expect(view.findAll('tbody tr')).toHaveLength(1)
    const first = view.get('tbody tr')
    expect(first.text()).toBe('Annecy')
    expect(
      (first.element as HTMLElement & { __vnode: VNode }).__vnode.key,
    ).toBe('r1')
    expect(button(view, 'Earlier results').attributes('disabled')).toBeDefined()
    await button(view, 'More results').trigger('click')
    expect(view.get('tbody').text()).toBe('Brest')
    await button(view, 'Earlier results').trigger('click')
    expect(view.get('tbody').text()).toBe('Annecy')
    await view
      .get('input[aria-label="Filter by city"]')
      .setValue('missing city')
    expect(view.get('tbody').text()).toBe('No edited results')
  })

  test('Chart defaults are visible and translate on the canvas and after JSON import', async () => {
    measureChartInJsdom()
    GlobalRegistry.setDesignerLanguage('fr-fr')
    const studio = designerFor('SankeyChart')
    const { designer, node, operation } = studio
    operation.selection.select(node.id)
    const input = (key: string) =>
      designer.get<HTMLInputElement>(`input[id$="x-component-props.${key}"]`)
    await vi.waitFor(() => {
      expect(
        designer.get('[data-settings-section=chart-mapping]').text(),
      ).toContain('Axes et séries')
      expect(input('height').attributes('placeholder')).toBe('240')
      expect(input('nodeWidth').attributes('placeholder')).toBe('25')
      expect(input('nodePadding').attributes('placeholder')).toBe('2')
      expect(input('dataLabel').attributes('placeholder')).toBe(
        'Données du graphique',
      )
      expect(designer.get('figure summary').text()).toBe('Données du graphique')
    })
    expect(input('nodePadding').element.value).toBe('')
    expect(node.props['x-component-props']).not.toHaveProperty('nodePadding')
    await editSettings(studio, node, 'SankeyChart', { nodePadding: 6 }, true)
    await input('nodePadding').setValue('')
    await input('nodePadding').trigger('blur')
    expect(input('nodePadding').element.value).toBe('')
    expect(input('nodePadding').attributes('placeholder')).toBe('2')

    const view = await previewAfterImport(studio)
    await vi.waitFor(() =>
      expect(view.get('figure summary').text()).toBe('Données du graphique'),
    )
    GlobalRegistry.setDesignerLanguage('es-es')
    await vi.waitFor(() =>
      expect(view.get('figure summary').text()).toBe('Datos del gráfico'),
    )
  })

  test('Automatic chart titles follow the designer language and custom titles are kept', async () => {
    measureChartInJsdom()
    GlobalRegistry.setDesignerLanguage('fr-fr')
    const studio = designerFor('DonutChart')
    const { designer, node } = studio
    expect(designer.get('figure figcaption').text()).toBe('Anneau')
    GlobalRegistry.setDesignerLanguage('es-es')
    await vi.waitFor(() =>
      expect(designer.get('figure figcaption').text()).toBe('Anillo'),
    )

    await editSettings(
      studio,
      node,
      'DonutChart',
      { label: 'Ventes par secteur' },
      true,
    )
    const view = await previewAfterImport(studio)
    await vi.waitFor(() =>
      expect(view.get('figure figcaption').text()).toBe('Ventes par secteur'),
    )
    GlobalRegistry.setDesignerLanguage('en-us')
    await vi.waitFor(() =>
      expect(view.get('figure summary').text()).toBe('Chart data'),
    )
    expect(view.get('figure figcaption').text()).toBe('Ventes par secteur')
  })

  test('Mapping diagnostics spot a deleted ArrayTable column and recover after JSON import', async () => {
    measureChartInJsdom()
    let tableNode: TreeNode
    const studio = designerFor('ScatterChart', (node, root) => {
      tableNode = appendSalesTable(
        root,
        [
          { period: 1, amount: 5, target: 8 },
          { period: 2, amount: 6, target: null },
          { period: 3, amount: 7, target: 12 },
        ],
        {
          period: { title: 'Period', type: 'number' },
          amount: { title: 'Amount', type: 'number' },
          target: { title: 'Target', type: 'number' },
        },
      )
      Object.assign(node.props['x-component-props'], {
        rows: '{{ $form.getValuesIn(["sales"]) }}',
        xKey: 'period',
        valueKey: 'amount',
      })
    })
    const { designer, node, operation } = studio
    const status = '[aria-label="Mapping diagnostics"]'
    operation.selection.select(node.id)
    await vi.waitFor(() =>
      expect(designer.find('figure svg').exists()).toBe(true),
    )
    expect(designer.find(status).exists()).toBe(false)

    tableNode.find((field) => field.props.name === 'amountColumn').remove()
    await vi.waitFor(() =>
      expect(designer.get(status).text()).toContain(
        'Columns not found — amount',
      ),
    )
    expect(designer.find('datalist option[value="amount"]').exists()).toBe(
      false,
    )

    await editSettings(
      studio,
      node,
      'ScatterChart',
      { valueKey: 'target' },
      true,
    )
    await vi.waitFor(() => {
      const diagnostic = designer.get(status).text()
      expect(diagnostic).not.toContain('Columns not found')
      expect(diagnostic).toContain('Rows ignored by the chart (1 of 3)')
      expect(diagnostic).toContain('Row 2 · target (–) · Expected a number')
      expect(designer.findAll('figure tbody tr')).toHaveLength(2)
    })

    const view = await previewAfterImport(studio)
    const plotted = () =>
      view
        .findAll('figure tbody tr')
        .map((row) => row.findAll('td').map((cell) => cell.text()))
    await vi.waitFor(() =>
      expect(plotted()).toEqual([
        ['1', '8'],
        ['3', '12'],
      ]),
    )
    const target = view
      .get('.dn-array-table')
      .findAll('tbody tr')[1]
      .get('td:nth-child(2) input[role="spinbutton"]')
    await target.setValue('10')
    await target.trigger('blur')
    await vi.waitFor(() =>
      expect(plotted()).toEqual([
        ['1', '8'],
        ['2', '10'],
        ['3', '12'],
      ]),
    )
    await vi.waitFor(() =>
      expect(view.findAll('figure svg g[class$="-point"]')).toHaveLength(3),
    )
  })

  test('Mapping diagnostics count every invalid JSON row and clear after the data is corrected', async () => {
    measureChartInJsdom()
    const valid = { task: 'Deployment', from: '2026-11-01', to: '2026-11-04' }
    const studio = designerFor('TimelineChart', (node) => {
      Object.assign(node.props['x-component-props'], {
        rows: [
          { ...valid, from: 'lundi' },
          { ...valid, to: '2026-10-30' },
          null,
          { ...valid, task: '' },
          valid,
        ],
        xKey: 'task',
        startKey: 'from',
        endKey: 'to',
      })
    })
    const { designer, node, operation } = studio
    const status = '[aria-label="Mapping diagnostics"]'
    operation.selection.select(node.id)
    await vi.waitFor(() => {
      const diagnostic = designer.get(status)
      expect(diagnostic.text()).toContain('Rows ignored by the chart (4 of 5)')
      expect(diagnostic.findAll('li').map((example) => example.text())).toEqual(
        [
          'Row 1 · from ("lundi") · Invalid date',
          'Row 2 · to ("2026-10-30") · End must be after start',
          'Row 3 · Expected a row object',
        ],
      )
      expect(designer.findAll('figure tbody tr')).toHaveLength(1)
    })

    await editSettings(
      studio,
      node,
      'TimelineChart',
      {
        rows: [
          {
            ...valid,
            task: 'Preparation',
            from: '2026-10-27',
            to: '2026-11-01',
          },
          valid,
        ],
      },
      true,
    )
    await vi.waitFor(() => {
      expect(designer.find(status).exists()).toBe(false)
      expect(designer.findAll('figure tbody tr')).toHaveLength(2)
    })
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      expect(
        view.findAll('figure tbody tr').map((row) => row.get('td').text()),
      ).toEqual(['Preparation', 'Deployment'])
      expect(view.find('figure svg').exists()).toBe(true)
    })
    studio.engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
    operation.selection.select(studio.root.children[0].id)
    await vi.waitFor(() => {
      expect(
        designer.find('label[for$="x-component-props.rows"]').exists(),
      ).toBe(true)
      expect(designer.find(status).exists()).toBe(false)
    })
  })

  test('Chart maps an ArrayTable and follows edited, reordered and deleted rows after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('BarChart', (_, root) => {
      appendSalesTable(
        root,
        [
          { month: 'Jan', amount: 10, target: 20 },
          { month: 'Feb', amount: 0 },
          { month: 'Mar', amount: 30, target: 40 },
        ],
        {
          month: { title: 'Month', type: 'string' },
          amount: { title: 'Amount', type: 'number' },
          target: { title: 'Target', type: 'number' },
        },
      )
    })
    const { designer, node, operation } = studio
    operation.selection.select(node.id)
    const field = (name: string) => `[id$="x-component-props.${name}"]`
    await vi.waitFor(() =>
      expect(designer.find(`select${field('rows')}`).exists()).toBe(true),
    )
    const source = designer.get(`select${field('rows')}`)
    const binding = '{{ $form.getValuesIn(["sales"]) }}'
    expect(source.get(`option[value='${binding}']`).text()).toBe(
      'Sales (sales)',
    )
    await source.setValue(binding)
    expect(designer.get('table[aria-label="Data preview"]').text()).toContain(
      'Feb',
    )
    expect(designer.get('datalist option[value="month"]').text()).toBe('Month')
    await designer.get(`input${field('xKey')}`).setValue('month')
    await button(designer, 'Remove series').trigger('click')
    await button(designer, 'Remove series').trigger('click')
    const series = designer.get(`select${field('series')}`)
    expect(series.find('option[value="column:month"]').exists()).toBe(false)
    await series.setValue('column:amount')
    await series.setValue('column:target')
    expect(node.props['x-component-props']).toMatchObject({
      rows: binding,
      xKey: 'month',
      series: [
        { key: 'amount', title: 'Amount' },
        { key: 'target', title: 'Target' },
      ],
    })
    await vi.waitFor(() =>
      expect(designer.find('figure table').text()).toContain('Mar'),
    )

    const view = await previewAfterImport(studio)
    const points = () =>
      view
        .findAll('figure tbody tr')
        .map((row) => row.findAll('td').map((cell) => cell.text()))
    const table = view.get('.dn-array-table')
    const chart = view.get('figure')
    const bars = () =>
      chart
        .findAll('svg path[unovis-series-key]')
        .map((path) => path.attributes('d'))
    await vi.waitFor(() =>
      expect(points()).toEqual([
        ['Jan', '10', '20'],
        ['Feb', '0', '–'],
        ['Mar', '30', '40'],
      ]),
    )
    await vi.waitFor(() => expect(bars()).toHaveLength(6))
    const initialBars = bars()
    expect(initialBars.join(' ')).not.toContain('NaN')

    const february = table.findAll('tbody tr')[1]
    const amount = february.findAll<HTMLInputElement>(
      'input[role="spinbutton"]',
    )[0]
    await amount.setValue('17')
    await amount.trigger('blur')
    await vi.waitFor(() => expect(points()[1]).toEqual(['Feb', '17', '–']))
    await vi.waitFor(() => expect(bars()).not.toEqual(initialBars))
    const editedBars = bars()

    await february.get('button[aria-label="Move up"]').trigger('click')
    await vi.waitFor(() =>
      expect(points()).toEqual([
        ['Feb', '17', '–'],
        ['Jan', '10', '20'],
        ['Mar', '30', '40'],
      ]),
    )
    await vi.waitFor(() => expect(bars()).not.toEqual(editedBars))
    await table
      .findAll('tbody tr')[1]
      .get('button[aria-label="Remove"]')
      .trigger('click')
    await vi.waitFor(() =>
      expect(points()).toEqual([
        ['Feb', '17', '–'],
        ['Mar', '30', '40'],
      ]),
    )
    await vi.waitFor(() => expect(bars()).toHaveLength(4))
  })

  test.each([
    {
      aggregation: 'sum',
      option: 'Sum',
      initial: '40',
      edited: '60',
      removed: '50',
    },
    {
      aggregation: 'mean',
      option: 'Mean',
      initial: String(40 / 3),
      edited: '20',
      removed: '25',
    },
  ])(
    'Chart recalculates $aggregation from an ArrayTable after JSON import',
    async ({ aggregation, option, initial, edited, removed }) => {
      measureChartInJsdom()
      const studio = designerFor('BarChart', (_, root) => {
        appendSalesTable(
          root,
          [
            { month: 'Jan', channel: 'Web', amount: 10 },
            { month: 'Jan', channel: 'Web', amount: 25 },
            { month: 'Jan', channel: 'Web', amount: 5 },
            { month: 'Jan', channel: 'Web', amount: null },
            { month: 'Jan', channel: 'Shop', amount: 6 },
            { month: 'Feb', channel: 'Shop', amount: 0 },
          ],
          {
            month: { title: 'Month', type: 'string' },
            channel: { title: 'Channel', type: 'string' },
            amount: { title: 'Amount', type: 'number' },
          },
        )
      })
      const { designer, node, operation } = studio
      operation.selection.select(node.id)
      const setting = (key: string) => `label[for$="x-component-props.${key}"]`
      const item = (key: string) =>
        new DOMWrapper(
          designer.get(setting(key)).element.closest('[data-slot="form-item"]'),
        )
      await vi.waitFor(() =>
        expect(designer.find(setting('rows')).exists()).toBe(true),
      )
      expect(designer.find(setting('aggregation')).exists()).toBe(false)
      await item('rows')
        .get('select')
        .setValue('{{ $form.getValuesIn(["sales"]) }}')
      expect(item('groupKey').get('option[value="channel"]').text()).toBe(
        'Channel',
      )
      await item('groupKey').get('input').setValue('channel')
      expect(item('valueKey').get('option[value="amount"]').text()).toBe(
        'Amount',
      )
      expect(item('valueKey').find('option[value="channel"]').exists()).toBe(
        false,
      )
      await item('valueKey').get('input').setValue('amount')
      await selectSetting(item('aggregation'), option)
      expect(node.props['x-component-props']).toMatchObject({
        groupKey: 'channel',
        valueKey: 'amount',
        aggregation,
      })
      expect(designer.find(setting('series')).exists()).toBe(false)
      const values = (view: VueWrapper) =>
        view
          .findAll('figure tbody tr')
          .map((row) => row.findAll('td').map((cell) => cell.text()))
      const expected = [
        ['Jan', initial, '6'],
        ['Feb', '–', '0'],
      ]
      await vi.waitFor(() => expect(values(designer)).toEqual(expected))

      const view = await previewAfterImport(studio)
      const figure = view.get('figure')
      const table = view.get('.dn-array-table')
      const bars = () =>
        figure
          .findAll('svg path[unovis-series-key]')
          .map((bar) => bar.attributes('d'))
      expect(figure.findAll('th').map((cell) => cell.text())).toEqual([
        'month',
        'Web',
        'Shop',
      ])
      expect(values(view)).toEqual(expected)
      await vi.waitFor(() => expect(bars()).toHaveLength(4))
      const initialBars = bars()

      const amount = table
        .findAll('tbody tr')[1]
        .get('input[role="spinbutton"]')
      await amount.setValue('45')
      await amount.trigger('blur')
      await vi.waitFor(() =>
        expect(values(view)[0]).toEqual(['Jan', edited, '6']),
      )
      await vi.waitFor(() => expect(bars()).not.toEqual(initialBars))
      const editedBars = bars()

      await table
        .findAll('tbody tr')[0]
        .get('button[aria-label="Remove"]')
        .trigger('click')
      await vi.waitFor(() =>
        expect(values(view)).toEqual([
          ['Jan', removed, '6'],
          ['Feb', '–', '0'],
        ]),
      )
      await vi.waitFor(() => expect(bars()).not.toEqual(editedBars))
    },
  )

  test.each([
    {
      period: 'day',
      initial: [
        ['2025-12-29', '1', '–'],
        ['2026-01-04', '1', '1'],
        ['2026-01-05', '–', '1'],
        ['2026-02-01', '1', '–'],
      ],
      edited: [
        ['2025-12-29', '1', '–'],
        ['2026-01-04', '–', '1'],
        ['2026-01-05', '–', '1'],
        ['2026-02-01', '2', '–'],
      ],
    },
    {
      period: 'week',
      initial: [
        ['2025-12-29', '2', '1'],
        ['2026-01-05', '–', '1'],
        ['2026-01-26', '1', '–'],
      ],
      edited: [
        ['2025-12-29', '1', '1'],
        ['2026-01-05', '–', '1'],
        ['2026-01-26', '2', '–'],
      ],
    },
    {
      period: 'month',
      initial: [
        ['2025-12-01', '1', '–'],
        ['2026-01-01', '1', '2'],
        ['2026-02-01', '1', '–'],
      ],
      edited: [
        ['2025-12-01', '1', '–'],
        ['2026-01-01', '–', '2'],
        ['2026-02-01', '2', '–'],
      ],
    },
  ])(
    'Chart counts rows per $period and group before and after JSON import',
    async ({ period, initial, edited }) => {
      measureChartInJsdom()
      const studio = designerFor('BarChart', (node, root) => {
        appendSalesTable(
          root,
          [
            { ordered: '2025-12-29', channel: 'Web', amount: null },
            { ordered: '2026-01-04', channel: 'Web', amount: 12 },
            { ordered: '2026-01-04', channel: 'Shop', amount: 0 },
            { ordered: '2026-01-05', channel: 'Shop', amount: 100 },
            { ordered: '2026-02-01', channel: 'Web', amount: 42 },
            { ordered: '2026-02-30', channel: 'Web', amount: 8 },
          ],
          {
            ordered: { title: 'Order date', type: 'string' },
            channel: { title: 'Channel', type: 'string' },
            amount: { title: 'Amount', type: 'number' },
          },
        )
        Object.assign(node.props['x-component-props'], {
          rows: '{{ $form.getValuesIn(["sales"]) }}',
          valueFormat: 'euro',
        })
      })
      const { designer, node } = studio
      await editSettings(
        studio,
        node,
        'BarChart',
        {
          datePeriod: period,
          xKey: 'ordered',
          groupKey: 'channel',
          categoryOrder: 'ascending',
          countRows: true,
        },
        true,
      )
      const options = new DOMWrapper(
        designer
          .get('label[for$="x-component-props.xKey"]')
          .element.closest('[data-slot="form-item"]'),
      )
      expect(options.get('datalist option').text()).toBe('Order date')
      expect(options.findAll('datalist option')).toHaveLength(1)
      expect(
        designer.find('label[for$="x-component-props.valueKey"]').exists(),
      ).toBe(false)
      expect(
        designer.get('[aria-label="Mapping diagnostics"]').text(),
      ).toContain('Invalid date')

      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'UTC',
        year: 'numeric',
        month: 'short',
        ...(period === 'month' ? {} : { day: 'numeric' }),
      })
      const display = (rows: string[][]) =>
        rows.map(([date, ...values]) => [
          (period === 'week' ? 'Week of ' : '') +
            formatter.format(new Date(date)),
          ...values,
        ])
      const values = (component: VueWrapper) =>
        component
          .findAll('figure tbody tr')
          .map((row) => row.findAll('td').map((cell) => cell.text()))
      await vi.waitFor(() => expect(values(designer)).toEqual(display(initial)))
      const view = await previewAfterImport(studio)
      await vi.waitFor(() => expect(values(view)).toEqual(display(initial)))
      expect(view.find('figure svg').exists()).toBe(true)

      const table = view.get('.dn-array-table')
      await table
        .findAll('tbody tr')[1]
        .get('td:first-child input')
        .setValue('2026-02-01')
      await vi.waitFor(() => expect(values(view)).toEqual(display(edited)))

      await table
        .findAll('tbody tr')[4]
        .get('button[aria-label="Remove"]')
        .trigger('click')
      const afterRemoval = edited.map((row, index) =>
        index === edited.length - 1 ? [row[0], '1', row[2]] : row,
      )
      await vi.waitFor(() =>
        expect(values(view)).toEqual(display(afterRemoval)),
      )
    },
  )

  test('A status and a date range filter two charts and their data tables after JSON import', async () => {
    measureChartInJsdom()
    const originalRows = [
      { ordered: '2026-01-01', status: 'paid' },
      { ordered: '2026-01-12', status: 'paid' },
      { ordered: '2026-01-31T23:59:59Z', status: 'paid' },
      { ordered: '2026-01-01', status: 'pending' },
      { ordered: '2026-02-01', status: 'pending' },
      { ordered: '2026-02-01', status: 'paid' },
    ]
    const link = (...path: string[]) =>
      `{{ $form.getValuesIn(${JSON.stringify(path)}) }}`
    const studio = designerFor('BarChart', (node, root) => {
      const controls = new TreeNode({
        componentName: 'Field',
        props: { name: 'controls', type: 'object' },
      })
      controls.append(
        child('status', 'Select', {
          type: 'string',
          title: 'Status',
          default: 'paid',
          enum: [
            { label: 'Paid', value: 'paid' },
            { label: 'Pending', value: 'pending' },
          ],
          'x-decorator': 'FormItem',
        }),
      )
      root.append(
        controls,
        child('period', 'DatePicker.RangePicker', {
          type: 'string[]',
          title: 'Period',
          default: ['2026-01-01', '2026-01-31'],
        }),
      )
      appendSalesTable(root, originalRows, {
        ordered: { title: 'Order date', type: 'string' },
        status: { title: 'Status', type: 'string' },
      })
      Object.assign(node.props['x-component-props'], {
        rows: link('sales'),
        xKey: 'ordered',
        datePeriod: 'month',
        countRows: true,
      })
      root.append(
        child('breakdown', 'DonutChart', {
          'x-component-props': {
            rows: link('sales'),
            xKey: 'status',
            countRows: true,
          },
        }),
      )
    })
    const { designer, root, node, operation } = studio
    const donut = root.find((field) => field.props.name === 'breakdown')
    const tables = (view: VueWrapper) =>
      view
        .findAll('figure')
        .map((figure) =>
          figure
            .findAll('tbody tr')
            .map((row) => row.findAll('td').map((cell) => cell.text())),
        )
    const filters = [
      {
        column: 'status',
        operation: 'matches',
        value: link('controls', 'status'),
      },
      { column: 'ordered', operation: 'dateRange', value: link('period') },
    ]
    for (const chart of [node, donut]) {
      operation.selection.select(chart.id)
      const path = 'label[for$="x-component-props.filters"]'
      await vi.waitFor(() => {
        expect(designer.find(path).exists()).toBe(true)
        expect(
          designer
            .getComponent(SettingsForm)
            .getComponent(FormProvider)
            .props('form').values['x-component'],
        ).toBe(chart.props['x-component'])
      })
      const settings = new DOMWrapper(
        designer.get(path).element.closest('[data-slot="form-item"]'),
      )
      for (const [index, filter] of filters.entries()) {
        const add = settings
          .findAll('button')
          .find((button) => button.text() === 'Add filter')
        await add.trigger('click')
        await settings
          .findAll('select[aria-label="Filter field"]')
          [index].setValue(filter.value)
        await settings
          .findAll('select[aria-label="Filter column"]')
          [index].setValue(filter.column)
      }
      expect(chart.props['x-component-props'].filters).toEqual(filters)
    }

    await vi.waitFor(() =>
      expect(tables(designer)).toEqual([[['Jan 2026', '3']], [['paid', '3']]]),
    )
    root
      .find((field) => field.props.name === 'controls')
      .setProps({ name: 'selection' })
    const sales = root.find((field) => field.props.name === 'sales')
    sales
      .find((field) => field.props.name === 'status')
      .setProps({ name: 'state' })
    for (const chart of [node, donut]) {
      expect(chart.props['x-component-props'].filters[0]).toEqual({
        column: 'state',
        operation: 'matches',
        value: link('selection', 'status'),
      })
    }

    const view = await previewAfterImport(studio)
    const form = view.getComponent(FormProvider).props('form')
    const sourceRows = JSON.parse(JSON.stringify(form.values.sales))
    expect(sourceRows).toEqual(
      originalRows.map(({ ordered, status }) => ({ ordered, state: status })),
    )
    await vi.waitFor(() => {
      expect(tables(view)).toEqual([[['Jan 2026', '3']], [['paid', '3']]])
      expect(
        view.findAll('figure').every((figure) => figure.find('svg').exists()),
      ).toBe(true)
    })

    const status = new DOMWrapper(
      view.get('button[role="combobox"]').element.parentElement,
    )
    await selectSetting(status, 'Pending')
    await vi.waitFor(() =>
      expect(tables(view)).toEqual([[['Jan 2026', '1']], [['pending', '1']]]),
    )

    await view.get('button[data-slot="range-picker"]').trigger('click')
    const day = (iso: string) =>
      document.querySelector(
        `[data-slot="range-calendar-trigger"][data-value="${iso}"]:not([data-outside-view])`,
      )
    await vi.waitFor(() => expect(day('2026-02-01')).not.toBeNull())
    await new DOMWrapper(day('2026-02-01')).trigger('click')
    await new DOMWrapper(day('2026-02-02')).trigger('click')
    await vi.waitFor(() =>
      expect(tables(view)).toEqual([[['Feb 2026', '1']], [['pending', '1']]]),
    )

    const clear = () =>
      [...document.querySelectorAll('button')].find(
        (item) => item.textContent === 'Clear',
      )
    await vi.waitFor(() => expect(clear()).toBeDefined())
    await new DOMWrapper(clear()).trigger('click')
    await vi.waitFor(() =>
      expect(tables(view)).toEqual([
        [
          ['Jan 2026', '1'],
          ['Feb 2026', '1'],
        ],
        [['pending', '2']],
      ]),
    )
    expect(form.values.sales).toEqual(sourceRows)
    expect(view.findAll('.dn-array-table tbody tr')).toHaveLength(
      originalRows.length,
    )
    await vi.waitFor(() =>
      expect(view.findAll('figure svg path[unovis-series-key]')).toHaveLength(
        2,
      ),
    )

    form.setValuesIn(['selection', 'status'], undefined)
    await vi.waitFor(() =>
      expect(tables(view)).toEqual([
        [
          ['Jan 2026', '4'],
          ['Feb 2026', '2'],
        ],
        [
          ['paid', '4'],
          ['pending', '2'],
        ],
      ]),
    )
    expect(form.values.sales).toEqual(sourceRows)
    await vi.waitFor(() =>
      expect(view.findAll('figure svg path[class*="segment"][d]')).toHaveLength(
        2,
      ),
    )
  })

  test('Chart averages numeric series by week after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('LineChart', (node, root) => {
      appendSalesTable(
        root,
        [
          { ordered: '2026-01-05', amount: 10, target: 30 },
          { ordered: '2026-01-11', amount: 30, target: 40 },
          { ordered: '2026-01-12', amount: 40, target: 50 },
        ],
        {
          ordered: { title: 'Order date', type: 'string' },
          amount: { title: 'Amount', type: 'number' },
          target: { title: 'Target', type: 'number' },
        },
      )
      Object.assign(node.props['x-component-props'], {
        rows: '{{ $form.getValuesIn(["sales"]) }}',
        xKey: 'ordered',
        series: [
          { key: 'amount', title: 'Amount' },
          { key: 'target', title: 'Target' },
        ],
      })
    })
    await editSettings(
      studio,
      studio.node,
      'LineChart',
      {
        datePeriod: 'week',
        aggregation: 'mean',
      },
      true,
    )
    const view = await previewAfterImport(studio)
    const values = () =>
      view
        .findAll('figure tbody tr')
        .map((row) => row.findAll('td').map((cell) => cell.text()))
    await vi.waitFor(() =>
      expect(values()).toEqual([
        ['Week of Jan 5, 2026', '20', '35'],
        ['Week of Jan 12, 2026', '40', '50'],
      ]),
    )
    const amount = view
      .get('.dn-array-table')
      .findAll('tbody tr')[0]
      .findAll('input[role="spinbutton"]')[0]
    await amount.setValue('20')
    await amount.trigger('blur')
    await vi.waitFor(() =>
      expect(values()[0]).toEqual(['Week of Jan 5, 2026', '25', '35']),
    )
  })

  test('Chart suggests columns from JSON and plots numeric points in a line chart', async () => {
    measureChartInJsdom()
    const studio = designerFor('LineChart')
    const { designer, node, operation } = studio
    operation.selection.select(node.id)
    await vi.waitFor(() =>
      expect(
        designer.find('label[for$="x-component-props.rows"]').exists(),
      ).toBe(true),
    )
    const field = (key: string) =>
      new DOMWrapper(
        designer
          .get(`label[for$="x-component-props.${key}"]`)
          .element.closest('[data-slot="form-item"]'),
      )
    await field('rows')
      .get('textarea')
      .setValue(
        JSON.stringify([
          { period: 'A', measure: null, note: 'draft' },
          { period: 'B', measure: 0 },
          { period: 'C', measure: 5 },
        ]),
      )
    expect(field('rows').get('table').text()).toContain('draft')
    await field('xKey').get('input').setValue('period')
    await button(designer, 'Remove series').trigger('click')
    await button(designer, 'Remove series').trigger('click')
    const series = field('series').get('select')
    expect(series.find('option[value="column:note"]').exists()).toBe(false)
    await series.setValue('column:measure')
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      const line = view.find('figure svg g[unovis-series-key] path[stroke][d]')
      expect(line.exists()).toBe(true)
      expect(line.attributes('d')).toMatch(/^M[^N]+L/)
    })
    expect(
      view.findAll('figure table tbody tr').map((row) => row.text()),
    ).toEqual(['A–', 'B0', 'C5'])
  })

  test.each([false, true])(
    'Chart keeps its ArrayTable mapping through field renames and JSON import (grouped: %s)',
    async (grouped) => {
      measureChartInJsdom()
      let sales: TreeNode
      const studio = designerFor('BarChart', (node, root) => {
        sales = appendSalesTable(
          root,
          [
            { month: 'Jan', channel: 'Web', amount: 10 },
            { month: 'Jan', channel: 'Web', amount: 15 },
            { month: 'Feb', channel: 'Web', amount: 20 },
          ],
          {
            month: { title: 'Month', type: 'string' },
            channel: { title: 'Channel', type: 'string' },
            amount: { title: 'Amount', type: 'number' },
          },
        )
        Object.assign(node.props['x-component-props'], {
          rows: '{{ $form.getValuesIn(["sales"]) }}',
          xKey: 'month',
          series: [{ key: 'amount', title: 'Revenue', color: '#2563eb' }],
          ...(grouped ? { groupKey: 'channel', valueKey: 'amount' } : {}),
        })
      })
      const { designer, node, operation } = studio
      const renameInSettings = async (field: TreeNode, name: string) => {
        operation.selection.select(field.id)
        const input = '.dn-settings-form input[id$=".name"]'
        await vi.waitFor(() =>
          expect(designer.find<HTMLInputElement>(input).element?.value).toBe(
            field.props.name,
          ),
        )
        await designer.get(input).setValue(name)
        expect(field.props.name).toBe(name)
      }
      await renameInSettings(sales, 'monthlySales')
      sales
        .find((field) => field.props.name === 'month')
        .setProps({ name: 'period' })
      sales
        .find((field) => field.props.name === 'channel')
        .setProps({ name: 'segment' })
      await renameInSettings(
        sales.find((field) => field.props.name === 'amount'),
        'revenue',
      )

      expect(node.props['x-component-props']).toMatchObject({
        rows: '{{ $form.getValuesIn(["monthlySales"]) }}',
        xKey: 'period',
        series: [{ key: 'revenue', title: 'Revenue', color: '#2563eb' }],
        ...(grouped ? { groupKey: 'segment', valueKey: 'revenue' } : {}),
      })
      expect(sales.props.default[0]).toEqual({
        period: 'Jan',
        segment: 'Web',
        revenue: 10,
      })
      const values = (view: VueWrapper) =>
        view
          .findAll('figure tbody tr')
          .map((row) => row.findAll('td').map((cell) => cell.text()))
      const expected = grouped
        ? [
            ['Jan', '25'],
            ['Feb', '20'],
          ]
        : [
            ['Jan', '10'],
            ['Jan', '15'],
            ['Feb', '20'],
          ]
      await vi.waitFor(() => expect(values(designer)).toEqual(expected))
      const view = await previewAfterImport(studio)
      expect(values(view)).toEqual(expected)
      const amount = view.get('.dn-array-table input[role="spinbutton"]')
      await amount.setValue('18')
      await amount.trigger('blur')
      await vi.waitFor(() =>
        expect(values(view)[0]).toEqual(['Jan', grouped ? '33' : '18']),
      )
    },
  )

  test.each([
    {
      format: 'euro',
      formatLabel: 'Euros',
      order: 'descending',
      orderLabel: 'Descending',
      categories: ['Q10', 'Q2', 'Q1'],
      digits: 2,
      options: {
        style: 'currency',
        currency: 'EUR',
      } satisfies Intl.NumberFormatOptions,
    },
    {
      format: 'percent',
      formatLabel: 'Percentage',
      order: 'ascending',
      orderLabel: 'Ascending',
      categories: ['Q1', 'Q2', 'Q10'],
      digits: 0,
      options: { style: 'percent' } satisfies Intl.NumberFormatOptions,
    },
    {
      format: 'decimal',
      formatLabel: 'Decimal',
      order: 'source',
      orderLabel: 'Source order',
      categories: ['Q2', 'Q10', 'Q1'],
      digits: 3,
      options: { style: 'decimal' } satisfies Intl.NumberFormatOptions,
    },
  ])(
    'Chart keeps $format formatting and $order category order after JSON import',
    async ({
      format,
      formatLabel,
      order,
      orderLabel,
      categories,
      digits,
      options,
    }) => {
      measureChartInJsdom()
      const input = { Q2: 0.5, Q10: 0.25, Q1: 1 }
      const rows = Object.entries(input).map(([quarter, value]) => ({
        quarter,
        value,
      }))
      const studio = designerFor('BarChart', (node) => {
        Object.assign(node.props['x-component-props'], {
          rows,
          xKey: 'quarter',
          series: [{ key: 'value', title: 'Value' }],
        })
        if (format === 'percent') {
          Object.assign(node.props['x-component-props'], {
            rows: rows.flatMap(({ quarter, value }) => [
              { quarter, value: value / 2, group: 'Value' },
              { quarter, value: value / 2, group: 'Value' },
            ]),
            groupKey: 'group',
            valueKey: 'value',
          })
        }
      })
      const { designer, node, operation } = studio
      operation.selection.select(node.id)
      const item = (key: string) =>
        new DOMWrapper(
          designer
            .get(`label[for$="x-component-props.${key}"]`)
            .element.closest('[data-slot="form-item"]'),
        )
      await vi.waitFor(() =>
        expect(
          designer
            .find('label[for$="x-component-props.categoryOrder"]')
            .exists(),
        ).toBe(true),
      )
      await selectSetting(item('categoryOrder'), orderLabel)
      await selectSetting(item('valueFormat'), formatLabel)
      await editSettings(
        studio,
        node,
        'BarChart',
        { decimalPlaces: digits },
        true,
      )
      expect(node.props['x-component-props']).toMatchObject({
        categoryOrder: order,
        valueFormat: format,
        decimalPlaces: digits,
      })

      const numberFormat = new Intl.NumberFormat(CHART_LOCALE, {
        ...options,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
      const tableValues = (view: VueWrapper) =>
        view
          .findAll('figure tbody tr')
          .map((row) =>
            row.findAll('td').map((cell) => cell.element.textContent),
          )
      const expected = categories.map((category) => [
        category,
        numberFormat.format(input[category]),
      ])
      await vi.waitFor(() => expect(tableValues(designer)).toEqual(expected))
      const view = await previewAfterImport(studio)
      expect(tableValues(view)).toEqual(expected)
      const figure = view.get('figure')
      const plot = figure.get('svg')
      vi.spyOn(plot.element, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 480, 240),
      )
      const ticks = () =>
        plot.findAll('g.tick').filter((tick) => tick.find('text').exists())
      const tickLabel = (tick: DOMWrapper<Element>) =>
        tick.get('text').element.textContent
      await vi.waitFor(() => {
        const labels = ticks().map(tickLabel)
        expect(labels.filter((label) => categories.includes(label))).toEqual(
          categories,
        )
        expect(labels).toContain(numberFormat.format(1))
      })
      const hovered = categories[1]
      const tick = ticks().find((tick) => tickLabel(tick) === hovered)
      const clientX = Number.parseFloat(
        tick.attributes('transform').slice('translate('.length),
      )
      await plot.trigger('mousemove', { clientX, clientY: 90 })
      await vi.waitFor(() => {
        const heading = figure.get('[data-vis-xy-container] strong')
        expect(heading.text()).toBe(hovered)
        expect(heading.element.parentElement.textContent).toContain(
          `Value: ${numberFormat.format(input[hovered])}`,
        )
      })
    },
  )

  test('Area retains grouped series and draws their fills after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('AreaChart', (node) => {
      Object.assign(node.props['x-component-props'], {
        rows: [
          { month: 'Jan', channel: 'Web', amount: 2 },
          { month: 'Feb', channel: 'Web', amount: 3 },
          { month: 'Jan', channel: 'Shop', amount: 4 },
          { month: 'Feb', channel: 'Shop', amount: 9 },
        ],
        groupKey: 'channel',
        valueKey: 'amount',
      })
    })
    const view = await previewAfterImport(studio)
    const figure = view.get('figure')
    expect(
      figure
        .get('ul')
        .findAll('li')
        .map((item) => item.text()),
    ).toEqual(['Web', 'Shop'])
    expect(
      figure
        .findAll('tbody tr')
        .map((row) => row.findAll('td').map((cell) => cell.text())),
    ).toEqual([
      ['Jan', '2', '4'],
      ['Feb', '3', '9'],
    ])
    await vi.waitFor(() => {
      const fills = figure
        .findAll<SVGPathElement>('svg path[unovis-series-key]')
        .filter((path) => path.element.style.opacity === '0.2')
      expect(fills).toHaveLength(2)
      expect(fills.every((path) => /^M.+Z$/.test(path.attributes('d')))).toBe(
        true,
      )
    })
  })

  test.each([
    { type: 'PieChart', option: 'Sum', aggregate: 20, edited: 30 },
    { type: 'DonutChart', option: 'Mean', aggregate: 10, edited: 15 },
  ])(
    'Chart $type preserves categories, aggregation and slices after JSON import',
    async ({ type, option, aggregate, edited }) => {
      measureChartInJsdom()
      const studio = designerFor(
        type as 'PieChart' | 'DonutChart',
        (node, root) => {
          appendSalesTable(
            root,
            [
              { month: 'B', amount: 7 },
              { month: 'A', amount: 15 },
              { month: 'A', amount: 5 },
              { month: 'C', amount: 0 },
              { month: 'D', amount: -4 },
            ],
            {
              month: { title: 'Month', type: 'string' },
              amount: { title: 'Amount', type: 'number' },
            },
          )
          Object.assign(node.props['x-component-props'], {
            rows: '{{ $form.getValuesIn(["sales"]) }}',
            valueFormat: 'euro',
            categoryOrder: 'ascending',
          })
        },
      )
      const { designer, node } = studio
      await editSettings(
        studio,
        node,
        type as 'PieChart' | 'DonutChart',
        { valueKey: 'amount' },
        true,
      )
      const label = (key: string) => `label[for$="x-component-props.${key}"]`
      expect(designer.find(label('groupKey')).exists()).toBe(false)
      expect(designer.find(label('series')).exists()).toBe(false)
      await selectSetting(
        new DOMWrapper(
          designer
            .get(label('aggregation'))
            .element.closest('[data-slot="form-item"]'),
        ),
        option,
      )
      const view = await previewAfterImport(studio)
      const figure = view.get('figure')
      const euro = new Intl.NumberFormat(CHART_LOCALE, {
        style: 'currency',
        currency: 'EUR',
      })
      const rows = () =>
        figure
          .findAll('tbody tr')
          .map((row) =>
            row.findAll('td').map((cell) => cell.element.textContent),
          )
      expect(rows()).toEqual([
        ['A', euro.format(aggregate)],
        ['B', euro.format(7)],
        ['C', euro.format(0)],
        ['D', euro.format(-4)],
      ])
      expect(
        figure
          .get('ul')
          .findAll('li')
          .map((item) => item.text()),
      ).toEqual(['A', 'B'])
      expect(figure.find('g.tick').exists()).toBe(false)
      expect(figure.text()).toContain('Slices show positive values only.')

      const slices = () => figure.findAll('svg path[unovis-pattern-index]')
      await vi.waitFor(() => expect(slices()).toHaveLength(2))
      const arc = figure.get('svg path[unovis-pattern-index="0"]')
      const shape = arc.attributes('d')
      expect(shape).toMatch(/^M.+A/)
      expect(shape.includes('L0,0')).toBe(type === 'PieChart')
      await arc.trigger('mousemove', { clientX: 150, clientY: 90 })
      await vi.waitFor(() => {
        const heading = figure.get('[data-vis-single-container] strong')
        expect(heading.text()).toBe('A')
        expect(heading.element.parentElement.textContent).toContain(
          `amount: ${euro.format(aggregate)}`,
        )
      })

      const amount = view
        .get('.dn-array-table')
        .findAll('tbody tr')[1]
        .get('input[role="spinbutton"]')
      await amount.setValue('25')
      await amount.trigger('blur')
      await vi.waitFor(() =>
        expect(rows()[0]).toEqual(['A', euro.format(edited)]),
      )
      await vi.waitFor(() =>
        expect(
          figure.get('svg path[unovis-pattern-index="0"]').attributes('d'),
        ).not.toBe(shape),
      )
    },
  )

  test('Sankey maps ArrayTable links, combines duplicates and keeps cycles out of the layout after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('SankeyChart', (_, root) => {
      appendSalesTable(
        root,
        [
          { from: 'Web', to: 'Cart', amount: 10 },
          { from: 'Web', to: 'Cart', amount: 5 },
          { from: 'Cart', to: 'Paid', amount: 8 },
        ],
        {
          from: { title: 'From', type: 'string' },
          to: { title: 'To', type: 'string' },
          amount: { title: 'Amount', type: 'number' },
        },
      )
    })
    await editSettings(
      studio,
      studio.node,
      'SankeyChart',
      { sourceKey: 'from' },
      true,
    )
    const { designer, node } = studio
    await designer
      .get('select[id$="x-component-props.rows"]')
      .setValue('{{ $form.getValuesIn(["sales"]) }}')
    expect(designer.find('label[for$="x-component-props.xKey"]').exists()).toBe(
      false,
    )
    await editSettings(
      studio,
      node,
      'SankeyChart',
      { sourceKey: 'from', targetKey: 'to', valueKey: 'amount' },
      true,
    )
    studio.root
      .find((field) => field.props.name === 'from')
      .setProps({ name: 'origin' })
    expect(node.props['x-component-props'].sourceKey).toBe('origin')
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => expect(view.find('figure').exists()).toBe(true))
    const figure = view.get('figure')
    const tableValues = () =>
      figure
        .findAll('tbody tr')
        .map((row) => row.findAll('td').map((cell) => cell.text()))
    await vi.waitFor(() =>
      expect(
        figure
          .findAll('svg path[d]')
          .some((path) => path.attributes('d').includes('C')),
      ).toBe(true),
    )
    expect(tableValues()).toEqual([
      ['Web', 'Cart', '15'],
      ['Cart', 'Paid', '8'],
    ])
    const table = view.get('.dn-array-table')
    const amount = table.findAll('tbody tr')[1].get('input[role="spinbutton"]')
    await amount.setValue('12')
    await amount.trigger('blur')
    await vi.waitFor(() =>
      expect(tableValues()[0]).toEqual(['Web', 'Cart', '22']),
    )
    await table
      .findAll('tbody tr')[2]
      .get('td:nth-child(2) input')
      .setValue('Web')
    await vi.waitFor(() =>
      expect(figure.text()).toContain('requires flows without cycles'),
    )
    expect(figure.find('svg').exists()).toBe(false)
    expect(tableValues()[1]).toEqual(['Cart', 'Web', '8'])
  })

  const flowRows = [
    { a: 'A', b: 'B', value: 5 },
    { a: 'B', b: 'C', value: 3 },
  ]
  const categoryRows = [
    { a: 'A', b: 'Web', value: 5 },
    { a: 'B', b: 'Store', value: 3 },
  ]
  test.each([
    {
      type: 'StackedBarChart',
      props: {
        xKey: 'a',
        groupKey: 'b',
        valueKey: 'value',
        rows: categoryRows,
      },
      first: ['A', '5', '–'],
    },
    {
      type: 'ScatterChart',
      props: {
        xKey: 'x',
        valueKey: 'value',
        rows: [
          { x: 1, value: 5 },
          { x: 2, value: 3 },
        ],
      },
      first: ['1', '5'],
    },
    {
      type: 'BoxplotChart',
      props: {
        xKey: 'a',
        valueKey: 'value',
        rows: [1, 2, 3, 4, 5].map((value) => ({ a: 'A', value })),
      },
      first: ['A', '1', '2', '3', '4', '5'],
    },
    {
      type: 'TimelineChart',
      props: {
        xKey: 'a',
        startKey: 'start',
        endKey: 'end',
        rows: [
          { a: 'A', start: '2026-11-01', end: '2026-11-04' },
          { a: 'B', start: '2026-11-02', end: '2026-11-05' },
        ],
      },
      first: [
        'A',
        ...['2026-11-01', '2026-11-04'].map((date) =>
          new Intl.DateTimeFormat(CHART_LOCALE, {
            dateStyle: 'medium',
            timeZone: 'UTC',
          }).format(Date.parse(date)),
        ),
      ],
    },
    {
      type: 'NetworkGraph',
      props: {
        sourceKey: 'a',
        targetKey: 'b',
        valueKey: 'value',
        rows: flowRows,
      },
      first: ['A', 'B', '5'],
    },
    {
      type: 'ChordChart',
      props: {
        sourceKey: 'a',
        targetKey: 'b',
        valueKey: 'value',
        rows: flowRows,
      },
      first: ['A', 'B', '5'],
    },
    {
      type: 'HeatmapChart',
      props: {
        xKey: 'a',
        groupKey: 'b',
        valueKey: 'value',
        rows: categoryRows,
      },
      first: ['A', 'Web', '5'],
    },
    {
      type: 'TreemapChart',
      props: {
        xKey: 'a',
        groupKey: 'b',
        valueKey: 'value',
        rows: categoryRows,
      },
      first: ['Web', 'A', '5'],
    },
    {
      type: 'NestedDonutChart',
      props: {
        xKey: 'a',
        groupKey: 'b',
        valueKey: 'value',
        rows: categoryRows,
      },
      first: ['Web', 'A', '5'],
    },
    {
      type: 'RadialBarChart',
      props: { xKey: 'a', valueKey: 'value', rows: categoryRows },
      first: ['A', '5'],
    },
    {
      type: 'CircularBarChart',
      props: { xKey: 'a', valueKey: 'value', rows: categoryRows },
      first: ['A', '5'],
    },
    {
      type: 'PointMap',
      props: {
        xKey: 'a',
        latitudeKey: 'lat',
        longitudeKey: 'lon',
        valueKey: 'value',
        rows: [{ a: 'Paris', lat: 48.86, lon: 2.35, value: 5 }],
      },
      first: ['Paris', '48.86', '2.35', '5'],
    },
    {
      type: 'ChoroplethMap',
      props: {
        xKey: 'country',
        valueKey: 'value',
        rows: [{ country: 'fr', value: 5 }],
      },
      first: ['FR', '5'],
    },
    {
      type: 'FlowMap',
      props: {
        xKey: 'a',
        latitudeKey: 'lat',
        longitudeKey: 'lon',
        destinationLatitudeKey: 'toLat',
        destinationLongitudeKey: 'toLon',
        valueKey: 'value',
        rows: [
          {
            a: 'Paris–Lisbon',
            lat: 48.86,
            lon: 2.35,
            toLat: 38.72,
            toLon: -9.14,
            value: 5,
          },
        ],
      },
      first: ['Paris–Lisbon', '48.86', '2.35', '38.72', '-9.14', '5'],
    },
  ])(
    'Chart $type renders mapped records and SVG after JSON import',
    async ({ type, props, first }) => {
      measureChartInJsdom()
      const studio = designerFor(type as keyof typeof ChartSchemas, (node) =>
        Object.assign(node.props['x-component-props'], props),
      )
      const view = await previewAfterImport(studio)
      await vi.waitFor(() => expect(view.find('figure').exists()).toBe(true))
      const figure = view.get('figure')
      expect(
        figure
          .get('tbody tr')
          .findAll('td')
          .map((cell) => cell.text()),
      ).toEqual(first)
      await vi.waitFor(() => {
        const svg = figure.get('svg')
        const marks = svg
          .findAll('path[d], circle[r], rect[width], line[x2]')
          .filter((mark) => !mark.element.closest('defs'))
        expect(marks.length).toBeGreaterThan(0)
        expect(
          marks.map((mark) => mark.attributes('d')).join(' '),
        ).not.toContain('NaN')
      })
    },
  )

  test('Line settings update the canvas and survive JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('LineChart', (node) =>
      Object.assign(node.props['x-component-props'], {
        rows: [
          { month: 'Jan', amount: 2 },
          { month: 'Feb', amount: 3 },
          { month: 'Mar', amount: 1 },
        ],
        xKey: 'month',
        series: [{ key: 'amount' }],
      }),
    )
    const mark = 'figure svg path[stroke-width="7"][d]'
    await editSettings(
      studio,
      studio.node,
      'LineChart',
      {
        curve: 'step',
        lineWidth: 7,
        showPoints: false,
      },
      true,
    )
    expect(
      studio.designer
        .find('label[for$="x-component-props.pointSize"]')
        .exists(),
    ).toBe(false)
    await vi.waitFor(() =>
      expect(studio.designer.get(mark).attributes('d')).toMatch(/^M[^C]+$/),
    )
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      expect(view.get(mark).attributes('d')).toMatch(/^M[^C]+$/)
      expect(view.find('figure svg g[class*="point-group"]').exists()).toBe(
        false,
      )
    })
  }, 20000)

  test('Donut keeps its center text and ring width after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('DonutChart')
    await editSettings(
      studio,
      studio.node,
      'DonutChart',
      {
        centerLabel: 'Revenue total',
        ringWidth: 12,
      },
      true,
    )
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      const svg = view.get('figure svg')
      expect(svg.text()).toContain('Revenue total')
      const segment = svg.get('path[class*="segment"][d]').attributes('d')
      const radii = [...segment.matchAll(/A([\d.]+),/g)].map((match) =>
        Number(match[1]),
      )
      expect(Math.max(...radii) - Math.min(...radii)).toBeCloseTo(12)
    })
  })

  test('Sankey keeps its node width and flow values after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('SankeyChart', (node) =>
      Object.assign(node.props['x-component-props'], {
        rows: flowRows,
        sourceKey: 'a',
        targetKey: 'b',
        valueKey: 'value',
      }),
    )
    await editSettings(
      studio,
      studio.node,
      'SankeyChart',
      {
        nodeAlign: 'left',
        nodeWidth: 36,
      },
      true,
    )
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      expect(view.findAll('figure svg rect[width="36"]')).toHaveLength(3)
      expect(view.get('figure tbody td:last-child').text()).toBe('5')
    })
  })

  test('Heatmap keeps its color scale and hides grid labels after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('HeatmapChart', (node) =>
      Object.assign(node.props['x-component-props'], {
        rows: categoryRows,
        xKey: 'a',
        groupKey: 'b',
        valueKey: 'value',
      }),
    )
    await editSettings(
      studio,
      studio.node,
      'HeatmapChart',
      {
        colorScale: 'green',
        showGridLabels: false,
      },
      true,
    )
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      const svg = view.get('figure svg')
      const fills = svg
        .findAll<SVGPathElement>('path')
        .map((path) => path.element.style.fill)
      expect(fills).toContain('rgb(20, 83, 45)')
      expect(svg.find('text').exists()).toBe(false)
      expect(view.get('figure tbody tr').text()).toContain('Web')
    })
  })

  test('Point map reframes live and keeps its marker settings after JSON import', async () => {
    measureChartInJsdom()
    const studio = designerFor('PointMap')
    const feature = 'figure svg path[class$="-feature"][d]'
    await vi.waitFor(() =>
      expect(studio.designer.find(feature).exists()).toBe(true),
    )
    const world = studio.designer.get(feature).attributes('d')
    await editSettings(
      studio,
      studio.node,
      'PointMap',
      { fitToData: true },
      true,
    )
    await vi.waitFor(() =>
      expect(studio.designer.get(feature).attributes('d')).not.toBe(world),
    )
    const fitted = studio.designer.get(feature).attributes('d')
    expect(fitted).not.toContain('NaN')
    await editSettings(
      studio,
      studio.node,
      'PointMap',
      { fitToData: false },
      true,
    )
    await vi.waitFor(() =>
      expect(studio.designer.get(feature).attributes('d')).toBe(world),
    )
    await editSettings(
      studio,
      studio.node,
      'PointMap',
      {
        fitToData: true,
        markerSize: 12,
        showPointLabels: false,
      },
      true,
    )
    const view = await previewAfterImport(studio)
    await vi.waitFor(() => {
      expect(view.get(feature).attributes('d')).toBe(fitted)
      expect(
        view.get('figure svg path[class$="-point-shape"]').attributes('d'),
      ).toContain('a 12,12')
      expect(view.get('figure svg').text()).not.toContain('Paris')
      expect(view.get('figure tbody tr').text()).toContain('Paris')
    })
  })

  test('Carousel and slide edit labels and wrap between slides', async () => {
    const studio = designerFor('Carousel')
    await editSettings(studio, studio.node, 'Carousel', {
      label: 'Edited carousel',
      previousText: 'Back a slide',
      nextText: 'Forward a slide',
      loop: true,
    })
    await editSettings(studio, studio.node.children[0], 'CarouselSlide', {
      title: 'Edited slide',
    })
    const view = await previewAfterImport(studio)
    const carousel = view.get('section[aria-label="Edited carousel"]')
    expect(
      carousel.get('[aria-roledescription="slide"]').attributes('aria-label'),
    ).toBe('Edited slide')
    const previous = button(view, 'Back a slide')
    expect(previous.attributes('disabled')).toBeUndefined()
    const rail = carousel.get('[role="group"][aria-label="Edited carousel"]')
    const slides = rail.findAll('[aria-roledescription="slide"]')
    vi.spyOn(rail.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
    } as DOMRect)
    vi.spyOn(slides[1].element, 'getBoundingClientRect').mockReturnValue({
      left: 300,
    } as DOMRect)
    await previous.trigger('click')
    expect(rail.element.scrollLeft).toBe(300)
    expect(
      button(view, 'Forward a slide').attributes('disabled'),
    ).toBeUndefined()
  })

  test('Resizable edits orientation, height, panel title, sizes and handle label', async () => {
    const studio = designerFor('Resizable', (node) => {
      node.children[0].append(
        child('panelAnswer', 'Input', {
          type: 'string',
          title: 'Panel answer',
          'x-decorator': 'FormItem',
        }),
      )
    })
    await editSettings(studio, studio.node, 'Resizable', { height: 40 }, true)
    expect(
      studio.designer
        .find(
          `[data-designer-node-id="${studio.node.id}"] [style*="height: 40px"]`,
        )
        .exists(),
    ).toBe(true)
    const horizontal = await previewAfterImport(studio)
    expect(
      horizontal
        .find(
          '[data-panel-group][data-orientation="horizontal"][style*="height: 40px"]',
        )
        .exists(),
    ).toBe(true)

    const layout = studio.root.children[0]
    await editSettings(studio, layout, 'Resizable', {
      direction: 'vertical',
      height: 460,
      handleLabel: 'Edited divider',
    })
    await editSettings(studio, layout.children[0], 'ResizablePanel', {
      title: 'Edited panel',
      defaultSize: 40,
      minSize: 25,
      maxSize: 75,
    })
    const view = await previewAfterImport(studio)
    const group = view.get('[data-panel-group][data-orientation="vertical"]')
    expect((group.element as HTMLElement).style.height).toBe('460px')
    expect(group.text()).toContain('Edited panel')
    const answer = group.get<HTMLInputElement>('input[id$=".panelAnswer"]')
    await answer.setValue('Nested answer')
    expect(answer.element.value).toBe('Nested answer')
    const divider = group.get('[role="separator"][aria-label="Edited divider"]')
    await vi.waitFor(() => {
      expect(divider.attributes('aria-valuenow')).toBe('40')
      expect(divider.attributes('aria-valuemin')).toBe('25')
      expect(divider.attributes('aria-valuemax')).toBe('75')
    })
  })

  test('Scroll Area edits its height and region label', async () => {
    const studio = designerFor('ScrollArea')
    await editSettings(studio, studio.node, 'ScrollArea', {
      height: 170,
      label: 'Edited scrolling region',
    })
    const view = await previewAfterImport(studio)
    const region = view.get(
      '[role="region"][aria-label="Edited scrolling region"]',
    )
    expect(region.element.parentElement.style.height).toBe('170px')
  })

  test.each(['Sheet', 'Drawer'] as const)(
    '%s edits labels, open state and placement when supported',
    async (name) => {
      const studio = designerFor(name, (node) =>
        node.append(
          child('note', 'Text', {
            'x-component-props': { content: 'Nested edited panel content' },
          }),
        ),
      )
      await editSettings(studio, studio.node, name, {
        title: 'Edited panel heading',
        description: 'Edited panel description',
        triggerText: 'Open edited panel',
        closeText: 'Close edited panel',
        defaultOpen: true,
        ...(name === 'Sheet' ? { side: 'left' } : {}),
      })
      const view = await previewAfterImport(studio)
      await vi.waitFor(() =>
        expect(view.find('[role="dialog"]').exists()).toBe(true),
      )
      const dialog = view.get('[role="dialog"]')
      expect(dialog.text()).toContain('Edited panel heading')
      expect(dialog.text()).toContain('Edited panel description')
      expect(dialog.text()).toContain('Nested edited panel content')
      if (name === 'Sheet') expect(dialog.classes()).toContain('left-0')
      await dialog.get('[aria-label="Close edited panel"]').trigger('click')
      await flushPromises()
      expect(view.find('[role="dialog"]').exists()).toBe(false)
      await button(view, 'Open edited panel').trigger('click')
      expect(view.get('[role="dialog"]').text()).toContain(
        'Edited panel heading',
      )
    },
  )

  test.each(['Questionnaire', 'Stepper'] as const)(
    '%s and its steps edit navigation, branches, validation and submission',
    async (name) => {
      const step = `${name}Step` as const
      const studio = designerFor(
        name,
        (node, root) => {
          node.children[0].setProps({ name: 'intro' })
          const main = child('main', step, {
            'x-component-props': { title: 'Main question' },
          })
          main.append(
            child('branchAnswer', 'Input', {
              type: 'string',
              title: 'Branch answer',
              'x-decorator': 'FormItem',
            }),
          )
          node.append(
            main,
            child('extra', step, {
              'x-component-props': { title: 'Extra question' },
            }),
            child('review', step, { 'x-component-props': { title: 'Review' } }),
          )
          root.append(
            child('approval', 'Input', {
              type: 'string',
              title: 'External approval',
              'x-decorator': 'FormItem',
              required: true,
            }),
            child('submitted', 'Input', {
              type: 'string',
              title: 'Submission receipt',
              'x-decorator': 'FormItem',
            }),
          )
        },
        true,
      )
      await editSettings(studio, studio.node, name, {
        ...(name === 'Stepper' ? { vertical: true, showProgress: true } : {}),
        label: 'Edited flow',
        previousText: 'Back in flow',
        nextText: 'Continue flow',
        initialStep: 'main',
        finishText: 'Submit flow',
        completedText: 'Flow submitted',
        validationText: 'Review these fields',
        onSubmit:
          '{{() => $form.setValuesIn("submitted", "Saved from expression")}}',
      })
      const current = studio.node.children.find(
        (node) => node.props.name === 'main',
      )
      await editSettings(studio, current, step, {
        title: 'Edited main question',
        description: 'Edited question explanation',
        next: 'review',
        branches: [{ path: 'branchAnswer', equals: 'extra', next: 'extra' }],
        fields: ['approval'],
      })
      const view = await previewAfterImport(studio)
      expect(view.get('section[aria-label="Edited flow"] h3').text()).toBe(
        'Edited main question',
      )
      expect(view.text()).toContain('Edited question explanation')
      await button(view, 'Continue flow').trigger('click')
      await vi.waitFor(() =>
        expect(view.find('[role="alert"]').text()).toBe('Review these fields'),
      )
      await view.get('input[id="approval"]').setValue('approved')
      await button(view, 'Continue flow').trigger('click')
      await flushPromises()
      expect(view.get('h3').text()).toBe('Review')
      await button(view, 'Back in flow').trigger('click')
      expect(view.get('h3').text()).toBe('Edited main question')
      await view.get('input[id$=".main.branchAnswer"]').setValue('extra')
      await button(view, 'Continue flow').trigger('click')
      await flushPromises()
      expect(view.get('h3').text()).toBe('Extra question')
      await button(view, 'Continue flow').trigger('click')
      await flushPromises()
      expect(view.get('h3').text()).toBe('Review')
      await button(view, 'Submit flow').trigger('click')
      await flushPromises()
      expect(view.get('[role="status"]').text()).toBe('Flow submitted')
      expect(
        view.get<HTMLInputElement>('input[id="submitted"]').element.value,
      ).toBe('Saved from expression')
    },
  )
})

test('ArrayTable settings edit typed footer conditions and clear the last one', async () => {
  let table: TreeNode
  const { designer, engine, operation } = designerFor('Avatar', (_, root) => {
    table = appendSalesTable(root, [], {
      month: { title: 'Month', type: 'string' },
      amount: { title: 'Amount', type: 'number' },
    })
  })
  engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
  operation.selection.select(table!.id)
  const selector = '[data-slot="footer-filter"]'
  await vi.waitFor(() => expect(designer.find(selector).exists()).toBe(true))
  const filter = () => designer.get(selector)
  const value = () => table.props['x-component-props']?.footerFilter
  const add = () => filter().get(':scope > button').trigger('click')
  await add()
  await flushPromises()
  const amount = table!.children[0].children[1].children[0].id
  await filter().get('select').setValue(amount)
  await flushPromises()
  await filter().get('[aria-label="Operator"]').setValue('gte')
  await flushPromises()
  await filter().get('input').setValue('4.5')
  await flushPromises()
  expect(value()).toEqual({
    mode: 'all',
    conditions: [{ field: amount, operator: 'gte', value: 4.5 }],
  })
  await add()
  await flushPromises()
  await filter().get('select').setValue('any')
  await flushPromises()
  expect(value().mode).toBe('any')
  for (let i = 0; i < 2; i++) {
    await filter().get('button').trigger('click')
    await flushPromises()
  }
  expect(value()).toBeUndefined()
})

test('NumberPicker settings override total and subtotal independently', async () => {
  let amount: TreeNode
  const { designer, engine, operation } = designerFor('Avatar', (_, root) => {
    const table = appendSalesTable(root, [], {
      month: { title: 'Month', type: 'string' },
      amount: { title: 'Amount', type: 'number' },
    })
    const month = table.children[0].children[0].children[0]
    amount = table.children[0].children[1].children[0]
    table.props['x-component-props'] = { footerGroupBy: month.id }
    amount.props['x-component-props'] = { footerAggregate: 'sum' }
  })
  engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
  operation.selection.select(amount!.id)
  const controls = () => designer.findAll('[data-slot="footer-filter"]')
  await vi.waitFor(() => expect(controls()).toHaveLength(2))
  const props = () => amount.props['x-component-props']
  const total = () => designer.get('[data-slot="total-format"]')
  const subtotal = () => designer.get('[data-slot="subtotal-format"]')
  const stage = '[aria-label="When to round"]'
  expect(total().get(stage).element).toHaveProperty('value', 'final')
  await total().get(stage).setValue('row')
  await flushPromises()
  expect(subtotal().get(stage).element).toHaveProperty('value', 'final')
  await total().get('[aria-label="Number format"]').setValue('currency')
  await flushPromises()
  await total().get('[aria-label="Currency code"]').setValue('usd')
  await flushPromises()
  await total().get('[aria-label="Decimal places"]').setValue('0')
  await flushPromises()
  await subtotal().get('[aria-label="Rounding mode"]').setValue('halfEven')
  await flushPromises()
  expect(props().footerTotalFormat).toEqual({
    roundingStage: 'row',
    format: 'currency',
    currency: 'USD',
    precision: 0,
  })
  expect(props().footerSubtotalFormat).toEqual({ roundingMode: 'halfEven' })
  await total().get('button').trigger('click')
  await flushPromises()
  expect(props().footerTotalFormat).toBeUndefined()
  expect(total().get(stage).element).toHaveProperty('value', 'final')
  expect(props().footerSubtotalFormat).toEqual({ roundingMode: 'halfEven' })
  await controls()[0].get('select').setValue('custom')
  await flushPromises()
  await controls()[0].get('input').setValue('Jan')
  await flushPromises()
  await controls()[1].get('select').setValue('unfiltered')
  await flushPromises()
  expect(props().footerTotalFilter.conditions[0].value).toBe('Jan')
  expect(props().footerSubtotalFilter).toEqual({ mode: 'all', conditions: [] })
  await controls()[0].get('select').setValue('inherit')
  await flushPromises()
  expect(props().footerTotalFilter).toBeUndefined()
  expect(props().footerSubtotalFilter).toEqual({ mode: 'all', conditions: [] })
})

test('NumberPicker adds, edits, reorders and removes named calculations without changing their IDs', async () => {
  let amount: TreeNode
  const { designer, engine, operation } = designerFor('Avatar', (_, root) => {
    const table = appendSalesTable(root, [], {
      month: { title: 'Month', type: 'string' },
      amount: { title: 'Amount', type: 'number' },
    })
    const month = table.children[0].children[0].children[0]
    amount = table.children[0].children[1].children[0]
    table.props['x-component-props'] = { footerGroupBy: month.id }
  })
  engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
  operation.selection.select(amount!.id)
  const selector = '[data-slot="footer-calculations"]'
  await vi.waitFor(() => expect(designer.find(selector).exists()).toBe(true))
  const editor = () => designer.get(selector)
  const entries = () => amount.props['x-component-props']?.footerCalculations
  async function click(label: string) {
    await editor()
      .get('[aria-label="' + label + '"]')
      .trigger('click')
    await flushPromises()
  }
  async function change(label: string, value: string) {
    await editor()
      .get('[aria-label="' + label + '"]')
      .setValue(value)
    await flushPromises()
  }
  await click('Add calculation')
  const id = entries()[0].id
  await change('Label', 'January')
  await change('Aggregation', 'average')
  await change('Number format', 'percent')
  await change('Decimal places', '1')
  await change('Show in', 'subtotal')
  await change('Number format', 'decimal')
  await change('Decimal places', '3')
  await change('Rounding mode', 'floor')
  await change('When to round', 'row')
  await change('Group thousands', 'false')
  await change('Row selection', 'custom')
  await change('Value', 'Jan')
  await click('Add calculation')
  expect(entries()[1].id).not.toBe(id)
  await click('Move down')
  expect(entries()[1]).toMatchObject({
    id,
    aggregate: 'average',
    scope: 'subtotal',
    label: 'January',
    totalFormat: { format: 'percent', precision: 1 },
    subtotalFormat: {
      format: 'decimal',
      precision: 3,
      roundingMode: 'floor',
      roundingStage: 'row',
      useGrouping: false,
    },
    filter: { conditions: [{ value: 'Jan' }] },
  })
  await click('Remove calculation')
  expect(entries()).toHaveLength(1)
  expect(entries()[0].id).toBe(id)
  await click('Remove calculation')
  expect(entries()).toBeUndefined()
})

test('a grouped ArrayTable offers a grand total default and independent calculation overrides', async () => {
  let table: TreeNode
  let amount: TreeNode
  const { designer, engine, operation } = designerFor('Avatar', (_, root) => {
    table = appendSalesTable(root, [], {
      month: { title: 'Month', type: 'string' },
      amount: { title: 'Amount', type: 'number' },
    })
    const month = table.children[0].children[0].children[0]
    amount = table.children[0].children[1].children[0]
    table.props['x-component-props'] = { footerGroupBy: month.id }
    amount.props['x-component-props'] = {
      footerAggregate: 'sum',
      footerTotalFilter: { mode: 'all', conditions: [] },
      footerCalculations: [{ id: 'alt', aggregate: 'average' }],
    }
  })
  engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
  operation.selection.select(table!.id)
  const sources = () => designer.findAll('[aria-label="Grand total source"]')
  await vi.waitFor(() => expect(sources()).toHaveLength(1))
  expect(sources()[0].element).toHaveProperty('value', 'rows')
  const show = designer.get(
    'label[for$="x-component-props.footerShowAdjustment"]',
  )
  const showItem = new DOMWrapper(
    show.element.closest('[data-slot="form-item"]'),
  )
  await showItem.get('[role="switch"]').trigger('click')
  await flushPromises()
  expect(table!.props['x-component-props'].footerShowAdjustment).toBe(true)
  expect(table!.props['x-component-props'].footerDistributeRounding).toBeFalsy()
  const label = designer.get(
    'label[for$="x-component-props.footerDistributeRounding"]',
  )
  const item = new DOMWrapper(label.element.closest('[data-slot="form-item"]'))
  await item.get('[role="switch"]').trigger('click')
  await flushPromises()
  expect(table!.props['x-component-props'].footerDistributeRounding).toBe(true)
  const distribution = () =>
    designer.get('[aria-label="Rounding distribution"]')
  expect(distribution().element).toHaveProperty('value', 'largestRemainder')
  await distribution().setValue('proportional')
  await flushPromises()
  expect(table!.props['x-component-props'].footerRoundingDistribution).toEqual({
    method: 'proportional',
  })
  await distribution().setValue('designated')
  await flushPromises()
  await designer.get('[aria-label="Group value"]').setValue('March')
  await flushPromises()
  expect(table!.props['x-component-props'].footerRoundingDistribution).toEqual({
    method: 'designated',
    group: 'March',
  })
  await designer.get('[aria-label="Group type"]').setValue('number')
  await flushPromises()
  await designer.get('[aria-label="Group value"]').setValue('2')
  await flushPromises()
  expect(table!.props['x-component-props'].footerRoundingDistribution).toEqual({
    method: 'designated',
    group: 2,
  })
  await sources()[0].setValue('roundedSubtotals')
  await flushPromises()
  expect(table!.props['x-component-props'].footerTotalSource).toBe(
    'roundedSubtotals',
  )
  operation.selection.select(amount!.id)
  await vi.waitFor(() => expect(sources()).toHaveLength(2))
  const props = () => amount.props['x-component-props']
  const displays = () =>
    designer.findAll('[aria-label="Rounding adjustment display"]')
  expect(displays()).toHaveLength(1)
  expect(displays()[0].text()).toContain('Table setting · Show')
  await displays()[0].setValue('hide')
  await flushPromises()
  expect(props().footerShowAdjustment).toBe(false)
  const methods = () => designer.findAll('[aria-label="Rounding distribution"]')
  expect(methods()).toHaveLength(1)
  expect(methods()[0].text()).toContain(
    'Table setting · Designated subtotal · 2',
  )
  await methods()[0].setValue('proportional')
  await flushPromises()
  await designer
    .get('[data-slot="footer-calculations"] [aria-label="Aggregation"]')
    .setValue('sum')
  await flushPromises()
  expect(methods()).toHaveLength(2)
  expect(displays()).toHaveLength(2)
  expect(displays()[1].element).toHaveProperty('value', '')
  expect(displays()[1].text()).toContain('Table setting · Show')
  await displays()[1].setValue('show')
  await flushPromises()
  expect(props().footerCalculations[0].showAdjustment).toBe(true)
  expect(props().footerShowAdjustment).toBe(false)
  await displays()[0].setValue('')
  await flushPromises()
  expect(props().footerShowAdjustment).toBeUndefined()
  await displays()[1].setValue('hide')
  await flushPromises()
  expect(props().footerCalculations[0].showAdjustment).toBe(false)
  await displays()[1].setValue('')
  await flushPromises()
  expect(props().footerCalculations[0].showAdjustment).toBeUndefined()
  expect(methods()[1].element).toHaveProperty('value', '')
  await methods()[1].setValue('none')
  await flushPromises()
  expect(props().footerRoundingDistribution).toEqual({ method: 'proportional' })
  expect(props().footerCalculations[0].roundingDistribution).toEqual({
    method: 'none',
  })
  await methods()[1].setValue('designated')
  await flushPromises()
  await designer.get('[aria-label="Group value"]').setValue('May')
  await flushPromises()
  expect(props().footerCalculations[0].roundingDistribution).toEqual({
    method: 'designated',
    group: 'May',
  })
  await methods()[0].setValue('')
  await flushPromises()
  expect(props().footerRoundingDistribution).toBeUndefined()
  expect(props().footerCalculations[0].roundingDistribution.group).toBe('May')
  const totalStage = () =>
    designer.find('[data-slot="total-format"] [aria-label="When to round"]')
  expect(totalStage().exists()).toBe(false)
  await sources()[0].setValue('rows')
  await flushPromises()
  expect(props().footerTotalSource).toBe('rows')
  expect(totalStage().exists()).toBe(true)
  expect(props().footerTotalFilter).toEqual({ mode: 'all', conditions: [] })
  await sources()[1].setValue('rows')
  await flushPromises()
  expect(props().footerCalculations[0].totalSource).toBe('rows')
  await sources()[0].setValue('')
  await flushPromises()
  expect(props().footerTotalSource).toBeUndefined()
})

test.each(['TreeTransfer', 'TableTransfer'] as const)(
  '%s renders options on the canvas and transfers after editing and reopening JSON',
  async (name) => {
    const studio = designerFor(name)
    const tree = name === 'TreeTransfer'
    const first = tree ? 'Paris' : 'Martin'
    const settings = {
      sourceTitle: 'Choices',
      targetTitle: 'Members',
      addText: 'Include',
      removeText: 'Exclude',
      searchable: true,
      searchLabel: 'Find',
      emptyText: 'Nothing here',
      ...(!tree
        ? {
            pageSize: 2,
            columns: [
              { key: 'label', title: 'Person' },
              { key: 'service', title: 'Department' },
            ],
          }
        : {}),
    }
    await editSettings(studio, studio.node, name, settings)
    expect(
      studio.designer.get('section[aria-label="Choices"]').text(),
    ).toContain(first)
    const view = await previewAfterImport(studio)
    if (!tree) expect(view.text()).toContain('Department')
    await view.get('input[aria-label="' + first + '"]').setValue(true)
    await button(view, 'Include (1)').trigger('click')
    expect(view.get('section[aria-label="Members"]').text()).toContain(first)
  },
)

test('Descriptions selects fields on the canvas and reopens a live summary', async () => {
  const studio = designerFor('Descriptions', (_, root) => {
    root.prepend(
      child('contact', 'Input', {
        type: 'string',
        title: 'Contact',
        default: 'Alice',
      }),
    )
  })
  await editSettings(
    studio,
    studio.node,
    'Descriptions',
    { title: 'Review', columns: 3, bordered: false, emptyText: 'Missing' },
    true,
  )
  const selector = studio.designer
    .get('label[for$="x-component-props.fields"]')
    .element.closest('[data-slot="form-item"]')
  expect(selector.textContent).toContain('Contact')
  await new DOMWrapper(selector).get('[role="checkbox"]').trigger('click')
  await vi.waitFor(() =>
    expect(studio.node.props['x-component-props'].fields).toEqual(['contact']),
  )
  expect(studio.designer.get('dl').text()).toContain('contact')
  const view = await previewAfterImport(studio)
  expect(view.get('dl').text()).toContain('Alice')
})
test('Timeline switches from workflow to ordered manual events after JSON import', async () => {
  const studio = designerFor('Timeline')
  await editSettings(studio, studio.node, 'Timeline', {
    title: 'History',
    workflow: false,
    reverse: true,
    events: [
      { title: 'Start' },
      { title: 'End', date: '2026-01-02', status: 'success' },
    ],
    emptyText: 'No entries',
  })
  expect(studio.designer.get('ol').text()).toContain('End')
  const view = await previewAfterImport(studio)
  expect(view.get('ol li').text()).toBe('End2026-01-02')
})
test('Result keeps its message and rejection status through preview', async () => {
  const studio = designerFor('Result')
  await editSettings(
    studio,
    studio.node,
    'Result',
    { workflow: false, title: 'Declined', description: 'Missing receipt' },
    true,
  )
  await selectSetting(
    new DOMWrapper(
      studio.designer
        .get('label[for$="x-component-props.status"]')
        .element.closest('[data-slot="form-item"]'),
    ),
    'Rejected',
  )
  expect(studio.designer.get('[data-status="rejected"]').text()).toContain(
    'Declined',
  )
  const view = await previewAfterImport(studio)
  expect(view.get('[data-status="rejected"]').text()).toContain(
    'Missing receipt',
  )
})

test('RangeSlider edits multiple handles, marks, spacing and vertical orientation', async () => {
  const studio = designerFor('RangeSlider')
  await editSettings(studio, studio.node, 'RangeSlider', {
    min: 10,
    max: 90,
    step: 5,
    handles: 3,
    minDistance: 10,
    marks: [10, 50, 90],
    vertical: true,
    showValue: true,
    showTooltip: false,
    unit: 'kg',
  })
  expect(studio.designer.get('[data-slot=range-values]').text()).toContain(
    '50 kg',
  )
  const view = await previewAfterImport(studio)
  const thumbs = view.findAll('[role=slider]')
  expect(thumbs).toHaveLength(3)
  expect(thumbs[0].attributes('aria-orientation')).toBe('vertical')
  expect(thumbs[1].attributes('aria-valuetext')).toBe('50 kg')
})
test('MultiDatePicker reopens with localized days, limits and blocked dates', async () => {
  const studio = designerFor('MultiDatePicker')
  await editSettings(studio, studio.node, 'MultiDatePicker', {
    placeholder: 'Choose days',
    min: '2026-03-01',
    max: '2026-03-31',
    maxCount: 3,
    disabledDates: ['2026-03-10'],
    locale: 'fr-FR',
  })
  expect(studio.designer.get('[data-slot=multi-date-picker]').text()).toContain(
    'Choose days',
  )
  const view = await previewAfterImport(studio)
  await view.get('[data-slot=multi-date-picker]').trigger('click')
  await flushPromises()
  expect(
    view.get('[data-value="2026-03-10"]').attributes('aria-disabled'),
  ).toBe('true')
  await view.get('[data-value="2026-03-12"]').trigger('click')
  await flushPromises()
  expect(view.get('[data-slot=multi-date-picker]').text()).toContain(
    '12 mars 2026',
  )
  expect(view.text()).toContain('1 / 3')
})
test('ColorPicker reopens a custom palette with opacity and clear controls', async () => {
  const studio = designerFor('ColorPicker')
  await editSettings(studio, studio.node, 'ColorPicker', {
    alpha: true,
    presets: ['#11223380', '#223344'],
    allowClear: true,
    opacityLabel: 'Transparency',
    clearLabel: 'Reset color',
  })
  expect(studio.designer.find('button[aria-label="#11223380"]').exists()).toBe(
    true,
  )
  const view = await previewAfterImport(studio)
  await view.get('button[aria-label="#11223380"]').trigger('click')
  expect(view.text()).toContain('Transparency')
  expect(view.get<HTMLInputElement>('input[type=range]').element.value).toBe(
    '128',
  )
  await view.get('button[aria-label="Reset color"]').trigger('click')
  expect(view.get<HTMLInputElement>('input[type=text]').element.value).toBe('')
})

test('AutoComplete settings survive canvas export and JSON import', async () => {
  const studio = designerFor('AutoComplete')
  await editSettings(
    studio,
    studio.node,
    'AutoComplete',
    {
      placeholder: 'Choose a city',
      minChars: 2,
      maxResults: 5,
      emptyText: 'None',
      remote: false,
      debounce: 100,
      loadingText: 'Wait',
      retryText: 'Try again',
    },
    true,
  )
  expect(
    studio.designer.find('input[placeholder="Choose a city"]').exists(),
  ).toBe(true)
  const view = await previewAfterImport(studio)
  await view.get('input[placeholder="Choose a city"]').setValue('evry')
  expect(view.get('[role=option]').text()).toContain('Évry')
})
test('Mentions filters shared source options by the configured prefixes', async () => {
  const studio = designerFor('Mentions')
  await editSettings(
    studio,
    studio.node,
    'Mentions',
    { placeholder: 'Write a comment', rows: 5, prefixes: ['#'] },
    true,
  )
  expect(
    studio.designer
      .get('textarea[placeholder="Write a comment"]')
      .attributes('rows'),
  ).toBe('5')
  const view = await previewAfterImport(studio)
  const input = view.get<HTMLTextAreaElement>('textarea')
  await input.setValue('Hello @')
  expect(view.find('[role=listbox]').exists()).toBe(false)
  await input.setValue('Ticket #')
  expect(view.findAll('[role=option]')).toHaveLength(1)
  await view.get('[role=option]').trigger('click')
  expect(input.element.value).toBe('Ticket #DEV-42 ')
})

test('AutoComplete chooses a connector by field path and keeps its ID after export', async () => {
  const options = vi.fn((path: string) =>
    path === 'city' ? [{ value: 'rest-7', label: 'Cities API' }] : [],
  )
  const studio = designerFor(
    'AutoComplete',
    (node) => {
      node.props.name = 'city'
    },
    false,
    { $suggestionConnectors: options },
  )
  await editSettings(
    studio,
    studio.node,
    'AutoComplete',
    { remote: true },
    true,
  )
  const item = studio.designer
    .get('label[for$="x-component-props.connector"]')
    .element.closest('[data-slot="form-item"]')
  expect(options).toHaveBeenCalledWith('city')
  await selectSetting(new DOMWrapper(item), 'Cities API')
  expect(studio.node.props['x-component-props'].connector).toBe('rest-7')
  const view = await previewAfterImport(studio)
  expect(view.find('input[role=combobox]').exists()).toBe(true)
})

test('Statistic switches from a fixed amount to a form field after import', async () => {
  const studio = designerFor('Statistic', (_, root) => {
    root.prepend(
      child('score', 'NumberPicker', {
        type: 'number',
        title: 'Score',
        default: 42,
      }),
    )
  })
  await editSettings(
    studio,
    studio.node,
    'Statistic',
    { amount: 125, precision: 1, locale: 'en-US', suffix: 'pts' },
    true,
  )
  expect(studio.designer.get('[data-slot=statistic]').text()).toContain('125.0')
  await selectSetting(
    new DOMWrapper(
      studio.designer
        .get('label[for$="x-component-props.sourcePath"]')
        .element.closest('[data-slot="form-item"]'),
    ),
    'Score (score)',
  )
  expect(studio.designer.get('[data-slot=statistic]').text()).toContain(
    '42.0pts',
  )
  const view = await previewAfterImport(studio)
  expect(view.get('[data-slot=statistic]').text()).toContain('42.0pts')
})
test('Progress keeps its circular goal on the canvas and after import', async () => {
  const studio = designerFor('Progress')
  await editSettings(
    studio,
    studio.node,
    'Progress',
    { current: 15, goal: 60, circular: true, locale: 'en-US' },
    true,
  )
  expect(studio.designer.find('[role=progressbar] svg').exists()).toBe(true)
  const view = await previewAfterImport(studio)
  expect(view.get('[role=progressbar]').text()).toBe('25%')
})
test('QRCode keeps the same SVG through JSON import', async () => {
  const studio = designerFor('QRCode')
  await editSettings(
    studio,
    studio.node,
    'QRCode',
    { content: 'Formivue 2026', size: 200, showText: true },
    true,
  )
  const path = studio.designer.get('figure svg path').attributes('d')
  const view = await previewAfterImport(studio)
  expect(view.get('figure svg path').attributes('d')).toBe(path)
  expect(view.get('figure').text()).toContain('Formivue 2026')
})

test('Calendar shows edited availability on canvas and after import', async () => {
  const studio = designerFor('Calendar')
  await editSettings(
    studio,
    studio.node,
    'Calendar',
    {
      initialDate: '2026-03-05',
      events: [{ title: 'Morning', date: '2026-03-05', status: 'available' }],
      availableText: 'Open',
      sundayFirst: true,
    },
    true,
  )
  expect(studio.designer.get('[data-slot=calendar]').text()).toContain(
    'OpenMorning',
  )
  const view = await previewAfterImport(studio)
  expect(view.get('time').attributes('datetime')).toBe('2026-03-05')
  expect(view.get('ul').text()).toContain('OpenMorning')
})
test('Tour retains guidance and navigation after import', async () => {
  const studio = designerFor('Tour')
  await editSettings(
    studio,
    studio.node,
    'Tour',
    {
      steps: [{ title: 'Check', description: 'Confirm the amount' }],
      startText: 'Guide',
      finishText: 'Done',
    },
    true,
  )
  expect(studio.designer.get('[data-slot=tour]').text()).toContain('Guide')
  const view = await previewAfterImport(studio)
  await view.get('[data-slot=tour] button').trigger('click')
  expect(view.get('[data-slot=tour-step]').text()).toContain(
    'Confirm the amount',
  )
  await button(view, 'Done').trigger('click')
  expect(view.find('[data-slot=tour-step]').exists()).toBe(false)
})

test('DataTable column filters, pinned columns and details survive designer edits', async () => {
  const studio = designerFor('DataTable')
  await editSettings(
    studio,
    studio.node,
    'DataTable',
    {
      columns: [
        { key: 'name', title: 'City', fixed: 'left', filterable: true },
        { key: 'note', title: 'Notes', detail: true },
      ],
      rows: [{ id: 'a', name: 'Paris', note: 'Capital' }],
      detailsText: 'Expand',
      multiSort: true,
    },
    true,
  )
  expect(studio.designer.get('th').attributes('style')).toContain('sticky')
  const view = await previewAfterImport(studio)
  expect(view.get('th input').attributes('placeholder')).toBe('City')
  await view.get('[aria-label="Expand · Paris"]').trigger('click')
  expect(view.get('dd').text()).toBe('Capital')
})

test.each(['Matrix', 'MatrixTable'] as const)(
  '%s keeps configured axes after editing and reopening JSON',
  async (name) => {
    const studio = designerFor(name)
    const table = name === 'MatrixTable'
    await editSettings(studio, studio.node, name, {
      rows: [{ id: 'a', label: 'Service' }],
      columns: [
        {
          id: 'b',
          label: 'Score',
          ...(table ? { type: 'number', min: 0 } : {}),
        },
      ],
      errorText: 'Invalid score',
      configText: 'Invalid axes',
      ...(table
        ? { allowPaste: true, allowImport: true, importText: 'Load CSV' }
        : { multiple: true }),
    })
    expect(studio.designer.get('table').text()).toContain('Score')
    const view = await previewAfterImport(studio)
    expect(view.get('table').text()).toContain('Service')
    expect(view.get('[aria-label="Service / Score"]').attributes('type')).toBe(
      table ? 'number' : 'checkbox',
    )
    if (table) expect(view.text()).toContain('Load CSV')
  },
)

test('Signature applies capture settings on the canvas and after JSON import', async () => {
  const studio = designerFor('Signature')
  await editSettings(studio, studio.node, 'Signature', {
    allowType: true,
    allowImport: false,
    allowExport: false,
    lockOnConfirm: true,
    inkColor: '#334455',
    strokeWidth: 5,
    locale: 'fr-FR',
  })
  expect(studio.designer.find('canvas[aria-label="Signez ici"]').exists()).toBe(
    true,
  )
  const view = await previewAfterImport(studio)
  expect(view.find('input[type=file]').exists()).toBe(false)
  expect(view.text()).not.toContain('Importer')
  await button(view, 'Saisir').trigger('click')
  expect(view.get('input[type=text]').attributes('placeholder')).toBe(
    'Saisissez votre nom',
  )
})

test('RichText keeps the canvas static and opens the configured editor after JSON import', async () => {
  const studio = designerFor('RichText')
  await editSettings(studio, studio.node, 'RichText', {
    placeholder: 'Compte rendu',
    toolbar: true,
    toolbarItems: ['bold', 'h2', 'undo', 'redo'],
    minHeight: 180,
    maxLength: 80,
    showCount: true,
    locale: 'fr-FR',
  })
  const buttons = 'label[for$="x-component-props.toolbarItems"]'
  await editSettings(studio, studio.node, 'RichText', { toolbar: false }, true)
  await vi.waitFor(() =>
    expect(studio.designer.find(buttons).exists()).toBe(false),
  )
  await editSettings(studio, studio.node, 'RichText', { toolbar: true }, true)
  await vi.waitFor(() =>
    expect(studio.designer.find(buttons).exists()).toBe(true),
  )
  expect(studio.designer.get('.dn-component-tree').text()).toContain(
    'Compte rendu',
  )
  expect(studio.designer.find('.ProseMirror').exists()).toBe(false)
  const view = await previewAfterImport(studio)
  await vi.waitFor(
    () => expect(view.find('.ProseMirror').exists()).toBe(true),
    { timeout: 4000 },
  )
  expect(view.get('.ProseMirror').attributes('style')).toContain('180px')
  expect(view.find('button[aria-label="Gras"]').exists()).toBe(true)
  expect(view.find('button[aria-label="Italique"]').exists()).toBe(false)
  expect(view.find('button[aria-label="Titre 2"]').exists()).toBe(true)
  expect(view.text()).toContain('0 / 80')
})

test('MediaUpload keeps the designer inactive and restores file settings after JSON import', async () => {
  const studio = designerFor('MediaUpload', undefined, true)
  await editSettings(studio, studio.node, 'MediaUpload', {
    accept: 'image/*,.txt',
    multiple: true,
    maxCount: 3,
    maxSize: 2,
    gallery: true,
    reorderable: true,
    crop: true,
    aspectRatio: 1,
    action: '/api/media',
    method: 'PUT',
    name: 'attachment',
    withCredentials: false,
    locale: 'fr-FR',
  })
  expect(
    studio.designer
      .get('.dn-component-tree input[type=file]')
      .attributes('disabled'),
  ).toBeDefined()
  const view = await previewAfterImport(studio)
  const input = view.get('input[type=file]')
  expect(input.attributes('accept')).toBe('image/*,.txt')
  expect(input.attributes('disabled')).toBeUndefined()
  Object.defineProperty(input.element, 'files', {
    value: [new File(['draft'], 'review.txt', { type: 'text/plain' })],
  })
  await input.trigger('change')
  expect(view.text()).toContain('review.txt')
  expect(view.text()).toContain('Envoyer')
  await button(view, 'Tout annuler').trigger('click')
  expect(view.text()).not.toContain('review.txt')
}, 20000)

test('Address restores configured inputs on the canvas and after JSON import', async () => {
  const studio = designerFor('Address')
  await editSettings(studio, studio.node, 'Address', {
    placeholder: 'Votre rue',
    autocomplete: true,
    provider: 'local',
    minChars: 2,
    debounce: 100,
    maxResults: 4,
    showLine2: false,
    showRegion: true,
    showCoordinates: true,
    allowGeolocation: true,
    locale: 'fr-FR',
  })
  const canvas = studio.designer.get('.dn-component-tree')
  expect(
    canvas.get('input[placeholder="Votre rue"]').attributes('disabled'),
  ).toBeDefined()
  const view = await previewAfterImport(studio)
  expect(view.find('[autocomplete="address-line2"]').exists()).toBe(false)
  expect(
    view.get('input[placeholder="Votre rue"]').attributes('disabled'),
  ).toBeUndefined()
  expect(view.text()).toContain('Utiliser ma position')
  await view.get('input[aria-label="Code postal"]').setValue('06000')
  expect(
    view.get<HTMLInputElement>('input[aria-label="Code postal"]').element.value,
  ).toBe('06000')
})

test('form languages edit the root in one step and keep inactive translations', async () => {
  GlobalRegistry.registerDesignerBehaviors({ Form })
  const { designer, operation, root, node } = designerFor('Combobox')
  node.props.name = 'city'
  node.props['x-component'] = 'Input'
  node.props['x-i18n'] = { 'en-GB': { title: 'Town' }, es: { title: 'Ciudad' } }
  operation.selection.select(root.id)
  const trigger = 'button[aria-label="Form languages"]'
  await vi.waitFor(() => expect(designer.find(trigger).exists()).toBe(true))
  const dialog = () => new DOMWrapper(document.querySelector('[role=dialog]')!)
  const show = async () => {
    await designer.get(trigger).trigger('click')
    await vi.waitFor(() =>
      expect(document.querySelector('[role=dialog] input')).toBeTruthy(),
    )
  }
  const click = async (label: string) =>
    dialog()
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  const add = async (tag: string) => {
    await dialog().get('input').setValue(tag)
    await click('Add')
  }
  await show()
  await add('bad_tag')
  expect(dialog().get('[role=alert]').text()).toContain('Invalid')
  await add('fr')
  await add('FR')
  expect(dialog().get('[role=alert]').text()).toContain('already')
  await click('Cancel')
  expect(root.props.i18n).toBeUndefined()
  await show()
  await add('fr')
  await add('EN-gb')
  await add('es')
  await dialog().get('[aria-label="Move up · en-GB"]').trigger('click')
  const [primary, fallback] = dialog().findAll('select')
  await primary.setValue('en-GB')
  await fallback.setValue('es')
  expect(root.props.i18n).toBeUndefined()
  await click('Apply')
  const expected = {
    locales: ['en-GB', 'fr', 'es'],
    defaultLocale: 'en-GB',
    fallbackLocale: 'es',
  }
  expect(root.props.i18n).toEqual(expected)
  const documents = () =>
    splitFormSchema(JSON.parse(JSON.stringify(transformToSchema(root))))
  expect(documents().ui.i18n).toEqual(expected)
  const preview = mount(PreviewWidget, {
    props: { tree: root, studioPreview: true, canvasOptions: {} },
  })
  try {
    expect(preview.text()).toContain('Town')
    expect(
      preview
        .findAll('.preview-language button')
        .map((b) => b.attributes('lang')),
    ).toEqual(expected.locales)
    await preview.get('.preview-language button[lang=fr]').trigger('click')
    await vi.waitFor(() => expect(preview.text()).toContain('Ciudad'))
  } finally {
    preview.unmount()
  }
  await show()
  await dialog().get('[aria-label="Deactivate · en-GB"]').trigger('click')
  await dialog().get('[aria-label="Deactivate · es"]').trigger('click')
  expect(
    dialog().get('[aria-label="Deactivate · fr"]').attributes('disabled'),
  ).toBeDefined()
  await click('Apply')
  expect(documents().ui.i18n).toEqual({ locales: ['fr'], defaultLocale: 'fr' })
  await show()
  await add('en-GB')
  await click('Apply')
  expect(documents().ui.i18n.locales).toEqual(['fr', 'en-GB'])
  expect(documents().dataSchema.properties.city['x-i18n']).toEqual({
    'en-GB': { title: 'Town' },
    es: { title: 'Ciudad' },
  })
})

test('translation controls share canvas UI edits without replacing model translations', async () => {
  GlobalRegistry.setDesignerLanguage('fr-FR')
  const live = useDocumentPreview({ locale: 'en-GB' })
  const project = useDocumentProject({
    applyPreview: live.apply,
    applyTranslationPreview: live.applyTranslations,
    clearTranslationPreview: live.clear,
  })
  const { designer, operation, node, root } = designerFor(
    'Combobox',
    (node, root) => {
      root.setProps({ i18n: { defaultLocale: 'fr', locales: ['fr', 'en-GB'] } })
      node.setProps({
        name: 'city',
        title: 'Ville',
        'x-component': 'Input',
        'x-component-props': { placeholder: 'Votre ville' },
        'x-i18n': {
          'EN-gb': { title: 'City' },
          es: { field: { title: 'Ciudad' } },
        },
      })
    },
    false,
    {},
    undefined,
    project.commitTranslation,
  )
  project.generate(root)
  cleanups.push(project.connectTranslations(root), live.clear)
  operation.selection.select(node.id)
  const section = '[data-settings-section="translations"]'
  const inline = (path: string) =>
    designer.get(
      '[data-translation-setting="' + path + '"] button[aria-haspopup=dialog]',
    )
  const row = (path: string) =>
    designer.get(
      '[data-translation-path="' + path + '"] button[aria-haspopup=dialog]',
    )
  await vi.waitFor(() => expect(designer.find(section).exists()).toBe(true))
  await designer.get(section + ' > button').trigger('click')
  await vi.waitFor(() =>
    expect(designer.findAll('[data-translation-path] button')).toHaveLength(3),
  )
  expect(designer.get(section).text()).toContain('Traductions')
  expect(row('title').text()).toBe('0/2')
  expect(inline('title').attributes('aria-label')).toContain('Titre')
  expect(designer.find('[data-translation-setting=name]').exists()).toBe(false)
  const edit = async (trigger: ReturnType<typeof inline>, text: string) => {
    await trigger.trigger('click')
    await vi.waitFor(() =>
      expect(
        document.querySelector('[role=dialog] input[lang="en-GB"]'),
      ).toBeTruthy(),
    )
    const dialog = new DOMWrapper(document.querySelector('[role=dialog]')!)
    if (text === 'Town') {
      expect(dialog.get('[data-translation-origin=model]').text()).toContain(
        'City',
      )
      await dialog.findAll('select')[1].setValue('hide')
      expect(dialog.text()).toContain('Masqué')
      await dialog.findAll('select')[1].setValue('inherit')
      expect(dialog.get('[data-translation-origin=model]').text()).toContain(
        'City',
      )
    }
    await dialog.get('input[lang="en-GB"]').setValue(text)
    expect(
      dialog
        .findAll('[data-translation-origin=ui]')
        .some((row) => row.text().includes(text)),
    ).toBe(true)
    if (text === 'Town') {
      project.edit({ ...project.files.value, ui: '{' })
      await dialog
        .findAll('button')
        .find((b) => b.text() === 'Appliquer')!
        .trigger('click')
      expect(dialog.get('[role=alert]').text()).toContain('brouillons')
      expect(project.files.value.ui).toBe('{')
      expect(node.props['x-i18n']['EN-gb'].field).toBeUndefined()
      expect(
        (dialog.get('input[lang="en-GB"]').element as HTMLInputElement).value,
      ).toBe('Town')
      project.resetDraft()
    }
    await dialog
      .findAll('button')
      .find((b) => b.text() === 'Appliquer')!
      .trigger('click')
    await flushPromises()
  }
  await edit(inline('title'), 'Town')
  await vi.waitFor(() => expect(row('title').text()).toBe('1/2'))
  await edit(row('x-component-props.placeholder'), 'Your town')
  expect(node.props['x-i18n']).toEqual({
    'EN-gb': {
      title: 'City',
      field: { title: 'Town' },
      props: { placeholder: 'Your town' },
    },
    es: { field: { title: 'Ciudad' } },
  })
  const docs = splitFormSchema(
    JSON.parse(JSON.stringify(transformToSchema(root))),
  )
  expect(docs.ui.nodes[0]['x-i18n']['EN-gb']).toEqual({
    field: { title: 'Town' },
    props: { placeholder: 'Your town' },
  })
  expect(docs.dataSchema.properties.city['x-i18n']).toEqual({
    'EN-gb': { title: 'City' },
  })
  expect(JSON.parse(project.files.value.ui).nodes[0]['x-i18n']).toEqual(
    docs.ui.nodes[0]['x-i18n'],
  )
  expect(live.document.value.schema.properties.city.title).toBe('Town')
  expect(node.props.title).toBe('Ville')
  expect(node.props['x-component-props'].placeholder).toBe('Votre ville')
  const preview = mount(PreviewWidget, {
    props: {
      tree: root,
      studioPreview: true,
      canvasOptions: { locale: 'en-GB' },
    },
  })
  try {
    expect(preview.text()).toContain('Town')
    expect(preview.get('input').attributes('placeholder')).toBe('Your town')
  } finally {
    preview.unmount()
  }
})

test('translation controls respect the language policy, hidden editors, and advanced binding slots', async () => {
  const { designer, operation, node, root } = designerFor(
    'Badge',
    (node, root) => {
      node.setProps({ 'x-component-props': { text: 'Approved' } })
      root.setProps({ i18n: { defaultLocale: 'fr', locales: ['fr'] } })
    },
  )
  operation.selection.select(node.id)
  await vi.waitFor(() =>
    expect(designer.find('input[id$="x-component-props.text"]').exists()).toBe(
      true,
    ),
  )
  const section = '[data-settings-section="translations"]'
  expect(designer.find(section).exists()).toBe(false)
  expect(designer.find('[data-translation-setting]').exists()).toBe(false)
  root.setProps({ i18n: { defaultLocale: 'fr', locales: ['fr', 'en'] } })
  await vi.waitFor(() =>
    expect(
      designer
        .find(section + ' [data-translation-disabled="reserved"]')
        .exists(),
    ).toBe(true),
  )
  expect(designer.get(section).text()).toContain('Reserved for data binding')
  expect(designer.find('[data-translation-path="title"]').exists()).toBe(false)
  expect(
    designer
      .get('[data-translation-setting="x-component-props.text"] button')
      .attributes('disabled'),
  ).toBeDefined()
  root.setProps({ i18n: undefined })
  await vi.waitFor(() => expect(designer.find(section).exists()).toBe(false))
  expect(node.props['x-component-props'].text).toBe('Approved')
})

test('translation controls protect computed texts and remove only the last local override', async () => {
  const { designer, operation, node } = designerFor(
    'Combobox',
    (node, root) => {
      root.setProps({ i18n: { defaultLocale: 'fr', locales: ['fr', 'en'] } })
      node.setProps({
        name: 'city',
        'x-component': 'Input',
        title: 'City',
        'x-component-props': { placeholder: '{{expression}}' },
        'x-i18n': { en: { title: 'Model', field: { title: 'Override' } } },
      })
      root.append(
        new TreeNode({
          componentName: 'Field',
          props: {
            name: 'country',
            type: 'string',
            'x-component': 'Input',
            'x-declarative-reactions': {
              version: 1,
              entries: [
                {
                  target: { kind: 'ref', scope: 'field', path: 'city' },
                  reaction: {
                    dependencies: [],
                    fulfill: [
                      {
                        property: 'description',
                        value: { kind: 'literal', value: 'automatic' },
                      },
                    ],
                  },
                },
              ],
            },
          },
        }),
      )
    },
  )
  operation.selection.select(node.id)
  const row = (path: string) =>
    designer.get('[data-translation-path="' + path + '"] button')
  await vi.waitFor(() =>
    expect(
      designer.find('[data-translation-path="title"] button').exists(),
    ).toBe(true),
  )
  expect(row('description').attributes('data-translation-disabled')).toBe(
    'reaction',
  )
  expect(
    row('x-component-props.placeholder').attributes(
      'data-translation-disabled',
    ),
  ).toBe('expression')
  await designer
    .get('[data-settings-section="translations"] >button')
    .trigger('click')
  await row('title').trigger('click')
  await vi.waitFor(() =>
    expect(document.querySelector('[role=dialog] select')).toBeTruthy(),
  )
  const dialog = new DOMWrapper(document.querySelector('[role=dialog]')!)
  await dialog.findAll('select')[1].setValue('inherit')
  await dialog
    .findAll('button')
    .find((b) => b.text() === 'Apply')!
    .trigger('click')
  await vi.waitFor(() => expect(row('title').text()).toBe('0/2'))
  expect(node.props['x-i18n']).toEqual({ en: { title: 'Model' } })
})

test('edits nested field and component options from the translation section and opens the same matrix in the list editor', async () => {
  GlobalRegistry.setDesignerLanguage('en-US')
  const { designer, operation, node, root } = designerFor(
    'Combobox',
    (node, root) => {
      root.setProps({ i18n: { locales: ['en', 'fr'], defaultLocale: 'en' } })
      node.setProps({
        name: 'region',
        type: 'string',
        'x-component': 'Select',
        enum: [
          {
            label: 'Parent',
            value: 'p',
            children: [{ label: 'Town', value: 'city' }],
          },
        ],
        'x-component-props': {
          allowClear: true,
          options: [{ label: 'Capital', value: 'p' }],
        },
      })
    },
  )
  operation.selection.select(node.id)
  const section = '[data-settings-section="translations"]'
  await vi.waitFor(() => designer.get(section))
  await designer.get(section + ' >button').trigger('click')
  const body = new DOMWrapper(document.body)
  async function edit(i: number, path: string, text: string) {
    await vi.waitFor(() =>
      expect(
        designer.findAll(section + ' [data-translation-matrix]'),
      ).toHaveLength(2),
    )
    await designer
      .findAll(section + ' [data-translation-matrix]')
      [i].trigger('click')
    const input = await vi.waitFor(() =>
      body.get('[data-choice-path="' + path + '"] input[lang=fr]'),
    )
    await input.setValue(text)
    await input.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await flushPromises()
  }
  await edit(0, '/0/children/0', 'Ville')
  await edit(1, '/0', 'Capitale')
  expect(node.props.enum[0].children[0]).toEqual({
    label: 'Town',
    value: 'city',
    'x-i18n': { fr: { label: 'Ville' } },
  })
  expect(node.props['x-component-props'].allowClear).toBe(true)
  const docs = splitFormSchema(
    JSON.parse(JSON.stringify(transformToSchema(root))),
  )
  expect(docs.ui.nodes[0].props.options[0]['x-i18n']).toEqual({
    fr: { label: 'Capitale' },
  })
  expect(docs.ui.nodes[0].options[0].children[0]['x-i18n']).toEqual({
    fr: { label: 'Ville' },
  })
  const configure = designer.get('[data-options-trigger]')
  expect(configure.text()).toContain('Manage options')
  await configure.trigger('click')
  await vi.waitFor(() =>
    body.get('[role=dialog] [data-translation-matrix=options]'),
  )
})

test.each(['DataTable', 'TableTransfer'] as const)(
  '%s translates grouped headers in settings and the exported form',
  async (name) => {
    const columns = [
      {
        title: 'Person',
        children: [
          { key: 'label', title: 'Name' },
          { key: 'team', title: 'Team' },
        ],
      },
      { key: 'code', title: 'Code' },
    ]
    const data = [{ label: 'Alice', team: 'R&D', code: 'x', value: 1 }]
    const contracts = createDocumentContractRegistry([
      advancedDocumentContracts,
    ])
    const live = useDocumentPreview({ contracts, locale: 'fr' })
    const project = useDocumentProject({
      documentOptions: { contracts },
      applyPreview: live.apply,
      applyTranslationPreview: live.applyTranslations,
      clearTranslationPreview: live.clear,
    })
    const { designer, operation, node, root } = designerFor(
      name,
      (node, root) => {
        root.setProps({ i18n: { locales: ['en', 'fr'], defaultLocale: 'en' } })
        node.setProps({
          name: 'people',
          ...(name === 'TableTransfer' ? { enum: data } : {}),
          'x-component-props': {
            columns,
            ...(name === 'DataTable' ? { rows: data } : {}),
          },
        })
      },
      false,
      {},
      contracts,
      project.commitTranslation,
    )
    project.generate(root)
    cleanups.push(project.connectTranslations(root), live.clear)
    operation.selection.select(node.id)
    const selector = '[data-translation-matrix=columns]'
    const inline = await vi.waitFor(() =>
      designer.get(
        '[data-translation-setting="x-component-props.columns"] ' + selector,
      ),
    )
    expect(designer.get('th[scope=colgroup]').text()).toBe('Person')
    expect(designer.get('th[scope=colgroup]').attributes('colspan')).toBe('2')
    const section = designer.get('[data-settings-section=translations]')
    await section.get('button').trigger('click')
    await vi.waitFor(() => section.get(selector))
    await inline.trigger('click')
    const body = new DOMWrapper(document.body)
    const title = await vi.waitFor(() =>
      body.get('[data-choice-path="/0"] input[lang=fr]'),
    )
    await title.setValue('Personne')
    const leaf = body.get('[data-choice-path="/0/children/1"] input[lang=fr]')
    await leaf.setValue('Équipe')
    await leaf.trigger('keydown', { key: 'Enter', ctrlKey: true })
    await flushPromises()
    const docs = splitFormSchema(
      JSON.parse(JSON.stringify(transformToSchema(root))),
      undefined,
      {
        contracts: createDocumentContractRegistry([advancedDocumentContracts]),
      },
    )
    expect(JSON.parse(project.files.value.ui).nodes[0].props.columns).toEqual(
      docs.ui.nodes[0].props.columns,
    )
    expect(
      live.document.value.schema.properties.people['x-component-props']
        .columns[0].title,
    ).toBe('Personne')
    expect(docs.ui.nodes[0].props.columns[0]).toMatchObject({
      title: 'Person',
      'x-i18n': { fr: { title: 'Personne' } },
      children: [
        columns[0].children[0],
        { key: 'team', title: 'Team', 'x-i18n': { fr: { title: 'Équipe' } } },
      ],
    })
    const preview = mount(PreviewWidget, {
      props: {
        tree: root,
        materials,
        studioPreview: true,
        canvasOptions: {
          locale: 'fr',
          contracts: createDocumentContractRegistry([
            advancedDocumentContracts,
          ]),
        },
      },
    })
    try {
      expect(preview.get('th[scope=colgroup]').text()).toBe('Personne')
      expect(preview.get('thead').text()).toContain('Équipe')
      expect(
        preview.get('thead tr:first-child th:last-child').attributes('rowspan'),
      ).toBe('2')
      expect(preview.get('tbody').text()).toContain('R&D')
    } finally {
      preview.unmount()
    }
  },
)
test('keeps axis labels outside the title column matrix', async () => {
  const { designer, operation, node } = designerFor('MatrixTable', (_, root) =>
    root.setProps({ i18n: { locales: ['en', 'fr'], defaultLocale: 'en' } }),
  )
  operation.selection.select(node.id)
  await vi.waitFor(() => designer.get('[data-settings-section=translations]'))
  expect(designer.find('[data-translation-matrix=columns]').exists()).toBe(
    false,
  )
})

test('protects the column matrix when an extension reserves the whole collection', async () => {
  const contracts = createDocumentContractRegistry([
    {
      name: 'bound-grid',
      components: {
        DataTable: {
          kind: 'void',
          bindings: { columns: { types: ['array'] } },
        },
      },
    },
  ])
  const { designer, operation, node } = designerFor(
    'DataTable',
    (_, root) =>
      root.setProps({ i18n: { locales: ['en', 'fr'], defaultLocale: 'en' } }),
    false,
    {},
    contracts,
  )
  operation.selection.select(node.id)
  await vi.waitFor(() =>
    designer.get(
      '[data-translation-setting="x-component-props.columns"] [data-translation-disabled=reserved]',
    ),
  )
  expect(designer.find('[data-translation-matrix=columns]').exists()).toBe(
    false,
  )
})

test('applies validator rules in settings and validates the serialized schema at runtime', async () => {
  const { createForm } = await import('@formivue/core')
  const { createSchemaField } = await import('@formivue/vue')
  const { Materials } = await import('@formivue-design/formivue-vue')
  const { node, root, operation, designer } = designerFor(
    'Combobox',
    (node) => {
      node.props.name = 'email'
      node.props['x-component'] = 'Input'
      node.props['x-validator'] = 'email'
    },
  )
  operation.selection.select(node.id)
  const selector = '[data-validator-trigger]'
  await vi.waitFor(() => expect(designer.find(selector).exists()).toBe(true))
  await designer.get(selector).trigger('click')
  const body = new DOMWrapper(document.body)
  await vi.waitFor(() =>
    expect(body.find('[data-validator-editor]').exists()).toBe(true),
  )
  const dialog = body.get('[data-validator-dialog]')
  await dialog.get('textarea').setValue('Use a valid email address')
  expect(node.props['x-validator']).toBe('email')
  await dialog.get('footer button:last-child').trigger('click')
  await vi.waitFor(() =>
    expect(node.props['x-validator']).toEqual({
      format: 'email',
      message: 'Use a valid email address',
    }),
  )
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(root)))
  expect(schema.properties.email['x-validator']).toEqual(
    node.props['x-validator'],
  )
  const form = createForm()
  const { SchemaField } = createSchemaField({ components: Materials })
  const runtime = mount({
    render: () => h(FormProvider, { form }, () => h(SchemaField, { schema })),
  })
  cleanups.push(() => runtime.unmount())
  await runtime.get('input').setValue('invalid')
  await expect(form.validate()).rejects.toBeTruthy()
  expect(form.errors[0].messages).toContain('Use a valid email address')
  await runtime.get('input').setValue('a@example.org')
  await form.validate()
  expect(form.errors).toHaveLength(0)
})

test('keeps component and decorator appearance independent through JSON and runtime', async () => {
  const { createForm } = await import('@formivue/core')
  const { createSchemaField } = await import('@formivue/vue')
  const { Materials } = await import('@formivue-design/formivue-vue')
  const { node, root, operation, designer } = designerFor(
    'Combobox',
    (node) => {
      node.props.name = 'email'
      node.props.title = 'Email'
      node.props['x-component'] = 'Input'
      node.props['x-decorator'] = 'FormItem'
      node.props['x-component-props'] = {
        placeholder: 'Email',
        style: { width: '80px' },
      }
      node.props['x-decorator-props'] = { style: { width: '99%' } }
    },
  )
  operation.selection.select(node.id)
  await vi.waitFor(() => designer.get('[data-appearance=decorator]'))
  const decorator = designer.get('[data-appearance=decorator]')
  await decorator.get('button').trigger('click')
  await decorator.get('select').setValue('hide')
  await vi.waitFor(() =>
    expect(node.props['x-decorator-props'].asterisk).toBe(false),
  )
  await decorator.get('select').setValue('auto')
  await vi.waitFor(() =>
    expect(node.props['x-decorator-props'].asterisk).toBeUndefined(),
  )
  await decorator.get('input').setValue('contact')
  const component = designer.get('[data-appearance=component-style]')
  await component.get('button').trigger('click')
  await component.get('select').setValue('%')
  const details = component.get('[data-style-detail=margin] button')
  await details.trigger('click')
  expect(details.attributes('aria-expanded')).toBe('true')
  const block = designer.get('[data-appearance=decorator-style]')
  await block.get('button').trigger('click')
  await block.get('select').setValue('px')
  await vi.waitFor(() =>
    expect(node.props['x-decorator-props']).toMatchObject({
      labelFor: 'contact',
      style: { width: '99px' },
    }),
  )
  expect(node.props['x-component-props']).toMatchObject({
    placeholder: 'Email',
    style: { width: '80%' },
  })
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(root)))
  const form = createForm()
  const { SchemaField } = createSchemaField({ components: Materials })
  const runtime = mount({
    render: () => h(FormProvider, { form }, () => h(SchemaField, { schema })),
  })
  cleanups.push(() => runtime.unmount())
  expect(runtime.get('label').attributes('for')).toBe('contact')
  expect(runtime.get('[data-slot=form-item]').attributes('style')).toContain(
    'width: 99px',
  )
  expect(runtime.get('input').attributes('style')).toContain('width: 80%')
})
