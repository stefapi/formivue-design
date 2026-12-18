import { replayScenarios } from '../service/rule-simulation'
import type { ISchema } from '@formivue/vue'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { test, expect, vi } from 'vitest'
import { TreeNode } from '@formivue-design/core'
import { useDocumentProject } from '@formivue-design/data-model'
import {
  createFormDocument,
  parseFormDocuments,
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'
import { validateRuleDocument, type RuleDocument } from '@formivue/rules'
import {
  createProjectRules,
  validateRuleBindings,
} from '../service/project-rules'
import { ruleFields, RulesWidget } from '../widgets/RulesWidget'
import { PreviewWidget } from '../widgets/PreviewWidget'

function sample(component: string) {
  const control = (name: string) => ({
    type: 'void',
    'x-component': component + '.' + name,
  })
  const input = { type: 'string', 'x-component': 'Input' }
  const column = (properties: Record<string, ISchema>) => ({
    ...control('Column'),
    properties,
  })
  const buttons = {
    down: control('MoveDown'),
    remove: control('Remove'),
    copy: control('Copy'),
  }
  return new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          lines: {
            type: 'array',
            'x-component': component,
            items: {
              type: 'object',
              properties:
                component === 'ArrayTable'
                  ? {
                      left: column({ kind: input }),
                      right: column({ note: input }),
                      actions: column(buttons),
                    }
                  : { kind: input, note: input, ...buttons },
            },
            properties: { add: { ...control('Addition'), title: 'Add entry' } },
          },
        },
      },
    }),
  )
}

const rules: RuleDocument = {
  version: '1.0',
  rules: [
    {
      id: 'lock',
      name: 'Lock',
      when: { field: 'lines.*.kind', operator: 'eq', value: 'locked' },
      then: [{ action: 'setReadOnly', target: 'lines.*.note', value: true }],
      else: [{ action: 'setReadOnly', target: 'lines.*.note', value: false }],
    },
  ],
}

test.each(['ArrayCards', 'ArrayTable'])(
  '%s keeps rules on the right row through the designer, a variant archive and the standard preview',
  async (component) => {
    const tree = sample(component)
    const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
    expect(ruleFields(exported.schema).map((f) => f.path)).toEqual([
      'lines.*.kind',
      'lines.*.note',
    ])
    const model = useDocumentProject({
      extensionValidators: {
        rules: validateRuleDocument,
        ruleBindings: validateRuleBindings,
      },
      applyPreview: vi.fn(),
    })
    model.generate(tree)
    const paths = createProjectRules(model)
    paths.connect(tree)
    paths.apply(rules)
    expect(model.extensions.value.ruleBindings).toHaveLength(2)
    model.addVariant('Service', false)
    expect(
      model
        .reviewRename({ path: ['lines', null, 'kind'], key: 'status' })
        .confirm(),
    ).toBe(true)
    expect(
      model.reviewRename({ path: ['lines'], key: 'entries' }).confirm(),
    ).toBe(true)
    expect(paths.editorRules.value.rules[0].when).toMatchObject({
      field: 'entries.*.status',
    })
    expect(paths.toCanvas(paths.editorRules.value)).toEqual(rules)
    model.apply({
      ...parseFormDocuments(model.files.value),
      data: {
        entries: [
          { status: 'locked', note: 'A' },
          { status: 'open', note: 'B' },
        ],
      },
    })
    const archive = model.readArchive(model.exportArchive(tree.serialize()))
    paths.disconnect()
    const restored = new TreeNode(archive.canvas)
    model.importArchive(archive, restored)
    paths.connect(restored)
    const active = createFormDocument(archive.state.applied)
    const view = mount(PreviewWidget, {
      props: {
        tree: restored,
        document: active,
        rules: paths.previewRules.value,
      },
    })
    const inputs = () => view.findAll('input')
    const notes = () =>
      inputs()
        .filter((_, i) => i % 2 === 1)
        .map((x) => [x.element.value, x.element.readOnly])
    try {
      await nextTick()
      expect(notes()).toEqual([
        ['A', true],
        ['B', false],
      ])
      await view.get('[aria-label="Move down"]').trigger('click')
      expect(notes()).toEqual([
        ['B', false],
        ['A', true],
      ])
      await view.get('[aria-label="Duplicate"]').trigger('click')
      await inputs()[2].setValue('locked')
      expect(notes()).toEqual([
        ['B', false],
        ['B', true],
        ['A', true],
      ])
      await view.findAll('[aria-label="Remove"]')[1].trigger('click')
      expect(notes()).toEqual([
        ['B', false],
        ['A', true],
      ])
      await view
        .findAll('button')
        .find((b) => b.text() === 'Add entry')!
        .trigger('click')
      await inputs()[4].setValue('locked')
      expect(notes()).toEqual([
        ['B', false],
        ['A', true],
        ['', true],
      ])
      await inputs()[2].setValue('open')
      expect(notes()).toEqual([
        ['B', false],
        ['A', false],
        ['', true],
      ])
    } finally {
      view.unmount()
      active.dispose()
      paths.disconnect()
    }
  },
)

test('aggregates survive variant renames, project export and interactive duplicate removal', async () => {
  const tree = sample('ArrayTable')
  tree.append(
    new TreeNode({
      componentName: 'Field',
      props: {
        name: 'rowCount',
        type: 'number',
        'x-component': 'NumberPicker',
      },
    }),
  )
  const model = useDocumentProject({
    extensionValidators: {
      rules: validateRuleDocument,
      ruleBindings: validateRuleBindings,
    },
    applyPreview: vi.fn(),
  })
  model.generate(tree)
  const paths = createProjectRules(model)
  paths.connect(tree)
  const source = 'lines.*.kind'
  paths.apply({
    version: '1.0',
    rules: [
      {
        id: 'count',
        name: 'Count',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'rowCount',
            value: { aggregate: 'count', field: source },
          },
        ],
      },
      {
        ...rules.rules[0],
        when: {
          aggregate: 'isDuplicate',
          field: source,
          operator: 'eq',
          value: true,
        },
      },
    ],
  })
  model.addVariant('Service', false)
  model.reviewRename({ path: ['lines', null, 'kind'], key: 'sku' }).confirm()
  model.reviewRename({ path: ['lines'], key: 'items' }).confirm()
  model.apply({
    ...parseFormDocuments(model.files.value),
    data: {
      rowCount: 0,
      items: [
        { sku: 'X', note: 'A' },
        { sku: 'Y', note: 'B' },
      ],
    },
  })
  const archive = model.readArchive(model.exportArchive(tree.serialize()))
  paths.disconnect()
  const restored = new TreeNode(archive.canvas)
  model.importArchive(archive, restored)
  paths.connect(restored)
  const active = createFormDocument(archive.state.applied)
  expect(paths.previewRules.value.rules[0].then[0].value).toEqual({
    aggregate: 'count',
    field: 'items.*.sku',
  })
  const view = mount(PreviewWidget, {
    props: {
      tree: restored,
      document: active,
      rules: paths.previewRules.value,
    },
  })
  const notes = () =>
    view
      .findAll<HTMLInputElement>('tbody input')
      .filter((_, i) => i % 2 === 1)
      .map((f) => f.element.readOnly)
  try {
    await nextTick()
    expect(active.form.values.rowCount).toBe(2)
    expect(notes()).toEqual([false, false])
    await view.get('[aria-label="Duplicate"]').trigger('click')
    expect(active.form.values.rowCount).toBe(3)
    expect(view.findAll('input').pop()?.element.value).toBe('3')
    expect(notes()).toEqual([true, true, false])
    await view.findAll('[aria-label="Move down"]')[1].trigger('click')
    expect(notes()).toEqual([true, false, true])
    await view.get('tbody input').setValue('Z')
    expect(notes()).toEqual([false, false, false])
    await view.get('tbody input').setValue('X')
    expect(notes()).toEqual([true, false, true])
    await view.get('[aria-label="Remove"]').trigger('click')
    expect(notes()).toEqual([false, false])
    expect(active.form.values.rowCount).toBe(2)
  } finally {
    view.unmount()
    active.dispose()
    paths.disconnect()
  }
})

test.each([undefined, { decimals: 0, mode: 'halfEven' as const }])(
  'standard preview recalculates a row formula with rounding %j after archive import, variant rename and row moves',
  async (rounding) => {
    const number = { type: 'number', 'x-component': 'NumberPicker' }
    const tree = new TreeNode(
      transformToTreeNode({
        schema: {
          type: 'object',
          properties: {
            lines: {
              type: 'array',
              'x-component': 'ArrayCards',
              items: {
                type: 'object',
                properties: {
                  qty: number,
                  price: number,
                  amount: number,
                  move: { type: 'void', 'x-component': 'ArrayCards.MoveDown' },
                  remove: { type: 'void', 'x-component': 'ArrayCards.Remove' },
                },
              },
            },
          },
        },
      }),
    )
    const model = useDocumentProject({
      extensionValidators: {
        rules: validateRuleDocument,
        ruleBindings: validateRuleBindings,
      },
      applyPreview: vi.fn(),
    })
    model.generate(tree)
    const paths = createProjectRules(model)
    paths.connect(tree)
    paths.apply({
      version: '1.0',
      rules: [
        {
          id: 'amount',
          name: 'Amount',
          when: { always: true },
          then: [
            {
              action: 'setValue',
              target: 'lines.*.amount',
              value: {
                formula: 'multiply',
                ...(rounding ? { rounding } : {}),
                left: { field: 'lines.*.qty' },
                right: { field: 'lines.*.price' },
              },
            },
          ],
        },
      ],
    })
    model.addVariant('Sales', false)
    model
      .reviewRename({ path: ['lines', null, 'price'], key: 'unitPrice' })
      .confirm()
    model.apply({
      ...parseFormDocuments(model.files.value),
      data: {
        lines: [
          { qty: 2, unitPrice: 3 },
          { qty: rounding ? 8 : 4, unitPrice: rounding ? 1.5 : 5 },
        ],
      },
    })
    const archive = model.readArchive(model.exportArchive(tree.serialize()))
    paths.disconnect()
    const restored = new TreeNode(archive.canvas)
    model.importArchive(archive, restored)
    paths.connect(restored)
    const active = createFormDocument(archive.state.applied)
    const view = mount(PreviewWidget, {
      props: {
        tree: restored,
        document: active,
        rules: paths.previewRules.value,
      },
    })
    const values = () =>
      view.findAll('input').map((i) => Number(i.element.value))
    try {
      await nextTick()
      const second = rounding ? [8, 1.5, 12] : [4, 5, 20]
      expect(values()).toEqual([2, 3, 6, ...second])
      await view.get('[aria-label="Move down"]').trigger('click')
      expect(values()).toEqual([...second, 2, 3, 6])
      await view.get('input').setValue('7')
      await view.get('input').trigger('blur')
      await nextTick()
      expect(values()).toEqual(
        rounding ? [7, 1.5, 10, 2, 3, 6] : [7, 5, 35, 2, 3, 6],
      )
      await view.get('[aria-label="Remove"]').trigger('click')
      expect(values()).toEqual([2, 3, 6])
    } finally {
      view.unmount()
      active.dispose()
      paths.disconnect()
    }
  },
)

test('formatted preview uses raw rates and amounts in row formulas and sums', async () => {
  const picker = (format: string, footerAggregate?: string): ISchema => ({
    type: 'number',
    'x-component': 'NumberPicker',
    'x-component-props': {
      format,
      precision: 2,
      locale: 'fr-FR',
      footerAggregate,
    },
  })
  const tree = new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          lines: {
            type: 'array',
            'x-component': 'ArrayCards',
            items: {
              type: 'object',
              properties: {
                rate: picker('percent'),
                amount: picker('currency', 'sum'),
              },
            },
          },
          total: picker('currency'),
        },
      },
    }),
  )
  const model = useDocumentProject({ applyPreview: vi.fn() })
  model.generate(tree)
  const active = createFormDocument({
    ...parseFormDocuments(model.files.value),
    data: { lines: [{ rate: 0.1005 }, { rate: 0.1005 }] },
  })
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'row',
        name: 'Amount',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'lines.*.amount',
            value: {
              formula: 'multiply',
              left: { field: 'lines.*.rate' },
              right: 10,
              rounding: { decimals: 3 },
            },
          },
        ],
      },
      {
        id: 'sum',
        name: 'Total',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'total',
            value: {
              aggregate: 'sum',
              field: 'lines.*.amount',
              rounding: { decimals: 2 },
            },
          },
        ],
      },
    ],
  }
  const view = mount(PreviewWidget, {
    props: { tree, document: active, rules },
  })
  try {
    await nextTick()
    expect(view.findAll('input').map((i) => i.element.value)).toEqual([
      '10,05 %',
      '1,01 €',
      '10,05 %',
      '1,01 €',
      '2,01 €',
    ])
    const amount = view.findAll('input')[1]
    await amount.trigger('focus')
    await amount.trigger('blur')
    expect(active.form.values.lines[0].amount).toBe(1.005)
    expect(active.form.values.total).toBe(2.01)
    expect(view.get('footer').text()).toContain('2,01 €')
    const rate = view.get('input')
    await rate.trigger('focus')
    await rate.setValue('15,25')
    await rate.trigger('blur')
    expect(active.form.values.lines[0].rate).toBe(0.1525)
    expect(active.form.values.total).toBe(2.53)
    expect(view.get('footer').text()).toContain('2,53 €')
  } finally {
    view.unmount()
    active.dispose()
  }
})

test('filtered subtotals follow field IDs through a variant rename and project import', async () => {
  const tree = new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          balance: { type: 'number', 'x-component': 'NumberPicker' },
          displayedBalance: { type: 'number', 'x-component': 'NumberPicker' },
          adjustment: { type: 'number', 'x-component': 'NumberPicker' },
          correction: { type: 'number', 'x-component': 'NumberPicker' },
          groupedTotal: { type: 'number', 'x-component': 'NumberPicker' },
          lines: {
            type: 'array',
            'x-component': 'ArrayCards',
            items: {
              type: 'object',
              properties: {
                category: { type: 'string', 'x-component': 'Input' },
                amount: {
                  type: 'number',
                  'x-component': 'NumberPicker',
                  'x-component-props': {
                    format: 'currency',
                    locale: 'en-US',
                    currency: 'USD',
                    footerAggregate: 'sum',
                  },
                },
              },
            },
          },
        },
      },
    }),
  )
  const lines = tree.children.find((c) => c.props.name === 'lines')!
  lines.props['x-component-props'] = {
    footerGroupBy: lines.children[0].children[0].id,
    footerShowAdjustment: true,
    footerFilter: {
      mode: 'all',
      conditions: [
        { field: lines.children[0].children[1].id, operator: 'gt', value: 0 },
      ],
    },
  }
  const amount = lines.children[0].children[1]
  amount.props['x-component-props'].footerTotalFilter = {
    mode: 'all',
    conditions: [{ field: amount.id, operator: 'gte', value: 4 }],
  }
  amount.props['x-component-props'].footerSubtotalFilter = {
    mode: 'all',
    conditions: [{ field: amount.id, operator: 'gt', value: 2 }],
  }
  amount.props['x-component-props'].footerCalculations = [
    ...['Retail', 'Trade'].map((group) => ({
      id: 'target' + group,
      showAdjustment: group === 'Trade',
      label: 'Target ' + group,
      aggregate: 'sum',
      totalFormat: { precision: 0 },
      subtotalFormat: { precision: 0 },
      roundingDistribution: { method: 'designated', group },
    })),
    {
      id: 'grouped',
      label: 'Grouped',
      aggregate: 'sum',
      totalSource: 'roundedSubtotals',
      subtotalFormat: { precision: 0, roundingMode: 'halfUp' },
    },
    {
      id: 'large',
      aggregate: 'sum',
      label: 'Large',
      totalFormat: {
        format: 'decimal',
        precision: 0,
        roundingMode: 'floor',
        roundingStage: 'row',
      },
      scope: 'total',
      filter: amount.props['x-component-props'].footerTotalFilter,
    },
    {
      id: 'eligible',
      aggregate: 'sum',
      label: 'Eligible',
      subtotalFormat: {
        format: 'percent',
        precision: 1,
        roundingMode: 'ceil',
        roundingStage: 'row',
      },
      scope: 'subtotal',
      filter: amount.props['x-component-props'].footerSubtotalFilter,
    },
  ]
  const model = useDocumentProject({
    applyPreview: vi.fn(),
    extensionValidators: {
      rules: validateRuleDocument,
      ruleBindings: validateRuleBindings,
    },
  })
  model.generate(tree)
  expect(
    ruleFields(transformToSchema(tree).schema).find(
      (f) => f.path === 'lines.*.amount',
    )?.footer,
  ).toMatchObject({
    aggregate: 'sum',
    groupBy: 'lines.*.category',
    totalFilter: {
      conditions: [{ field: 'amount', operator: 'gte', value: 4 }],
    },
    subtotalFilter: {
      conditions: [{ field: 'amount', operator: 'gt', value: 2 }],
    },
    filter: {
      mode: 'all',
      conditions: [{ field: 'amount', operator: 'gt', value: 0 }],
    },
  })
  const paths = createProjectRules(model)
  paths.connect(tree)
  const field = 'lines.*.amount'
  const retail = {
    field,
    aggregate: 'footerSubtotal',
    group: 'Retail',
    footerValue: 'adjusted',
  } as const
  paths.apply({
    version: '1.0',
    rules: [
      {
        name: 'Balance',
        id: 'balance',
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'correction',
            value: {
              ...retail,
              footerId: 'targetRetail',
              footerValue: 'adjustment',
            },
          },
          {
            action: 'setValue',
            target: 'adjustment',
            value: {
              formula: 'subtract',
              left: { ...retail, footerId: 'targetRetail' },
              right: { ...retail, footerId: 'targetTrade' },
            },
          },
          {
            action: 'setValue',
            target: 'groupedTotal',
            value: {
              field,
              aggregate: 'footerTotal',
              footerId: 'grouped',
              footerValue: 'rounded',
            },
          },
          {
            action: 'setValue',
            target: 'balance',
            value: {
              formula: 'subtract',
              left: { field, aggregate: 'footerTotal', footerId: 'large' },
              right: {
                field,
                aggregate: 'footerSubtotal',
                footerId: 'eligible',
                group: 'Retail',
              },
            },
          },
          {
            action: 'setValue',
            target: 'displayedBalance',
            value: {
              formula: 'subtract',
              left: {
                field,
                aggregate: 'footerTotal',
                footerId: 'large',
                footerValue: 'rounded',
              },
              right: {
                field,
                aggregate: 'footerSubtotal',
                footerId: 'eligible',
                footerValue: 'rounded',
                group: 'Retail',
              },
              rounding: { decimals: 3 },
            },
          },
        ],
      },
      {
        name: 'Limit',
        id: 'limit',
        when: {
          field,
          aggregate: 'footerSubtotal',
          footerId: 'eligible',
          operator: 'gte',
          footerValue: 'rounded',
          value: 4,
        },
        then: [{ action: 'setReadOnly', target: field, value: true }],
        else: [{ action: 'setReadOnly', target: field, value: false }],
      },
    ],
  })
  model.addVariant('Sales', false)
  model.reviewRename({ path: ['lines', null, 'amount'], key: 'cost' }).confirm()
  model
    .reviewRename({ path: ['lines', null, 'category'], key: 'group' })
    .confirm()
  model.apply({
    ...parseFormDocuments(model.files.value),
    data: {
      lines: [
        { group: 'Retail', cost: 3 },
        { group: 'Trade', cost: 5 },
        { group: 'Trade', cost: -8 },
      ],
    },
  })
  const archive = model.readArchive(model.exportArchive(tree.serialize()))
  paths.disconnect()
  const restored = new TreeNode(archive.canvas)
  model.importArchive(archive, restored)
  paths.connect(restored)
  const active = createFormDocument(archive.state.applied)
  const view = mount(PreviewWidget, {
    props: {
      tree: restored,
      document: active,
      rules: paths.previewRules.value,
    },
  })
  try {
    await nextTick()
    const rows = view.findAll('footer > div')
    expect(rows).toHaveLength(3)
    expect(rows[0].text()).toContain('Retail')
    expect(rows[1].text()).toContain('Trade')
    expect(rows[2].text()).toContain('Large5')
    expect(rows[0].text()).toContain('Eligible300.0%')
    expect(active.form.values.balance).toBe(2)
    expect(active.form.query('lines.0.cost').take().readOnly).toBe(false)
    expect(active.form.query('lines.1.cost').take().readOnly).toBe(true)
    active.form.setValuesIn('lines.1.cost', 5.75)
    await nextTick()
    expect(view.get('footer').text()).toContain('Large5')
    expect(active.form.values.balance).toBe(2.75)
    expect(active.form.values.groupedTotal).toBe(9)
    expect(view.get('footer').text()).toContain('Grouped$9.00')
    expect(active.form.values.displayedBalance).toBe(2)
    active.form.setValuesIn('lines.2.cost', 6.75)
    await nextTick()
    expect(view.get('footer').text()).toContain('Large11')
    expect(active.form.values.balance).toBe(9.5)
    expect(active.form.values.groupedTotal).toBe(16)
    expect(active.form.values.displayedBalance).toBe(8)
    active.form.setValuesIn('lines.0.cost', 3.4)
    active.form.setValuesIn('lines.1.cost', 5.4)
    active.form.setValuesIn('lines.2.cost', -8)
    await nextTick()
    expect(active.form.values.groupedTotal).toBe(8)
    expect(active.form.values.adjustment).toBe(1)
    expect(active.form.values.correction).toBe(1)
    const retailFooter = view.findAll('footer > div')[0].text()
    expect(retailFooter).toContain('Target Retail$4')
    expect(retailFooter).not.toContain('Target Retail$4(')
    expect(retailFooter).toContain('Target Trade$3($0)')
    expect(view.get('footer').text()).toContain('Grouped$8.00')
    active.form.setValuesIn('lines.1.cost', 5.75)
    active.form.setValuesIn('lines.0.cost', 3.9991)
    await nextTick()
    expect(view.get('footer').text()).toContain('Eligible400.0%')
    expect(active.form.values.displayedBalance).toBe(1)
    expect(active.form.values.correction).toBe(0)
    expect(view.findAll('footer > div')[0].text()).toContain(
      'Target Trade$4($0)',
    )
    expect(active.form.query('lines.0.cost').take().readOnly).toBe(true)
    active.form.setValuesIn('lines.0.cost', 3)
    active.form.setValuesIn('lines.1.cost', 5)
    active.form.setValuesIn('lines.2.cost', 6)
    await nextTick()
    expect(active.form.values.balance).toBe(8)
    expect(view.get('footer').text()).toContain('$11.00')
    active.form.setValuesIn('lines.2.cost', -8)
    active.form.setValuesIn('lines.1.group', 'Retail')
    await nextTick()
    expect(active.form.values.balance).toBe(-3)
    active.form.setValuesIn('lines.0.cost', 3.0001)
    active.form.setValuesIn('lines.1.cost', 5.0001)
    await nextTick()
    expect(view.get('footer').text()).toContain('Eligible800.2%')
    expect(active.form.values.displayedBalance).toBe(-3.002)
    expect(active.form.query('lines.0.cost').take().readOnly).toBe(true)
    expect(view.findAll('footer > div')).toHaveLength(2)
  } finally {
    view.unmount()
    active.dispose()
    paths.disconnect()
  }
})

test.each(['ArrayCards', 'ArrayTable'])(
  '%s debugger follows row moves and resets without editing canvas defaults',
  async (component) => {
    const tree = sample(component)
    const initial = [
      { kind: 'locked', note: 'A' },
      { kind: 'open', note: 'B' },
    ]
    tree.children[0].props.default = structuredClone(initial)
    const view = mount(RulesWidget, {
      props: { modelValue: rules, getTree: () => tree },
    })
    view.get('dialog').element.showModal = vi.fn()
    const click = (label: string) =>
      view
        .findAll('button')
        .find((b) => b.text().includes(label))!
        .trigger('click')
    const active = () =>
      view.get('.fv-trace [data-status="matched"] summary').text()
    try {
      await click('Rules')
      await click('Test')
      await nextTick()
      expect(active()).toContain('lines.0')
      await view.get('[aria-label="Move down"]').trigger('click')
      expect(active()).toContain('lines.1')
      await view.findAll('[aria-label="Remove"]')[1].trigger('click')
      await nextTick()
      expect(view.findAll('.fv-trace details')).toHaveLength(1)
      expect(view.find('.fv-trace [data-status="matched"]').exists()).toBe(
        false,
      )
      expect(tree.children[0].props.default).toEqual(initial)
      await click('Reset simulation')
      await nextTick()
      expect(active()).toContain('lines.0')
      expect(view.findAll('.fv-trace details')).toHaveLength(2)
      expect(view.findAll('input').map((input) => input.element.value)).toEqual(
        ['locked', 'A', 'open', 'B'],
      )
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s replays saved inputs in independent forms',
  async (component) => {
    const tree = sample(component)
    const scenarios = [true, false].map((locked) => ({
      name: String(locked),
      input: {
        lines: [{ kind: locked ? 'locked' : 'open' }, { kind: 'locked' }],
      },
      expected: {
        'lines.0.note': { readOnly: locked },
        'lines.1.note': { readOnly: true },
      },
    }))
    const results = await replayScenarios(
      scenarios,
      { tree, rules, trusted: false },
      new AbortController().signal,
    )
    expect(results.map((r) => r.differences)).toEqual([[], []])
    expect(results.every((r) => r.passed)).toBe(true)
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s records and replays a row interaction sequence',
  async (component) => {
    const tree = sample(component)
    const view = mount(RulesWidget, {
      props: { modelValue: rules, getTree: () => tree },
    })
    view.get('dialog').element.showModal = vi.fn()
    const click = (label: string) =>
      view
        .findAll('button')
        .find((b) => b.text().startsWith(label))!
        .trigger('click')
    const panel = () => view.get('.fv-scenarios')
    try {
      await click('Rules')
      await click('Test')
      await click('Record sequence')
      await click('Add entry')
      await nextTick()
      await view.get('.fv-simulation input').trigger('focus')
      await view.get('.fv-simulation input').setValue('locked')
      await click('Add entry')
      await nextTick()
      await view.get('[aria-label="Move down"]').trigger('click')
      await nextTick()
      await view.findAll('.fv-simulation input')[2].trigger('blur')
      await view.findAll('[aria-label="Remove"]')[1].trigger('click')
      await nextTick()
      await click('Stop recording')
      await panel().get('input').setValue('Rows')
      await click('Save scenario')
      await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
      await click('Apply')
      expect(view.emitted('update:modelValue')![0][1]).toMatchObject([
        {
          steps: [
            {
              interaction: { action: 'insert', index: 0 },
              expected: { lines: { length: 1 } },
            },
            {
              interaction: { action: 'focus', path: 'lines.0.kind' },
              expected: { 'lines.0.kind': { active: true } },
            },
            {
              interaction: { action: 'input', path: 'lines.0.kind' },
              expected: { 'lines.0.note': { readOnly: true } },
            },
            { interaction: { action: 'insert', index: 1 } },
            {
              interaction: { action: 'move', index: 0, to: 1 },
              expected: {
                'lines.1.note': { readOnly: true },
                'lines.1.kind': { active: true },
              },
            },
            {
              interaction: { action: 'blur', path: 'lines.1.kind' },
              expected: { 'lines.1.kind': { active: false } },
            },
            {
              interaction: { action: 'remove', index: 1 },
              expected: {
                lines: { length: 1 },
                'lines.0.note': { readOnly: false },
              },
            },
          ],
        },
      ])
    } finally {
      view.unmount()
    }
  },
)
