export function hasMaterial(materials: object, name: string) {
  let current: unknown = materials
  for (const part of name.split('.')) {
    if (!Object.prototype.hasOwnProperty.call(current ?? {}, part)) return false
    current = (current as Record<string, unknown>)[part]
  }
  return current != null
}

// Only traverse schema positions. Options and data rows may contain arbitrary JSON.
export function missingBindings(schema: unknown, materials: object) {
  const missing = new Set<string>()
  const visited = new WeakSet<object>()
  function visit(value: unknown) {
    if (!value || typeof value !== 'object' || visited.has(value)) return
    visited.add(value)
    if (Array.isArray(value)) {
      value.forEach(visit)
      return
    }
    const node = value as Record<string, unknown>
    for (const name of [node['x-component'], node['x-decorator']]) {
      if (
        typeof name === 'string' &&
        /^[A-Z]/.test(name) &&
        !hasMaterial(materials, name)
      )
        missing.add(name)
    }
    if (node.properties && typeof node.properties === 'object')
      Object.values(node.properties).forEach(visit)
    visit(node.items)
  }
  visit(schema)
  return [...missing]
}
