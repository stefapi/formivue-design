import type { TreeNode } from '@formivue-design/core'
import type { ISchema } from '@formivue/json-schema'
import { componentSchema, editor, jsonArray } from './shared'

interface SettingsScope {
  $node?: TreeNode
  $suggestionConnectors?: (path: string) => { label: string; value: string }[]
}
const connector: ISchema = {
  type: 'string',
  'x-decorator': 'FormItem',
  'x-component': 'Input',
  'x-reactions': (field, { $node, $suggestionConnectors }: SettingsScope) => {
    field.setDisplay(
      field.form.values['x-component-props']?.remote ? 'visible' : 'hidden',
    )
    if (!$node || !$suggestionConnectors) return
    const path = [...$node.getParents().reverse(), $node]
      .filter((node) => node !== $node.root && node.props.type !== 'void')
      .map((node) => node.props.name || node.id)
      .join('.')
    field.setComponent('Select')
    field.setDataSource($suggestionConnectors(path))
  },
}
const common = {
  placeholder: editor('Input'),
  minChars: editor('NumberPicker', { min: 0, precision: 0 }),
  maxResults: editor('NumberPicker', { min: 1, precision: 0 }),
  emptyText: editor('Input'),
  remote: editor('Switch'),
  connector,
  debounce: editor('NumberPicker', { min: 0, precision: 0 }),
  loadingText: editor('Input'),
  retryText: editor('Input'),
}
export const AutoComplete = componentSchema(common)
export const Mentions = componentSchema({
  ...common,
  prefixes: jsonArray({ type: 'string' }),
  rows: editor('NumberPicker', { min: 1, precision: 0 }),
})
