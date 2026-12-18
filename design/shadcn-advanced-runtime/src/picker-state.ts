import { mapProps } from '@formivue/vue'
export const pattern = mapProps((_, field) => ({
  readPretty: field.pattern === 'readPretty',
}))
export const state = {
  disabled: Boolean,
  readOnly: Boolean,
  readPretty: Boolean,
}
