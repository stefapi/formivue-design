import { expect, test } from 'vitest'
import {
  projectStructure,
  createStructureSession,
  hasCapability,
} from '@formivue-design/structure-editor'
import { dataSchemaAdapter, jsonValueAdapter } from '../structure'
import { dataSchemaSessionAdapter } from '../schemaSession'

test('projects linked fields, boolean schemas, tuples and definitions without following references', () => {
  const document = {
    type: 'object',
    properties: {
      'a/b~': {
        type: ['array', 'null'],
        prefixItems: [false],
        items: { $ref: '#/$defs/row' },
      },
    },
    required: ['a/b~'],
    $defs: {
      row: { type: 'object', properties: { next: { $ref: '#/$defs/row' } } },
    },
  }
  const original = JSON.stringify(document)
  const root = projectStructure(dataSchemaAdapter, document, {
    linked: new Set(['/properties/a~1b~0']),
    componentLabel: () => 'Table',
  })
  const [field, definition] = root.children
  expect(field.details).toMatchObject({
    linked: true,
    required: true,
    pointer: '/properties/a~1b~0',
    types: ['array', 'null'],
  })
  expect(field.label).toBe('Table')
  expect(hasCapability(field, 'rename')).toBe(false)
  expect(hasCapability(definition, 'rename')).toBe(true)
  expect(definition.path).toEqual(['$defs', 'row'])
  expect(definition.children[0].children).toEqual([])
  expect(field.children[0].kind).toBe('false')
  expect(field.children[0].path).toEqual([
    'properties',
    'a/b~',
    'prefixItems',
    0,
  ])
  expect(hasCapability(field.children[0], 'remove')).toBe(false)
  expect(hasCapability(field.children[1], 'remove')).toBe(true)
  expect(hasCapability(field, 'move')).toBe(false)
  expect(JSON.stringify(document)).toBe(original)
})
test('keeps test data addresses independent from schema pointers', () => {
  const root = projectStructure(
    jsonValueAdapter,
    { a: [{ price: 0 }, null] },
    undefined,
  )
  expect(root.children[0].children[0].children[0].path).toEqual([
    'a',
    0,
    'price',
  ])
  expect(root.children[0].children[1].kind).toBe('null')
  expect(hasCapability(root, 'remove')).toBe(false)
})

test('retains identities and retargets local descendants of definitions without touching anchors or other resources', () => {
  const original = {
    type: 'object' as const,
    properties: {
      alias: { $ref: '#/$defs/address/properties/city' },
      dynamic: { $dynamicRef: '#/$defs/address/properties/city' },
      anchor: { $ref: '#city' },
      remote: {
        $ref: 'https://example.org/schema#/$defs/address/properties/city',
      },
    },
    $defs: {
      address: {
        properties: { city: { type: 'string' as const, $anchor: 'city' } },
      },
    },
    allOf: [{ properties: { nested: { $ref: '#/$defs/address' } } }],
  }
  const s = createStructureSession(dataSchemaSessionAdapter, original, {})
  const definition = s.root.children.at(-1)!
  const city = definition.children[0]
  expect(
    s.dispatch({ type: 'rename', id: definition.id, name: 'a/b~ é' }).status,
  ).toBe('valid')
  const renamed = s.root.children.at(-1)!
  expect(renamed.id).toBe(definition.id)
  expect(renamed.children[0].id).toBe(city.id)
  expect(renamed.children[0].details?.pointer).toBe(
    '/$defs/a~1b~0 é/properties/city',
  )
  expect(s.document.properties).toEqual({
    ...original.properties,
    alias: { $ref: '#/%24defs/a~1b~0%20%C3%A9/properties/city' },
    dynamic: { $dynamicRef: '#/%24defs/a~1b~0%20%C3%A9/properties/city' },
  })
  expect(s.document.allOf).toEqual([
    { properties: { nested: { $ref: '#/%24defs/a~1b~0%20%C3%A9' } } },
  ])
  expect(original.properties.alias.$ref).toBe('#/$defs/address/properties/city')
})

test('applies external settings, protects tuple slots and removes only the trailing items schema', () => {
  const s = createStructureSession(
    dataSchemaSessionAdapter,
    {
      type: 'object',
      properties: {
        properties: {
          type: 'array',
          prefixItems: [false, { type: 'number' }],
          items: true,
        },
      },
    },
    {},
  )
  const [array] = s.root.children
  const [position, , tail] = array.children
  expect(s.dispatch({ type: 'remove', id: position.id }).status).toBe(
    'rejected',
  )
  expect(
    s.dispatch({
      type: 'changeType',
      id: position.id,
      node: { value: { type: 'string' } },
    }).status,
  ).toBe('valid')
  s.replace({
    ...s.document,
    required: ['properties'],
    unevaluatedProperties: false,
  })
  expect(s.root.children[0].details?.required).toBe(true)
  expect(s.root.children[0].children[0].id).toBe(position.id)
  expect(s.dispatch({ type: 'remove', id: tail.id }).status).toBe('valid')
  expect(s.document).toEqual({
    type: 'object',
    properties: {
      properties: {
        type: 'array',
        prefixItems: [{ type: 'string' }, { type: 'number' }],
      },
    },
    required: ['properties'],
    unevaluatedProperties: false,
  })
})

test('rejects dependency collisions, reserved names and linked renames without changing the source', () => {
  const original = {
    type: 'object' as const,
    properties: { first: {}, bound: {} },
    required: ['first'],
    dependentRequired: { first: ['bound'], unused: ['bound'] },
  }
  const s = createStructureSession(dataSchemaSessionAdapter, original, {
    linked: new Set(['/properties/bound']),
  })
  const [first, bound] = s.root.children
  for (const name of [
    'unused',
    'bound',
    '__proto__',
    'constructor',
    'prototype',
    ' ',
  ]) {
    expect(s.dispatch({ type: 'rename', id: first.id, name }).status).toBe(
      'rejected',
    )
  }
  expect(
    s.dispatch({ type: 'rename', id: bound.id, name: 'other' }).status,
  ).toBe('rejected')
  expect(s.document).toEqual(original)
  expect(
    s.dispatch({ type: 'rename', id: first.id, name: 'free' }).status,
  ).toBe('valid')
  expect(s.document.required).toEqual(['free'])
  expect(s.document.dependentRequired).toEqual({
    free: ['bound'],
    unused: ['bound'],
  })
})
