import { componentSchema, editor, jsonArray } from './shared'

const common = {
  sourceTitle: editor('Input'),
  targetTitle: editor('Input'),
  searchable: editor('Switch'),
  searchLabel: editor('Input'),
  emptyText: editor('Input'),
  addText: editor('Input'),
  removeText: editor('Input'),
}
export const TreeTransfer = componentSchema(common)
export const TableTransfer = componentSchema({
  ...common,
  columns: jsonArray(
    {
      type: 'object',
      required: ['title'],
      anyOf: [{ required: ['key'] }, { required: ['children'] }],
      properties: {
        key: { type: 'string' },
        title: { type: 'string' },
        children: { type: 'array', minItems: 1, items: { type: 'object' } },
      },
    },
    true,
  ),
  pageSize: editor('NumberPicker', { min: 1, precision: 0 }),
})
