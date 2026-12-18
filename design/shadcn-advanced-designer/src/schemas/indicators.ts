import { GlobalRegistry, type TreeNode } from '@formivue-design/core'
import type { ISchema } from '@formivue/json-schema'
import { choices } from '../fieldChoices'
import { componentSchema, editor } from './shared'

const source: ISchema = {
  type: 'string',
  'x-component': 'Select',
  'x-decorator': 'FormItem',
  'x-reactions': (field, { $node }: { $node?: TreeNode }) => {
    const language = GlobalRegistry.getDesignerLanguage().split('-')[0]
    const label =
      language === 'fr'
        ? 'Valeur fixe'
        : language === 'es'
          ? 'Valor fijo'
          : 'Fixed value'
    field.setDataSource([
      { label, value: '' },
      ...($node ? choices($node.root, true) : []),
    ])
  },
}
const common = {
  title: editor('Input'),
  sourcePath: source,
  emptyText: editor('Input'),
}
const locale = editor('Input')
export const Statistic = componentSchema({
  ...common,
  amount: editor('NumberPicker'),
  format: editor(['decimal', 'currency', 'percent']),
  currency: editor('Input'),
  locale,
  precision: editor('NumberPicker', { min: 0, max: 18, precision: 0 }),
  useGrouping: editor('Switch'),
  prefix: editor('Input'),
  suffix: editor('Input'),
})
export const Progress = componentSchema({
  ...common,
  current: editor('NumberPicker'),
  goalPath: source,
  goal: editor('NumberPicker', { min: 0 }),
  circular: editor('Switch'),
  showPercent: editor('Switch'),
  showValues: editor('Switch'),
  locale,
})
export const QRCode = componentSchema({
  ...common,
  content: editor('Input.TextArea'),
  size: editor('NumberPicker', { min: 64, max: 1024, precision: 0 }),
  level: editor(['L', 'M', 'Q', 'H']),
  showText: editor('Switch'),
  errorText: editor('Input'),
})
