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
      required: ['key', 'title'],
      properties: { key: { type: 'string' }, title: { type: 'string' } },
    },
    true,
  ),
  pageSize: editor('NumberPicker', { min: 1, precision: 0 }),
})
