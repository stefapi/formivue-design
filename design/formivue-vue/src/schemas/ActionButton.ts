import type { ISchema } from '@formivue/json-schema'
import {
  buttonIcons,
  buttonSizes,
  buttonVariants,
} from '@formivue-design/formivue-runtime/bindings'

const select = (options: readonly string[]): ISchema => ({
  type: 'string',
  'x-decorator': 'FormItem',
  'x-component': 'Select',
  enum: [...options],
})
function settings(): ISchema {
  return {
    type: 'object',
    properties: {
      label: {
        type: 'string',
        'x-decorator': 'FormItem',
        'x-component': 'Input',
      },
      variant: select(buttonVariants),
      size: select(buttonSizes),
      icon: select(buttonIcons),
      iconPosition: select(['start', 'end']),
      block: {
        type: 'boolean',
        'x-decorator': 'FormItem',
        'x-component': 'Switch',
      },
    },
  }
}
export const Button = settings()
export const Submit = settings()
export const Reset = settings()
