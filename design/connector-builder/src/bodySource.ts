import { parseStructureJson } from '@formivue-design/structure-editor'
import {
  validateConnectorBody,
  type ConnectorJsonBody,
  type ConnectorBodyNode,
} from '@formivue/connectors'
import { translate } from './headers'

// A leading backslash quotes the variable delimiter. Escape the escape itself too.
function printable(node: ConnectorBodyNode): unknown {
  switch (node.kind) {
    case 'row':
      return node.path ? '{{@.' + node.path + '}}' : '{{@}}'
    case 'map':
      return { $map: [printable(node.source), printable(node.template)] }
    case 'formula':
      return {
        $formula: [node.op, printable(node.left), printable(node.right)],
      }
    case 'if':
      return {
        $if: [
          node.op,
          printable(node.left),
          printable(node.right),
          printable(node.then),
          ...(node.else ? [printable(node.else)] : []),
        ],
      }
    case 'field':
      return '{{' + node.path + '}}'
    case 'literal': {
      const v = node.value
      return typeof v === 'string' && /^\\*\{\{/.test(v) ? '\\' + v : v
    }
    case 'array':
      return node.items.map(printable)
    case 'object':
      return Object.fromEntries(
        Object.entries(node.properties).map(([k, v]) => [
          k.startsWith('$') ? '$' + k : k,
          printable(v),
        ]),
      )
  }
}

export function printBody(body: ConnectorJsonBody) {
  return JSON.stringify(printable(body.value), null, 2)
}

export function parseBody(
  source: string,
  paths: ReadonlySet<string>,
  locale?: string,
): ConnectorJsonBody {
  const t = translate(locale)
  const syntax = t('Invalid JSON', 'JSON invalide', 'JSON no válido')
  const parsed = parseStructureJson(source, {
    locale,
    maxDepth: 64,
    maxNodes: 30000,
    property(name, fail) {
      if (
        !name.trim() ||
        ['__proto__', 'constructor', 'prototype'].includes(name)
      )
        fail(t('Invalid property', 'Propriété invalide', 'Propiedad no válida'))
    },
    literal(value, fail) {
      if (typeof value === 'string' && value.startsWith('{{')) {
        if (/^\{\{@(?:\.[\p{L}\p{N}_-]+)*\}\}$/u.test(value)) return
        const match = /^\{\{([$\p{L}\p{N}_.-]+)\}\}$/u.exec(value)
        if (!match || !paths.has(match[1]))
          fail(
            t(
              'Unknown or incomplete variable',
              'Variable inconnue ou incomplète',
              'Variable desconocida o incompleta',
            ),
          )
      }
    },
  })
  function convert(value: unknown): unknown {
    if (Array.isArray(value))
      return { kind: 'array', items: value.map(convert) }
    if (value !== null && typeof value === 'object') {
      const entries = Object.entries(value)
      const directive = entries.find(([key]) =>
        ['$if', '$map', '$formula'].includes(key),
      )
      if (directive) {
        const [key, args] = directive
        if (entries.length !== 1 || !Array.isArray(args)) throw Error(syntax)
        if (key === '$map' && args.length === 2)
          return {
            kind: 'map',
            source: convert(args[0]),
            template: convert(args[1]),
          }
        const [op, left, right, yes, no] = args
        if (key === '$formula' && args.length === 3)
          return {
            kind: 'formula',
            op,
            left: convert(left),
            right: convert(right),
          }
        if (key === '$if' && (args.length === 4 || args.length === 5))
          return {
            kind: 'if',
            op,
            left: convert(left),
            right: convert(right),
            then: convert(yes),
            ...(args.length === 5 ? { else: convert(no) } : {}),
          }
        throw Error(syntax)
      }
      const properties: Record<string, unknown> = {}
      for (const [key, v] of entries) {
        const name = key.startsWith('$$') ? key.slice(1) : key
        if (Object.prototype.hasOwnProperty.call(properties, name))
          throw Error(syntax)
        properties[name] = convert(v)
      }
      return { kind: 'object', properties }
    }
    if (typeof value === 'string') {
      if (value.startsWith('{{@'))
        return {
          kind: 'row',
          path: value === '{{@}}' ? '' : value.slice(4, -2),
        }
      if (value.startsWith('{{'))
        return { kind: 'field', path: value.slice(2, -2) }
      if (/^\\+\{\{/.test(value))
        return { kind: 'literal', value: value.slice(1) }
    }
    return { kind: 'literal', value }
  }
  try {
    const body: unknown = { kind: 'json', value: convert(parsed) }
    validateConnectorBody(body)
    if (body.kind !== 'json') throw Error(syntax)
    return body
  } catch {
    throw new Error(
      t(
        'Check the list, operation or row scope',
        'Vérifiez la liste, l’opération ou la portée de la ligne',
        'Comprueba la lista, operación o ámbito de fila',
      ),
    )
  }
}
