import { componentSchema, editor, jsonArray } from './shared'
import type { ISchema } from '@formivue/json-schema'

const axis = {
  type: 'object',
  required: ['id', 'label'],
  properties: {
    id: { type: 'string', minLength: 1 },
    label: { type: 'string', minLength: 1 },
    required: { type: 'boolean' },
  },
} satisfies ISchema
const common = {
  rows: jsonArray(axis),
  errorText: editor('Input'),
  configText: editor('Input'),
}
export const Matrix = componentSchema({
  ...common,
  columns: jsonArray(axis),
  multiple: editor('Switch'),
})
export const MatrixTable = componentSchema({
  ...common,
  columns: jsonArray({
    ...axis,
    properties: {
      ...axis.properties,
      type: {
        type: 'string',
        enum: ['text', 'number', 'date', 'boolean', 'select'],
      },
      min: { type: 'number' },
      max: { type: 'number' },
      options: { type: 'array', items: { type: 'string' } },
    },
  }),
  allowPaste: editor('Switch'),
  allowImport: editor('Switch'),
  importText: editor('Input'),
})
