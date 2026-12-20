import { expect, test } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import {
  createActionEngine,
  type ActionDocument,
  type ActionStep,
} from '@formivue/actions'
import { ActionBuilder, createActionSession } from '../index'

const delay = { id: 'step_1', type: 'stop' } as const
const check = { id: 'validate', type: 'form.validate' } as const
const fields = [{ path: 'amount', label: 'Montant', type: 'number' }]
const context = { fields, locale: 'fr' }
const doc = (...click: ActionStep[]): ActionDocument => ({
  version: 1,
  policy: 'queue',
  events: { click, change: [delay] },
})
const nested = doc({
  type: 'sequence',
  id: 'group',
  steps: [
    check,
    {
      type: 'condition',
      id: 'split',
      when: {
        kind: 'binary',
        op: 'gt',
        left: { kind: 'ref', scope: 'field', path: 'amount' },
        right: { kind: 'literal', value: 100 },
      },
      then: [{ id: 'raise', type: 'form.submit' }],
      else: [{ id: 'other', type: 'form.reset' }],
    },
  ],
})

test('moves and duplicates whole subtrees with distinct identities and keeps unrelated events', () => {
  const s = createActionSession(nested, context)
  expect(s.document).toEqual(nested)
  const [group] = s.root.children
  const [first, condition] = group.children
  const [yes, no] = condition.children
  expect(
    s.dispatch({
      type: 'move',
      id: group.id,
      parentId: yes.id,
      slot: { kind: 'item', index: 0 },
    }),
  ).toMatchObject({ status: 'rejected', reason: 'cycle' })
  expect(s.dispatch({ type: 'remove', id: no.id }).status).toBe('rejected')
  expect(
    s.dispatch({
      type: 'move',
      id: first.id,
      parentId: no.id,
      slot: { kind: 'item', index: 0 },
    }).status,
  ).toBe('valid')
  expect(s.root.children[0].children[0].children[1].children[0].id).toBe(
    first.id,
  )
  expect(
    s.dispatch({
      type: 'duplicate',
      id: condition.id,
      slot: { kind: 'item', index: 1, collection: 'steps' },
    }).status,
  ).toBe('valid')
  const copy = s.root.children[0].children[1]
  expect(s.dispatch({ type: 'reorder', id: copy.id, at: 0 }).status).toBe(
    'valid',
  )
  expect(s.root.children[0].children[0].id).toBe(copy.id)
  expect(s.document.events.change).toEqual([delay])
  const steps = s.document.events.click[0]
  if (steps.type !== 'sequence') throw new Error()
  expect(steps.steps[1]).toMatchObject({
    id: 'split',
    else: [check, { id: 'other' }],
  })
  expect(steps.steps[0]).toMatchObject({
    id: 'step_2',
    then: [{ id: 'step_3' }],
    else: [{ id: 'step_4' }, { id: 'step_5' }],
  })
  expect(s.dispatch({ type: 'remove', id: copy.id }).status).toBe('valid')
  expect(s.root.children[0].children[0].id).toBe(condition.id)
})

test('blocks incomplete nested branches without publishing a partial document', () => {
  const initial = doc(check)
  const s = createActionSession(initial, context)
  expect(s.add(s.root.id, 'try').status).toBe('draft')
  const [body, recovery, cleanup] = s.root.children[1].children
  expect(body.diagnostics[0].code).toBe('empty')
  s.add(body.id, 'parallel')
  s.add(s.root.children[1].children[0].children[0].id, 'sequence')
  s.add(s.root.children[1].children[0].children[0].children[0].id, 'command')
  expect(s.document).toEqual(initial)
  expect(s.add(recovery.id, 'stop').status).toBe('valid')
  expect(s.add(cleanup.id, 'command').status).toBe('valid')
  const saved = s.document
  expect(s.add(body.id, 'condition').status).toBe('draft')
  expect(s.document).toEqual(saved)
  expect(
    s.dispatch({
      type: 'remove',
      id: s.root.children[1].children[0].children[1].id,
    }).status,
  ).toBe('valid')
  expect(s.document).toEqual(saved)
})
test('unrepresented expressions and commands survive a round trip', () => {
  const custom = doc({
    id: 'decision',
    type: 'condition',
    when: { kind: 'literal', value: true },
    then: [{ type: 'connector.run', id: 'run', connector: 'budget' }],
  })
  const s = createActionSession(custom, context)
  expect(s.valid).toBe(true)
  expect(s.document).toEqual(custom)
  expect(s.root.children[0].capabilities).toContain('edit')
})
test('edits a field comparison and executes only the selected branch after JSON serialization', async () => {
  const original = doc(check)
  const view = mount(ActionBuilder, {
    props: { document: original, ...context },
    attachTo: document.body,
  })
  try {
    await view.get('[data-action-add="condition"]').trigger('click')
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    await view.get('.fv-variables button').trigger('click')
    await view.get('[data-path="amount"]').trigger('click')
    await view.get('[data-action-control="comparison"]').setValue('gte')
    await view.get('[data-action-control="value"]').setValue('100')
    await view.get('[data-action-branch="then"]').trigger('click')
    await view.get('[data-action-add="condition"]').trigger('click')
    await view.get('.fv-variables button').trigger('click')
    await view.get('[data-path="amount"]').trigger('click')
    await view.get('[data-action-control="comparison"]').setValue('gt')
    await view.get('[data-action-control="value"]').setValue('200')
    await view.get('[data-action-branch="else"]').trigger('click')
    await view.get('[data-action-add="command"]').trigger('click')
    await view.get('[data-action-control="command"]').setValue('form.submit')
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    const yes = view
      .findAll('[role="treeitem"]')
      .reverse()
      .find((item) => item.text().includes('Si vrai'))
    await yes.trigger('click')
    await view.get('[data-action-add="stop"]').trigger('click')
    await flushPromises()
    expect(view.emitted('apply')).toBeUndefined()
    await view.get('[data-actions-apply]').trigger('click')
    const result = JSON.parse(JSON.stringify(view.emitted('apply')[0][0]))
    expect(original).toEqual(doc(check))
    expect(result.events.click[1]).toMatchObject({
      when: { op: 'gte', right: { kind: 'literal', value: 100 } },
      then: [
        {
          type: 'condition',
          when: { op: 'gt', right: { kind: 'literal', value: 200 } },
          then: [{ type: 'stop' }],
          else: [{ type: 'form.submit' }],
        },
      ],
    })
    expect(result.events.click[1]).not.toHaveProperty('else')
    const engine = createActionEngine()
    const calls: string[] = []
    for (const name of ['form.validate', 'form.submit'] as const)
      engine.registry.register(name, () => {
        calls.push(name)
        return { status: 'success' }
      })
    for (const amount of [50, 100, 201]) {
      const execution = await engine.dispatch(result, {
        event: 'click',
        nodeId: 'send',
        read: () => amount,
      })
      expect(execution.status).toBe('success')
    }
    expect(calls).toEqual([
      'form.validate',
      'form.validate',
      'form.submit',
      'form.validate',
    ])
  } finally {
    view.unmount()
  }
})

test('rechecks nested predicates when the host field catalog changes', () => {
  const ctx = { ...context, fields: [...fields] }
  const session = createActionSession(nested, ctx)
  const branch = session.root.children[0].children[1]
  const result = session.dispatch({
    type: 'move',
    id: branch.children[1].children[0].id,
    parentId: branch.children[0].id,
    slot: { kind: 'item', index: 1 },
  })
  expect(result.status).toBe('valid')
  const last = session.document
  ctx.fields = []
  expect(session.refresh().status).toBe('draft')
  expect(session.root.children[0].children[1].diagnostics[0].code).toBe(
    'invalid',
  )
  expect(session.document).toEqual(last)
  ctx.fields = fields
  expect(session.refresh().status).toBe('valid')
  expect(session.document).toEqual(last)
})
test('keeps the previous document when the nesting limit is exceeded', () => {
  let step: ActionStep = check
  for (let n = 0; n < 7; n++)
    step = { type: 'sequence', steps: [step], id: 'seq' + n }
  const initial = doc(step)
  const session = createActionSession(initial, context)
  let group = session.root
  for (let n = 0; n < 7; n++) group = group.children[0]
  expect(session.add(group.id, 'sequence').status).toBe('draft')
  let parent = session.root
  for (let n = 0; n < 7; n++) parent = parent.children[0]
  const deep = parent.children[1]
  expect(session.add(deep.id, 'command').status).toBe('draft')
  expect(session.document).toEqual(initial)
})

test('searches by alias and category, explains missing prerequisites and refreshes the available choices', async () => {
  const view = mount(ActionBuilder, {
    props: { ...context, document: doc(check) },
  })
  try {
    const catalog = view.get('[data-action-catalog]')
    const input = catalog.get('input')
    const choose = (kind: string) =>
      catalog.get('[data-action-add="' + kind + '"]')
    expect(catalog.findAll('[role="group"]')).toHaveLength(10)
    await input.setValue('regle appliquer')
    expect(catalog.findAll('button')).toHaveLength(1)
    expect(choose('applyRule').text()).toContain('Activez une règle')
    expect(choose('applyRule').attributes('disabled')).toBeDefined()
    await view.setProps({ rules: [{ id: 'budget', name: 'Budget' }] })
    expect(choose('applyRule').attributes('disabled')).toBeUndefined()
    await input.setValue('API')
    expect(choose('connector').text()).toContain('Configurez un connecteur')
    await catalog.get('select').setValue('workflow')
    expect(catalog.text()).toContain('Aucune action trouvée')
    await input.setValue('')
    expect(choose('workflow.approve').text()).toContain('Configurez un circuit')
    await view.setProps({ workflow: [] })
    expect(choose('workflow.approve').text()).toContain('Ajoutez une étape')
    await view.setProps({
      workflow: [{ id: 'manager', name: 'Manager', role: 'manager' }],
    })
    await choose('workflow.approve').trigger('click')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')?.[0][0]).toEqual(
      doc(check, { id: 'step_2', type: 'workflow.approve', step: 'manager' }),
    )
  } finally {
    view.unmount()
  }
})
test('enforces catalog prerequisites for direct additions and creates the requested commands', () => {
  const s = createActionSession(doc(check), { locale: 'fr', fields: [] })
  for (const kind of [
    'connector',
    'host.call',
    'workflow.approve',
    'field.focus',
    'applyRule',
    'reaction',
    'connector.refresh',
  ] as const)
    expect(s.add(s.root.id, kind).status).toBe('rejected')
  expect(s.add(s.root.id, 'form.reset').status).toBe('valid')
  expect(s.document.events.click).toEqual([
    check,
    { id: 'step_2', type: 'form.reset' },
  ])
})

test('inline edits keep policy and sibling events, reject empty sequences and detect stale drafts', async () => {
  const original = doc(check)
  const view = mount(ActionBuilder, {
    props: { ...context, inline: true, document: original },
  })
  try {
    await view.get('[data-step-operation="remove"]').trigger('click')
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    await view.get('[data-action-add="form.reset"]').trigger('click')
    await view.setProps({ conflict: true })
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    expect(
      view.get('[data-step-operation="edit"]').attributes('disabled'),
    ).toBeDefined()
    await view.setProps({ conflict: false })
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')).toEqual([
      [doc({ id: 'step_2', type: 'form.reset' })],
    ])
    expect(original).toEqual(doc(check))
  } finally {
    view.unmount()
  }
})
