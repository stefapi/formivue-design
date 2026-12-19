import type { Form } from '@formivue/core'

import {
  dataTextShape,
  isJsonObject,
  readDocumentTranslations,
  type DataText,
  type JsonObject,
  type JsonValue,
  type ISchema,
  type createDocumentI18n,
  type DocumentTranslations,
} from '@formivue/json-schema'

export const uiTextShape = {
  field: dataTextShape,
  props: {
    ...dataTextShape,
    placeholder: true,
    label: true,
    'aria-label': true,
    tooltip: true,
    help: true,
    text: true,
  },
} as const

export const optionTextShape = { label: true } as const
export const columnTextShape = { title: true } as const

export type UiTranslations = DocumentTranslations<{
  field?: DataText
  props?: Partial<Record<keyof typeof uiTextShape.props, string>>
}>

export type TextLayer = ReturnType<typeof readDocumentTranslations>
export type UiTextIndex = WeakMap<object, TextLayer>

// Only walk presentation collections. Row data, defaults and expression
// literals can contain arbitrary business keys, including "x-i18n".
export function validateUiTranslations(
  index: UiTextIndex,
  node: Record<string, unknown>,
  path: readonly (string | number)[],
) {
  if (node['x-i18n'] !== undefined)
    index.set(
      node,
      readDocumentTranslations(node['x-i18n'], uiTextShape, [
        ...path,
        'x-i18n',
      ]),
    )
  function items(
    list: unknown,
    at: readonly (string | number)[],
    shape: Record<string, true>,
  ) {
    if (!Array.isArray(list)) return
    list.forEach((item, i) => {
      if (!isJsonObject(item)) return
      if (item['x-i18n'] !== undefined)
        index.set(
          item,
          readDocumentTranslations(item['x-i18n'], shape, [...at, i, 'x-i18n']),
        )
      if (item.children) items(item.children, [...at, i, 'children'], shape)
    })
  }
  items(node.options, [...path, 'options'], optionTextShape)
  if (isJsonObject(node.props)) {
    items(node.props.options, [...path, 'props', 'options'], optionTextShape)
    items(node.props.columns, [...path, 'props', 'columns'], columnTextShape)
  }
}

// Project only configured presentation lists. Never walk arbitrary component data.
export function projectUiItems(
  items: JsonValue[],
  index: UiTextIndex,
  key: 'label' | 'title',
  resolve: (item: JsonObject, layer: TextLayer | undefined) => unknown,
): JsonValue[] {
  let changed = false
  const result = items.map((item) => {
    if (!isJsonObject(item)) return item
    const children = Array.isArray(item.children)
      ? projectUiItems(item.children, index, key, resolve)
      : item.children
    const text = resolve(item, index.get(item))
    if (!index.has(item) && children === item.children && text === undefined)
      return item
    changed = true
    const copy = { ...item }
    delete copy['x-i18n']
    if (typeof text === 'string') copy[key] = text
    if (children !== item.children) copy.children = children
    return copy
  })
  return changed ? result : items
}

export function projectUiProps(
  props: JsonObject,
  layer: TextLayer | undefined,
  language: ReturnType<typeof createDocumentI18n>,
  bindings?: object,
) {
  if (!layer) return
  for (const key of Object.keys(uiTextShape.props)) {
    if (Object.prototype.hasOwnProperty.call(bindings ?? {}, key)) continue
    const text = language.resolve(undefined, layer['props.' + key])
    if (text !== undefined) props[key] = text
  }
}

// A form reuses mounted fields by address. Update presentation in place so
// switching languages cannot reset a draft, validation, focus or row identity.
export function refreshDocumentFields(
  form: Form,
  before: ISchema,
  after: ISchema,
) {
  function at(schema: ISchema, path: readonly (string | number)[]) {
    for (const part of path) {
      if (!schema) return
      if (schema.type === 'array' && /^\d+$/.test(String(part))) {
        schema = schema.items as ISchema
        continue
      }
      // ArrayTable renders the children of each column directly at the row address.
      const fields = schema.properties
      schema =
        fields?.[part] ??
        Object.values(fields ?? {}).find(
          (column) =>
            column['x-component'] === 'ArrayTable.Column' &&
            column.properties?.[part],
        )?.properties?.[part]
    }
    return schema
  }
  for (const field of Object.values(form.fields)) {
    const old = at(before, field.address.segments)
    const next = at(after, field.address.segments)
    if (!old || !next) continue
    if (old.title !== next.title && field.title === old.title)
      field.setTitle(next.title)
    if (
      old.description !== next.description &&
      field.description === old.description
    )
      field.setDescription(next.description)
    const previous = old['x-component-props']
    const props = next['x-component-props']
    for (const key of [
      ...Object.keys(uiTextShape.props),
      'options',
      'columns',
    ]) {
      if (previous?.[key] === props?.[key]) continue
      const value = JSON.stringify(previous?.[key])
      if (
        value !== JSON.stringify(props?.[key]) &&
        value === JSON.stringify(field.componentProps?.[key])
      )
        field.setComponentProps({ [key]: props?.[key] })
    }
    if (
      'setDataSource' in field &&
      old.enum &&
      JSON.stringify(old.enum) !== JSON.stringify(next.enum) &&
      JSON.stringify(field.dataSource) === JSON.stringify(old.enum)
    )
      field.setDataSource(next.enum as typeof field.dataSource)
  }
}
