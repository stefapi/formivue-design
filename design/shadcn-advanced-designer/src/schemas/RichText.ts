import { richTextTools } from '@formivue-design/shadcn-advanced-runtime/rich-text'
import { componentSchema, editor } from './shared'

export const RichText = componentSchema({
  placeholder: editor('Input'),
  toolbar: editor('Switch'),
  toolbarItems: {
    type: 'array',
    'x-decorator': 'FormItem',
    'x-component': 'Checkbox.Group',
    'x-component-props': { class: 'w-full flex-col gap-y-2' },
    enum: richTextTools.map((value) => ({ value, label: value })),
    default: [...richTextTools],
    'x-reactions': {
      fulfill: {
        state: {
          display:
            '{{ $values["x-component-props"]?.toolbar === false ? "hidden" : "visible" }}',
        },
      },
    },
  },
  minHeight: editor('NumberPicker', { min: 60, max: 800, precision: 0 }),
  maxLength: editor('NumberPicker', { min: 1, precision: 0 }),
  showCount: editor('Switch'),
  locale: editor('Input', { placeholder: 'fr-FR, en-US, es-ES' }),
})
