import type { ScenarioIdentityField, ScenarioIdentityKey } from './scenarios'

function validName(key: unknown): key is string {
  return (
    typeof key === 'string' &&
    !!key.trim() &&
    key === key.trim() &&
    !['__proto__', 'constructor', 'prototype'].includes(key)
  )
}

function validField(field: unknown): field is ScenarioIdentityField {
  if (typeof field === 'string') return validName(field)
  if (
    !field ||
    typeof field !== 'object' ||
    Array.isArray(field) ||
    Object.keys(field).length !== 1 ||
    !Object.prototype.hasOwnProperty.call(field, 'path')
  )
    return false
  const path = (field as { path: unknown }).path
  return (
    Array.isArray(path) &&
    path.length >= 2 &&
    path.length <= 48 &&
    path.every(validName)
  )
}

function component(
  row: unknown,
  field: ScenarioIdentityField,
): string | number | undefined {
  let value = row
  for (const key of typeof field === 'string' ? [field] : field.path) {
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      !Object.prototype.hasOwnProperty.call(value, key)
    )
      return
    value = value[key]
  }
  if (
    (typeof value === 'string' && value.trim()) ||
    (typeof value === 'number' && Number.isFinite(value))
  )
    return value
}

// Components may repeat. Only the complete tuple must identify a single row.
export function requestArrayKeyFields(rows: unknown[]): string[]
export function requestArrayKeyFields(
  rows: unknown[],
  nested: true,
): ScenarioIdentityField[]
export function requestArrayKeyFields(
  rows: unknown[],
  nested = false,
): ScenarioIdentityField[] {
  const fields: ScenarioIdentityField[] = []
  function visit(value: unknown, parents: string[]) {
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      parents.length >= 48
    )
      return
    for (const [key, child] of Object.entries(value)) {
      if (!validName(key)) continue
      const path = [...parents, key]
      if (child && typeof child === 'object') {
        if (nested) visit(child, path)
        continue
      }
      const field = parents.length ? { path } : key
      if (rows.every((row) => component(row, field) !== undefined))
        fields.push(field)
    }
  }
  visit(rows[0], [])
  return fields
}

export function identifier(row: unknown, key: ScenarioIdentityKey) {
  const values = []
  for (const name of Array.isArray(key) ? key : [key]) {
    const value = component(row, name)
    if (value === undefined) return
    values.push(value)
  }
  // JSON preserves scalar types and boundaries even when values contain separators.
  return JSON.stringify(values)
}

export function validRequestArrayKey(
  rows: unknown[],
  key: unknown,
): key is ScenarioIdentityKey {
  if (Array.isArray(key)) {
    if (
      key.length < 2 ||
      !key.every(validField) ||
      new Set(key.map((field) => JSON.stringify(field))).size !== key.length
    )
      return false
  } else if (!validField(key)) return false
  const seen = new Set<string>()
  for (const row of rows) {
    const value = identifier(row, key)
    if (value === undefined || seen.has(value)) return false
    seen.add(value)
  }
  return true
}
