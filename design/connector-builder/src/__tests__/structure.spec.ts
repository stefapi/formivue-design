import { connectorBodySessionAdapter } from '../bodySession'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, shallowRef } from 'vue'
import {
  StructureTree,
  type StructurePropertyContext,
} from '@formivue-design/structure-editor/vue'
import { expect, test } from 'vitest'
import {
  projectStructure,
  createStructureSession,
  hasCapability,
} from '@formivue-design/structure-editor'
import {
  connectorBodyAdapter,
  formDataAdapter,
  formDataSessionAdapter,
} from '../structure'
import type { ConnectorJsonBody } from '@formivue/connectors'

test('separates structural slots, editable properties and row scopes', () => {
  const body: ConnectorJsonBody = {
    kind: 'json',
    value: {
      kind: 'map',
      source: { kind: 'field', path: 'products' },
      template: {
        kind: 'object',
        properties: {
          total: {
            kind: 'if',
            op: 'gt',
            left: { kind: 'row', path: 'qty' },
            right: { kind: 'literal', value: 0 },
            then: {
              kind: 'formula',
              op: 'multiply',
              left: { kind: 'row', path: 'qty' },
              right: { kind: 'field', path: 'price' },
            },
            else: { kind: 'literal', value: null },
          },
        },
      },
    },
  }
  const before = JSON.stringify(body)
  const [source, template] = projectStructure(
    connectorBodyAdapter,
    body,
    undefined,
  ).children
  expect(source.details).toMatchObject({ sourceOnly: true, rowDepth: 0 })
  expect(hasCapability(source, 'changeType')).toBe(false)
  expect(hasCapability(template, 'move')).toBe(false)
  expect(hasCapability(template, 'add')).toBe(true)
  const total = template.children[0]
  expect(hasCapability(total, 'duplicate')).toBe(true)
  const [left, , formula, fallback] = total.children
  expect(left.details?.rowDepth).toBe(1)
  expect(hasCapability(left, 'remove')).toBe(false)
  expect(hasCapability(fallback, 'remove')).toBe(true)
  expect(formula.children[0].path).toEqual([
    'value',
    'template',
    'properties',
    'total',
    'then',
    'left',
  ])
  expect(hasCapability(formula.children[0], 'move')).toBe(false)
  expect(JSON.stringify(body)).toBe(before)
})
test('keeps repeated multipart names distinct and leaves values outside the projection', () => {
  const root = projectStructure(
    formDataAdapter,
    {
      kind: 'multipart',
      parts: [
        { kind: 'literal', name: 'part', value: 'private-value' },
        { kind: 'file', name: 'part', path: 'documents' },
      ],
    },
    undefined,
  )
  expect(root.children.map((n) => n.path)).toEqual([
    ['parts', 0],
    ['parts', 1],
  ])
  expect(root.children[0].id).not.toEqual(root.children[1].id)
  expect(JSON.stringify(root)).not.toContain('private-value')
  expect(root.children[1].kind).toBe('file')
})
test('retains the runtime validation boundary', () => {
  expect(() =>
    projectStructure(
      connectorBodyAdapter,
      { kind: 'json', value: { kind: 'row', path: 'x' } },
      undefined,
    ),
  ).toThrow(/relative/)
})

test('holds invalid multipart bindings until corrected and retains the remaining row on deletion', () => {
  const first = {
    kind: 'literal',
    name: 'part',
    value: 'private-value',
  } as const
  const file = { kind: 'file', name: 'part', path: 'docs' } as const
  const session = createStructureSession(
    formDataSessionAdapter,
    { kind: 'multipart', parts: [first, file] },
    undefined,
  )
  const [a, b] = session.root.children
  expect(
    session.dispatch({ type: 'edit', id: b.id, value: { ...file, path: '' } })
      .status,
  ).toBe('draft')
  expect(session.root.children[1].diagnostics[0].code).toBe('invalid-form')
  session.dispatch({
    type: 'edit',
    id: a.id,
    value: { ...first, value: 'updated' },
  })
  expect(session.root.children[0].diagnostics).toEqual([])
  expect(session.root.children[1].diagnostics[0].code).toBe('invalid-form')
  expect(session.document.parts[1]).toEqual(file)
  expect(session.draft.children[1].value).toMatchObject({ path: '' })
  expect(
    session.dispatch({
      type: 'edit',
      id: b.id,
      value: { ...file, path: 'attachments' },
    }).status,
  ).toBe('valid')
  session.dispatch({ type: 'remove', id: a.id })
  expect(session.root.children[0]).toMatchObject({
    id: b.id,
    path: ['parts', 0],
  })
  expect(session.document.parts).toEqual([{ ...file, path: 'attachments' }])
  expect(JSON.stringify(session.document)).not.toContain('"id"')
})

test('validates new parts on their own row and requires explicit type changes', () => {
  const s = createStructureSession(
    formDataSessionAdapter,
    { kind: 'urlencoded', parts: [] },
    undefined,
  )
  const file = { kind: 'file', name: 'doc', path: 'docs' } as const
  const literal = { kind: 'literal', name: 'doc', value: 'text' } as const
  expect(
    s.dispatch({
      type: 'add',
      id: s.root.id,
      slot: { kind: 'item', collection: 'parts', index: 0 },
      node: { value: file },
    }).status,
  ).toBe('draft')
  const row = s.root.children[0]
  expect(row.diagnostics[0].code).toBe('invalid-form')
  expect(s.dispatch({ type: 'edit', id: row.id, value: literal }).status).toBe(
    'rejected',
  )
  expect(s.document.parts).toEqual([])
  expect(
    s.dispatch({ type: 'changeType', id: row.id, node: { value: literal } })
      .status,
  ).toBe('valid')
  expect(s.root.children[0].id).toBe(row.id)
  expect(s.document.parts).toEqual([literal])
})

test('moves and duplicates multipart rows from the public Vue tree, preserving names and bindings', async () => {
  const first = { kind: 'literal', name: 'part', value: 'text' } as const
  const file = { kind: 'file', name: 'part', path: 'docs' } as const
  const session = createStructureSession(
    formDataSessionAdapter,
    { kind: 'multipart', parts: [first, file] },
    undefined,
  )
  const root = shallowRef(session.root)
  const view = mount(
    defineComponent({
      setup: () => () =>
        h(StructureTree, {
          root: root.value,
          dispatch: session.dispatch,
          onCommand: () => {
            root.value = session.root
          },
        }),
    }),
    { attachTo: document.body },
  )
  try {
    const rows = () => view.findAll('[role=treeitem]')
    await rows()[1].trigger('keydown', { key: 'd', ctrlKey: true })
    await nextTick()
    expect(document.activeElement).toBe(rows()[2].element)
    const id = root.value.children[1].id
    await rows()[2].trigger('keydown', { key: 'ArrowDown', altKey: true })
    await nextTick()
    expect(document.activeElement).toBe(rows()[3].element)
    expect(root.value.children[2].id).toBe(id)
    expect(session.document.parts).toEqual([first, file, first])
    await rows()[3].trigger('contextmenu')
    await view.get('[data-action=remove]').trigger('click')
    await nextTick()
    expect(session.document.parts).toEqual([first, file])
    expect(document.activeElement).toBe(rows()[0].element)
  } finally {
    view.unmount()
  }
})

test('keeps the property error bound to the moved multipart field and clears it after correction', async () => {
  const session = createStructureSession(
    formDataSessionAdapter,
    {
      kind: 'multipart',
      parts: [
        { kind: 'file', name: 'invoice', path: 'docs' },
        { kind: 'literal', name: 'notes', value: 'private' },
      ],
    },
    undefined,
  )
  const id = session.root.children[0].id
  const edit = (path: string) =>
    session.dispatch({
      type: 'edit',
      id,
      value: { kind: 'file', name: 'invoice', path },
    })
  edit('')
  const view = mount(StructureTree, {
    attachTo: document.body,
    props: { root: session.root },
    slots: {
      properties: ({ node, field }: StructurePropertyContext) =>
        node.kind === 'file'
          ? h('input', { ...field('path'), 'aria-label': 'File binding' })
          : [],
    },
  })
  try {
    expect(session.dispatch({ type: 'reorder', id, at: 1 }).status).toBe(
      'draft',
    )
    await view.setProps({ root: session.root })
    await view.get('.fv-structure-first').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(
      view.get('[aria-label="File binding"]').element,
    )
    expect(view.get('.fv-structure-path').text()).toContain('/parts/1')
    expect(view.get('aside').text()).toContain('Invalid form field')
    expect(view.text()).not.toContain('private')
    expect(edit('invoices').status).toBe('valid')
    await view.setProps({ root: session.root })
    expect(view.find('.fv-structure-diagnostics').exists()).toBe(false)
    expect(session.document.parts[1]).toMatchObject({
      name: 'invoice',
      path: 'invoices',
    })
  } finally {
    view.unmount()
  }
})

test('moves a body item between collections with stable identity, without moving a formula operand', () => {
  const session = createStructureSession(
    connectorBodySessionAdapter,
    {
      kind: 'json',
      value: {
        kind: 'object',
        properties: {
          price: {
            kind: 'formula',
            op: 'add',
            left: { kind: 'literal', value: 1 },
            right: { kind: 'literal', value: 2 },
          },
          lines: { kind: 'array', items: [] },
        },
      },
    },
    { fields: [] },
  )
  const [price, list] = session.root.children
  const slot = { kind: 'item', collection: 'items', index: 0 } as const
  expect(
    session.dispatch({
      type: 'move',
      id: price.children[0].id,
      parentId: list.id,
      slot,
    }).status,
  ).toBe('rejected')
  expect(
    session.dispatch({ type: 'move', id: price.id, parentId: list.id, slot })
      .status,
  ).toBe('valid')
  expect(session.root.children[0].children[0].children[0].id).toBe(
    price.children[0].id,
  )
  expect(
    session.dispatch({
      type: 'move',
      id: price.id,
      parentId: session.root.id,
      slot: { kind: 'property', collection: 'properties', name: 'price' },
    }).status,
  ).toBe('valid')
  expect(session.root.children[1].id).toBe(price.id)
  expect(session.document.value).toMatchObject({
    properties: { lines: { items: [] }, price: { kind: 'formula', op: 'add' } },
  })
})
