import type { TranslationRecord } from '@formivue-design/formivue-transformer'

const columns = [
  'variant',
  'kind',
  'pointer',
  'property',
  'locale',
  'source',
  'current',
  'state',
  'action',
  'text',
  'identity',
] as const
export type TranslationRow = Record<(typeof columns)[number], string>

export function translationRows(
  records: readonly TranslationRecord[],
  variant = '',
): TranslationRow[] {
  return records.map((row) => ({
    variant,
    kind: row.kind,
    pointer: row.pointer,
    property: row.property,
    locale: row.locale,
    source: row.source ?? '',
    current: row.origin.text ?? '',
    state: row.state,
    action: '',
    text: row.state === 'explicit' ? row.origin.text : '',
    identity: row.identity,
  }))
}

// Quoting CSV cells alone does not stop spreadsheets from evaluating formulas.
// Double a literal leading apostrophe so a round trip can undo the prefix.
const formula = /^(?:'|[\t\r\n]|\s*[=+@\-＝＋＠－])/u
function quote(value: string) {
  const escaped = formula.test(value) ? "'" + value : value
  return '"' + escaped.replaceAll('"', '""') + '"'
}
export function stringifyTranslationCsv(rows: readonly TranslationRow[]) {
  return (
    '\uFEFF' +
    [
      columns.join(','),
      ...rows.map((row) => columns.map((key) => quote(row[key])).join(',')),
    ].join('\r\n') +
    '\r\n'
  )
}

export class TranslationCsvError extends Error {
  constructor(
    readonly row: number,
    readonly code: 'header' | 'columns' | 'quotes' | 'empty',
  ) {
    super('CSV ' + row + ' · ' + code)
  }
}

/** Accept comma and semicolon exports, preserving newlines inside quoted cells. */
export function parseTranslationCsv(input: string): TranslationRow[] {
  const text = input.replace(/^\uFEFF/u, '')
  const separator = text.split(/[\r\n]/u, 1)[0].includes(';') ? ';' : ','
  const result: TranslationRow[] = []
  let header: string[]
  let values: string[] = [],
    value = '',
    quoted = false,
    closed = false
  function cell() {
    values.push(
      value.startsWith("'") && formula.test(value.slice(1))
        ? value.slice(1)
        : value,
    )
    closed = false
    value = ''
  }
  function record() {
    cell()
    if (!header) {
      if (
        values.length !== columns.length ||
        columns.some((key) => !values.includes(key))
      )
        throw new TranslationCsvError(1, 'header')
      header = values
    } else {
      if (values.length !== header.length)
        throw new TranslationCsvError(result.length + 2, 'columns')
      result.push(
        Object.fromEntries(
          header.map((key, i) => [key, values[i]]),
        ) as TranslationRow,
      )
    }
    values = []
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') value += c
      else if (text[i + 1] === '"') {
        value += '"'
        i++
      } else {
        quoted = false
        closed = true
      }
    } else if (c === separator) cell()
    else if (c === '\r' || c === '\n') {
      record()
      if (c === '\r' && text[i + 1] === '\n') i++
    } else if (!closed && !value && c === '"') quoted = true
    else if (closed || c === '"')
      throw new TranslationCsvError(result.length + (header ? 2 : 1), 'quotes')
    else value += c
  }
  if (quoted)
    throw new TranslationCsvError(result.length + (header ? 2 : 1), 'quotes')
  if (values.length || value || closed) record()
  if (!result.length) throw new TranslationCsvError(1, 'empty')
  return result
}
