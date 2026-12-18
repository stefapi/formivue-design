import type { Form } from '@formivue/core'

// The scope includes the last row marker, e.g. "orders.*.lines.*".
export function ruleScope(path: string): string {
  const end = path.lastIndexOf('.*.')
  return end < 0 ? '' : path.slice(0, end + 2)
}

export function canReadRulePath(scope: string, path: string) {
  const source = ruleScope(path)
  return !source || scope === source || scope.startsWith(source + '.')
}

// Only concrete addresses reach the form. Nested rows inherit the indexes
// of their parents, so a condition can read a field of an enclosing row.
export function forEachRuleRow(
  form: Form,
  scope: string,
  visit: (resolve: (path: string) => string) => void,
  initializedPath?: string,
) {
  if (!scope) {
    visit((path) => path)
    return
  }
  const arrays = scope.slice(0, -2).split('.*.')
  const indices: string[] = []
  function resolve(path: string) {
    let next = 0
    return path.replace(/\*/g, () => indices[next++])
  }
  function walk(prefix: string, depth: number) {
    const path = prefix + arrays[depth]
    const rows = form.getValuesIn(path)
    if (!Array.isArray(rows)) return
    function row(index: number) {
      indices.push(String(index))
      if (depth + 1 === arrays.length) visit(resolve)
      else walk(path + '.' + index + '.', depth + 1)
      indices.pop()
    }
    // A mounting field only needs its own row. Walking every row per field
    // would make mounting a whole table quadratic.
    if (initializedPath !== undefined) {
      if (!initializedPath.startsWith(path + '.')) return
      const part = initializedPath.slice(path.length + 1).split('.', 1)[0]
      if (/^\d+$/.test(part) && Number(part) < rows.length) row(Number(part))
    } else rows.forEach((_, index) => row(index))
  }
  walk('', 0)
}
