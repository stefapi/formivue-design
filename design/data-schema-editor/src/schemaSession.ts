import type { FormDocuments } from '@formivue-design/formivue-transformer'
import {
  type JsonObject,
  dataSchemaLocations,
  dataSchemaResources,
  isJsonObject,
  jsonPointer,
  pointerSegments,
  valueAt,
} from '@formivue/json-schema'
import type {
  StructureDescriptor,
  StructureSeed,
  StructureSessionAdapter,
} from '@formivue-design/structure-editor'
import {
  dataSchemaAdapter,
  type SchemaContext,
  type SchemaDetails,
} from './structure'
import { setRequiredProperty } from './schema-rules'
import { types } from './keywords'
type Model = FormDocuments['dataSchema']
type Schema = Record<string, unknown>
const own = (object: object, key: string) =>
  Object.prototype.hasOwnProperty.call(object, key)

function mapAt(schema: Record<string, unknown>, key: string) {
  const map = schema[key]
  return isJsonObject(map) ? map : {}
}

function replaceKey(map: object, from: string, to: string) {
  return Object.fromEntries(
    Object.entries(map).map(([name, value]) => [
      name === from ? to : name,
      value,
    ]),
  )
}

// Pointer references to a renamed field (including descendants) still point
// into the same resource. Anchors and references to other resources are stable.
function retargetPointers(
  original: Model,
  next: Model,
  path: string[],
  name: string,
) {
  const paths = [path]
  if (path[path.length - 2] === 'properties')
    paths.push([
      ...path.slice(0, -2),
      'dependentSchemas',
      path[path.length - 1],
    ])
  const changedPath = (segments: string[]) => {
    const relocated = paths.find((path) =>
      path.every((part, index) => segments[index] === part),
    )
    return relocated
      ? [...relocated.slice(0, -1), name, ...segments.slice(relocated.length)]
      : segments
  }
  const registry = dataSchemaResources(original)
  for (const sourcePath of dataSchemaLocations(original)) {
    const source = valueAt(original, sourcePath)
    if (!isJsonObject(source)) continue
    for (const keyword of ['$ref', '$dynamicRef']) {
      const ref = source[keyword]
      if (typeof ref !== 'string') continue
      const fragment = ref.indexOf('#')
      if (fragment === -1) continue
      const target = registry.resolve(source, ref)
      if (target?.document !== original) continue
      const resolvedPath = changedPath(target.path)
      if (resolvedPath === target.path) continue
      const address = decodeURIComponent(ref.slice(fragment + 1))
      if (!address.startsWith('/')) continue
      const referenceLength = pointerSegments(address).length
      const targetPath = resolvedPath.slice(-referenceLength)
      const updated = valueAt(next, changedPath(sourcePath)) as Record<
        string,
        unknown
      >
      updated[keyword] =
        ref.slice(0, fragment + 1) +
        jsonPointer(targetPath).split('/').map(encodeURIComponent).join('/')
    }
  }
}

function rename(original: Model, next: Model, path: string[], name: string) {
  const previous = path[path.length - 1]
  const keyword = path[path.length - 2]
  const target = valueAt(next, path.slice(0, -2)) as Schema
  const map = mapAt(target, keyword)
  if (previous === name) return
  if (!validName(name) || own(map, name)) throw new Error('invalid-name')
  target[keyword] = replaceKey(map, previous, name)
  if (keyword === 'properties') {
    const renamed = (items: unknown[]) => [
      ...new Set(items.map((key) => (key === previous ? name : key))),
    ]
    if (Array.isArray(target.required))
      target.required = renamed(target.required)
    for (const key of ['dependentRequired', 'dependentSchemas']) {
      if (!isJsonObject(target[key])) continue
      const rules = mapAt(target, key)
      if (own(rules, previous) && own(rules, name))
        throw new Error('dependency-conflict')
      const result = replaceKey(rules, previous, name)
      target[key] =
        key === 'dependentRequired'
          ? Object.fromEntries(
              Object.entries(result).map(([trigger, keys]) => [
                trigger,
                Array.isArray(keys) ? renamed(keys) : keys,
              ]),
            )
          : result
    }
  }
  retargetPointers(original, next, path, name)
}
function validName(name: string) {
  return (
    !!name.trim() && !['__proto__', 'prototype', 'constructor'].includes(name)
  )
}
type Descriptor = StructureDescriptor<SchemaDetails>
export interface SchemaValue {
  readonly descriptor?: Omit<Descriptor, 'children'>
  readonly type?: string
  readonly description?: string
  readonly required?: boolean
}
function seed({
  children,
  ...descriptor
}: Descriptor): StructureSeed<SchemaValue> {
  return {
    value: { descriptor },
    children: children?.map((child) => ({ ...seed(child), slot: child.slot })),
  }
}
function typed(type: string): boolean | JsonObject {
  if (type === 'true' || type === 'false') return type === 'true'
  if (!type) return {}
  if (!types.some((t) => t === type)) throw new Error('invalid-type')
  return { type }
}

// Apply a single semantic edit to a copy of the complete schema. Unprojected
// keywords, resources and branches remain owned by the source document.
export const dataSchemaSessionAdapter: StructureSessionAdapter<
  Model,
  SchemaValue,
  SchemaContext,
  SchemaDetails
> = {
  reopenOnCommit: true,
  open(document, context) {
    return seed(dataSchemaAdapter.describe(document, context))
  },
  describeNode(row) {
    return row.value.descriptor!
  },
  validate(_draft, next, command, context, { sourcePath, sourceSlot }) {
    const path = sourcePath.map(String)
    const name = path[path.length - 1]
    const target = valueAt(next, path)
    const reject = (reason: string) => ({ status: 'rejected' as const, reason })
    try {
      switch (command.type) {
        case 'refresh':
          break
        case 'rename': {
          if (context.linked?.has(jsonPointer(path))) return reject('linked')
          const original = structuredClone(next)
          rename(original, next, path, command.name)
          break
        }
        case 'remove': {
          if (sourceSlot.kind === 'fixed' && sourceSlot.name === 'items') {
            delete (valueAt(next, path.slice(0, -1)) as Schema).items
          } else {
            const collection = path[path.length - 2]
            const parent = valueAt(next, path.slice(0, -2)) as Schema
            const map = mapAt(parent, collection)
            delete map[name]
            if (!Object.keys(map).length) delete parent[collection]
            if (collection === 'properties')
              setRequiredProperty(parent, name, false)
          }
          break
        }
        case 'changeType': {
          const type = command.node.value.type
          if (type === undefined) return reject('invalid-type')
          const replacement = typed(type)
          if (typeof replacement === 'boolean' || typeof target === 'boolean') {
            const parent = valueAt(next, path.slice(0, -1)) as Schema
            parent[name] = replacement
          } else if (isJsonObject(target)) {
            if (type) target.type = type
            else delete target.type
          }
          break
        }
        case 'edit': {
          if (command.value.description !== undefined && isJsonObject(target)) {
            if (command.value.description)
              target.description = command.value.description
            else delete target.description
          }
          if (command.value.required !== undefined) {
            if (
              sourceSlot.kind !== 'property' ||
              sourceSlot.collection !== 'properties'
            )
              return reject('invalid-slot')
            setRequiredProperty(
              valueAt(next, path.slice(0, -2)) as Schema,
              name,
              command.value.required,
            )
          }
          break
        }
        case 'add': {
          if (!isJsonObject(target)) return reject('invalid-slot')
          const slot = command.slot
          const child = typed(command.node.value.type ?? 'string')
          if (
            slot.kind === 'fixed' &&
            slot.name === 'items' &&
            !own(target, 'items') &&
            [target.type].flat().includes('array')
          ) {
            target.items = child
          } else if (
            slot.kind === 'property' &&
            (slot.collection === 'properties' || slot.collection === '$defs')
          ) {
            const key = slot.collection
            if (key === '$defs' && path.length) return reject('invalid-slot')
            if (
              key === 'properties' &&
              path.length &&
              !isJsonObject(target.properties) &&
              ![target.type].flat().includes('object')
            )
              return reject('invalid-slot')
            const fields = mapAt(target, key)
            if (!validName(slot.name) || own(fields, slot.name))
              return reject('invalid-name')
            target[key] = { ...fields, [slot.name]: child }
          } else return reject('invalid-slot')
          break
        }
        default:
          return reject('forbidden')
      }
      return { status: 'valid', document: next }
    } catch (error) {
      return reject(error instanceof Error ? error.message : String(error))
    }
  },
}
