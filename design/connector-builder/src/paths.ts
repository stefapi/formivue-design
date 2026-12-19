// Limit suggestions to representable paths. Keep the manual editor for larger responses.
export function responsePaths(data: unknown) {
  const scalars: string[] = []
  const arrays = new Map<string, unknown[]>()
  let remaining = 400
  function visit(value: unknown, path: string, depth: number) {
    if (depth > 10 || --remaining < 0) return
    if (value === null || typeof value !== 'object') {
      // Masked values are display placeholders, never mapping candidates.
      if (typeof value === 'string' && value.includes('••••')) return
      scalars.push(path)
      return
    }
    if (Array.isArray(value)) {
      arrays.set(path, value)
      if (value.length) visit(value[0], path ? path + '.0' : '0', depth + 1)
      return
    }
    for (const key of Object.keys(value)) {
      if (remaining <= 0) break
      if (
        !/^[\p{L}\p{N}_-]+$/u.test(key) ||
        ['__proto__', 'constructor', 'prototype'].includes(key)
      )
        continue
      visit(
        (value as Record<string, unknown>)[key],
        path ? path + '.' + key : key,
        depth + 1,
      )
    }
  }
  visit(data, '', 0)
  return { scalars, arrays }
}
