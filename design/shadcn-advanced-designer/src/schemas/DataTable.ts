import { componentSchema, editor, jsonArray, jsonScalar } from './shared'

export const DataTable = componentSchema({
  columns: jsonArray(
    {
      type: 'object',
      required: ['title'],
      anyOf: [{ required: ['key'] }, { required: ['children'] }],
      properties: {
        key: { type: 'string' },
        title: { type: 'string' },
        children: { type: 'array', minItems: 1, items: { type: 'object' } },
        sortable: { type: 'boolean' },
        filterable: { type: 'boolean' },
        fixed: { type: 'string', enum: ['left', 'right'] },
        detail: { type: 'boolean' },
      },
    },
    true,
  ),
  rows: jsonArray({ type: 'object', additionalProperties: jsonScalar }, true),
  rowKey: editor('Input'),
  pageSize: editor('NumberPicker', { min: 1 }),
  searchable: editor('Switch'),
  multiSort: editor('Switch'),
  detailsText: editor('Input'),
  label: editor('Input'),
  previousText: editor('Input'),
  nextText: editor('Input'),
  searchLabel: editor('Input'),
  emptyText: editor('Input'),
})
