import {
  createBehavior,
  createResource,
  GlobalRegistry,
} from '@formivue-design/core'
import type { DnFC } from '@formivue-design/vue'
import {
  buttonActions,
  buttonPresets,
  createActionButton,
  type ButtonKind,
} from '@formivue-design/formivue-runtime/bindings'
import { AllLocales } from '../locales'
import { createButtonSchema } from './Field/button'

function material(name: ButtonKind, icon: string) {
  const button = createActionButton(name, () =>
    GlobalRegistry.getDesignerLanguage(),
  ) as DnFC<any>
  button.Behavior = createBehavior({
    name,
    extends: ['Field'],
    selector: (node) => node.props['x-component'] === name,
    designerProps: {
      droppable: false,
      propsSchema: createButtonSchema(name),
    },
    designerLocales: AllLocales[name],
  })
  const preset = buttonPresets[name]
  button.Resource = createResource({
    icon,
    elements: [
      {
        componentName: 'Field',
        props: {
          type: 'void',
          'x-component': name,
          'x-component-props': {
            label: '',
            variant: preset.variant,
            icon: preset.icon,
            size: 'middle',
            iconPosition: 'start',
            block: false,
          },
          'x-actions': buttonActions(name),
        },
      },
    ],
  })
  return button
}
export const Button = material('Button', 'ActionButtonSource')
export const Submit = material('Submit', 'ActionSubmitSource')
export const Reset = material('Reset', 'ActionResetSource')
