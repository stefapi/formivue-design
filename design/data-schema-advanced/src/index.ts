import { FormPath } from '@formivue/core'
import {
  isJsonObject,
  jsonPointer,
  type JsonValue,
  type JsonObject,
} from '@formivue/json-schema'
import type {
  DocumentComponentContract,
  DocumentContractExtension,
  DocumentDataType,
} from '@formivue-design/formivue-transformer'

function leafColumns(columns: JsonValue[]): JsonValue[] {
  return columns.flatMap((column) =>
    isJsonObject(column) &&
    Array.isArray(column.children) &&
    column.children.length
      ? leafColumns(column.children)
      : [column],
  )
}

function indicator(
  keys: string[],
  types: DocumentDataType[],
): DocumentComponentContract {
  return {
    kind: 'void',
    migrateProps(props) {
      const next = { ...props }
      for (const key of keys) {
        const path = props[key]
        if (typeof path === 'string' && path)
          next[key] = jsonPointer(FormPath.parse(path).segments)
      }
      return next
    },
    renameProps(props, { renameBinding }) {
      const next = { ...props }
      for (const key of keys) {
        const path = props[key]
        if (typeof path === 'string' && path)
          next[key] = renameBinding({ path }).path
      }
      return next
    },
    compileProps(props, { resolveBinding }) {
      const next = { ...props }
      for (const key of keys) {
        const path = props[key]
        if (typeof path === 'string' && path)
          next[key] = resolveBinding({ path }, key, types)?.segments ?? []
      }
      return next
    },
  }
}
const numbers: DocumentDataType[] = ['number', 'integer', 'string', 'null']
const choices = ['string', 'number'] as const
const scalarTypes = ['string', 'number', 'boolean', 'null'] as const
const layouts = [
  'ButtonGroup',
  'ActionBar',
  'DropdownButton',
  'Carousel',
  'CarouselSlide',
  'Drawer',
  'Sheet',
  'ScrollArea',
  'Resizable',
  'ResizablePanel',
  'Questionnaire',
  'Stepper',
]

function branchValueType(value: JsonValue): DocumentDataType | undefined {
  if (value === null) return 'null'
  switch (typeof value) {
    case 'number':
      return Number.isInteger(value) ? 'integer' : 'number'
    case 'string':
      return 'string'
    case 'boolean':
      return 'boolean'
  }
}

const branchStep: DocumentComponentContract = {
  kind: 'void',
  renameProps(props, { renameBinding }) {
    if (!Array.isArray(props.branches)) return props
    let changed = false
    const branches = props.branches.map((branch) => {
      if (!isJsonObject(branch) || typeof branch.path !== 'string')
        return branch
      const next = renameBinding({ path: branch.path })
      if (next.path === branch.path) return branch
      changed = true
      return { ...branch, path: next.path }
    })
    return changed ? { ...props, branches } : props
  },
  migrateProps(props) {
    if (!Array.isArray(props.branches)) return props
    return {
      ...props,
      branches: props.branches.map((branch) =>
        isJsonObject(branch) && typeof branch.path === 'string'
          ? {
              ...branch,
              path: jsonPointer(FormPath.parse(branch.path).segments),
            }
          : branch,
      ),
    }
  },
  compileProps(props, { resolveBinding, report }) {
    if (!Array.isArray(props.branches)) return props
    return {
      ...props,
      branches: props.branches.map((branch, index) => {
        const property = `branches[${index}].path`
        if (!isJsonObject(branch) || typeof branch.path !== 'string') {
          report({
            property,
            code: 'invalid_branch_binding',
            message: 'Invalid branch binding',
          })
          return branch
        }
        const type = branchValueType(branch.equals)
        if (!type) {
          report({
            property,
            code: 'incompatible_branch_value',
            message: 'Branch value must be a JSON scalar',
          })
          return branch
        }
        const resolved = resolveBinding({ path: branch.path }, property, [type])
        if (!resolved) return branch
        const restrictions = resolved.schema?.constraints
        if (
          !resolved.types.includes(type) ||
          (restrictions &&
            Object.prototype.hasOwnProperty.call(restrictions, 'const') &&
            restrictions.const !== branch.equals) ||
          (Array.isArray(restrictions?.enum) &&
            !restrictions.enum.includes(branch.equals))
        )
          report({
            property,
            path: resolved.path,
            code: 'incompatible_branch_value',
            message: 'Branch value is incompatible with the data schema',
          })
        return { ...branch, path: resolved.segments }
      }),
    }
  },
}

function mapSteps(
  props: JsonObject,
  convert: (path: string, index: number) => JsonValue,
) {
  if (!Array.isArray(props.steps)) return props
  return {
    ...props,
    steps: props.steps.map((step, index) =>
      isJsonObject(step) && typeof step.path === 'string' && step.path
        ? { ...step, path: convert(step.path, index) }
        : step,
    ),
  }
}
const tour: DocumentComponentContract = {
  kind: 'void',
  migrateProps: (props) =>
    mapSteps(props, (path) => jsonPointer(FormPath.parse(path).segments)),
  renameProps: (props, { renameBinding }) =>
    mapSteps(props, (path) => renameBinding({ path }).path),
  compileProps: (props, { resolveBinding }) =>
    mapSteps(
      props,
      (path, index) =>
        resolveBinding({ path }, 'steps[' + index + '].path', [
          ...scalarTypes,
          'integer',
          'array',
          'object',
        ])?.segments ?? null,
    ),
}
const display = (...properties: string[]): DocumentComponentContract => ({
  kind: 'void',
  bindings: Object.fromEntries(
    properties.map((prop) => [prop, { types: ['string'], nullable: true }]),
  ),
})

export const advancedDocumentContracts: DocumentContractExtension = {
  name: 'advanced',
  components: {
    ...Object.fromEntries(layouts.map((name) => [name, { kind: 'void' }])),
    Calendar: { kind: 'void', bindings: { events: { types: ['array'] } } },
    Tour: tour,
    Avatar: display('src', 'alt', 'fallback'),
    Badge: display('text'),
    Statistic: indicator(['sourcePath'], numbers),
    Progress: indicator(['sourcePath', 'goalPath'], numbers),
    QRCode: indicator(['sourcePath'], [...numbers, 'boolean']),
    Result: display('title', 'description', 'status'),
    Timeline: {
      kind: 'void',
      bindings: {
        ...display('title', 'emptyText').bindings,
        events: { types: ['array'] },
      },
    },
    Descriptions: {
      ...display('title', 'emptyText'),
      migrateProps(props) {
        if (!Array.isArray(props.fields)) return props
        return {
          ...props,
          fields: props.fields.map((path) =>
            typeof path === 'string'
              ? jsonPointer(FormPath.parse(path).segments)
              : path,
          ),
        }
      },
      renameProps(props, { renameBinding }) {
        if (!Array.isArray(props.fields)) return props
        return {
          ...props,
          fields: props.fields.map((path) =>
            typeof path === 'string' ? renameBinding({ path }).path : path,
          ),
        }
      },
      compileProps(props, { resolveBinding }) {
        if (!Array.isArray(props.fields)) return props
        return {
          ...props,
          fields: props.fields.flatMap((path, index) => {
            if (typeof path !== 'string') return []
            const resolved = resolveBinding({ path }, 'fields[' + index + ']', [
              ...scalarTypes,
              'array',
            ])
            return resolved ? [resolved.segments] : []
          }),
        }
      },
    },
    HoverCard: display('triggerText', 'title', 'message', 'href'),
    Combobox: { kind: 'field', types: choices },
    AutoComplete: { kind: 'field', types: ['string'], enumFromOptions: false },
    Mentions: { kind: 'field', types: ['string'], enumFromOptions: false },
    InputOTP: { kind: 'field', types: ['string'] },
    RangeSlider: { kind: 'field', types: ['array'], items: ['number'] },
    MultiDatePicker: { kind: 'field', types: ['array'], items: ['string'] },
    ColorPicker: { kind: 'field', types: ['string'] },
    Matrix: { kind: 'field', types: ['object'] },
    MatrixTable: { kind: 'field', types: ['object'] },
    Signature: { kind: 'field', types: ['string'] },
    RichText: { kind: 'field', types: ['string'] },
    MediaUpload: { kind: 'field', types: ['array'], items: ['object'] },
    Address: { kind: 'field', types: ['object'] },
    TreeTransfer: { kind: 'field', types: ['array'], items: choices },
    TableTransfer: { kind: 'field', types: ['array'], items: choices },
    TagsInput: { kind: 'field', types: ['array'], items: ['string'] },
    ToggleGroup: (props) =>
      props.multiple === true
        ? { kind: 'field', types: ['array'], items: choices }
        : { kind: 'field', types: choices },
    QuestionnaireStep: branchStep,
    StepperStep: branchStep,
    DataTable: (props) => {
      const columns = Array.isArray(props.columns)
        ? leafColumns(props.columns)
        : []
      const mapped = columns.flatMap((column) => {
        const key = isJsonObject(column) ? column.key : undefined
        return typeof key === 'string' && key
          ? [{ column: key, types: scalarTypes }]
          : []
      })
      const rowKey =
        typeof props.rowKey === 'string' && props.rowKey
          ? props.rowKey
          : undefined
      return {
        kind: 'void',
        renameProps(props, { renameColumn }) {
          let changed = false
          function rename(column: JsonValue): JsonValue {
            if (!isJsonObject(column)) return column
            if (Array.isArray(column.children) && column.children.length)
              return { ...column, children: column.children.map(rename) }
            if (typeof column.key !== 'string') return column
            const key = renameColumn('rows', column.key)
            if (key === column.key) return column
            changed = true
            return { ...column, key }
          }
          const columns = Array.isArray(props.columns)
            ? props.columns.map(rename)
            : []
          const rowKey =
            typeof props.rowKey === 'string'
              ? renameColumn('rows', props.rowKey)
              : undefined
          return changed || (rowKey !== undefined && rowKey !== props.rowKey)
            ? {
                ...props,
                ...(changed ? { columns } : {}),
                ...(rowKey === undefined ? {} : { rowKey }),
              }
            : props
        },
        allowsBinding: (property) =>
          property !== 'columns' &&
          property !== 'series' &&
          !property.endsWith('Key'),
        bindings: {
          rows: {
            required: true,
            rows: {
              columns: [
                ...mapped,
                ...(rowKey
                  ? [
                      {
                        column: rowKey,
                        types: ['string', 'number'] as const,
                        property: 'rowKey',
                      },
                    ]
                  : []),
              ],
              incomplete:
                mapped.length !== columns.length ||
                new Set(mapped.map(({ column }) => column)).size !==
                  mapped.length ||
                (props.rowKey !== undefined && !rowKey),
              validate: rowKey
                ? (rows) => {
                    const keys = new Set<string>()
                    return rows.flatMap((row, index) => {
                      const value = isJsonObject(row) ? row[rowKey] : undefined
                      const path = [String(index), rowKey]
                      if (
                        typeof value !== 'string' &&
                        typeof value !== 'number'
                      )
                        return [
                          {
                            path,
                            code: 'invalid_table_row_key',
                            message:
                              'A table row key must be a string or number',
                          },
                        ]
                      const key = String(value)
                      if (keys.has(key))
                        return [
                          {
                            path,
                            code: 'duplicate_table_row_key',
                            message: 'Table row keys must be unique',
                          },
                        ]
                      keys.add(key)
                      return []
                    })
                  }
                : undefined,
            },
          },
        },
      }
    },
  },
}
