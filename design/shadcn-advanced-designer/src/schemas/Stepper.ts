import { componentSchema, editor } from './shared'
import { flowProperties } from './flow'

export const Stepper = componentSchema({
  ...flowProperties,
  vertical: editor('Switch'),
  showProgress: editor('Switch'),
})
