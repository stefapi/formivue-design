import { componentSchema, editor, jsonArray } from './shared'
export const MultiDatePicker = componentSchema({
  placeholder: editor('Input'),
  min: editor('Input', { placeholder: 'YYYY-MM-DD' }),
  max: editor('Input', { placeholder: 'YYYY-MM-DD' }),
  maxCount: editor('NumberPicker', { min: 0, precision: 0 }),
  disabledDates: jsonArray({ type: 'string', format: 'date' }),
  locale: editor('Input', { placeholder: 'fr-FR, en-US, es-ES…' }),
})
export const ColorPicker = componentSchema({
  alpha: editor('Switch'),
  presets: jsonArray({ type: 'string' }),
  allowClear: editor('Switch'),
  opacityLabel: editor('Input'),
  clearLabel: editor('Input'),
})
