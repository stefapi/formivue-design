import type { ITreeNode, TreeNode } from '@formivue-design/core'
import { filterDocumentCanvas } from '@formivue-design/formivue-transformer'
import { message } from '../../../shared/language'

const types = new Map([
  ['SchemaStringField', 'string'],
  ['SchemaNumberField', 'number'],
  ['SchemaBooleanField', 'boolean'],
  ['SchemaDateField', 'date'],
  ['SchemaDateTimeField', 'datetime'],
  ['SchemaArrayField', 'array'],
  ['SchemaObjectField', 'object'],
  ['SchemaVoidField', 'void'],
  ['SchemaMarkupField', undefined],
])
const internal = new Set([
  'x-designable-id',
  'x-designable-source-name',
  '_isJSONSchemaObject',
  'version',
])
const reserved = /^(?:__proto__|prototype|constructor)$/u

function attributes(values: Record<string, unknown>) {
  return Object.entries(values)
    .map(([key, value]) => {
      if (internal.has(key) || value === undefined) return ''
      const literal =
        typeof value === 'string' && !/["&<>\r\n]/u.test(value)
          ? '"' + value + '"'
          : '{' + JSON.stringify(value) + '}'
      return ' ' + key + '=' + literal
    })
    .join('')
}

export function printLayout(root: TreeNode) {
  function field(node: TreeNode, indent: string): string {
    const props: Record<string, unknown> = {
      ...node.props,
      name: node.props.name || node.id,
    }
    delete props.key
    const tag = Array.from(types).find(
      ([, type]) => type === node.props.type,
    )?.[0]
    if (tag) delete props.type
    const name = tag ?? 'SchemaMarkupField'
    const open = indent + '<' + name + attributes({ key: node.id, ...props })
    if (!node.children.length) return open + ' />'
    return (
      open +
      '>\n' +
      node.children.map((child) => field(child, indent + '  ')).join('\n') +
      '\n' +
      indent +
      '</' +
      name +
      '>'
    )
  }
  return [
    '<FormLayout' + attributes(root.props) + '>',
    '          <SchemaField>',
    ...root.children.map((child) => field(child, '            ')),
    '          </SchemaField>',
    '        </FormLayout>',
  ].join('\n')
}

// Only consume the static TSX emitted above. No JavaScript evaluator or compiler.
export function parseMarkup(
  source: string,
  generated: string,
  tree: TreeNode,
  trusted = false,
): ITreeNode {
  const start = generated.indexOf('<FormLayout')
  const suffix = generated.slice(
    generated.lastIndexOf('</FormLayout>') + '</FormLayout>'.length,
  )
  source = source.replace(/\r\n/g, '\n')
  if (
    !source.startsWith(generated.slice(0, start)) ||
    !source.trimEnd().endsWith(suffix.trimEnd())
  )
    throw new Error(
      message([
        'Only edit FormLayout and its fields.',
        'Modifiez uniquement FormLayout et ses champs.',
        'Edite solo FormLayout y sus campos.',
      ]),
    )
  const previous = new Map<string, TreeNode>()
  tree.eachChildren((child) => {
    previous.set(child.id, child)
  })
  let pos = start
  function fail(
    reason = message([
      'Invalid static TSX',
      'TSX statique invalide',
      'TSX estático no válido',
    ]),
  ): never {
    const lines = source.slice(0, pos).split('\n')
    throw new Error(
      reason +
        ' · ' +
        lines.length +
        ':' +
        (lines[lines.length - 1].length + 1),
    )
  }
  function take(re: RegExp) {
    re.lastIndex = pos
    const match = re.exec(source)
    if (match) pos = re.lastIndex
    return match?.[0]
  }
  function expect(token: string) {
    take(/\s*/y)
    if (!source.startsWith(token, pos)) fail()
    pos += token.length
  }
  function literal(): unknown {
    const quoted = take(/"[^"&<>\r\n]*"|'[^'&<>\r\n]*'/y)
    if (quoted) return quoted.slice(1, -1)
    expect('{')
    const offset = pos
    let level = 1
    while (level) {
      if (take(/"(?:[^"\\]|\\.)*"|[^"{}]+/y)) continue
      if (take(/\{/y)) level++
      else if (take(/\}/y)) level--
      else fail()
    }
    try {
      return JSON.parse(source.slice(offset, pos - 1), (key, value) => {
        if (reserved.test(key)) fail()
        return value
      })
    } catch {
      fail(
        message([
          'Expected a JSON value',
          'Valeur JSON attendue',
          'Se esperaba un valor JSON',
        ]),
      )
    }
  }
  function props() {
    const values: Record<string, unknown> = {}
    while (take(/\s+/y)) {
      const key = take(/[a-zA-Z_$][\w$-]*/y)
      if (!key) break
      if (
        internal.has(key) ||
        reserved.test(key) ||
        Object.prototype.hasOwnProperty.call(values, key)
      )
        fail()
      if (take(/\s*=/y)) {
        take(/\s*/y)
        values[key] = literal()
      } else values[key] = true
    }
    for (const key of ['type', 'x-component', 'x-decorator']) {
      if (key in values && typeof values[key] !== 'string') fail()
    }
    return values
  }
  function children(parent: string, depth = 0): ITreeNode[] {
    if (depth > 128) fail()
    const result: ITreeNode[] = []
    const names = new Set<string>()
    for (;;) {
      expect('<')
      if (take(/\//y)) {
        expect(parent)
        expect('>')
        return result
      }
      const tag = take(/\w+/y)
      if (!tag || !types.has(tag)) fail()
      const values = props()
      const key = values.key
      const old = typeof key === 'string' ? previous.get(key) : undefined
      if (key !== undefined && !old)
        fail(
          message([
            'Unknown or duplicate key',
            'Clé inconnue ou dupliquée',
            'Clave desconocida o duplicada',
          ]),
        )
      if (old) previous.delete(old.id)
      delete values.key
      const type = types.get(tag)
      if (type) {
        if ('type' in values) fail()
        values.type = type
      }
      const name = values.name
      if (
        typeof name !== 'string' ||
        !name.trim() ||
        reserved.test(name) ||
        names.has(name)
      )
        fail(
          message([
            'Missing, invalid or duplicate name',
            'Nom absent, invalide ou dupliqué',
            'Nombre ausente, inválido o duplicado',
          ]),
        )
      names.add(name)
      if (old && name === old.id && !old.props.name) delete values.name
      const leaf = take(/\/>/y)
      if (!leaf) expect('>')
      result.push({
        componentName: 'Field',
        id: old?.id,
        hidden: old?.hidden,
        sourceName: old?.sourceName,
        props: retain(old, values),
        children: leaf ? [] : children(tag, depth + 1),
      })
    }
  }
  function retain(node: TreeNode | undefined, values: Record<string, unknown>) {
    if (node?.props.key !== undefined) values.key = node.props.key
    for (const key of internal)
      if (node?.props[key] !== undefined) values[key] = node.props[key]
    return values
  }
  expect('<FormLayout')
  const layout = retain(tree, props())
  expect('>')
  expect('<SchemaField>')
  const fields = children('SchemaField')
  expect('</FormLayout>')
  if (source.slice(pos).trimEnd() !== suffix.trimEnd()) fail()
  const next = {
    id: tree.id,
    componentName: tree.componentName,
    props: layout,
    children: fields,
  }
  const safe = filterDocumentCanvas(next, { trusted })
  if (JSON.stringify(safe) !== JSON.stringify(next))
    fail(
      message([
        'Unsupported rendering attributes',
        'Attributs de rendu non autorisés',
        'Atributos de renderizado no admitidos',
      ]),
    )
  return safe
}
