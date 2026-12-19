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

const entities: Record<string, string> = {
  '&quot;': '"',
  '&apos;': "'",
  '&#39;': "'",
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&',
}
function attributes(values: Record<string, unknown>, vue = false) {
  return Object.entries(values)
    .map(([key, value]) => {
      if (internal.has(key) || value === undefined) return ''
      if (vue) {
        const bound = typeof value !== 'string' || /[\r\n]/u.test(value)
        const text = (bound ? JSON.stringify(value) : (value as string))
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
        return bound
          ? ' :' + key + "='" + text.replaceAll("'", '&apos;') + "'"
          : ' ' + key + '="' + text.replaceAll('"', '&quot;') + '"'
      }
      const literal =
        typeof value === 'string' && !/["&<>\r\n]/u.test(value)
          ? '"' + value + '"'
          : '{' + JSON.stringify(value) + '}'
      return ' ' + key + '=' + literal
    })
    .join('')
}

export function printLayout(root: TreeNode, vue = false) {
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
    const open =
      indent + '<' + name + attributes({ key: node.id, ...props }, vue)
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
  const indent = vue ? '    ' : '        '
  return [
    vue
      ? '<FormLayout v-bind="layoutProps">'
      : '<FormLayout' + attributes(root.props) + '>',
    indent + '  <SchemaField>',
    ...root.children.map((child) => field(child, indent + '    ')),
    indent + '  </SchemaField>',
    indent + '</FormLayout>',
  ].join('\n')
}

export const layoutAssignment = 'const layoutProps = '

// Only consume the static syntax emitted above. No JavaScript evaluator or compiler.
export function parseMarkup(
  source: string,
  generated: string,
  tree: TreeNode,
  trusted = false,
): ITreeNode {
  const vue = generated.startsWith('<template>')
  const start = generated.indexOf('<FormLayout')
  const end = generated.lastIndexOf('</FormLayout>') + '</FormLayout>'.length
  const suffix = generated.slice(
    end,
    vue
      ? generated.indexOf(layoutAssignment, end) + layoutAssignment.length
      : undefined,
  )
  source = source.replace(/\r\n/g, '\n')
  if (
    !source.startsWith(generated.slice(0, start)) ||
    (!vue && !source.trimEnd().endsWith(suffix.trimEnd()))
  )
    throw new Error(
      message([
        'Only edit the layout and fields.',
        'Modifiez uniquement la mise en page et les champs.',
        'Edite solo la disposición y los campos.',
      ]),
    )
  const previous = new Map<string, TreeNode>()
  tree.eachChildren((child) => {
    previous.set(child.id, child)
  })
  let pos = start
  function fail(
    reason = message([
      'Invalid static markup',
      'Balisage statique invalide',
      'Marcado estático no válido',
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
  function literal(bound: boolean): unknown {
    if (vue) {
      const attr = take(/"[^"]*"|'[^']*'/y)
      if (!attr) fail()
      const text = attr
        .slice(1, -1)
        .replace(/&(?:#\d+|\w+);/g, (entity) => entities[entity] ?? fail())
      return bound ? json(text) : text
    }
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
    return json(source.slice(offset, pos - 1))
  }
  function json(text: string) {
    try {
      return JSON.parse(text, (key, value) => {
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
      const bound = vue && !!take(/(?:v-bind:|:)/y)
      const key = take(/[a-zA-Z_$][\w$-]*/y)
      if (!key && !bound) break
      if (!key || (vue && key.startsWith('v-'))) fail()
      if (
        internal.has(key) ||
        reserved.test(key) ||
        Object.prototype.hasOwnProperty.call(values, key)
      )
        fail()
      if (take(/\s*=/y)) {
        take(/\s*/y)
        values[key] = literal(bound)
      } else if (bound) fail()
      else values[key] = true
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
  if (vue) expect('v-bind="layoutProps"')
  let layout = retain(tree, props())
  expect('>')
  expect('<SchemaField>')
  const fields = children('SchemaField')
  expect('</FormLayout>')
  if (vue) {
    expect(suffix.trim())
    const body = source.slice(pos).trimEnd()
    if (!body.endsWith('</script>')) fail()
    const literal = body.slice(0, -'</script>'.length).trim().replace(/;$/u, '')
    if (!literal.startsWith('{') || /<\/script/iu.test(literal)) fail()
    layout = { ...json(literal), ...layout }
  } else if (source.slice(pos).trimEnd() !== suffix.trimEnd()) fail()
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
