import type { Expression, Scalar } from '@formivue/shared/expressions'
const displayKeys = ['display', 'visible', 'hidden']
const patternKeys = [
  'pattern',
  'disabled',
  'readOnly',
  'readPretty',
  'editable',
]
export const actionStateKeys = Object.freeze([
  ...displayKeys,
  ...patternKeys,
  'required',
  'title',
  'description',
])
export function actionStateType(key: string) {
  return ['pattern', 'display', 'title', 'description'].includes(key)
    ? 'string'
    : 'boolean'
}
export function allowedState(state: Record<string, Expression>) {
  const keys = Object.keys(state)
  return (
    keys.length > 0 &&
    [displayKeys, patternKeys].every(
      (group) => keys.filter((key) => group.includes(key)).length <= 1,
    ) &&
    keys.every((key) => actionStateKeys.includes(key))
  )
}

export function validStateValue(key: string, value: Scalar) {
  switch (key) {
    case 'display':
      return value === 'visible' || value === 'hidden' || value === 'none'
    case 'pattern':
      return (
        value === 'editable' ||
        value === 'readOnly' ||
        value === 'readPretty' ||
        value === 'disabled'
      )
    case 'title':
    case 'description':
      return typeof value === 'string'
    default:
      return typeof value === 'boolean'
  }
}
