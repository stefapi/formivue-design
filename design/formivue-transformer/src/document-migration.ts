import {
  copyJson,
  DocumentValidationError,
  isJsonObject,
  jsonPointer,
  readDocumentI18n,
  readDocumentTranslations,
  type ISchema,
  type JsonObject,
  type JsonValue,
} from '@formivue/json-schema'
import { type FormDocuments, type UiDocumentNode } from './documents'
import {
  standardDocumentContracts,
  type DocumentComponentContract,
  type DocumentContractOptions,
} from './document-contracts'
import { schemaLookup, type DataSchema } from './document-schema'
import { uiTextShape, type UiTranslations } from './document-i18n'
import type { IFormivueSchema } from './index'

type ObjectSchema = Exclude<DataSchema, boolean>
type LegacySchema = ISchema & { 'x-designable-id'?: string }
const schemaVersion = 'https://json-schema.org/draft/2020-12/schema'
const dataKeywords = [
  'const',
  'format',
  'pattern',
  'multipleOf',
  'maximum',
  'minimum',
  'exclusiveMaximum',
  'exclusiveMinimum',
  'maxLength',
  'minLength',
  'maxItems',
  'minItems',
  'uniqueItems',
  'maxProperties',
  'minProperties',
  'additionalProperties',
  'allOf',
  'anyOf',
  'oneOf',
  'not',
]

function clean<T>(value: T): T {
  return copyJson(value, true) as T
}

// The canvas stores model and view annotations side by side for each locale.
export function splitCanvasTranslations(
  translations: unknown = {},
  isVoid = false,
) {
  readDocumentTranslations(
    translations,
    isVoid ? uiTextShape : { ...uiTextShape, title: true, description: true },
  )
  const model: NonNullable<ObjectSchema['x-i18n']> = {}
  const ui: UiTranslations = {}
  for (const [tag, entry] of Object.entries(translations as JsonObject)) {
    if (!isJsonObject(entry)) continue
    const { field, props, ...texts } = entry
    if (field || props)
      ui[tag] = clean({ field, props }) as UiTranslations[string]
    if (Object.keys(texts).length) model[tag] = clean(texts)
  }

  return { model, ui }
}

/** Replace the view layer only, preserving the original locale spelling and model texts. */
export function replaceCanvasUiTranslations(
  translations: unknown,
  updated: UiTranslations = {},
) {
  const { model } = splitCanvasTranslations(translations)
  const original = Object.keys((translations ?? {}) as object)
  const tags = new Map(
    original.map((tag) => [Intl.getCanonicalLocales(tag)[0], tag]),
  )
  readDocumentTranslations(updated, uiTextShape)
  const result: Record<
    string,
    UiTranslations[string] & NonNullable<ObjectSchema['x-i18n']>[string]
  > = { ...model }
  for (const [locale, texts] of Object.entries(updated)) {
    const tag = tags.get(Intl.getCanonicalLocales(locale)[0]) ?? locale
    result[tag] = { ...model[tag], ...texts }
  }
  return Object.keys(result).length ? result : undefined
}

function infer(values: unknown[]): ObjectSchema {
  const schemas: ObjectSchema[] = []
  const typed = new Map<string, unknown[]>()
  for (const value of values) {
    const type = Array.isArray(value)
      ? 'array'
      : value === null
        ? 'null'
        : typeof value
    const group = typed.get(type) ?? []
    group.push(value)
    typed.set(type, group)
  }
  for (const [type, items] of typed) {
    if (type === 'object') {
      const properties: Record<string, DataSchema> = Object.fromEntries(
        [...new Set(items.flatMap((item) => Object.keys(item)))].map((key) => [
          key,
          infer(
            items.flatMap((item) =>
              Object.prototype.hasOwnProperty.call(item, key)
                ? [item[key]]
                : [],
            ),
          ),
        ]),
      )
      schemas.push({ type, properties })
    } else if (type === 'array') {
      schemas.push({ type, items: infer(items.flat()) })
    } else {
      schemas.push({ type })
    }
  }
  return schemas.length > 1 ? { anyOf: schemas } : (schemas[0] ?? {})
}

export function inlineBinding(value: string): string | undefined {
  const path = value.match(
    /^\s*\{\{\s*\$form\.getValuesIn\((\[[\s\S]*\])\)\s*\}\}\s*$/u,
  )?.[1]
  if (path) {
    try {
      const segments = JSON.parse(path)
      if (
        Array.isArray(segments) &&
        segments.every((key) => typeof key === 'string')
      )
        return jsonPointer(segments)
    } catch {
      return
    }
  }
  const name = value.match(/^\s*\{\{\s*\$values\.([\w.]+)\s*\}\}\s*$/u)?.[1]
  if (name) return jsonPointer(name.split('.'))
}

function migrateFieldSchema(
  field: LegacySchema,
  node: UiDocumentNode,
  expected?: DocumentComponentContract,
): ObjectSchema {
  const legacyTypes = {
    'string[]': ['array'],
    'Array<object>': ['array'],
    'Array<string | number>': ['array'],
    'string | number': ['string', 'number'],
  }
  const expectedTypes = expected?.types ?? []
  const type =
    node.kind === 'object' || node.kind === 'array'
      ? [node.kind]
      : expectedTypes.length
        ? expectedTypes
        : (legacyTypes[field.type] ?? (field.type ? [field.type] : []))
  const schema: ObjectSchema = Object.fromEntries(
    dataKeywords.flatMap((name) =>
      field[name] === undefined ? [] : [[name, field[name]]],
    ),
  )
  if (type.length) schema.type = type.length === 1 ? type[0] : [...type]
  if (field.items && !node.item && !Array.isArray(field.items))
    schema.items = clean(field.items) as DataSchema
  if (expected?.items && !schema.items)
    schema.items = {
      type:
        expected.items.length === 1 ? expected.items[0] : [...expected.items],
    }
  if (Array.isArray(field.enum)) {
    const values = field.enum.map((option) =>
      isJsonObject(option) ? option.value : option,
    )
    if (field.enum.some(isJsonObject) || expected?.enumFromOptions === false)
      node.options = clean(
        field.enum.map((option) =>
          isJsonObject(option) ? option : { label: option, value: option },
        ),
      ) as JsonObject[]
    if (expected?.enumFromOptions !== false && values.length) {
      if (schema.type === 'array')
        schema.items = { ...(schema.items as ObjectSchema), enum: values }
      else schema.enum = values
    }
  }
  return clean(schema)
}

export function splitFormSchema(
  legacy: IFormivueSchema,
  values?: JsonObject,
  { contracts = standardDocumentContracts }: DocumentContractOptions = {},
): FormDocuments {
  const dataSchema: ObjectSchema = {
    $schema: schemaVersion,
    type: 'object',
    properties: {},
  }
  const initial: JsonObject = {}
  const derived: {
    name: string
    schema: DataSchema
    data: JsonValue
    node: UiDocumentNode
  }[] = []
  let nextId = 0

  function nodeFor(
    key: string,
    legacy: LegacySchema,
    schema: ObjectSchema,
    data: JsonObject,
    item = false,
  ): UiDocumentNode {
    const component = legacy['x-component'] as string
    let props = clean({ ...legacy['x-component-props'] }) as JsonObject
    const contract = contracts.resolve(component, props)
    const kind: UiDocumentNode['kind'] =
      contract?.kind ??
      (legacy.type === 'void'
        ? 'void'
        : legacy.type === 'object'
          ? 'object'
          : legacy.type === 'array' && isJsonObject(legacy.items)
            ? 'array'
            : 'field')
    const node: UiDocumentNode = {
      id: legacy['x-designable-id'] ?? `field-${++nextId}`,
      key,
      kind,
      ...(component ? { component } : {}),
      ...(kind === 'void' || item ? {} : { bind: jsonPointer([key]) }),
    }
    const field = clean(
      Object.fromEntries(
        Object.entries(legacy).filter(
          ([name]) =>
            ['title', 'description', 'readOnly', 'writeOnly'].includes(name) ||
            (name.startsWith('x-') &&
              ![
                'x-i18n',
                'x-component',
                'x-component-props',
                'x-index',
                'x-designable-id',
                'x-value',
              ].includes(name)),
        ),
      ),
    ) as JsonObject
    if (Object.keys(field).length) node.field = field
    const initialValue =
      legacy['x-value'] ??
      legacy.default ??
      (component === 'Text' ? props.content : undefined)
    if (component === 'Text') delete props.content
    for (const [prop, binding] of Object.entries(contract?.bindings ?? {})) {
      const value = props[prop]
      delete props[prop]
      if (typeof value === 'string' && /^\s*\{\{/u.test(value)) {
        const path = inlineBinding(value)
        if (path === undefined)
          throw new DocumentValidationError([
            {
              path: jsonPointer([key, prop]),
              component,
              message:
                'Convert the legacy expression to an explicit data binding',
            },
          ])
        ;(node.bindings ??= {})[prop] = { path }
      } else if (value !== undefined || binding.required) {
        const name = `${node.id}-${prop}`
        const data = value ?? ('rows' in binding ? [] : null)
        ;(node.bindings ??= {})[prop] = { path: jsonPointer([name]) }
        let dataType: DataSchema = infer([data])
        if ('rows' in binding && Array.isArray(data) && data.length === 0) {
          dataType = {
            type: 'array',
            items: {
              type: 'object',
              properties: Object.fromEntries(
                binding.rows.columns
                  .filter(({ column }) => column)
                  .map(({ column, types }) => [column, { type: [...types] }]),
              ),
            },
          }
        }
        derived.push({ name, schema: dataType, data, node })
      }
    }
    if (contract?.migrateProps) props = contract.migrateProps(props)
    if (contract?.normalizeProps) props = contract.normalizeProps(props)
    if (Object.keys(props).length) node.props = props
    const own =
      kind === 'void' ? schema : migrateFieldSchema(legacy, node, contract)
    // A single canvas schema can carry both model and UI annotations.
    const translations = legacy['x-i18n']
    if (translations !== undefined) {
      const { model, ui } = splitCanvasTranslations(
        translations,
        kind === 'void',
      )
      if (Object.keys(model).length) own['x-i18n'] = model
      if (Object.keys(ui).length) node['x-i18n'] = ui
    }
    const childDefaults: JsonObject = {}
    if (kind === 'object') own.properties = {}
    if (kind === 'array' && isJsonObject(legacy.items)) {
      const entry: ObjectSchema = { properties: {} }
      node.item = nodeFor('item', legacy.items as LegacySchema, entry, {}, true)
      own.items = entry.properties.item
      const keyProp = props.rowKey
      const row = schemaLookup(own).child(own, null)
      if (
        typeof keyProp === 'string' &&
        schemaLookup(own).accepts(schemaLookup(own).child(row, keyProp), [
          'string',
          'number',
        ])
      ) {
        node.rowKey = keyProp
      }
    }
    const properties = Object.entries(legacy.properties ?? {}).sort(
      ([, a], [, b]) => (a['x-index'] ?? 0) - (b['x-index'] ?? 0),
    )
    if (properties.length) {
      node.children = properties.map(([name, child]) =>
        nodeFor(
          name,
          child,
          kind === 'array' ? schema : own,
          kind === 'object' ? childDefaults : data,
        ),
      )
    }
    if (kind !== 'void') {
      ;(schema.properties ??= {})[key] = own
      if (legacy.required === true) (schema.required ??= []).push(key)
      if (initialValue !== undefined)
        data[key] = clean(initialValue) as JsonValue
      else if (kind === 'object' && Object.keys(childDefaults).length)
        data[key] = childDefaults
      else if (kind === 'array' && !item) data[key] = []
    }
    return node
  }

  const form = clean(legacy.form ?? {})
  const root = legacy.schema?.['x-i18n']
  if (root !== undefined) {
    readDocumentTranslations(root)
    dataSchema['x-i18n'] = clean(root)
  }
  const i18n = form.i18n
  if (i18n !== undefined) readDocumentI18n(i18n)
  delete form.i18n
  const ui: FormDocuments['ui'] = {
    version: 1,
    ...(legacy.form ? { form } : {}),
    ...(i18n ? { i18n } : {}),
    nodes: Object.entries(legacy.schema?.properties ?? {})
      .sort(([, a], [, b]) => (a['x-index'] ?? 0) - (b['x-index'] ?? 0))
      .map(([key, schema]) => nodeFor(key, schema, dataSchema, initial)),
  }
  for (const { name, schema, data, node } of derived) {
    if (Object.prototype.hasOwnProperty.call(dataSchema.properties, name))
      throw new DocumentValidationError([
        {
          path: jsonPointer([name]),
          component: node.component,
          message: 'Duplicate generated data path',
        },
      ])
    dataSchema.properties[name] = schema
    initial[name] = data
  }
  return { ui, dataSchema, data: values ? clean(values) : initial }
}
