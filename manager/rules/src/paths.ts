import type { Formula, Operand } from './formulas'
import type { Condition, RuleAction, RuleDocument } from './index'

// Match whole path segments against the original document, including when
// two paths swap names. An explicit child mapping overrides its parent.
export function remapRulePath(
  path: string,
  paths: ReadonlyMap<string, string>,
): string {
  let prefix = path
  while (prefix) {
    const target = paths.get(prefix)
    if (target !== undefined) {
      if (!isRulePath(target)) throw new Error('Invalid rule path: ' + target)
      return target + path.slice(prefix.length)
    }
    const dot = prefix.lastIndexOf('.')
    if (dot < 0) break
    prefix = prefix.slice(0, dot)
  }
  return path
}

export function mapRulePaths(
  document: RuleDocument,
  resolve: (path: string) => string,
): RuleDocument {
  return mapReferences(document, resolve, false)
}

// Older rule documents used "rounded" for the displayed subtotal. Apply
// only to documents known by the host to predate the separate modes.
export function upgradeLegacySubtotalValues(document: RuleDocument) {
  return mapReferences(document, (path) => path, true)
}

function mapReferences(
  document: RuleDocument,
  resolve: (path: string) => string,
  legacy: boolean,
): RuleDocument {
  let changed = false
  function reference<
    T extends { field: string; aggregate?: string; footerValue?: string },
  >(node: T): T {
    const field = map(node.field)
    if (
      legacy &&
      node.aggregate === 'footerSubtotal' &&
      node.footerValue === 'rounded'
    ) {
      changed = true
      return { ...node, field, footerValue: 'adjusted' }
    }
    return { ...node, field }
  }
  function map(path: string) {
    const next = resolve(path)
    if (!isRulePath(next)) throw new Error('Invalid rule path: ' + next)
    if (next !== path) changed = true
    return next
  }
  function operand(node: Operand): Operand {
    if (typeof node === 'number') return node
    return 'field' in node ? reference(node) : formula(node)
  }
  function formula(node: Formula): Formula {
    return { ...node, left: operand(node.left), right: operand(node.right) }
  }
  function mapValue<T extends RuleAction['value']>(value: T): T {
    if (value === null || typeof value !== 'object') return value
    return ('formula' in value ? formula(value) : reference(value)) as T
  }
  function condition(node: Condition): Condition {
    if ('always' in node) return node
    if ('field' in node)
      return {
        ...reference(node),
        value: mapValue(node.value),
      }
    if ('not' in node) return { not: condition(node.not) }
    if ('all' in node) return { all: node.all.map(condition) }
    return { any: node.any.map(condition) }
  }
  const action = (item: RuleAction) => ({
    ...item,
    target: map(item.target),
    value: mapValue(item.value),
  })
  const rules = document.rules.map((rule) => ({
    ...rule,
    when: condition(rule.when),
    then: rule.then.map(action),
    ...(rule.else ? { else: rule.else.map(action) } : {}),
  }))
  return changed ? { ...document, rules } : document
}

export function isRulePath(path: unknown): path is string {
  if (typeof path !== 'string') return false
  const parts = path.split('.')
  return parts.every((part, i) => {
    if (part === '*')
      return i > 0 && i < parts.length - 1 && parts[i - 1] !== '*'
    return (
      /^[\p{L}\p{N}_-]+$/u.test(part) &&
      !['constructor', 'prototype', '__proto__'].includes(part)
    )
  })
}
