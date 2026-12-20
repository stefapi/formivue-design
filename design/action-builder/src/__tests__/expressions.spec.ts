import { flushPromises, mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import type { ActionDocument, ActionStep } from '@formivue/actions'
import { ActionBuilder, createActionSession } from '../index'
const fields = [
  { path: 'amount', label: 'Amount', type: 'number' },
  { path: 'city', label: 'City', type: 'string' },
]
const sources = [
  { scope: 'results', path: 'price.data.net', type: 'number' },
] as const
const context = { fields, sources, locale: 'en' }
const producer = { id: 'price', type: 'host.call', handler: 'price' } as const
const net = { kind: 'ref', scope: 'results', path: 'price.data.net' } as const
const take = {
  id: 'take',
  type: 'field.setValue',
  field: 'amount',
  value: net,
} as const
const doc = (...click: ActionStep[]): ActionDocument => ({
  version: 1,
  events: { click },
})
test('rejects reordering ahead of the producer and mismatched field types, remaps only internal refs on copy', () => {
  const initial = doc({
    type: 'sequence',
    id: 'group',
    steps: [producer, take],
  })
  const session = createActionSession(initial, context)
  expect(session.valid).toBe(true)
  const [group] = session.root.children
  const receiver = group.children[1]
  expect(
    session.dispatch({ type: 'reorder', id: receiver.id, at: 0 }).status,
  ).toBe('draft')
  expect(session.document).toEqual(initial)
  expect(session.root.children[0].children[0].diagnostics[0].code).toBe(
    'expression',
  )
  expect(
    session.dispatch({ type: 'reorder', id: receiver.id, at: 1 }).status,
  ).toBe('valid')
  expect(
    session.dispatch({
      type: 'duplicate',
      id: group.id,
      slot: { kind: 'item', index: 1 },
    }).status,
  ).toBe('valid')
  expect(session.document.events.click[1]).toMatchObject({
    steps: [{ id: 'step_2' }, { value: { path: 'step_2.data.net' } }],
  })
  const mismatch = createActionSession(
    doc(producer, { ...take, field: 'city' }),
    context,
  )
  expect(mismatch.valid).toBe(false)
})
test('selects a previous numeric output for a calculated field and blocks stale references', async () => {
  const original = doc(producer, {
    ...take,
    value: { kind: 'literal', value: 5 },
  })
  const view = mount(ActionBuilder, {
    props: { ...context, document: original },
  })
  try {
    await view.findAll('[role=treeitem]')[2].trigger('click')
    await view.get('[data-action-expression]').trigger('click')
    const root = () => view.get('fieldset[data-path=""]')
    await root().get('select').setValue('formula')
    const left = () => view.get('fieldset[data-path="/left"]')
    await left().get('select').setValue('ref')
    await left().get('button').trigger('click')
    expect(view.find('[data-path="price.status"]').exists()).toBe(false)
    expect(view.find('[data-path="take.data"]').exists()).toBe(false)
    await view.get('[data-path="price.data.net"]').trigger('click')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')[0][0]).toMatchObject({
      events: { click: [producer, { value: { kind: 'binary', left: net } }] },
    })
    await view.setProps({ fields: [fields[1]] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
  } finally {
    view.unmount()
  }
})
test('a patch and named input parameters are edited without altering their host identifiers', async () => {
  const view = mount(ActionBuilder, {
    props: { ...context, document: doc(producer) },
  })
  try {
    await view.get('[data-action-add="patch"]').trigger('click')
    await view.get('[data-action-param]').setValue('amount')
    await view.get('[data-action-add-param]').trigger('click')
    await view.get('fieldset[data-path=""] input').setValue('18')
    await view.findAll('[role=treeitem]')[1].trigger('click')
    await view.get('[data-action-param]').setValue('currency')
    await view.get('[data-action-add-param]').trigger('click')
    await view.get('fieldset[data-path=""] input').setValue('EUR')
    await flushPromises()
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')[0][0]).toMatchObject({
      events: {
        click: [
          {
            ...producer,
            input: { currency: { kind: 'literal', value: 'EUR' } },
          },
          {
            type: 'form.patch',
            values: { amount: { kind: 'literal', value: 18 } },
          },
        ],
      },
    })
  } finally {
    view.unmount()
  }
})

test('switches a required-state shortcut to a boolean expression and reopens it', async () => {
  const original = doc({
    id: 'require',
    type: 'field.setState',
    field: 'city',
    state: { required: { kind: 'literal', value: true } },
  })
  const props = {
    ...context,
    fields: [...fields, { path: 'travel', type: 'boolean', label: 'Travel' }],
    document: original,
  }
  const view = mount(ActionBuilder, { props })
  try {
    await view.findAll('[role=treeitem]')[1].trigger('click')
    await view.get('[data-action-expression]').trigger('click')
    const root = () => view.get('fieldset[data-path=""]')
    await root().get('select').setValue('ref')
    await root().get('button').trigger('click')
    await view.get('[data-path="travel"]').trigger('click')
    await view.get('[data-actions-apply]').trigger('click')
    const saved = view.emitted<[ActionDocument]>('apply')[0][0]
    expect(saved.events.click[0]).toMatchObject({
      field: 'city',
      state: { required: { kind: 'ref', scope: 'field', path: 'travel' } },
    })
    const reopened = createActionSession(
      JSON.parse(JSON.stringify(saved)),
      props,
    )
    expect(reopened.valid).toBe(true)
    expect(reopened.document).toEqual(saved)
  } finally {
    view.unmount()
  }
})

test('configures a connector, a declared override and the click policy, then detects catalog changes', async () => {
  const connectors = [
    {
      id: 'quote',
      name: 'Quote',
      field: 'amount',
      kind: 'value',
      method: 'GET',
      parameters: ['qty'],
    } as const,
  ]
  const view = mount(ActionBuilder, {
    props: {
      ...context,
      document: doc({ id: 'check', type: 'form.validate' }),
      connectors,
    },
  })
  try {
    await view.get('[data-action-control="policy"]').setValue('restart')
    await view.get('[data-action-add="connector"]').trigger('click')
    expect(view.get('[data-action-control="connector"]').text()).toContain(
      'GET · Quote → amount',
    )
    await view.get('[data-action-param]').setValue('qty')
    await view.get('[data-action-add-param]').trigger('click')
    await view.get('fieldset[data-path=""] input').setValue('12')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')[0][0]).toMatchObject({
      policy: 'restart',
      events: {
        click: [
          { id: 'check' },
          {
            type: 'connector.run',
            connector: 'quote',
            input: { qty: { kind: 'literal', value: '12' } },
          },
        ],
      },
    })
    await view.setProps({ connectors: [] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
  } finally {
    view.unmount()
  }
})
test('uses the mapped output field type when validating a later assignment', () => {
  const connectors = [
    {
      id: 'quote',
      name: 'Quote',
      field: 'amount',
      kind: 'value',
      method: 'GET',
      parameters: [],
    } as const,
  ]
  const source = {
    id: 'price',
    type: 'connector.run',
    connector: 'quote',
  } as const
  const value = { ...net, path: 'price.data.value' }
  expect(
    createActionSession(doc(source, { ...take, value }), {
      ...context,
      connectors,
    }).valid,
  ).toBe(true)
  expect(
    createActionSession(doc(source, { ...take, value, field: 'city' }), {
      ...context,
      connectors,
    }).valid,
  ).toBe(false)
})

test('selects a manual reaction and a rule operation and refuses a removed reference', async () => {
  const rules = [{ id: 'approval', name: 'Approval' }]
  const targets = [{ ...fields[0], reactions: ['price', 'tax'] }, fields[1]]
  const view = mount(ActionBuilder, {
    props: {
      document: doc({ id: 'start', type: 'form.validate' }),
      rules,
      fields: targets,
    },
  })
  try {
    await view.get('[data-action-add="reaction"]').trigger('click')
    await view.get('[data-action-control="reaction"]').setValue('tax')
    await view.findAll('[role=treeitem]')[0].trigger('click')
    await view.get('[data-action-add="evaluateRule"]').trigger('click')
    await view.get('[data-action-control="operation"]').setValue('rules.apply')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')[0][0]).toMatchObject({
      events: {
        click: [
          { id: 'start' },
          { type: 'reaction.run', field: 'amount', reaction: 'tax' },
          { type: 'rules.apply', rule: 'approval' },
        ],
      },
    })
    await view.setProps({ rules: [] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    await view.setProps({ rules, fields })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
  } finally {
    view.unmount()
  }
})

test('separates form pages from approval steps, preserves comments and rejects missing targets', async () => {
  const workflow = [{ id: 'budget', name: 'Budget', role: 'finance' }]
  const pages = [
    { id: 'first', name: 'Contact' },
    { id: 'last', name: 'Summary' },
  ]
  const view = mount(ActionBuilder, {
    props: {
      document: doc({ id: 'start', type: 'form.validate' }),
      fields,
      workflow,
      pages,
    },
  })
  try {
    await view.get('[data-action-add=workflow]').trigger('click')
    await view
      .get('[data-action-control=operation]')
      .setValue('workflow.approve')
    expect(view.get('[data-action-control=step]').text()).toContain(
      'Budget · finance',
    )
    await view.get('[data-action-add-param]').trigger('click')
    await view.get('fieldset[data-path=""] input').setValue('OK')
    await view.findAll('[role=treeitem]')[0].trigger('click')
    await view.get('[data-action-add=navigation]').trigger('click')
    await view.get('[data-action-control=operation]').setValue('flow.goTo')
    expect(view.get('[data-action-control=step]').text()).not.toContain(
      'Budget',
    )
    await view.get('[data-action-control=step]').setValue('last')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')[0][0]).toMatchObject({
      events: {
        click: [
          { id: 'start' },
          {
            type: 'workflow.approve',
            step: 'budget',
            comment: { kind: 'literal', value: 'OK' },
          },
          { type: 'flow.goTo', step: 'last' },
        ],
      },
    })
    await view.setProps({ workflow: [] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    await view.setProps({ workflow, pages: [pages[0]] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
  } finally {
    view.unmount()
  }
})

test('configures a typed host call and an independent notification from the app catalog', async () => {
  const host = [
    {
      type: 'host.call',
      id: 'price',
      name: 'Get price',
      inputs: { qty: 'number' },
      outputs: { net: 'number' },
    },
    { type: 'host.call', id: 'other', name: 'Other' },
    {
      type: 'host.emit',
      id: 'saved',
      name: 'Show receipt',
      inputs: { message: 'string' },
    },
  ] as const
  const view = mount(ActionBuilder, {
    props: {
      fields,
      host,
      document: doc({ id: 'start', type: 'form.validate' }),
    },
  })
  try {
    await view.get('[data-action-add="host.call"]').trigger('click')
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    expect(view.get('[data-action-control=host]').text()).not.toContain(
      'Show receipt',
    )
    await view.get('[data-action-control=host]').setValue('price')
    expect(view.text()).toContain('net (number)')
    await view.get('fieldset[data-path=""] input').setValue('7')
    await view.findAll('[role=treeitem]')[0].trigger('click')
    await view.get('[data-action-add="host.emit"]').trigger('click')
    expect(view.get('[data-action-control=host]').text()).toContain(
      'Show receipt',
    )
    await view.get('fieldset[data-path=""] input').setValue('Ready')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')?.[0][0]).toMatchObject({
      events: {
        click: [
          { id: 'start' },
          {
            type: 'host.call',
            handler: 'price',
            input: { qty: { kind: 'literal', value: 7 } },
          },
          {
            type: 'host.emit',
            event: 'saved',
            input: { message: { kind: 'literal', value: 'Ready' } },
          },
        ],
      },
    })
    await view.setProps({ host: [] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
  } finally {
    view.unmount()
  }
})
test('binds only declared scalar results and rejects a missing or retyped app output', () => {
  const check = (outputs: Record<string, 'string' | 'number'>) =>
    createActionSession(doc(producer, take), {
      ...context,
      host: [{ id: 'price', type: 'host.call', name: 'Price', outputs }],
    }).valid
  expect(check({ net: 'number' })).toBe(true)
  expect(check({ net: 'string' })).toBe(false)
  expect(check({})).toBe(false)
})

test('edits confirmation and notice text, previews plain text and blocks empty messages', async () => {
  const view = mount(ActionBuilder, {
    props: {
      fields,
      locale: 'fr',
      document: doc({ id: 'check', type: 'form.validate' }),
    },
  })
  try {
    await view.get('[data-action-add="ui.confirm"]').trigger('click')
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    await view
      .get('[data-action-control=message]')
      .setValue('Confirmer cet achat ?')
    expect(view.get('[data-action-sample=confirm]').text()).toContain(
      'Confirmer cet achat ?',
    )
    await view.findAll('[role=treeitem]')[0].trigger('click')
    await view.get('[data-action-add="ui.notify"]').trigger('click')
    await view.get('[data-action-control=level]').setValue('warning')
    await view.get('[data-action-control=message]').setValue('<b>Attention</b>')
    expect(view.get('[data-action-sample=warning]').text()).toContain(
      '<b>Attention</b>',
    )
    expect(view.find('[data-action-sample] b').exists()).toBe(false)
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')?.[0][0]).toMatchObject({
      events: {
        click: [
          { id: 'check' },
          { type: 'ui.confirm', message: 'Confirmer cet achat ?' },
          { type: 'ui.notify', level: 'warning', message: '<b>Attention</b>' },
        ],
      },
    })
  } finally {
    view.unmount()
  }
})

test('configures a reusable sequence with typed inputs and flags removed definitions', async () => {
  const globals = [
    {
      id: 'save',
      name: 'Save invoice',
      inputs: { qty: 'number' as const },
      steps: [{ id: 'check', type: 'form.validate' as const }],
    },
  ]
  const view = mount(ActionBuilder, {
    props: {
      fields,
      globals,
      document: doc({ id: 'check', type: 'form.validate' }),
    },
  })
  try {
    await view.get('[data-action-add="action.call"]').trigger('click')
    expect(view.get('[data-action-control=global]').text()).toContain(
      'Save invoice',
    )
    await view.get('fieldset[data-path=""] input').setValue('4')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')?.[0][0]).toMatchObject({
      events: {
        click: [
          { id: 'check' },
          {
            type: 'action.call',
            action: 'save',
            input: { qty: { kind: 'literal', value: 4 } },
          },
        ],
      },
    })
    await view.setProps({ globals: [] })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
  } finally {
    view.unmount()
  }
})

test('inline sequence refuses to orphan a result even when the consumer is nested', async () => {
  const original = doc(producer, {
    id: 'group',
    type: 'sequence',
    steps: [take],
  })
  const view = mount(ActionBuilder, {
    props: { ...context, document: original, inline: true },
  })
  try {
    for (const operation of ['down', 'remove']) {
      await view
        .get('[data-step-operation="' + operation + '"]')
        .trigger('click')
      expect(view.get('[role=alert]').text()).toContain('needs this result')
      expect(view.findAll('[data-action-sequence] > ol > li')).toHaveLength(2)
    }
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')?.[0][0]).toEqual(original)
  } finally {
    view.unmount()
  }
})
