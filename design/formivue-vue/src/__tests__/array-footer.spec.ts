import { previewFooter } from '../common/array-footer'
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
import { Materials, getArrayFooters } from '@formivue-design/formivue-runtime'
import {
  Form,
  Field,
  NumberPicker,
  ArrayTable,
  ArrayCards,
  Input,
} from '../index'

const picker = (footerAggregate: string, format = 'currency'): ISchema => ({
  type: 'number',
  'x-component': 'NumberPicker',
  'x-component-props': {
    format,
    locale: 'fr-FR',
    precision: 2,
    footerAggregate,
    ...(footerAggregate === 'sum' ? { footerLabel: 'HT' } : {}),
  },
})

function template(component: string) {
  const fields: Record<string, ISchema> = {
    category: {
      type: 'string',
      'x-component': 'Input',
      'x-designable-id': 'category-id',
    } as ISchema,
    amount: picker('sum'),
    rate: picker('average', 'percent'),
    rows: picker('count'),
  }
  const properties =
    component === 'ArrayCards'
      ? fields
      : Object.fromEntries(
          Object.entries(fields).map(([name, node]) => [
            name + 'Column',
            {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              properties: { [name]: node },
            },
          ]),
        )
  return new TreeNode(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          lines: {
            type: 'array',
            'x-component': component,
            'x-component-props': { footerGroupBy: 'category-id' },
            items: { type: 'object', properties },
          },
        },
      },
    }),
  )
}
const data = [
  { category: 'A', amount: 1.005, rate: 0.1 },
  { category: 'B', amount: 1000, rate: 0.2 },
  { category: 'A', amount: 1.005, rate: 0.3 },
]
test.each(['ArrayCards', 'ArrayTable'])(
  '%s renders live group and grand totals after JSON export',
  async (component) => {
    const tree = template(component)
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm({ values: { lines: structuredClone(data) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view.findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
    const array = () =>
      form.query('lines').take() as import('@formivue/core').ArrayField
    try {
      await nextTick()
      expect(rows()).toHaveLength(3)
      expect(rows()[0].text()).toContain('Subtotal · A')
      expect(rows()[0].text()).toContain('2,01 €')
      expect(rows()[0].text()).toContain('20,00 %')
      expect(rows()[2].text()).toContain('1 002,01 €')
      expect(rows()[2].text()).toContain('HT')
      expect(rows()[2].text()).toMatch(/Row count3$/)
      if (component === 'ArrayTable')
        expect(rows()[2].findAll('td')[0].text()).toContain('1 002,01 €')
      expect(await form.submit()).toEqual({ lines: data })
      await array().move(1, 0)
      await nextTick()
      expect(rows()[0].text()).toContain('Subtotal · B')
      form.setValuesIn('lines.0.category', 'A')
      await nextTick()
      expect(rows()).toHaveLength(2)
      form.setValuesIn('lines.0.amount', 10)
      await nextTick()
      expect(rows()[0].text()).toContain('12,01 €')
      await array().remove(0)
      await array().push({ amount: 5 })
      await nextTick()
      expect(rows()[1].text()).toContain('Unassigned')
      expect(rows()[2].text()).toContain('7,01 €')
      form.setValuesIn('lines.2.category', 'A')
      await nextTick()
      expect(rows()).toHaveLength(2)
      form.setPattern('readPretty')
      await nextTick()
      expect(rows()[1].text()).toContain('7,01 €')
      array().spliceValue(0, 3)
      await nextTick()
      expect(rows()).toHaveLength(1)
      expect(rows()[0].text()).toContain('0,00 €')
      expect(rows()[0].text()).toContain('—')
    } finally {
      view.unmount()
    }
  },
)
test.each(['ArrayCards', 'ArrayTable'])(
  '%s canvas previews the configured footer',
  async (component) => {
    const engine = createDesigner({ rootComponentName: 'Form' })
    const { tree } = engine.workbench.ensureWorkspace({
      id: 'amounts',
    }).operation
    const node = template(component).children[0]
    node.props.default = structuredClone(data)
    node.props['x-component-props'].footerFilter = {
      mode: 'any',
      conditions: [{ field: 'category-id', operator: 'eq', value: 'A' }],
    }
    const column = node.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    amount.props['x-component-props'].footerTotalFilter = {
      mode: 'all',
      conditions: [{ field: 'category-id', operator: 'eq', value: 'B' }],
    }
    amount.props['x-component-props'].footerCalculations = [
      { id: 'selected', aggregate: 'count', label: 'Selected' },
      {
        id: 'groups',
        aggregate: 'sum',
        label: 'Groups',
        totalSource: 'roundedSubtotals',
        subtotalFormat: { precision: 0 },
      },
      {
        id: 'row',
        aggregate: 'sum',
        label: 'Per row',
        totalFormat: { roundingStage: 'row' },
      },
      {
        id: 'average',
        aggregate: 'average',
        label: 'Mean',
        totalFormat: {
          format: 'currency',
          currency: 'USD',
          locale: 'en-US',
          precision: 2,
          roundingMode: 'halfEven',
        },
        subtotalFormat: {
          format: 'decimal',
          precision: 2,
          roundingMode: 'halfUp',
        },
      },
    ]
    tree.append(node)
    const view = mount(() =>
      h(Designer, { engine }, () =>
        h(Workspace, { id: 'amounts' }, () =>
          h(ComponentTreeWidget, {
            components: {
              Form,
              Field,
              NumberPicker,
              ArrayCards,
              ArrayTable,
              Input,
            },
          }),
        ),
      ),
    )
    try {
      await nextTick()
      expect(
        view.get(component === 'ArrayTable' ? 'tfoot' : 'footer').text(),
      ).toContain('2,01 €')
      expect(
        view.get(component === 'ArrayTable' ? 'tfoot' : 'footer').text(),
      ).not.toContain('Subtotal · B')
      expect(
        view.get(component === 'ArrayTable' ? 'tfoot' : 'footer').text(),
      ).toContain('Selected2')
      const footer = view.get(component === 'ArrayTable' ? 'tfoot' : 'footer')
      expect(footer.text()).toContain('Per row2,02 €')
      expect(footer.text()).toContain('Groups2,00 €')
      expect(footer.text()).toContain('Mean$1.00')
      expect(footer.text()).toContain('Mean1,01')
      expect(
        view.get(component === 'ArrayTable' ? 'tfoot' : 'footer').text(),
      ).toContain('1 000,00 €')
      node.props['x-component-props'].footerDistributeRounding = true
      await nextTick()
      expect(footer.text().split('Per row2,02 €')).toHaveLength(3)
      expect(footer.text()).toContain('HT2,01 €')
      const corrections = () =>
        footer.findAll('[data-slot="footer-adjustment"]')
      expect(corrections()).toHaveLength(0)
      node.props['x-component-props'].footerShowAdjustment = true
      await nextTick()
      expect(corrections().map((el) => el.text())).toEqual([
        '(0 €)',
        '(+0,01 €)',
      ])
      expect(corrections()[1].attributes('title')).toBe('Rounding adjustment')
      const calculations = amount.props['x-component-props'].footerCalculations
      calculations[1].showAdjustment = false
      calculations[2].showAdjustment = true
      await nextTick()
      expect(corrections().map((el) => el.text())).toEqual(['(+0,01 €)'])
      node.props['x-component-props'].footerShowAdjustment = false
      await nextTick()
      expect(corrections().map((el) => el.text())).toEqual(['(+0,01 €)'])
      delete calculations[2].showAdjustment
      await nextTick()
      expect(corrections()).toHaveLength(0)
    } finally {
      view.unmount()
      engine.unmount()
    }
  },
)

test('nested lists keep separate extrema through layout containers and parent moves', async () => {
  const schema: ISchema = {
    type: 'object',
    properties: {
      orders: {
        type: 'array',
        'x-component': 'ArrayCards',
        items: {
          type: 'object',
          properties: {
            lines: {
              type: 'array',
              'x-component': 'ArrayCards',
              'x-component-props': {
                footerFilter: {
                  mode: 'all',
                  conditions: [
                    { field: 'prices.high', operator: 'lte', value: 50 },
                  ],
                },
              },
              items: {
                type: 'object',
                properties: {
                  panel: {
                    type: 'void',
                    'x-component': 'Card',
                    properties: {
                      prices: {
                        type: 'object',
                        properties: { low: picker('min'), high: picker('max') },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  }
  const form = createForm({
    values: {
      orders: [
        {
          lines: [
            { prices: { low: 1.55, high: 4 } },
            { prices: { low: 0, high: 10 } },
            { prices: { low: -10, high: 51 } },
          ],
        },
        { lines: [{ prices: { low: -5, high: 3 } }] },
      ],
    },
  })
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(() =>
    h(FormProvider, { form }, () => h(SchemaField, { schema })),
  )
  const footers = () => view.findAll('footer').map((footer) => footer.text())
  try {
    await nextTick()
    expect(footers()).toHaveLength(2)
    expect(footers()[0]).toContain('0,00 €')
    expect(footers()[0]).toContain('10,00 €')
    expect(footers()[1]).toContain('-5,00 €')
    const orders = form
      .query('orders')
      .take() as import('@formivue/core').ArrayField
    await orders.move(1, 0)
    form.setValuesIn('orders.0.lines.0.prices.high', 45)
    await nextTick()
    expect(footers()[0]).toContain('45,00 €')
    expect(footers()[1]).toContain('10,00 €')
  } finally {
    view.unmount()
  }
})

test.each(['ArrayCards', 'ArrayTable'])(
  '%s filters summaries without filtering the submitted records',
  async (component) => {
    const tree = template(component)
    tree.children[0].props['x-component-props'].footerFilter = {
      mode: 'all',
      conditions: [
        { field: 'category-id', operator: 'eq', value: 'A' },
        { field: 'rate', operator: 'gte', value: 0.2 },
      ],
    }
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm({ values: { lines: structuredClone(data) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view.findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
    try {
      await nextTick()
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      expect(rows()).toHaveLength(2)
      expect(rows()[0].text()).toContain('30,00 %')
      expect(rows()[1].text()).toMatch(/Row count1$/)
      expect(await form.submit()).toEqual({ lines: data })
      await lines.move(2, 0)
      await lines.push({ category: 'A', amount: 3, rate: 0.5 })
      await nextTick()
      expect(rows()[1].text()).toContain('40,00 %')
      await lines.remove(0)
      await nextTick()
      expect(rows()[1].text()).toContain('3,00 €')
      form.setValuesIn('lines.2.rate', 0)
      await nextTick()
      expect(rows()).toHaveLength(1)
      expect(rows()[0].text()).toContain('0,00 €')
      expect(rows()[0].text()).toMatch(/Row count0$/)
    } finally {
      view.unmount()
    }
  },
)

test('a deleted filter field cannot include rows even with a negative operator', async () => {
  const tree = template('ArrayTable')
  tree.children[0].props['x-component-props'].footerFilter = {
    mode: 'all',
    conditions: [{ field: 'missing-id', operator: 'neq', value: 'cancelled' }],
  }
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
  const form = createForm({ values: { lines: structuredClone(data) } })
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(() =>
    h(FormProvider, { form }, () => h(SchemaField, { schema })),
  )
  try {
    await nextTick()
    expect(view.findAll('tfoot tr')).toHaveLength(1)
    expect(view.get('tfoot').text()).toMatch(/Row count0$/)
  } finally {
    view.unmount()
  }
})

test.each(['ArrayCards', 'ArrayTable'])(
  '%s keeps independent metrics aligned across groups and row mutations',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    const fields = list.children[0].children.map((child) =>
      component === 'ArrayTable' ? child.children[0] : child,
    )
    const props = (key: string) =>
      fields.find((f) => f.props.name === key)!.props['x-component-props']
    const category = (value: string) => ({
      mode: 'all',
      conditions: [{ field: 'category-id', operator: 'eq', value }],
    })
    list.props['x-component-props'].footerFilter = category('A')
    props('amount').footerTotalFilter = category('B')
    props('amount').footerSubtotalFilter = category('A')
    props('rate').footerSubtotalFilter = category('B')
    props('rows').footerTotalFilter = { mode: 'all', conditions: [] }
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm({ values: { lines: structuredClone(data) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view
        .findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        .map((row) => row.text())
    try {
      await nextTick()
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      expect(rows()).toHaveLength(3)
      expect(rows()[0]).toMatch(/Subtotal · A.*2,01\u00a0€.*—.*Row count2/)
      expect(rows()[1]).toMatch(
        /Subtotal · B.*0,00\u00a0€.*20,00\u00a0%.*Row count0/,
      )
      expect(rows()[2]).toMatch(
        /1\u202f000,00\u00a0€.*20,00\u00a0%.*Row count3/,
      )
      expect(await form.submit()).toEqual({ lines: data })
      await lines.move(1, 0)
      await nextTick()
      expect(rows()[0]).toContain('Subtotal · B')
      await lines.remove(0)
      await lines.push({ category: 'C', amount: 10, rate: 0.6 })
      await nextTick()
      expect(rows()).toHaveLength(2)
      expect(rows()[1]).toMatch(/0,00\u00a0€.*Row count3/)
      form.setValuesIn('lines.2.category', 'B')
      await nextTick()
      expect(rows()[1]).toContain('60,00 %')
      expect(rows()[2]).toMatch(/10,00\u00a0€.*20,00\u00a0%.*Row count3/)
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s renders several named calculations for one field after export',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    const column = list.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    const filter = (value: string) => ({
      mode: 'all',
      conditions: [{ field: 'category-id', operator: 'eq', value }],
    })
    amount.props['x-component-props'].footerCalculations = [
      {
        id: 'a',
        label: 'A only',
        aggregate: 'sum',
        scope: 'total',
        filter: filter('A'),
      },
      {
        id: 'b',
        label: 'B only',
        aggregate: 'sum',
        scope: 'total',
        filter: filter('B'),
      },
      {
        id: 'rows',
        label: 'Matches',
        aggregate: 'count',
        scope: 'subtotal',
        filter: filter('B'),
      },
      { id: 'top', label: 'Highest', aggregate: 'max' },
    ]
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm({ values: { lines: structuredClone(data) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view
        .findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        .map((row) => row.text())
    try {
      await nextTick()
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      expect(rows()[0]).toContain('Matches0')
      expect(rows()[1]).toContain('Matches1')
      expect(rows()[1]).not.toContain('B only')
      expect(rows()[2]).not.toContain('Matches')
      expect(rows()[2]).toContain('HT1 002,01 €')
      expect(rows()[2]).toContain('A only2,01 €')
      expect(rows()[2]).toContain('B only1 000,00 €')
      expect(rows()[2]).toContain('Highest1 000,00 €')
      expect(await form.submit()).toEqual({ lines: data })
      await lines.move(1, 0)
      await nextTick()
      expect(rows()[0]).toContain('Matches1')
      await lines.remove(0)
      await lines.push({ category: 'B', amount: 4 })
      await nextTick()
      expect(rows()[2]).toContain('B only4,00 €')
      expect(rows()[2]).toContain('Highest4,00 €')
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s keeps display formats and rounding independent of the source and other summaries',
  async (component) => {
    const tree = template(component)
    const column = tree.children[0].children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    Object.assign(amount.props['x-component-props'], {
      footerTotalFormat: {
        format: 'decimal',
        precision: 0,
        roundingMode: 'ceil',
        useGrouping: false,
      },
      footerSubtotalFormat: {
        format: 'currency',
        locale: 'en-US',
        currency: 'USD',
        precision: 2,
        roundingMode: 'halfEven',
      },
      footerCalculations: [
        {
          id: 'avg',
          label: 'Mean',
          aggregate: 'average',
          totalFormat: {
            format: 'currency',
            locale: 'en-US',
            currency: 'GBP',
            precision: 1,
            roundingMode: 'floor',
          },
          subtotalFormat: {
            format: 'percent',
            precision: 1,
            roundingMode: 'halfUp',
          },
        },
        {
          id: 'peak',
          label: 'Peak',
          aggregate: 'max',
          totalFormat: { precision: 3, roundingMode: 'trunc' },
        },
      ],
    })
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const lines = [
      { category: 'A', amount: 0.125 },
      { category: 'B', amount: 1000.005 },
    ]
    const form = createForm({ values: { lines: structuredClone(lines) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view
        .findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        .map((row) => row.text())
    try {
      await nextTick()
      expect(rows()[0]).toContain('HT$0.12')
      expect(rows()[0]).toContain('Mean12,5 %')
      expect(rows()[1]).toContain('HT$1,000.00')
      expect(rows()[2]).toContain('HT1001')
      expect(rows()[2]).toContain('Mean£500.0')
      expect(rows()[2]).toContain('Peak1 000,005 €')
      expect(await form.submit()).toEqual({ lines })
      const array = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      await array.move(1, 0)
      await nextTick()
      expect(rows()[1]).toContain('HT$0.12')
      await array.remove(0)
      await array.push({ category: 'A', amount: 0.126 })
      await nextTick()
      expect(rows()[0]).toContain('Mean12,6 %')
      expect(rows()[1]).toContain('Mean£0.1')
      form.setPattern('readPretty')
      await nextTick()
      expect(rows()[1]).toContain('Peak0,126 €')
    } finally {
      view.unmount()
    }
  },
)

test('projects effective precision for inherited currency, percentage and count footers', () => {
  const tree = template('ArrayCards')
  const amount =
    tree.children[0].children[0].children[1].props['x-component-props']
  delete amount.precision
  amount.currency = 'JPY'
  amount.footerSubtotalFormat = {
    format: 'percent',
    precision: 1,
    roundingMode: 'ceil',
  }
  amount.footerCalculations = [
    {
      id: 'precise',
      aggregate: 'average',
      totalFormat: {
        format: 'percent',
        precision: 18,
        roundingMode: 'halfEven',
      },
    },
  ]
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
  const definitions = getArrayFooters(schema)
  expect(
    definitions.find((f) => f.field === 'lines.*.amount' && !f.footerId),
  ).toMatchObject({
    totalRounding: { decimals: 0, mode: 'halfUp' },
    subtotalRounding: { decimals: 3, mode: 'ceil' },
  })
  expect(
    definitions.find((f) => f.footerId === 'precise')?.totalRounding,
  ).toMatchObject({ decimals: 20, mode: 'halfEven' })
  expect(
    definitions.find((f) => f.field === 'lines.*.rate')?.totalRounding.decimals,
  ).toBe(4)
  expect(
    definitions.find((f) => f.field === 'lines.*.rows')?.totalRounding.decimals,
  ).toBe(0)
})

test.each(['ArrayCards', 'ArrayTable'])(
  '%s applies each rounding stage independently after filtering and JSON export',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    const column = list.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    list.props['x-component-props'].footerFilter = {
      mode: 'all',
      conditions: [{ field: 'category-id', operator: 'eq', value: 'A' }],
    }
    Object.assign(amount.props['x-component-props'], {
      footerTotalFormat: { roundingStage: 'row' },
      footerSubtotalFormat: { roundingStage: 'final' },
      footerCalculations: [
        {
          id: 'alt',
          label: 'Alt',
          aggregate: 'sum',
          totalFormat: { roundingStage: 'final' },
          subtotalFormat: { roundingStage: 'row' },
        },
      ],
    })
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const form = createForm({ values: { lines: structuredClone(data) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view
        .findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        .map((row) => row.text())
    try {
      await nextTick()
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      expect(rows()).toHaveLength(2)
      expect(rows()[0]).toContain('HT2,01 €Alt2,02 €')
      expect(rows()[1]).toContain('HT2,02 €Alt2,01 €')
      expect(await form.submit()).toEqual({ lines: data })
      await lines.move(2, 0)
      await lines.remove(1)
      await nextTick()
      expect(rows()[1]).toContain('HT1,01 €Alt1,01 €')
      await lines.push({ category: 'A', amount: 1.005 })
      await nextTick()
      expect(rows()[1]).toContain('HT2,02 €Alt2,01 €')
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s can sum rounded groups without mixing row filters, columns or named calculations',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    list.props['x-component-props'].footerTotalSource = 'roundedSubtotals'
    const column = list.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    Object.assign(amount.props['x-component-props'], {
      footerTotalFilter: {
        mode: 'all',
        conditions: [{ field: 'category-id', operator: 'eq', value: 'C' }],
      },
      footerSubtotalFilter: {
        mode: 'all',
        conditions: [{ field: 'category-id', operator: 'neq', value: 'C' }],
      },
      footerSubtotalFormat: { precision: 2, roundingMode: 'halfUp' },
      footerCalculations: [
        {
          id: 'direct',
          aggregate: 'sum',
          totalSource: 'rows',
          label: 'Direct',
        },
        {
          id: 'avg',
          aggregate: 'average',
          label: 'Averages',
          subtotalFormat: { precision: 2, roundingMode: 'halfEven' },
        },
        { id: 'only', aggregate: 'sum', label: 'Only', scope: 'total' },
      ],
    })
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const input = [
      { category: 'A', amount: 1.005 },
      { category: 'B', amount: 1.005 },
      { category: 'C', amount: 5 },
    ]
    const form = createForm({ values: { lines: structuredClone(input) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view
        .findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        .map((row) => row.text())
    const total = () => rows()[rows().length - 1]
    try {
      await nextTick()
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      expect(total()).toContain('HT2,02 €')
      expect(total()).toContain('Direct7,01 €')
      expect(total()).toContain('Averages7,00 €')
      expect(total()).toContain('Only7,01 €')
      expect(total()).toContain('Row count3')
      expect(await form.submit()).toEqual({ lines: input })
      await lines.move(1, 0)
      await nextTick()
      expect(total()).toContain('HT2,02 €')
      form.setValuesIn('lines.0.category', 'A')
      await nextTick()
      expect(total()).toContain('HT2,01 €')
      await lines.remove(1)
      await lines.push({ amount: 1.005 })
      await nextTick()
      expect(total()).toContain('HT2,02 €')
      expect(rows().join(' ')).toContain('Unassigned')
      lines.spliceValue(0, 3)
      await nextTick()
      expect(total()).toContain('HT0,00 €')
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s reconciles displayed sums by group after export and row edits',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    list.props['x-component-props'].footerDistributeRounding = true
    list.props['x-component-props'].footerShowAdjustment = true
    const column = list.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    amount.props['x-component-props'].footerCalculations = [
      {
        id: 'fine',
        aggregate: 'sum',
        label: 'Fine',
        subtotalFormat: { precision: 1 },
      },
      {
        id: 'derived',
        aggregate: 'sum',
        label: 'Derived',
        totalSource: 'roundedSubtotals',
        totalFormat: { precision: 1 },
      },
    ]
    const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
    expect(
      getArrayFooters(schema)
        .filter((d) => d.distributeRounding)
        .map((d) => d.footerId),
    ).toEqual([undefined, 'fine', 'derived'])
    const input = [
      { category: 'B', amount: 1.005 },
      { category: 'A', amount: 1.005 },
    ]
    const form = createForm({ values: { lines: structuredClone(input) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    const rows = () =>
      view
        .findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        .map((row) => row.text())
    try {
      await nextTick()
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      const adjustments = () => view.findAll('[data-slot="footer-adjustment"]')
      expect(adjustments()).toHaveLength(6)
      expect(rows()[0]).toContain('HT1,01 €(0,00 €)')
      expect(rows()[1]).toContain('HT1,00 €(-0,01 €)')
      expect(rows()[1]).toContain('Fine1,01 €(+0,01 €)')
      expect(rows()[1]).toContain('Derived1,00 €(-0,01 €)')
      expect(rows()[2]).not.toContain('(')
      expect(adjustments()[3].attributes('aria-label')).toBe(
        'Rounding adjustment -0,01 €',
      )
      expect(rows()[1]).toContain('HT1,00 €')
      expect(rows()[1]).toContain('Fine1,01 €')
      expect(rows()[1]).toContain('Derived1,00 €')
      expect(rows()[2]).toContain('HT2,01 €')
      expect(await form.submit()).toEqual({ lines: input })
      await lines.move(1, 0)
      await nextTick()
      expect(rows()[0]).toContain('HT1,00 €(-0,01 €)')
      await lines.remove(1)
      await nextTick()
      expect(rows()[0]).toContain('HT1,01 €(0,00 €)')
      await lines.push({ amount: 1.004 })
      form.setValuesIn('lines.0.amount', 1.003)
      await nextTick()
      expect(rows()[1]).toContain('HT1,01 €(+0,01 €)')
      expect(rows()[2]).toContain('HT2,01 €')
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s keeps distribution methods consistent on the canvas and after export',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    const input = [
      { category: 'A', amount: 1.004 },
      { category: 'B', amount: 9.003 },
      { category: 'C', amount: 2.002 },
    ]
    for (const [distribution, recipient] of [
      [{ method: 'largestRemainder' }, 0],
      [{ method: 'proportional' }, 1],
      [{ method: 'designated', group: 'C' }, 2],
    ] as const) {
      const attrs = list.props['x-component-props']
      Object.assign(attrs, {
        footerDistributeRounding: true,
        footerRoundingDistribution: distribution,
      })
      const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
      expect(getArrayFooters(schema)[0].roundingDistribution).toEqual(
        distribution,
      )
      const expected = ['1,00 €', '9,00 €', '2,00 €', '12,01 €']
      expected[recipient] = expected[recipient].replace(',00', ',01')
      const canvas = previewFooter(list.children[0], { ...attrs, value: input })
      expect(canvas.map((row) => row.items[0].text)).toEqual(expected)
      const form = createForm({ values: { lines: structuredClone(input) } })
      const { SchemaField } = createSchemaField({ components: Materials })
      const view = mount(() =>
        h(FormProvider, { form }, () => h(SchemaField, { schema })),
      )
      try {
        await nextTick()
        const rows = () =>
          view.findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        expected.forEach((value, i) =>
          expect(rows()[i].text()).toContain('HT' + value),
        )
        const lines = form
          .query('lines')
          .take() as import('@formivue/core').ArrayField
        await lines.move(2, 0)
        await nextTick()
        expect(rows()[0].text()).toContain('HT' + expected[2])
        await lines.remove(0)
        await nextTick()
        expect(rows()[0].text()).toContain(
          distribution.method === 'proportional' ? 'HT1,00 €' : 'HT1,01 €',
        )
      } finally {
        view.unmount()
      }
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s resolves distribution independently per calculation of a field',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    const attrs = list.props['x-component-props']
    const column = list.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    const input = [
      { category: 'A', amount: 1.004 },
      { category: 'B', amount: 9.003 },
      { category: 'C', amount: 2.002 },
    ]
    Object.assign(amount.props['x-component-props'], {
      footerRoundingDistribution: { method: 'proportional' },
      footerCalculations: [
        {
          id: 'custom',
          label: 'Custom',
          aggregate: 'sum',
          roundingDistribution: { method: 'designated', group: 'C' },
        },
        { id: 'default', label: 'Default', aggregate: 'sum' },
        {
          id: 'off',
          label: 'Off',
          aggregate: 'sum',
          roundingDistribution: { method: 'none' },
        },
      ],
    })
    const exportSchema = () =>
      JSON.parse(JSON.stringify(transformToSchema(tree))).schema
    const methods = () =>
      getArrayFooters(exportSchema())
        .slice(0, 4)
        .map((d) => d.roundingDistribution?.method)
    expect(methods()).toEqual([
      'proportional',
      'designated',
      undefined,
      undefined,
    ])
    attrs.footerShowAdjustment = true
    const independent = previewFooter(list.children[0], {
      ...attrs,
      value: input,
    })
    expect(independent[1].items.map((item) => item.adjustment?.text)).toEqual([
      '+0,01 €',
      '0,00 €',
      undefined,
      undefined,
      undefined,
      undefined,
    ])
    attrs.footerDistributeRounding = true
    expect(methods()).toEqual([
      'proportional',
      'designated',
      'largestRemainder',
      undefined,
    ])
    const expected = [
      ['1,00 €', '1,00 €', '1,01 €', '1,00 €'],
      ['9,01 €', '9,00 €', '9,00 €', '9,00 €'],
      ['2,00 €', '2,01 €', '2,00 €', '2,00 €'],
      Array(4).fill('12,01 €'),
    ]
    const canvas = previewFooter(list.children[0], { ...attrs, value: input })
    expect(
      canvas.map((row) => row.items.slice(0, 4).map((i) => i.text)),
    ).toEqual(expected)
    const schema = exportSchema()
    const form = createForm({ values: { lines: structuredClone(input) } })
    const { SchemaField } = createSchemaField({ components: Materials })
    const view = mount(() =>
      h(FormProvider, { form }, () => h(SchemaField, { schema })),
    )
    try {
      await nextTick()
      const rows = () =>
        view.findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
      const check = (row: number, index: number) =>
        ['HT', 'Custom', 'Default', 'Off'].forEach((label, i) =>
          expect(rows()[row].text()).toContain(label + expected[index][i]),
        )
      expected.forEach((_, i) => check(i, i))
      const lines = form
        .query('lines')
        .take() as import('@formivue/core').ArrayField
      await lines.move(2, 0)
      await nextTick()
      check(0, 2)
      await lines.remove(0)
      await nextTick()
      expect(rows()[0].text()).toContain('Custom1,01 €')
      expect(rows()[1].text()).toContain('HT9,01 €')
    } finally {
      view.unmount()
    }
  },
)

test.each(['ArrayCards', 'ArrayTable'])(
  '%s keeps adjustment visibility separate from calculation and order after JSON export',
  async (component) => {
    const tree = template(component)
    const list = tree.children[0]
    const attrs = list.props['x-component-props']
    attrs.footerDistributeRounding = true
    const column = list.children[0].children[1]
    const amount = component === 'ArrayTable' ? column.children[0] : column
    const props = amount.props['x-component-props']
    props.footerCalculations = [
      {
        id: 'hidden',
        aggregate: 'sum',
        label: 'Hidden',
        showAdjustment: false,
      },
      { id: 'shown', aggregate: 'sum', label: 'Shown', showAdjustment: true },
      { id: 'inherit', aggregate: 'sum', label: 'Inherit' },
      {
        id: 'off',
        aggregate: 'sum',
        label: 'Off',
        showAdjustment: true,
        roundingDistribution: { method: 'none' },
      },
    ]
    const exportSchema = () =>
      JSON.parse(JSON.stringify(transformToSchema(tree))).schema
    const definitions = getArrayFooters(exportSchema())
    const input = [
      { category: 'A', amount: 1.005 },
      { category: 'B', amount: 1.005 },
    ]
    for (const tableDefault of [false, true]) {
      attrs.footerShowAdjustment = tableDefault
      props.footerShowAdjustment = !tableDefault
      props.footerCalculations.reverse()
      const schema = exportSchema()
      expect(getArrayFooters(schema).sort(byId)).toEqual(
        [...definitions].sort(byId),
      )
      const form = createForm({ values: { lines: structuredClone(input) } })
      const { SchemaField } = createSchemaField({ components: Materials })
      const view = mount(() =>
        h(FormProvider, { form }, () => h(SchemaField, { schema })),
      )
      try {
        await nextTick()
        const rows = () =>
          view.findAll(component === 'ArrayTable' ? 'tfoot tr' : 'footer > div')
        const check = (index: number) => {
          const row = rows()[index]
          expect(row.findAll('[data-slot="footer-adjustment"]')).toHaveLength(2)
          for (const label of ['Shown', tableDefault ? 'Inherit' : 'HT'])
            expect(row.text()).toContain(label + '1,00 €(-0,01 €)')
          for (const label of ['Hidden', tableDefault ? 'HT' : 'Inherit']) {
            expect(row.text()).toContain(label + '1,00 €')
            expect(row.text()).not.toContain(label + '1,00 €(')
          }
          expect(row.text()).toContain('Off1,01 €')
        }
        check(0)
        const lines = form
          .query('lines')
          .take() as import('@formivue/core').ArrayField
        await lines.move(0, 1)
        await nextTick()
        check(1)
        await lines.remove(0)
        await nextTick()
        expect(rows()[0].text()).toContain('Shown1,01 €(0,00 €)')
        expect(rows()[1].find('[data-slot="footer-adjustment"]').exists()).toBe(
          false,
        )
      } finally {
        view.unmount()
      }
    }
    function byId(a: { footerId?: string }, b: { footerId?: string }) {
      return (a.footerId ?? '').localeCompare(b.footerId ?? '')
    }
  },
)

test('grouped ArrayTable edits original records and preserves fields after moves and deletion', async () => {
  const tree = template('ArrayTable')
  Object.assign(tree.children[0].props['x-component-props'], {
    groupRows: true,
    resizable: true,
  })
  const { schema } = JSON.parse(JSON.stringify(transformToSchema(tree)))
  const form = createForm({ values: { lines: structuredClone(data) } })
  const { SchemaField } = createSchemaField({ components: Materials })
  const view = mount(() =>
    h(FormProvider, { form }, () => h(SchemaField, { schema })),
  )
  try {
    await nextTick()
    const labels = () => view.findAll('tbody th').map((cell) => cell.text())
    expect(labels()).toEqual(['A', 'B'])
    const handle = view.get('thead [role=separator]')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(handle.attributes('aria-valuenow')).toBe('136')
    const categories = () => view.findAll('tbody tr td:first-child input')
    await categories()[1].setValue('C')
    expect(form.values.lines[2].category).toBe('C')
    const lines = form
      .query('lines')
      .take() as import('@formivue/core').ArrayField
    await lines.move(2, 0)
    await nextTick()
    expect(labels()).toEqual(['C', 'A', 'B'])
    await lines.remove(1)
    await nextTick()
    await categories()[1].setValue('D')
    expect(form.values.lines).toEqual([
      { ...data[2], category: 'C' },
      { ...data[1], category: 'D' },
    ])
  } finally {
    view.unmount()
  }
})
