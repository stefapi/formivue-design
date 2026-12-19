import {
  createTranslationEditor,
  createTranslationReport,
  type CompileFormDocumentOptions,
  type FormDocuments,
  type TranslationEdit,
  type TranslationRecord,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'
import { copyJson, pointerSegments, valueAt } from '@formivue/json-schema'
import { translationRows, type TranslationRow } from './translation-csv'

export interface TranslationBatchIssue {
  row: number
  code:
    | 'duplicate'
    | 'missing'
    | 'stale'
    | 'variant'
    | 'action'
    | 'invalid'
    | 'protected'
}
export interface TranslationChange {
  before?: TranslationRecord
  after?: TranslationRecord
  direct: boolean
  edit?: TranslationEdit
}

function key(
  row: Pick<TranslationRow, 'kind' | 'pointer' | 'locale' | 'property'>,
) {
  return JSON.stringify([row.kind, row.pointer, row.property, row.locale])
}

// An empty action is safe for an untouched export. Deletion requires an explicit intent.
function editFor(row: TranslationRow): TranslationEdit | undefined {
  if (row.action === 'hide' || row.action === 'inherit')
    return { mode: row.action }
  if (row.action !== '' && row.action !== 'override') return
  if (row.text) return { mode: 'override', text: row.text }
  if (row.action === 'override' || row.state === 'explicit') return
  return { mode: row.state === 'hidden' ? 'hide' : 'inherit' }
}

export function prepareTranslationBatch(
  before: FormDocuments,
  variant: string,
  rows: readonly TranslationRow[],
  options: CompileFormDocumentOptions,
  protectedSetting?: (id: string, path: string) => boolean,
) {
  const { records } = createTranslationReport(before, options)
  const index = new Map(records.map((record) => [key(record), record]))
  const edits = new Map<string, TranslationEdit>()
  const issues: TranslationBatchIssue[] = []
  const seen = new Set<string>()
  const after = copyJson(before, true) as unknown as FormDocuments
  rows.forEach((row, i) => {
    const fail = (code: TranslationBatchIssue['code']) => {
      issues.push({ row: i + 2, code })
    }
    const address = key(row)
    if (seen.has(address)) return fail('duplicate')
    seen.add(address)
    if (row.variant !== variant) return fail('variant')
    const record = index.get(address)
    if (!record || row.identity !== record.identity) return fail('missing')
    const [original] = translationRows([record], variant)
    if (
      row.state !== original.state ||
      row.current !== original.current ||
      row.source !== original.source
    )
      return fail('stale')
    const edit = editFor(row)
    if (!edit)
      return fail(
        row.action && row.action !== 'override' ? 'action' : 'invalid',
      )
    if (
      edit.mode === 'override' &&
      (typeof edit.text !== 'string' || edit.text.includes('{{'))
    )
      return fail('invalid')
    const old = editFor(original)
    if (
      old.mode === edit.mode &&
      (old.mode !== 'override' || old.text === row.text)
    )
      return
    if (
      record.componentId &&
      protectedSetting?.(record.componentId, record.setting)
    )
      return fail('protected')
    // Only resolve pointers obtained from the current validated inventory.
    const node = valueAt(
      record.kind === 'model' ? after.dataSchema : after.ui,
      pointerSegments(record.pointer),
    )
    const target = {
      kind: record.kind,
      node,
      property: record.property,
    } as TranslationTarget
    try {
      const updated = createTranslationEditor(target, {
        i18n: after.ui.i18n,
        contracts: options.contracts,
      }).apply({ [record.locale]: edit })
      if (updated['x-i18n'] === undefined) delete target.node['x-i18n']
      else Object.assign(target.node, { 'x-i18n': updated['x-i18n'] })
      edits.set(address, edit)
    } catch {
      fail('invalid')
    }
  })
  const changes: TranslationChange[] = []
  if (!issues.length && edits.size) {
    const next = new Map(
      createTranslationReport(after, options).records.map((row) => [
        key(row),
        row,
      ]),
    )
    for (const record of records) {
      const edit = edits.get(key(record))
      const result = next.get(key(record))
      next.delete(key(record))
      if (
        edit ||
        record.origin.text !== result?.origin.text ||
        record.state !== result?.state ||
        record.from !== result?.from ||
        record.origin.locale !== result?.origin.locale
      )
        changes.push({ before: record, after: result, direct: !!edit, edit })
    }
    for (const result of next.values())
      changes.push({ before: undefined, after: result, direct: false })
  }
  return { after, issues, changes, count: issues.length ? 0 : edits.size }
}
