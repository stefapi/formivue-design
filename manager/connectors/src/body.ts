import {
  inspectFormat,
  resolveFormat,
  type ConnectorFormatBody,
} from './formats'
import type { ConnectorRequest, ConnectorScalar } from './index'
import { check, bodyPath, path, record, safe, scalar, text } from './validation'

export type ConnectorJson =
  ConnectorScalar | ConnectorJson[] | { [key: string]: ConnectorJson }
export const bodyOperations = ['add', 'subtract', 'multiply', 'divide'] as const
export const bodyComparisons = ['eq', 'ne', 'gt', 'gte', 'lt', 'lte'] as const
type Reference = { kind: 'field'; path: string } | { kind: 'row'; path: string }
export type ConnectorBodyNode =
  | { kind: 'literal'; value: ConnectorScalar }
  | Reference
  | { kind: 'map'; source: Reference; template: ConnectorBodyNode }
  | {
      kind: 'formula'
      op: (typeof bodyOperations)[number]
      left: ConnectorBodyNode
      right: ConnectorBodyNode
    }
  | {
      kind: 'if'
      op: (typeof bodyComparisons)[number]
      left: ConnectorBodyNode
      right: ConnectorBodyNode
      then: ConnectorBodyNode
      else?: ConnectorBodyNode
    }
  | { kind: 'array'; items: ConnectorBodyNode[] }
  | { kind: 'object'; properties: Record<string, ConnectorBodyNode> }
export type ConnectorBody = ConnectorJsonBody | ConnectorFormatBody
export interface ConnectorJsonBody {
  kind: 'json'
  value: ConnectorBodyNode
}

function plain(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
}

// Validate the entire template before invoking a host reader, including unused siblings.
function inspect(body: unknown, fields?: Set<string>, lists?: Set<string>) {
  if (plain(body) && body.kind !== 'json') {
    inspectFormat(body, fields)
    return
  }
  check(
    record(body, ['kind', 'value']) && body.kind === 'json',
    'Invalid connector body',
  )
  let count = 0
  function visit(
    node: unknown,
    depth: number,
    scoped = false,
    optional = false,
  ) {
    check(
      depth <= 32 && ++count <= 10000,
      'Connector body template too complex',
    )
    check(plain(node), 'Invalid body node')
    switch (node.kind) {
      case 'literal':
        check(
          record(node, ['kind', 'value']) && scalar(node.value),
          'Invalid body literal',
        )
        break
      case 'field':
        check(
          record(node, ['kind', 'path']) && bodyPath(node.path),
          'Invalid body field path',
        )
        fields?.add(node.path)
        break
      case 'row':
        check(
          scoped &&
            record(node, ['kind', 'path']) &&
            (node.path === '' || path(node.path)),
          'Invalid relative body path',
        )
        break
      case 'map':
        check(
          record(node, ['kind', 'source', 'template']) &&
            plain(node.source) &&
            (node.source.kind === 'field' || node.source.kind === 'row'),
          'Invalid body list',
        )
        visit(node.source, depth + 1, scoped)
        if (node.source.kind === 'field') lists?.add(node.source.path as string)
        visit(node.template, depth + 1, true, true)
        break
      case 'formula':
      case 'if': {
        const condition = node.kind === 'if'
        const ops: readonly unknown[] = condition
          ? bodyComparisons
          : bodyOperations
        check(
          record(
            node,
            condition
              ? ['kind', 'op', 'left', 'right', 'then', 'else']
              : ['kind', 'op', 'left', 'right'],
          ) && ops.includes(node.op),
          'Invalid body operator',
        )
        visit(node.left, depth + 1, scoped)
        visit(node.right, depth + 1, scoped)
        if (condition) {
          visit(node.then, depth + 1, scoped, optional)
          if ('else' in node) visit(node.else, depth + 1, scoped, optional)
          else check(optional, 'Body value cannot be omitted here')
        }
        break
      }
      case 'array':
        check(
          record(node, ['kind', 'items']) && Array.isArray(node.items),
          'Invalid body array',
        )
        for (const child of node.items) visit(child, depth + 1, scoped, true)
        break
      case 'object':
        check(
          record(node, ['kind', 'properties']) && plain(node.properties),
          'Invalid body object',
        )
        for (const [key, child] of Object.entries(node.properties)) {
          check(text(key) && safe(key), 'Invalid body property')
          visit(child, depth + 1, scoped, true)
        }
        break
      default:
        throw new Error('Unknown body node')
    }
  }
  visit(body.value, 0)
}

export function validateConnectorBody(
  body: unknown,
): asserts body is ConnectorBody {
  inspect(body)
}

export function connectorListPaths(body: ConnectorBody): string[] {
  const lists = new Set<string>()
  inspect(body, undefined, lists)
  return [...lists]
}

export function connectorInputPaths(
  request: Pick<ConnectorRequest, 'parameters' | 'body'>,
): string[] {
  const fields = new Set(
    request.parameters.flatMap((p) => ('field' in p ? [p.field] : [])),
  )
  if (request.body !== undefined) inspect(request.body, fields)
  return [...fields]
}

export function resolveConnectorBody(
  body: ConnectorJsonBody,
  read: (field: string) => unknown,
): ConnectorJson
export function resolveConnectorBody(
  body: ConnectorFormatBody,
  read: (field: string) => unknown,
): string | FormData
export function resolveConnectorBody(
  body: ConnectorBody,
  read: (field: string) => unknown,
): ConnectorJson | FormData
export function resolveConnectorBody(
  body: ConnectorBody,
  read: (field: string) => unknown,
): ConnectorJson | FormData {
  validateConnectorBody(body)
  if (body.kind !== 'json') return resolveFormat(body, read)
  const values = new Map<string, unknown>()
  const omit = Symbol('omit')
  let remaining = 100000
  // Copy only JSON values. JSON.stringify alone drops undefined, calls toJSON and coerces NaN.
  function snapshot(value: unknown, field: string, depth = 0): ConnectorJson {
    check(--remaining >= 0, 'Body expansion too large')
    if (scalar(value)) return value
    check(depth < 64, 'Body field too deeply nested: ' + field)
    if (Array.isArray(value))
      return Array.from(value, (child) => snapshot(child, field, depth + 1))
    check(plain(value), 'Missing or invalid body field: ' + field)
    const result: Record<string, ConnectorJson> = {}
    for (const [key, child] of Object.entries(value)) {
      check(safe(key), 'Invalid body field property: ' + field)
      result[key] = snapshot(child, field, depth + 1)
    }
    return result
  }

  function reference(ref: Reference, row: unknown) {
    if (ref.kind === 'field') {
      if (!values.has(ref.path)) values.set(ref.path, read(ref.path))
      return values.get(ref.path)
    }
    if (!ref.path) return row
    let value = row
    for (const key of ref.path.split('.')) {
      if (!plain(value) || !Object.prototype.hasOwnProperty.call(value, key))
        return undefined
      value = value[key]
    }
    return value
  }
  function resolve(
    node: ConnectorBodyNode,
    row?: unknown,
    comparison = false,
  ): ConnectorJson | typeof omit {
    check(--remaining >= 0, 'Body expansion too large')
    switch (node.kind) {
      case 'literal':
        return node.value
      case 'field':
      case 'row': {
        const raw = reference(node, row)
        if (comparison && raw === undefined) return null
        return snapshot(raw, node.path)
      }
      case 'map': {
        const source = reference(node.source, row)
        check(
          Array.isArray(source),
          'Expected list for body field: ' + node.source.path,
        )
        const result: ConnectorJson[] = []
        for (const entry of source) {
          const value = resolve(node.template, entry)
          if (value !== omit) result.push(value)
        }
        return result
      }
      case 'formula':
      case 'if': {
        const a = resolve(node.left, row, node.kind === 'if')
        const b = resolve(node.right, row, node.kind === 'if')
        if (node.kind === 'if') {
          check(scalar(a) && scalar(b), 'Expected scalar body comparison')
          let pass: boolean
          if (node.op === 'eq' || node.op === 'ne')
            pass = node.op === 'eq' ? a === b : a !== b
          else {
            check(
              typeof a === 'number' && typeof b === 'number',
              'Expected numeric body comparison',
            )
            pass =
              node.op === 'gt'
                ? a > b
                : node.op === 'gte'
                  ? a >= b
                  : node.op === 'lt'
                    ? a < b
                    : a <= b
          }
          const branch = pass ? node.then : node.else
          return branch ? resolve(branch, row) : omit
        }
        check(
          typeof a === 'number' && typeof b === 'number',
          'Expected numeric body operands',
        )
        const value =
          node.op === 'add'
            ? a + b
            : node.op === 'subtract'
              ? a - b
              : node.op === 'multiply'
                ? a * b
                : a / b
        check(Number.isFinite(value), 'Invalid body calculation')
        return value
      }
      case 'array': {
        const result: ConnectorJson[] = []
        for (const child of node.items) {
          const value = resolve(child, row)
          if (value !== omit) result.push(value)
        }
        return result
      }
      case 'object': {
        const result: Record<string, ConnectorJson> = {}
        for (const [key, child] of Object.entries(node.properties)) {
          const value = resolve(child, row)
          if (value !== omit) result[key] = value
        }
        return result
      }
    }
  }
  const result = resolve(body.value)
  check(result !== omit, 'Missing body')
  return result
}
