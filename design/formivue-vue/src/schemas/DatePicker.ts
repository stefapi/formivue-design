import type { ISchema } from '@formivue/json-schema'

export const DatePicker: ISchema & { RangePicker?: ISchema } = {
  type: 'object',
  properties: {
    presets: {
      type: 'boolean',
      'x-component': 'Switch',
      'x-decorator': 'FormItem',
    },
    picker: {
      type: 'string',
      enum: ['date', 'week', 'month', 'quarter', 'year'],
      'x-component': 'Select',
      'x-decorator': 'FormItem',
    },
    showTime: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
    },
    placeholder: {
      type: 'string',
      'x-decorator': 'FormItem',
      'x-component': 'Input',
    },
  },
}

DatePicker.RangePicker = {
  type: 'object',
  properties: DatePicker.properties,
}
