export interface MatrixRow {
  id: string
  label: string
  required?: boolean
}
export interface MatrixColumn extends MatrixRow {
  type?: 'text' | 'number' | 'date' | 'boolean' | 'select'
  options?: string[]
  min?: number
  max?: number
}
export type MatrixCell = string | number | boolean
export type MatrixValue = Record<
  string,
  string | string[] | Record<string, MatrixCell>
>

function validAxis(items: MatrixRow[]) {
  const ids = new Set<string>()
  return (
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((item) => {
      if (
        !item ||
        typeof item.id !== 'string' ||
        !/^[\p{L}\p{N}_-]+$/u.test(item.id) ||
        item.id in Object.prototype ||
        ids.has(item.id) ||
        (item.required != null && typeof item.required !== 'boolean') ||
        typeof item.label !== 'string' ||
        !item.label.trim()
      )
        return false
      ids.add(item.id)
      return true
    })
  )
}

export function validMatrix(rows: MatrixRow[], columns: MatrixColumn[]) {
  return (
    validAxis(rows) &&
    validAxis(columns) &&
    columns.every((c) => {
      if (c.type === 'select')
        return (
          Array.isArray(c.options) &&
          c.options.length > 0 &&
          c.options.every((o) => typeof o === 'string' && o.length > 0) &&
          new Set(c.options).size === c.options.length
        )
      if (c.type === 'number')
        return (
          (c.min == null || Number.isFinite(c.min)) &&
          (c.max == null || Number.isFinite(c.max)) &&
          (c.min == null || c.max == null || c.min <= c.max)
        )
      return !c.type || ['text', 'boolean', 'date'].includes(c.type)
    })
  )
}

export function validCell(c: MatrixColumn, value: unknown, required: boolean) {
  if (value == null || value === '') return !required
  switch (c.type) {
    case 'number':
      return (
        typeof value === 'number' &&
        Number.isFinite(value) &&
        (c.min == null || value >= c.min) &&
        (c.max == null || value <= c.max)
      )
    case 'boolean':
      return typeof value === 'boolean'
    case 'date':
      return (
        typeof value === 'string' &&
        /^\d{4}-\d\d-\d\d$/.test(value) &&
        Number.isFinite(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value
      )
    case 'select':
      return typeof value === 'string' && c.options.includes(value)
    default:
      return typeof value === 'string' && (!required || !!value.trim())
  }
}

export function validChoice(
  value: unknown,
  columns: MatrixColumn[],
  multiple: boolean,
  required: boolean,
) {
  if (value == null || value === '') return !required
  if (multiple !== Array.isArray(value)) return false
  const ids = Array.isArray(value) ? value : [value]
  return (
    (!required || ids.length > 0) &&
    new Set(ids).size === ids.length &&
    ids.every((id) => columns.some((c) => c.id === id))
  )
}

// Both spreadsheet clipboard data and CSV support quoted multiline cells.
export function parseCells(source: string, separator: string) {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  let closed = false
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[i + 1] === '"') {
        cell += '"'
        i++
      } else {
        quoted = false
        closed = true
      }
    } else if (char === separator || char === '\n') {
      row.push(cell)
      cell = ''
      closed = false
      if (char === '\n') {
        rows.push(row)
        row = []
      }
    } else if (char === '"' && !cell && !closed) quoted = true
    else if (closed || char === '"') throw new Error('CSV')
    else cell += char
  }
  if (quoted) throw new Error('CSV')
  if (row.length || cell || closed) rows.push([...row, cell])
  return rows
}

function convert(raw: string, c: MatrixColumn): MatrixCell {
  if (!raw) return ''
  const text = raw.trim()
  if (
    c.type === 'number' &&
    /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(text)
  )
    return Number(text.replace(',', '.'))
  if (c.type === 'boolean') {
    if (/^(true|1|yes|oui|sí)$/i.test(text)) return true
    if (/^(false|0|no|non)$/i.test(text)) return false
  }
  return raw
}

export function tableRow(
  value: MatrixValue,
  id: string,
): Record<string, MatrixCell> {
  const row = value?.[id]
  return row && typeof row === 'object' && !Array.isArray(row) ? row : {}
}

// CSV uses stable IDs. A paste is relative to the focused cell.
export function importCells(
  text: string,
  rows: MatrixRow[],
  columns: MatrixColumn[],
  value: MatrixValue,
  required: boolean,
  origin?: [number, number],
): MatrixValue {
  const grid = parseCells(
    text,
    origin ? '\t' : /^\uFEFF?"?id"?;/.test(text) ? ';' : ',',
  )
  const header = origin ? undefined : grid.shift()
  const targets = origin
    ? columns.slice(origin[1])
    : header?.slice(1).map((id) => columns.find((c) => c.id === id))
  if (
    !grid.length ||
    !targets?.length ||
    targets.includes(undefined) ||
    (!origin &&
      (header?.[0] !== 'id' || new Set(targets).size !== targets.length))
  )
    throw new Error('CSV')
  const next = { ...value }
  const seen = new Set<string>()
  for (const [index, fields] of grid.entries()) {
    const row = origin
      ? rows[origin[0] + index]
      : rows.find((r) => r.id === fields[0])
    const cells = origin ? fields : fields.slice(1)
    if (
      !row ||
      seen.has(row.id) ||
      cells.length > targets.length ||
      cells.length !== (origin ? grid[0].length : targets.length)
    )
      throw new Error('CSV')
    seen.add(row.id)
    const result = { ...tableRow(value, row.id) }
    for (const [i, raw] of cells.entries()) {
      const col = targets[i]
      const cell = convert(raw, col)
      if (!validCell(col, cell, required || row.required || col.required))
        throw new Error(row.label + ' / ' + col.label)
      if (cell === '') delete result[col.id]
      else result[col.id] = cell
    }
    next[row.id] = result
  }
  return next
}
