import { componentSchema, editor } from './shared'
const layout = {
  label: editor('Input'),
  align: editor(['start', 'center', 'end']),
  compact: editor('Switch'),
}
export const ButtonGroup = componentSchema({
  ...layout,
  direction: editor(['horizontal', 'vertical']),
})
export const ActionBar = componentSchema({
  ...layout,
  sticky: editor('Switch'),
})
export const DropdownButton = componentSchema({
  label: editor('Input'),
  align: editor(['start', 'end']),
  disabled: editor('Switch'),
})
