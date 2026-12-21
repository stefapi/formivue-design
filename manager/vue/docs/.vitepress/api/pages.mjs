import { packageCatalog } from './catalog.mjs'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'

const ts = createRequire(import.meta.url)('typescript')
const here = fileURLToPath(new URL('.', import.meta.url))
const read = (file) => readFileSync(file, 'utf8')

function packages() {
  const result = []
  for (const scope of ['manager', 'design']) {
    const root = resolve(here, '../../../../..', scope)
    for (const dir of readdirSync(root, { withFileTypes: true })) {
      if (
        !dir.isDirectory() ||
        dir.name.startsWith('.') ||
        dir.name === 'node_modules'
      )
        continue
      const folder = resolve(root, dir.name)
      const manifest = resolve(folder, 'package.json')
      if (!existsSync(manifest)) continue
      const { name, exports } = JSON.parse(read(manifest))
      const entries = Object.entries(exports)
        .filter(([key]) => key !== './package.json')
        .map(([key, value]) => ({
          path: name + key.slice(1),
          file: value.types && resolve(folder, value.types),
        }))
      result.push({ name, entries })
    }
  }
  return result
}

// Follow public re-exports (including tsdown's shared declaration chunks).
function declarations(libs) {
  const files = libs.flatMap((lib) =>
    lib.entries.map((e) => e.file).filter(Boolean),
  )
  const program = ts.createProgram(files, {
    module: ts.ModuleKind.NodeNext,
    noLib: true,
    types: [],
    skipLibCheck: true,
  })
  const checker = program.getTypeChecker()
  return (file) => {
    const source = program.getSourceFile(file)
    if (!source)
      throw Error(
        'Missing ' +
          file +
          '. Run pnpm build before building the API reference.',
      )
    return checker
      .getExportsOfModule(checker.getSymbolAtLocation(source))
      .map((symbol) => {
        const target =
          symbol.flags & ts.SymbolFlags.Alias
            ? checker.getAliasedSymbol(symbol)
            : symbol
        if (!target.declarations?.length)
          throw Error('Unresolved export ' + symbol.name + ' in ' + file)
        return { name: symbol.name, target }
      })
  }
}

const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\n', '&#10;')
const publicMember = (m) =>
  !m.modifiers?.some((t) =>
    [ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.ProtectedKeyword].includes(
      t.kind,
    ),
  ) && !ts.isPrivateIdentifier(m.name ?? m)
const text = (node) => node.getText().replaceAll('import("vue").', '')
// Components wrapped by observer sometimes publish an untyped component
// alongside a separate public props interface.
const propsNames = {
  SettingsForm: 'ISettingFormProps',
  BoxStyleSetter: 'IMarginStyleSetterProps',
  WorkspacePanel: '{}',
  SchemaField: 'import("@formivue/vue").ISchemaFieldProps',
}
const heading = (en, fr, isFr) => (isFr ? fr : en)

// Vue repeats prop definitions in several generic arguments. Keep the public inputs and emissions.
function isComponent(type) {
  return (
    type?.typeArguments &&
    /^(?:import\("vue"\)\.)?DefineComponent</.test(type.getText())
  )
}

function component(type, fr) {
  const [props, , , , , , , events] = type.typeArguments
  const raw = ts.isTypeLiteralNode(props) ? props : props.typeArguments?.[0]
  if (!raw || !ts.isTypeLiteralNode(raw))
    return (
      'props: ' +
      text(props) +
      (events && text(events) !== '{}'
        ? '\n' + heading('Events', 'Événements', fr) + ' ' + text(events)
        : '')
    )
  const rows = raw.members.map((member) => {
    if (!member.type) return text(member)
    const option = (key) =>
      member.type.members?.find((m) => m.name?.getText() === key)?.type
    const value = option('type') ?? member.type
    const required = ts.isTypeLiteralNode(props)
      ? !member.questionToken
      : option('required')?.getText() === 'true'
    const input = text(value)
      .replace(/^\(\) => /, '')
      .replace(/^PropType<([\s\S]*)>$/, '$1')
      .replace(/^(String|Boolean|Number)Constructor$/, (_, k) =>
        k.toLowerCase(),
      )
    return '  ' + text(member.name) + (required ? '' : '?') + ': ' + input
  })
  return [
    'props {',
    ...rows,
    '}',
    ...(events && text(events) !== '{}'
      ? [heading('Events', 'Événements', fr) + ' ' + text(events)]
      : []),
  ].join('\n')
}

function describe(name, node, fr, exports) {
  const local = (en, french) => heading(en, french, fr)
  const code = text(node)
  const type = node.type
  if (
    type?.kind === ts.SyntaxKind.AnyKeyword &&
    ts.isVariableDeclaration(node)
  ) {
    const props = propsNames[name] ?? 'I' + name + 'Props'
    const shape = exports
      .find((item) => item.name === props)
      ?.target.declarations.find(ts.isInterfaceDeclaration)
    if (shape || propsNames[name])
      return [
        local('Vue component', 'Composant Vue'),
        shape ? text(shape).replace(/^export /, '') : 'props: ' + props,
      ]
  }
  if (
    ts.isVariableDeclaration(node) &&
    type &&
    ts.isTypeLiteralNode(type) &&
    name.endsWith('Materials')
  ) {
    const members = type.members.map((member) => {
      const key = text(member.name)
      if (exports.some((item) => item.name === key))
        return key + ': typeof ' + key
      return (
        key +
        ': ' +
        (isComponent(member.type)
          ? component(member.type, fr)
          : text(member.type))
      )
    })
    return [
      local('Component registry', 'Registre de composants'),
      name + ' {\n  ' + members.join('\n').replaceAll('\n', '\n  ') + '\n}',
    ]
  }
  if (isComponent(type)) {
    return [local('Vue component', 'Composant Vue'), component(type, fr)]
  }
  const fn = ts.isFunctionDeclaration(node)
    ? node
    : ts.isVariableDeclaration(node) && type && ts.isFunctionTypeNode(type)
      ? type
      : null
  if (fn) {
    const generics = fn.typeParameters?.length
      ? '<' + fn.typeParameters.map(text).join(', ') + '>'
      : ''
    // Keep contextual types next to a signature when the package bundles
    // them locally without exporting their names.
    const extra = new Set()
    const collect = (value) => {
      if (!value || !ts.isTypeReferenceNode(value)) return
      const typeName = text(value.typeName)
      if (exports.some((item) => item.name === typeName)) return
      const declaration = node
        .getSourceFile()
        .statements.find(
          (item) =>
            (ts.isInterfaceDeclaration(item) ||
              ts.isTypeAliasDeclaration(item)) &&
            item.name.text === typeName,
        )
      if (declaration) extra.add(text(declaration))
    }
    const args = fn.parameters.map((parameter) => {
      collect(parameter.type)
      return text(parameter)
    })
    collect(fn.type)
    const params = args.length ? args.join('\n  ') : local('None', 'Aucun')
    return [
      local('Function', 'Fonction'),
      name +
        generics +
        '(' +
        fn.parameters
          .map((p) => text(p.name) + (p.questionToken ? '?' : ''))
          .join(', ') +
        ')\n\n' +
        local('Parameters', 'Paramètres') +
        '\n  ' +
        params +
        '\n\n' +
        local('Returns', 'Retour') +
        '\n' +
        text(fn.type) +
        (extra.size
          ? '\n\n' +
            local('Related types', 'Types associés') +
            '\n' +
            [...extra].join('\n')
          : ''),
    ]
  }
  if (ts.isClassDeclaration(node)) {
    const header = node.getText().slice(0, node.members.pos - node.getStart())
    return [
      local('Class', 'Classe'),
      header.replace(/^(export )?declare /, '').replace(node.name.text, name) +
        '\n' +
        node.members
          .filter(publicMember)
          .map((m) => '  ' + text(m))
          .join('\n') +
        '\n}',
    ]
  }
  const kind =
    ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)
      ? 'Type'
      : 'Export'
  const declaration = code.replace(/^(export )?(declare )?/, '')
  return [
    kind,
    node.name ? declaration.replace(text(node.name), name) : declaration,
  ]
}

function reference(lib, lookup, fr) {
  const seen = new Map()
  const blocks = []
  for (const { path, file } of lib.entries) {
    if (!file) {
      blocks.push('## `' + path + '`\n\n`import "' + path + '"`')
      continue
    }
    const definitions = []
    const repeated = []
    const exports = lookup(file).sort((a, b) => a.name.localeCompare(b.name))
    for (const { name, target } of exports) {
      if (seen.get(target) === name) {
        repeated.push('`' + name + '`')
        continue
      }
      seen.set(target, name)
      for (const node of target.declarations) {
        const [kind, body] = describe(name, node, fr, exports)
        const doc = (
          ts.isVariableDeclaration(node) ? node.parent.parent : node
        ).jsDoc
          ?.map((d) => ts.getTextOfJSDocComment(d.comment))
          .filter(Boolean)
          .join('\n')
        definitions.push(
          '<details class="api-symbol" v-pre><summary><code>' +
            escape(name) +
            '</code> · ' +
            kind +
            '</summary>' +
            (doc ? '<p>' + escape(doc) + '</p>' : '') +
            '<pre><code>' +
            escape(body) +
            '</code></pre></details>',
        )
      }
    }
    blocks.push(
      '## `' +
        path +
        '`\n\n' +
        (repeated.length
          ? (fr ? 'Déjà décrits plus haut' : 'Also exported above') +
            ' — ' +
            repeated.join(', ') +
            '\n\n'
          : '') +
        definitions.join('\n\n'),
    )
  }
  return blocks.join('\n\n')
}

export function apiPages(fr) {
  const libs = packages()
  const lookup = declarations(libs)
  const catalog = packageCatalog(fr)
  return libs.map((lib) => {
    const { slug, description } = catalog.get(lib.name) ?? {}
    if (!slug) throw Error('Missing API link for ' + lib.name)
    const [en, french, ...lines] = read(
      resolve(here, 'examples', slug + '.ts'),
    ).split(/\r?\n/)
    const demo = lines.join('\n').trim()
    const related = new Set(
      Array.from(
        demo.matchAll(/from '(@formivue(?:-design)?\/[^/']+)/g),
        (m) => m[1],
      ),
    )
    related.delete(lib.name)
    const links = [...related].map(
      (n) => '[`' + n + '`](./' + catalog.get(n).slug + '.md)',
    )
    const content = [
      '# ' + lib.name,
      description.replaceAll('](./', '](../'),
      fr ? '## Exemple d’intégration' : '## Integration example',
      (fr ? french : en).slice(3),
      '```ts\n' + demo + '\n```',
      [
        ...links,
        fr
          ? '[Toutes les bibliothèques](../packages.md)'
          : '[All packages](../packages.md)',
      ].join(' · '),
      fr
        ? 'Dépliez un symbole pour consulter sa signature. `?` indique une entrée facultative. Pour les méthodes, le type après `):` indique le retour. `void` signifie qu’aucune valeur n’est attendue.'
        : 'Expand a symbol to view its signature. `?` marks an optional input. For methods, the type following `):` describes the result. `void` means no value is expected.',
      reference(lib, lookup, fr),
    ].join('\n\n')
    return { params: { pkg: slug }, content }
  })
}
