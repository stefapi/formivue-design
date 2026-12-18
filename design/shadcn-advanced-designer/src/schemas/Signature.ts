import { componentSchema, editor } from './shared'

export const Signature = componentSchema({
  allowType: editor('Switch'),
  allowImport: editor('Switch'),
  allowExport: editor('Switch'),
  lockOnConfirm: editor('Switch'),
  inkColor: editor(
    'Input',
    { placeholder: '#172554' },
    { pattern: '^#[0-9a-fA-F]{6}$' },
  ),
  strokeWidth: editor('NumberPicker', { min: 1, max: 12, precision: 0 }),
  locale: editor('Input', { placeholder: 'fr-FR, en-US, es-ES' }),
})
