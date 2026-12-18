import { AtSignIcon, TextCursorInputIcon } from '@lucide/vue'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/inputs'
import { createMaterial } from './shared'
import * as schemas from '../schemas/suggestions'
import * as locales from '../locales/suggestions'

const defaults = { remote: false, maxResults: 10, debounce: 250 }
export const AutoComplete = createMaterial({
  name: 'AutoComplete',
  icon: TextCursorInputIcon,
  type: 'string',
  component: AdvancedMaterials.AutoComplete,
  schema: schemas.AutoComplete,
  locales: locales.AutoComplete,
  props: { ...defaults, minChars: 1 },
  fieldProps: {
    enum: [
      { label: 'Évry', value: 'evry' },
      { label: 'Lyon', value: 'lyon' },
      { label: 'Paris', value: 'paris' },
    ],
  },
})
export const Mentions = createMaterial({
  name: 'Mentions',
  icon: AtSignIcon,
  type: 'string',
  component: AdvancedMaterials.Mentions,
  schema: schemas.Mentions,
  locales: locales.Mentions,
  props: { ...defaults, minChars: 0, prefixes: ['@', '#'], rows: 3 },
  fieldProps: {
    enum: [
      { label: 'Alice Martin', value: 'alice', prefix: '@' },
      { label: 'Luis Pérez', value: 'luis', prefix: '@' },
      { label: 'DEV-42', value: 'DEV-42', prefix: '#' },
    ],
  },
})
