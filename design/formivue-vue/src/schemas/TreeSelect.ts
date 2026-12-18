import type { ISchema } from '@formivue/json-schema'

const multipleOnly = {
  fulfill: {
    state: {
      display:
        '{{ $values["x-component-props"]?.multiple ? "visible" : "hidden" }}',
    },
  },
}

// TreeSelect maison (V3 backlog levé) : options depuis field.dataSource
// (arbre label/value/children) ; `multiple` remplace treeCheckable antd
// (cases à cocher).
export const TreeSelect: ISchema = {
  type: 'object',
  properties: {
    independent: {
      type: 'boolean',
      'x-component': 'Switch',
      'x-decorator': 'FormItem',
      'x-reactions': multipleOnly,
    },
    leavesOnly: {
      type: 'boolean',
      'x-component': 'Switch',
      'x-decorator': 'FormItem',
      'x-reactions': multipleOnly,
    },
    lazy: {
      type: 'boolean',
      'x-component': 'Switch',
      'x-decorator': 'FormItem',
    },
    virtual: {
      type: 'boolean',
      'x-component': 'Switch',
      'x-decorator': 'FormItem',
    },
    multiple: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
    },
    showTags: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
      'x-reactions': multipleOnly,
    },
    allowCreate: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
      'x-reactions': multipleOnly,
    },
    maxCount: {
      type: 'number',
      'x-decorator': 'FormItem',
      'x-component': 'NumberPicker',
      'x-component-props': { min: 0, step: 1, precision: 0 },
      'x-reactions': multipleOnly,
    },
    allowClear: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
      'x-component-props': {
        defaultChecked: true,
      },
    },
    showSearch: {
      type: 'boolean',
      'x-decorator': 'FormItem',
      'x-component': 'Switch',
    },
    treeDefaultExpandAll: {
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
