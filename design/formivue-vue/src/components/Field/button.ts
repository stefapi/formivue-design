import {
  buttonActions,
  type ButtonKind,
} from '@formivue-design/formivue-runtime/bindings'
import { AllSchemas } from '../../schemas'
import { createVoidFieldSchema } from './shared'

export function createButtonSchema(name: ButtonKind) {
  const propsSchema = createVoidFieldSchema(AllSchemas[name])
  Object.assign(propsSchema.properties['field-group'].properties, {
    'x-actions': {
      'x-component': 'ActionSetter',
      'x-component-props': { preset: buttonActions(name) },
      'x-settings-profile': 'business',
    },
  })
  return propsSchema
}
