import type {
  DataSchema,
  FormDocuments,
} from '@formivue-design/formivue-transformer'
import {
  isJsonObject,
  jsonPointer,
  type JsonValue,
} from '@formivue/json-schema'
import type {
  StructureAdapter,
  StructureCapability,
  StructureChild,
  StructureDescriptor,
  StructureSlot,
} from '@formivue-design/structure-editor'

export interface SchemaContext {
  readonly linked?: ReadonlySet<string>
  readonly componentLabel?: (pointer: string) => string | undefined
}
export interface SchemaDetails {
  readonly pointer: string
  readonly linked: boolean
  readonly required?: boolean
  readonly types: readonly string[]
  readonly additions: readonly ('properties' | '$defs' | 'items')[]
}

// Mirror the builder's visible paths only. Never dereference a $ref into another editable subtree.
export const dataSchemaAdapter: StructureAdapter<
  FormDocuments['dataSchema'],
  SchemaContext,
  SchemaDetails
> = {
  id: 'data-schema',
  describe(document, context) {
    function visit(
      schema: DataSchema,
      path: string[],
      slot: StructureSlot,
      required?: boolean,
    ): StructureDescriptor<SchemaDetails> {
      const pointer = jsonPointer(path)
      const linked = !!context.linked?.has(pointer)
      const root = slot.kind === 'root'
      const shape = typeof schema === 'boolean' ? {} : schema
      const types =
        typeof schema === 'boolean'
          ? [String(schema)]
          : Array.isArray(shape.type)
            ? [...shape.type]
            : shape.type
              ? [shape.type]
              : []
      const children: StructureChild<SchemaDetails>[] = []
      const capabilities: StructureCapability[] = ['inspect']
      const additions: ('properties' | '$defs' | 'items')[] = []
      if (!root) capabilities.push('changeType')
      if (
        !root &&
        (typeof schema !== 'boolean' ||
          (slot.kind === 'property' && slot.collection === 'properties'))
      )
        capabilities.push('edit')
      if (slot.kind === 'property') {
        if (!linked) capabilities.push('rename')
        capabilities.push('remove')
      }
      if (slot.kind === 'fixed' && slot.name === 'items')
        capabilities.push('remove')
      function named(collection: 'properties' | '$defs') {
        const map = shape[collection]
        if (!isJsonObject(map)) return
        for (const [name, value] of Object.entries(map)) {
          if (typeof value !== 'boolean' && !isJsonObject(value)) continue
          const child = { kind: 'property', name, collection } as const
          children.push({
            slot: child,
            ...visit(
              value as DataSchema,
              [...path, collection, name],
              child,
              collection === 'properties'
                ? Array.isArray(shape.required) && shape.required.includes(name)
                : undefined,
            ),
          })
        }
      }
      named('properties')
      if (root || types.includes('object') || isJsonObject(shape.properties))
        additions.push('properties')
      if (root) {
        named('$defs')
        additions.push('$defs')
      } else {
        if (Array.isArray(shape.prefixItems))
          shape.prefixItems.forEach((value, index) => {
            if (typeof value !== 'boolean' && !isJsonObject(value)) return
            const child = {
              kind: 'item',
              collection: 'prefixItems',
              index,
            } as const
            children.push({
              slot: child,
              ...visit(value, [...path, 'prefixItems', String(index)], child),
            })
          })
        if (typeof shape.items === 'boolean' || isJsonObject(shape.items)) {
          const child = {
            kind: 'fixed',
            name: 'items',
            optional: true,
          } as const
          children.push({
            slot: child,
            ...visit(shape.items, [...path, 'items'], child),
          })
        } else if (types.includes('array')) additions.push('items')
      }
      if (additions.length) capabilities.push('add')
      if (children.length || additions.length) capabilities.push('expand')
      return {
        kind: Array.isArray(shape.type) ? 'union' : (types[0] ?? 'schema'),
        label:
          [
            slot.kind === 'property' && slot.collection === '$defs'
              ? '$defs'
              : undefined,
            linked && context.componentLabel?.(pointer),
            typeof shape.title === 'string' ? shape.title : undefined,
          ]
            .filter((v, i, a) => v && a.indexOf(v) === i)
            .join(' · ') || undefined,
        capabilities,
        details: { pointer, linked, required, types, additions },
        children,
      }
    }
    return visit(document, [], { kind: 'root' })
  },
}

export function valueDescriptor(
  kind: string,
  slot: StructureSlot,
  hasChildren: boolean,
): StructureDescriptor {
  const capabilities: StructureCapability[] = ['inspect', 'edit']
  if (slot.kind !== 'root' && kind !== 'missing') capabilities.push('remove')
  if (slot.kind === 'item') capabilities.push('reorder')
  if (hasChildren) capabilities.push('expand')
  return { kind, capabilities }
}

export function valueKind(data: JsonValue | undefined) {
  return data === undefined
    ? 'missing'
    : data === null
      ? 'null'
      : Array.isArray(data)
        ? 'array'
        : typeof data
}

export const jsonValueAdapter: StructureAdapter<JsonValue> = {
  id: 'json-value',
  describe(value) {
    function visit(data: JsonValue, slot: StructureSlot): StructureDescriptor {
      const children: StructureChild[] = []
      function add(v: JsonValue, child: StructureChild['slot']) {
        children.push({ slot: child, ...visit(v, child) })
      }
      if (Array.isArray(data))
        data.forEach((v, index) => add(v, { kind: 'item', index }))
      else if (isJsonObject(data)) {
        for (const [name, v] of Object.entries(data))
          add(v, { kind: 'property', name })
      }
      return {
        ...valueDescriptor(valueKind(data), slot, !!children.length),
        children,
      }
    }
    return visit(value, { kind: 'root' })
  },
}
