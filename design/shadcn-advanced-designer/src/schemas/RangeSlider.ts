import { componentSchema, editor, jsonArray } from './shared'
export const RangeSlider = componentSchema({
  min: editor('NumberPicker'),
  max: editor('NumberPicker'),
  step: editor('NumberPicker', { min: 0 }),
  handles: editor('NumberPicker', { min: 2, max: 20, precision: 0 }),
  minDistance: editor('NumberPicker', { min: 0 }),
  marks: jsonArray({ type: 'number' }),
  vertical: editor('Switch'),
  showValue: editor('Switch'),
  showTooltip: editor('Switch'),
  unit: editor('Input'),
})
