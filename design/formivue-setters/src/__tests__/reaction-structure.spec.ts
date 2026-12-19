import { mount } from '@vue/test-utils'
import { StructureTree } from '@formivue-design/structure-editor/vue'
import { expect, test } from 'vitest'
import {
  projectStructure,
  type StructureCommand,
  type StructureNode,
} from '@formivue-design/structure-editor'
import { type Expression, type Reference } from '@formivue/shared/expressions'
import {
  actionSeed,
  branchSeed,
  conditionSeed,
  createReactionSession,
  dependencySeed,
  item,
  reactionAdapter,
  reactionSources,
  type ReactionContext,
  type ReactionDocument,
  type ReactionNodeValue,
} from '../reaction-structure'

const field: Reference = { kind: 'ref', scope: 'field', path: 'price' }
const ref: Reference = { kind: 'ref', scope: 'dependency', path: 'cost' }
const literal = (value: boolean | string | number | null): Expression => ({
  kind: 'literal',
  value,
})
const dependency = { name: 'cost', source: field }
const reaction: ReactionDocument = {
  dependencies: [
    dependency,
    { name: 'shown', source: field, property: 'visible' },
  ],
  when: {
    kind: 'all',
    items: [
      { kind: 'ref', scope: 'dependency', path: 'shown' },
      { kind: 'binary', op: 'gt', left: ref, right: literal(0) },
    ],
  },
  fulfill: [
    {
      property: 'value',
      value: { kind: 'binary', op: 'multiply', left: ref, right: literal(2) },
    },
    { property: 'required', value: literal(true) },
  ],
  otherwise: [{ property: 'required', value: literal(false) }],
}
const context: ReactionContext = {
  locale: 'fr',
  valueType: 'number',
  sources: [
    { scope: 'field', path: 'price', type: 'number' },
    { scope: 'field', path: 'price', property: 'visible', type: 'boolean' },
  ],
}
function ids(row: StructureNode): string[] {
  return [row.id, ...row.children.flatMap(ids)]
}

test('projects typed expression slots, branch paths and capabilities in both views', () => {
  const session = createReactionSession(reaction, context)
  expect(session.valid).toBe(true)
  expect(session.document).toEqual(reaction)
  for (const root of [
    session.root,
    projectStructure(reactionAdapter, reaction, context),
  ]) {
    expect(new Set(ids(root)).size).toBe(ids(root).length)
    expect(root.children.map((n) => n.label)).toEqual([
      'Dépendances',
      'Si',
      'Alors',
      'Sinon',
    ])
    expect(root.capabilities).toEqual(['inspect', 'expand'])
    const [deps, condition, yes, no] = root.children
    expect(deps.details.add).toBe('dependency')
    expect(deps.children[0].capabilities).toEqual([
      'inspect',
      'edit',
      'duplicate',
      'remove',
      'reorder',
    ])
    expect(condition.details.expectedType).toBe('boolean')
    expect(condition.capabilities).toEqual(['inspect', 'edit'])
    expect(yes.capabilities).not.toContain('remove')
    expect(no.capabilities).toContain('remove')
    expect(no.details.add).toBe('action')
    expect(yes.children[0].capabilities).toContain('move')
    expect(yes.children[0].children[0]).toMatchObject({
      kind: 'expression',
      capabilities: ['inspect', 'edit'],
      path: ['fulfill', 0, 'value'],
      details: { expectedType: 'number' },
    })
    expect(no.children[0].children[0].path).toEqual(['otherwise', 0, 'value'])
  }
  expect(JSON.stringify(session.document)).not.toContain('"id"')
})
test('keeps IDs through moves and reorders, renews copies recursively and detaches input', () => {
  const input = structuredClone(reaction)
  const s = createReactionSession(input, context)
  const [deps, , yes, no] = s.root.children
  const action = yes.children[0]
  expect(
    s.dispatch({ type: 'move', id: action.id, parentId: no.id, slot: item(1) }),
  ).toMatchObject({ status: 'valid', id: action.id })
  expect(ids(s.root.children[3].children[1])).toEqual(ids(action))
  expect(s.document.otherwise[1]).toEqual(input.fulfill[0])
  expect(s.document.fulfill).toEqual([input.fulfill[1]])
  expect(
    s.dispatch({ type: 'duplicate', id: action.id, slot: item(2) }).status,
  ).toBe('valid')
  const copy = s.root.children[3].children[2]
  expect(ids(copy).some((id) => ids(action).includes(id))).toBe(false)
  expect(
    s.dispatch({
      type: 'edit',
      id: copy.children[0].id,
      value: { kind: 'expression', expression: literal(0) },
    }).status,
  ).toBe('valid')
  expect(s.document.otherwise[1]).toEqual(input.fulfill[0])
  expect(
    s.dispatch({ type: 'reorder', id: deps.children[1].id, at: 0 }).status,
  ).toBe('valid')
  expect(s.document.dependencies[0].name).toBe('shown')
  expect(s.root.children[0].children[0].id).toBe(deps.children[1].id)
  s.refresh()
  expect(ids(s.root.children[3].children[2])).toEqual(ids(copy))
  expect(input).toEqual(reaction)
})
test('rejects invalid destinations, forged slots, kind substitution and structural deletions atomically', () => {
  const s = createReactionSession(reaction, context)
  const original = s.root
  const [deps, condition, yes, no] = original.children
  const action = yes.children[0]
  const invalid: StructureCommand<ReactionNodeValue>[] = [
    { type: 'move', id: deps.children[0].id, parentId: yes.id, slot: item(0) },
    { type: 'move', id: action.id, parentId: deps.id, slot: item(0) },
    { type: 'move', id: action.id, parentId: condition.id, slot: item(0) },
    {
      type: 'move',
      id: action.id,
      parentId: no.id,
      slot: { ...item(0), collection: 'dependencies' },
    },
    { type: 'move', id: action.children[0].id, parentId: no.id, slot: item(1) },
    { type: 'remove', id: condition.id },
    { type: 'remove', id: yes.id },
    { type: 'remove', id: deps.id },
    { type: 'remove', id: action.children[0].id },
    { type: 'edit', id: action.id, value: { kind: 'branch' } },
    {
      type: 'add',
      id: yes.id,
      node: dependencySeed(dependency),
      slot: item(0),
    },
    {
      type: 'add',
      id: deps.id,
      node: actionSeed(reaction.fulfill[0]),
      slot: item(0),
    },
    {
      type: 'add',
      id: no.id,
      node: { value: { kind: 'action', property: 'visible' } },
      slot: item(0),
    },
    {
      type: 'add',
      id: no.id,
      node: actionSeed(reaction.fulfill[0]),
      slot: { kind: 'property', name: 'action' },
    },
    {
      type: 'edit',
      id: action.id,
      value: {
        kind: 'action',
        property: 'constructor',
      } as unknown as ReactionNodeValue,
    },
    {
      type: 'edit',
      id: condition.id,
      value: {
        kind: 'condition',
        expression: {
          kind: 'run',
          code: 'sideEffect()',
        } as unknown as Expression,
      },
    },
  ]
  for (const command of invalid) {
    expect(s.dispatch(command).status, JSON.stringify(command)).toBe('rejected')
    expect(s.root).toEqual(original)
    expect(s.document).toEqual(reaction)
    expect(s.valid).toBe(true)
  }
})
test('adds and removes optional branches without losing the primary branch', () => {
  const s = createReactionSession({ dependencies: [], fulfill: [] }, context)
  const { id, children } = s.root
  const condition = conditionSeed(literal(false)),
    alternate = branchSeed('otherwise')
  expect(s.root.details.add).toBe('when')
  expect(
    s.dispatch({ type: 'add', id, node: alternate, slot: alternate.slot })
      .status,
  ).toBe('rejected')
  expect(
    s.dispatch({ type: 'add', id, node: condition, slot: condition.slot })
      .status,
  ).toBe('valid')
  expect(s.root.details.add).toBe('otherwise')
  expect(s.root.children[2].id).toBe(children[1].id)
  expect(
    s.dispatch({ type: 'add', id, node: alternate, slot: alternate.slot })
      .status,
  ).toBe('valid')
  const [, when, yes, no] = s.root.children
  expect(s.document.otherwise).toEqual([])
  expect(
    s.dispatch({
      type: 'add',
      id: yes.id,
      node: actionSeed({ property: 'visible', value: literal(false) }),
      slot: item(0),
    }).status,
  ).toBe('valid')
  expect(s.dispatch({ type: 'remove', id: no.id }).status).toBe('valid')
  expect(s.dispatch({ type: 'remove', id: when.id }).status).toBe('valid')
  expect(s.document).toEqual({
    dependencies: [],
    fulfill: [{ property: 'visible', value: literal(false) }],
  })
  expect(s.root.children[1].id).toBe(yes.id)
})
test('reports duplicate or lost dependencies on their consumers and preserves the last valid document', () => {
  const s = createReactionSession(reaction, context)
  const [deps, condition, yes] = s.root.children
  const action = yes.children[0]
  const duplicate = s.dispatch({
    type: 'duplicate',
    id: deps.children[0].id,
    slot: item(2),
  })
  expect(duplicate.status).toBe('draft')
  expect(s.root.children[0].children[0].diagnostics[0]).toMatchObject({
    code: 'duplicate',
    field: 'name',
  })
  expect(s.root.children[1].diagnostics[0]).toMatchObject({
    code: 'reference',
    message: expect.stringContaining('/items/1/left'),
  })
  expect(s.root.children[2].children[0].children[0].diagnostics[0].code).toBe(
    'reference',
  )
  expect(s.document).toEqual(reaction)
  if (duplicate.status !== 'draft') throw new Error()
  expect(
    s.dispatch({
      type: 'edit',
      id: duplicate.id,
      value: dependencySeed({ ...dependency, name: 'cost2' }).value,
    }).status,
  ).toBe('valid')
  expect(s.document.dependencies[2].name).toBe('cost2')
  expect(s.dispatch({ type: 'remove', id: deps.children[0].id }).status).toBe(
    'draft',
  )
  expect(s.valid).toBe(false)
  s.discard()
  expect(s.valid).toBe(true)
  expect(s.root.children[1].id).toBe(condition.id)
  expect(
    s.dispatch({
      type: 'edit',
      id: action.id,
      value: { kind: 'action', property: 'title' },
    }).status,
  ).toBe('draft')
  const expression = s.root.children[2].children[0].children[0]
  expect(expression.id).toBe(action.children[0].id)
  expect(expression.details.expectedType).toBe('string')
  expect(expression.diagnostics[0]).toMatchObject({
    code: 'type',
    field: 'expression',
  })
  expect(
    s.dispatch({
      type: 'edit',
      id: expression.id,
      value: { kind: 'expression', expression: literal('') },
    }).status,
  ).toBe('valid')
  expect(s.document.fulfill[0]).toEqual({
    property: 'title',
    value: literal(''),
  })
})

test('applies the host property allow-list on open, refresh, discard and replacement', () => {
  const host = structuredClone(context)
  host.sources = [
    context.sources[0],
    { scope: 'dependency', path: 'shown', type: 'boolean' },
  ]
  const s = createReactionSession(reaction, host)
  expect(s.valid).toBe(false)
  expect(s.root.children[0].children[1].diagnostics[0]).toMatchObject({
    code: 'source',
    message: 'Source indisponible ou ambiguë',
  })
  expect(
    reactionSources(reaction.dependencies, host).map((v) => v.path),
  ).toEqual(['price', 'cost'])
  s.discard()
  expect(s.valid).toBe(false)
  host.sources = context.sources
  expect(s.refresh().status).toBe('valid')
  const previous = s.root
  expect(() => s.replace({ ...reaction, when: literal(null) })).toThrow()
  expect(s.root).toEqual(previous)
  s.replace({ ...reaction, when: literal(true) })
  expect(ids(s.root)).toEqual(ids(previous))
  host.sources = []
  expect(s.refresh().status).toBe('draft')
  expect(s.document.when).toEqual(literal(true))
  expect(reactionSources(reaction.dependencies, host)).toEqual([])
})
test('keeps the adapter data-only and respects read-only trees', () => {
  for (const bad of [
    { ...reaction, run: 'alert(1)' },
    { ...reaction, fulfill: [{ ...reaction.fulfill[0], run: 'void 0' }] },
    { ...reaction, dependencies: [{ name: 'recursive', source: ref }] },
  ]) {
    expect(() => createReactionSession(bad, context)).toThrow()
  }
  const s = createReactionSession(reaction, context, { readOnly: true })
  const check = (node: StructureNode) => {
    expect(
      node.capabilities.every((c) => c === 'inspect' || c === 'expand'),
    ).toBe(true)
    node.children.forEach(check)
  }
  check(s.root)
  check(
    projectStructure(reactionAdapter, reaction, context, { readOnly: true }),
  )
  expect(s.dispatch({ type: 'remove', id: s.root.children[3].id }).status).toBe(
    'rejected',
  )
})

test('uses the shared tree keyboard commands to reorder aliases and transfer an action', async () => {
  const s = createReactionSession(reaction, context)
  const view = mount(StructureTree, {
    attachTo: document.body,
    props: { root: s.root, locale: 'fr', dispatch: s.dispatch },
  })
  try {
    const row = (name: string) =>
      view
        .findAll('[role=treeitem]')
        .find((el) => el.get('.fv-structure-name').text() === name)!
    await view.get('.fv-structure-tools > button').trigger('click')
    const cost = s.root.children[0].children[0]
    await row('[0] · cost').trigger('keydown', {
      key: 'ArrowDown',
      altKey: true,
    })
    await view.setProps({ root: s.root })
    expect(s.root.children[0].children[1].id).toBe(cost.id)
    const action = s.root.children[2].children[0]
    await row('[0] · value').trigger('keydown', { key: 'ContextMenu' })
    await view.get('[data-action=move]').trigger('click')
    await row('otherwise · Sinon').trigger('keydown', { key: 'Enter' })
    await view.get('[data-action=inside]').trigger('click')
    await view.setProps({ root: s.root })
    expect(ids(s.root.children[3].children[1])).toEqual(ids(action))
    expect(s.document.otherwise[1]).toEqual(reaction.fulfill[0])
  } finally {
    view.unmount()
  }
})
