import { parseExpression, type Expression } from '@formivue/shared/expressions'
import {
  createVariableCatalog,
  type VariableSource,
} from '@formivue-design/structure-editor'
import { reference } from '../expressions/model'
import type { ReactionContext, ReactionDocument } from '../reaction-structure'
import { transformDataSource } from '../components/ReactionsSetter/PathSelector'
import { FieldStateValueTypes } from '../components/ReactionsSetter/fieldTypes'
import type { TreeNode } from '@formivue-design/core'

function rowOwner(node: TreeNode) {
  let owner = node.parent
  while (owner && owner.props.type !== 'array') owner = owner.parent
  return owner
}

// Expression paths start at the data item, not at a field's layout address.
function rowPath(node: TreeNode, array: TreeNode) {
  const parts: string[] = []
  for (let field = node; field !== array; field = field.parent) {
    if (
      field.props.type === 'void' ||
      (field.parent === array && field.props.type === 'object')
    )
      continue
    parts.unshift(field.props.name || field.id)
  }
  return parts.join('.')
}

// Columns address form data, not layout nodes or the array item schema.
// A row scope starts immediately after its own array index.
function columns(target: TreeNode, array: TreeNode | undefined) {
  const result: VariableSource[] = []
  let root = target
  while (root.parent && root.componentName === target.componentName)
    root = root.parent
  function visit(parent: TreeNode, path: string[], scope: 'field' | 'row') {
    for (const node of parent.children) {
      if (node === target) continue
      const { type, name, title } = node.props
      const skip =
        type === 'void' || (type === 'object' && parent.props.type === 'array')
      const next = skip ? path : [...path, name || node.id]
      if (type === 'array') visit(node, [...next, '*'], scope)
      else if (skip || type === 'object') visit(node, next, scope)
      else if (path.includes('*')) {
        const source = {
          scope,
          path: next.join('.'),
          type,
          label: title || name || node.id,
        }
        try {
          parseExpression({
            kind: 'aggregate',
            op: 'count',
            source: reference(source),
          })
          result.push(source)
        } catch {
          continue
        }
      }
    }
  }
  if (array) visit(array, [], 'row')
  if (root !== target) visit(root, [], 'field')
  return result
}

export function fieldContext(
  target: TreeNode,
  locale?: string,
): ReactionContext {
  const sources: VariableSource[] = []
  const array = rowOwner(target)
  function visit(
    nodes: ReturnType<typeof transformDataSource>,
    labels: string[],
  ) {
    for (const { node, value, label, children } of nodes) {
      const names = [...labels, label]
      const type = node.props.type
      if (type !== 'void' && type !== 'object' && type !== 'array') {
        const row = rowOwner(node)
        let up = 0
        for (
          let ancestor = array;
          ancestor && ancestor !== row;
          ancestor = rowOwner(ancestor)
        )
          up++
        const source: VariableSource = {
          scope: row ? 'row' : 'field',
          path: row ? '^.'.repeat(up) + rowPath(node, row) : value,
          label: names.join(' / '),
          type,
        }
        if (validRef(source)) {
          sources.push(source, { ...source, property: 'initialValue' })
          for (const [property, scalar] of Object.entries(
            FieldStateValueTypes,
          )) {
            if (scalar === 'boolean' || scalar === 'string')
              sources.push({ ...source, property, type: scalar })
          }
        }
      }
      visit(children, names)
    }
  }
  visit(transformDataSource(target), [])
  const type = target.props.type
  if (type === 'number' || type === 'boolean' || type === 'string') {
    sources.push({
      scope: 'self',
      path: 'value',
      property: 'value',
      type,
      label: target.props.title || target.props.name || target.id,
    })
  }
  return {
    sources: [...sources, ...columns(target, array)],
    targets: sources.filter((s) => !s.property),
    valueType:
      type === 'number' || type === 'boolean' || type === 'string'
        ? type
        : 'unknown',
    locale,
  }
}

function validRef(source: VariableSource) {
  try {
    parseExpression(reference(source))
    return true
  } catch {
    return false
  }
}

export function availableSources(context: ReactionContext, property = 'value') {
  const sources = context.sources.filter(
    (s) =>
      s.scope !== 'dependency' &&
      (s.property ?? 'value') === property &&
      validRef(s),
  )
  const catalog = createVariableCatalog(sources)
  return sources.filter((s) => catalog.resolve(s).status === 'available')
}

export type Template =
  'total' | 'blank' | 'visibility' | 'threshold' | 'calculation'
export function reactionTemplate(
  kind: Template,
  source?: VariableSource,
): ReactionDocument {
  if (kind === 'blank') return { dependencies: [], fulfill: [] }
  if (!source || (kind !== 'visibility' && source.type !== 'number'))
    throw new TypeError('Incompatible template source')
  if (kind === 'total')
    return {
      dependencies: [],
      fulfill: [
        {
          property: 'value',
          value: {
            kind: 'round',
            mode: 'halfUp',
            decimals: 2,
            value: { kind: 'aggregate', op: 'sum', source: reference(source) },
          },
        },
      ],
    }
  const dependencies = [{ name: 'input', source: reference(source) }]
  const input: Expression = { kind: 'ref', scope: 'dependency', path: 'input' }
  if (kind === 'calculation')
    return {
      dependencies,
      fulfill: [
        {
          property: 'value',
          value: {
            kind: 'binary',
            op: 'multiply',
            left: input,
            right: { kind: 'literal', value: 2 },
          },
        },
      ],
    }
  const property = kind === 'threshold' ? 'required' : 'visible'
  return {
    dependencies,
    when:
      kind === 'threshold'
        ? {
            kind: 'binary',
            op: 'gte',
            left: input,
            right: { kind: 'literal', value: 100 },
          }
        : { kind: 'not', value: { kind: 'empty', value: input } },
    fulfill: [{ property, value: { kind: 'literal', value: true } }],
    otherwise: [{ property, value: { kind: 'literal', value: false } }],
  }
}
