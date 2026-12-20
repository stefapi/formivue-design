import type { TreeNode } from '@formivue-design/core'
import type { ISchema } from '@formivue/json-schema'
import { componentSchema, editor, jsonArray } from './shared'

import { choices } from '../fieldChoices'
const fields: ISchema = {
  type: 'array',
  'x-decorator': 'FormItem',
  'x-component': 'Checkbox.Group',
  'x-component-props': { class: 'w-full flex-col gap-y-2' },
  'x-reactions': (field, { $node }: { $node?: TreeNode }) =>
    field.setDataSource($node ? choices($node.root) : []),
}
export const Descriptions = componentSchema({
  title: editor('Input'),
  fields,
  staticItems: jsonArray({
    type: 'object',
    required: ['label', 'value'],
    properties: { label: { type: 'string' }, value: { type: 'string' } },
  }),
  columns: editor('NumberPicker', { min: 1, max: 4, precision: 0 }),
  bordered: editor('Switch'),
  emptyText: editor('Input'),
})
const manual = {
  fulfill: {
    state: {
      display:
        '{{ $values["x-component-props"]?.workflow ? "hidden" : "visible" }}',
    },
  },
}
const statuses = ['success', 'error', 'rejected', 'warning', 'pending', 'info']
export const Timeline = componentSchema({
  title: editor('Input'),
  workflow: editor('Switch'),
  reverse: editor('Switch'),
  events: {
    ...jsonArray(
      {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string' },
          date: { type: 'string' },
          description: { type: 'string' },
          status: { type: 'string', enum: statuses },
        },
      },
      true,
    ),
    'x-reactions': manual,
  },
  emptyText: editor('Input'),
})
export const Result = componentSchema({
  workflow: editor('Switch'),
  status: editor(statuses, undefined, { 'x-reactions': manual }),
  title: editor('Input'),
  description: editor('Input.TextArea'),
})
