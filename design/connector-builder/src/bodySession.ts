import {
  bodyOperations,
  bodyComparisons,
  validateConnectorBody,
  type ConnectorBodyNode,
  type ConnectorJsonBody,
} from '@formivue/connectors'
import type {
  StructureSessionAdapter,
  StructureSlot,
  StructureSeed,
  StructureDraft,
  StructureIssue,
  StructureCapability,
  StructureDescriptor,
  StructureValidation,
} from '@formivue-design/structure-editor'
import { translate } from './headers'
import type { ConnectorField } from './index'

export type Kind =
  | 'map'
  | 'row'
  | 'formula'
  | 'if'
  | 'object'
  | 'array'
  | 'field'
  | 'string'
  | 'number'
  | 'boolean'
  | 'null'
export type Value = { kind: Kind; input: string }
export type Seed = StructureSeed<Value>
export type Row = StructureDraft<Value>
export interface Context {
  fields: readonly ConnectorField[]
  locale?: string
}
export interface BodyDetails {
  rowDepth: number
  canOmit: boolean
  sourceOnly: boolean
}
export const prop = (name: string) =>
  ({ kind: 'property', collection: 'properties', name }) as const
export const itemSlot = (index: number) =>
  ({ kind: 'item', collection: 'items', index }) as const
export function fixed(name: string, node: Seed, optional = false) {
  return { ...node, slot: { kind: 'fixed' as const, name, optional } }
}
export const seed = (kind: Kind, input = ''): Seed => ({
  value: { kind, input },
})
function decode(node: ConnectorBodyNode, optional = false): Seed {
  switch (node.kind) {
    case 'literal':
      return seed(
        node.value === null ? 'null' : (typeof node.value as Kind),
        String(node.value),
      )
    case 'field':
    case 'row':
      return seed(node.kind, node.path)
    case 'array':
      return {
        ...seed('array'),
        children: node.items.map((v, i) => ({
          ...decode(v, true),
          slot: itemSlot(i),
        })),
      }
    case 'object':
      return {
        ...seed('object'),
        children: Object.entries(node.properties).map(([k, v]) => ({
          ...decode(v, true),
          slot: prop(k),
        })),
      }
    case 'map':
      return {
        ...seed('map'),
        children: [
          fixed('source', decode(node.source)),
          fixed('template', decode(node.template, true)),
        ],
      }
    case 'formula':
    case 'if': {
      const children = [
        fixed('left', decode(node.left)),
        fixed('right', decode(node.right)),
      ]
      if (node.kind === 'if') {
        children.push(fixed('then', decode(node.then, optional)))
        if (node.else)
          children.push(fixed('else', decode(node.else, optional), optional))
      }
      return { ...seed(node.kind, node.op), children }
    }
  }
}
export function asSeed(row: Row): Seed {
  return {
    value: row.value,
    children: row.children.map((c) => {
      if (c.slot.kind === 'root') throw new Error('Invalid child')
      return { ...asSeed(c), slot: c.slot }
    }),
  }
}

function encode(r: Row): ConnectorBodyNode {
  const [a, b, yes, no] = r.children
  const { kind, input } = r.value
  switch (kind) {
    case 'field':
    case 'row':
      return { kind, path: input }
    case 'map':
      return {
        kind,
        source: encode(a) as Extract<
          ConnectorBodyNode,
          { kind: 'field' | 'row' }
        >,
        template: encode(b),
      }
    case 'formula':
      return {
        kind,
        op: input as (typeof bodyOperations)[number],
        left: encode(a),
        right: encode(b),
      }
    case 'if':
      return {
        kind,
        op: input as (typeof bodyComparisons)[number],
        left: encode(a),
        right: encode(b),
        then: encode(yes),
        ...(no ? { else: encode(no) } : {}),
      }
    case 'array':
      return { kind, items: r.children.map(encode) }
    case 'object':
      return {
        kind,
        properties: Object.fromEntries(
          r.children.map((child) => [
            child.slot.kind === 'property' ? child.slot.name : '',
            encode(child),
          ]),
        ),
      }
    case 'string':
      return { kind: 'literal', value: input }
    case 'number':
      return { kind: 'literal', value: Number(input) }
    case 'boolean':
      return { kind: 'literal', value: input === 'true' }
    case 'null':
      return { kind: 'literal', value: null }
  }
}
export function describeBody(
  kind: string,
  slot: StructureSlot,
  rowDepth: number,
  canOmit: boolean,
  hasElse: boolean,
): StructureDescriptor<BodyDetails> {
  const capabilities: StructureCapability[] = ['inspect']
  const sourceOnly = slot.kind === 'fixed' && slot.name === 'source'
  if (!sourceOnly || rowDepth) capabilities.push('changeType')
  if (slot.kind === 'property') capabilities.push('rename')
  if (slot.kind === 'fixed' && slot.name === 'else' && canOmit)
    capabilities.push('remove')
  if (slot.kind === 'item' || slot.kind === 'property')
    capabilities.push('move', 'reorder', 'duplicate', 'remove')
  if (['map', 'if', 'formula', 'object', 'array'].includes(kind))
    capabilities.push('expand')
  if (!['object', 'array', 'map', 'null'].includes(kind))
    capabilities.push('edit')
  if (
    kind === 'object' ||
    kind === 'array' ||
    (kind === 'if' && canOmit && !hasElse)
  )
    capabilities.push('add')
  const dropSlot =
    kind === 'object'
      ? { kind: 'property' as const, collection: 'properties' }
      : kind === 'array'
        ? { kind: 'item' as const, collection: 'items' }
        : undefined
  return {
    kind,
    capabilities,
    details: { rowDepth, canOmit, sourceOnly },
    dropSlot,
  }
}
export function scope(r: Row, ancestors: readonly Row[]) {
  let rowDepth = 0,
    canOmit = false
  let source: Row | undefined
  for (let i = 0; i < ancestors.length; i++) {
    const parent = ancestors[i],
      child = ancestors[i + 1] ?? r
    const slot = child.slot
    if (
      parent.value.kind === 'map' &&
      slot.kind === 'fixed' &&
      slot.name === 'template'
    ) {
      rowDepth++
      source = parent.children[0]
      canOmit = true
    } else if (
      slot.kind !== 'fixed' ||
      (slot.name !== 'then' && slot.name !== 'else')
    )
      canOmit = slot.kind === 'item' || slot.kind === 'property'
  }
  return { rowDepth, canOmit, source }
}
function inspectBody(
  root: Row,
  context: Context,
): StructureValidation<ConnectorJsonBody> {
  const t = translate(context.locale)
  const fields = new Map(context.fields.map((f) => [f.path, f]))
  const issues: StructureIssue[] = []
  let malformed = false
  function visit(r: Row, depth: number, scoped: boolean, optional: boolean) {
    const { kind, input } = r.value
    const issue = (field: string, message: string) =>
      issues.push({
        id: r.id,
        field,
        message,
        severity: 'error',
        code: 'invalid-' + field,
      })
    if (depth > 32) {
      issue(
        'type',
        t(
          'Maximum depth reached',
          'Profondeur maximale atteinte',
          'Profundidad máxima superada',
        ),
      )
      return
    }
    if (
      r.slot.kind === 'property' &&
      (!r.slot.name.trim() ||
        ['__proto__', 'constructor', 'prototype'].includes(r.slot.name))
    )
      issue(
        'name',
        t(
          'Invalid property name',
          'Nom de propriété invalide',
          'Nombre de propiedad no válido',
        ),
      )
    if (kind === 'number' && (!input.trim() || !Number.isFinite(Number(input))))
      issue(
        'value',
        t('Enter a number', 'Saisissez un nombre', 'Introduce un número'),
      )
    if (
      kind === 'row' &&
      (!scoped ||
        (input &&
          !input
            .split('.')
            .every(
              (k) =>
                /^[\p{L}\p{N}_-]+$/u.test(k) &&
                !['constructor', 'prototype', '__proto__'].includes(k),
            )))
    )
      issue(
        'value',
        t(
          'Invalid row path or scope',
          'Chemin ou portée de ligne invalide',
          'Ruta o ámbito de fila no válido',
        ),
      )
    if (kind === 'field') {
      const field = fields.get(input)
      if (!field)
        issue(
          'value',
          t(
            'Select an available field',
            'Sélectionnez un champ disponible',
            'Selecciona un campo disponible',
          ),
        )
      else if (
        r.slot.kind === 'fixed' &&
        r.slot.name === 'source' &&
        field.type &&
        field.type !== 'array'
      )
        issue(
          'value',
          t('Choose a list', 'Choisissez une liste', 'Elige una lista'),
        )
    }
    const expected =
      kind === 'map'
        ? ['source', 'template']
        : kind === 'formula'
          ? ['left', 'right']
          : kind === 'if'
            ? [
                'left',
                'right',
                'then',
                ...(optional && r.children.length === 3 ? [] : ['else']),
              ]
            : []
    if (
      kind !== 'object' &&
      kind !== 'array' &&
      r.children.length !== expected.length
    )
      malformed = true
    if (kind === 'map' && !['field', 'row'].includes(r.children[0]?.value.kind))
      malformed = true
    r.children.forEach((child, i) => {
      const s = child.slot
      if (
        kind === 'object'
          ? s.kind !== 'property' || s.collection !== 'properties'
          : kind === 'array'
            ? s.kind !== 'item' || s.collection !== 'items'
            : s.kind !== 'fixed' || s.name !== expected[i]
      )
        malformed = true
      const mapped = kind === 'map' && i === 1
      visit(
        child,
        depth + 1,
        scoped || mapped,
        kind === 'object' ||
          kind === 'array' ||
          mapped ||
          (kind === 'if' && i >= 2 && optional),
      )
    })
  }
  visit(root, 0, false, false)
  if (malformed) return { status: 'rejected', reason: 'invalid-body-slot' }
  if (issues.length) return { status: 'draft', issues }
  const document: ConnectorJsonBody = { kind: 'json', value: encode(root) }
  try {
    validateConnectorBody(document)
  } catch {
    return {
      status: 'draft',
      issues: [
        {
          id: root.id,
          severity: 'error',
          code: 'invalid-body',
          message: t(
            'Invalid or oversized body',
            'Corps invalide ou trop volumineux',
            'Cuerpo no válido o demasiado grande',
          ),
        },
      ],
    }
  }
  return { status: 'valid', document }
}
export const connectorBodySessionAdapter: StructureSessionAdapter<
  ConnectorJsonBody,
  Value,
  Context,
  BodyDetails
> = {
  rootPath: ['value'],
  open(body) {
    validateConnectorBody(body)
    return decode(body.value)
  },
  describeNode(r, ancestors, context) {
    const { rowDepth, canOmit } = scope(r, ancestors)
    const descriptor = describeBody(
      r.value.kind,
      r.slot,
      rowDepth,
      canOmit,
      r.children.length === 4,
    )
    if (r.slot.kind !== 'fixed') return descriptor
    const t = translate(context.locale)
    const labels: Record<string, string> = {
      source: t('List', 'Liste', 'Lista'),
      template: t('Each row', 'Par ligne', 'Por fila'),
      left: t('Left', 'Gauche', 'Izquierda'),
      right: t('Right', 'Droite', 'Derecha'),
      then: t('Then', 'Alors', 'Entonces'),
      else: t('Else', 'Sinon', 'Si no'),
    }
    return { ...descriptor, label: labels[r.slot.name] }
  },
  validate(root, previous, command, context, { before }) {
    if (command.type === 'edit') {
      function find(row: Row): Row | undefined {
        if (row.id === command.id) return row
        for (const child of row.children) {
          const found = find(child)
          if (found) return found
        }
      }
      if (find(before)?.value.kind !== command.value.kind)
        return { status: 'rejected', reason: 'use-change-type' }
    }
    return inspectBody(root, context)
  },
}
