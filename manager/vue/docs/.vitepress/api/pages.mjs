import { methodGuide } from './methods.mjs'
import { usageNote } from './guidance.mjs'
import { exampleCalls } from './calls.mjs'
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
      result.push({ name, entries, src: resolve(folder, 'src') })
    }
  }
  return result
}

// Follow public re-exports (including tsdown's shared declaration chunks).
function declarations(libs) {
  const files = libs.flatMap((lib) =>
    lib.entries.map((e) => e.file).filter(Boolean),
  )
  const examples = ['usage', 'examples'].flatMap((dir) =>
    ts.sys.readDirectory(resolve(here, dir), ['.ts']),
  )
  const paths = Object.fromEntries(
    libs.flatMap((lib) =>
      lib.entries.filter((e) => e.file).map((e) => [e.path, [e.file]]),
    ),
  )
  const tests = libs.flatMap((lib) =>
    ts.sys.readDirectory(lib.src, ['.ts'], undefined, ['**/*.spec.ts']),
  )
  const program = ts.createProgram([...files, ...examples, ...tests], {
    paths,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    noLib: true,
    types: [],
    skipLibCheck: true,
  })
  const checker = program.getTypeChecker()
  const calls = exampleCalls(program, examples, tests)
  const lookup = (file) => {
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
        const typeOnly = !!checker.getTypeOnlyAliasDeclaration(symbol)
        return { name: symbol.name, target, typeOnly }
      })
  }
  return { lookup, calls, checker }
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
const text = (node) =>
  node
    .getText()
    .replaceAll('import("vue").', '')
    .replace(/(?<=\w)\$\d+\b/g, '')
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
        shape
          ? 'props {\n' +
            shape.members.map((m) => '  ' + text(m)).join('\n') +
            '\n}'
          : 'props: ' + props,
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
  return [
    'Export',
    code.replace(/^(export )?(declare )?/, '').replace(text(node.name), name),
  ]
}

function notes(node) {
  const source = ts.isVariableDeclaration(node) ? node.parent.parent : node
  return source.jsDoc
    ?.map((doc) => ts.getTextOfJSDocComment(doc.comment))
    .filter(Boolean)
    .join('\n')
}

// Keep the explanation visible above the examples and link back to its
// section from each public symbol mentioned in inline code.
function readingGuide(slug, fr) {
  const sections = new Map()
  let section
  let index = 0
  const markdown = read(
    resolve(here, 'reference', fr ? 'fr' : 'en', slug + '.md'),
  )
    .split(/\r?\n/)
    .map((line) => {
      if (line.startsWith('## ')) {
        section = { title: line.slice(3), id: 'usage-' + ++index }
        return line + ' {#' + section.id + '}'
      }
      if (section) {
        for (const [, name] of line.matchAll(/`([^`]+)`/g)) {
          if (!sections.has(name)) sections.set(name, section)
        }
      }
      return line
    })
    .join('\n')
  return { markdown, sections }
}

function detail(
  name,
  kind,
  body,
  doc,
  example,
  fr,
  sections,
  isMethod = false,
) {
  const section = sections.get(name.replace(/^new /, ''))
  const guide = methodGuide(name, fr)
  doc = usageNote(name, fr) ?? guide?.doc ?? doc
  example ??= guide
  if (isMethod && (!doc || !example?.sample)) {
    throw Error(
      'Missing method description or example in methods.mjs for ' + name,
    )
  }

  const code = (value) => '<pre><code>' + escape(value) + '</code></pre>'
  const caption = example?.path
    ? '<a href="https://github.com/stefapi/formivue-design/blob/main' +
      encodeURI(example.path) +
      '#L' +
      example.line +
      '">' +
      (fr ? 'Extrait du test' : 'Test excerpt') +
      '</a>'
    : fr
      ? 'Exemple d’appel'
      : 'Example call'
  return (
    '<details class="api-symbol" v-pre><summary><code>' +
    escape(name) +
    '</code> · ' +
    kind +
    '</summary>' +
    (doc ? '<p>' + escape(doc) + '</p>' : '') +
    (section
      ? '<p><a href="#' + section.id + '">' + escape(section.title) + '</a></p>'
      : '') +
    code(body) +
    (example ? '<strong>' + caption + '</strong>' + code(example.sample) : '') +
    '</details>'
  )
}

// Resolve function-valued properties and overloaded call signatures as well
// as ordinary methods. Interface declarations themselves are never listed.
function signatures(node, checker) {
  if (
    ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isMethodSignature(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isCallSignatureDeclaration(node)
  )
    return [node]
  if (!node.type || ts.isAccessor(node) || isComponent(node.type)) return []
  const type = checker.getTypeAtLocation(node.type)
  return checker
    .getNonNullableType(type)
    .getCallSignatures()
    .map((s) => s.getDeclaration())
    .filter(Boolean)
}

const isStatic = (node) =>
  node.modifiers?.some((t) => t.kind === ts.SyntaxKind.StaticKeyword)
const instance = (name) =>
  name.replace(/^[A-Z]+(?=[A-Z][a-z]|$)|^[A-Z]/, (m) => m.toLowerCase())

function callable(name, node, sigs, api, fr, kind, example, isMethod = false) {
  const paramName = (p) =>
    (p.dotDotDotToken ? '...' : '') +
    text(p.name) +
    (p.questionToken ? '?' : '')
  const body = sigs
    .map((fn) => {
      const params = fn.parameters.map((p) => text(p)).join('\n  ')
      const result = ts.isConstructorDeclaration(fn)
        ? name.slice(4)
        : fn.type
          ? text(fn.type)
          : 'void'
      const generic = fn.typeParameters?.length
        ? '<' + fn.typeParameters.map(text).join(', ') + '>'
        : ''
      return (
        name +
        generic +
        '(' +
        fn.parameters.map(paramName).join(', ') +
        ')\n\n' +
        (fr ? 'Paramètres' : 'Parameters') +
        '\n  ' +
        (params || (fr ? 'Aucun' : 'None')) +
        '\n\n' +
        (fr ? 'Retour' : 'Returns') +
        '\n' +
        result
      )
    })
    .join('\n\n')
  return detail(
    name,
    kind,
    body,
    notes(node),
    example ?? api.calls.get(node),
    fr,
    api.sections,
    isMethod,
  )
}

function members(nodes, owner, api, fr, constructible = true) {
  const groups = new Map()
  const properties = []
  for (const node of nodes.filter(publicMember)) {
    const ctor = ts.isConstructorDeclaration(node)
    if (ctor && !constructible) continue
    if (!ctor && !node.name) continue
    const key = ctor
      ? 'new ' + owner
      : (isStatic(node) ? owner : instance(owner)) +
        (ts.isComputedPropertyName(node.name) ? '' : '.') +
        text(node.name)
    const sigs = signatures(node, api.checker)
    if (!sigs.length) {
      properties.push(text(node))
      continue
    }
    if (!groups.has(key)) groups.set(key, { node, sigs: [] })
    groups.get(key).sigs.push(...sigs)
  }
  const methods = [...groups].map(([key, { node, sigs }]) => {
    const ctor = ts.isConstructorDeclaration(node)
    const label = ctor
      ? heading('Constructor', 'Constructeur', fr)
      : isStatic(node)
        ? heading('Static method', 'Méthode statique', fr)
        : heading('Method', 'Méthode', fr)
    return callable(
      key,
      node,
      sigs,
      api,
      fr,
      label,
      ctor ? api.calls.get(node.parent) : undefined,
      !ctor,
    )
  })
  return { properties, methods }
}

function classDocs(name, node, typeOnly, api, fr, exports) {
  const type = api.checker.getTypeAtLocation(node)
  const parent = type.getBaseTypes()?.[0]
  const parentExport = exports.find((e) => e.target === parent?.symbol)
  // Methods from an exported base have their own section. Include the
  // inherited methods here only for bases the reader cannot look up.
  const inherited = parentExport
    ? []
    : type
        .getProperties()
        .flatMap((p) => p.declarations ?? [])
        .filter(
          (m) =>
            m.parent !== node &&
            ts.isClassDeclaration(m.parent) &&
            publicMember(m) &&
            signatures(m, api.checker).length,
        )
  const own = [...node.members]
  if (!typeOnly && !own.some(ts.isConstructorDeclaration)) {
    const ctor = type.symbol
    const constructorType = api.checker.getTypeOfSymbolAtLocation(ctor, node)
    const constructors = constructorType
      .getConstructSignatures()
      .map((s) => s.getDeclaration())
      .filter((m) => m && ts.isConstructorDeclaration(m))
    own.unshift(...constructors)
  }
  const { properties, methods } = members(
    [...own, ...inherited],
    name,
    api,
    fr,
    !typeOnly,
  )
  const headingText = typeOnly ? 'Instance' : heading('Class', 'Classe', fr)
  const header =
    name + (node.heritageClauses?.map((c) => ' ' + text(c)).join('') ?? '')
  const intro = detail(
    name,
    headingText,
    [header, ...properties].join('\n'),
    notes(node),
    null,
    fr,
    api.sections,
  )
  const link = parentExport
    ? (fr ? 'Méthodes héritées de ' : 'Methods inherited from ') +
      '[`' +
      parentExport.name +
      '`](#class-' +
      parentExport.name.toLowerCase() +
      ')'
    : null
  return [
    '### `' + name + '` {#class-' + name.toLowerCase() + '}',
    link,
    intro,
    ...methods,
  ].filter(Boolean)
}

function reference(lib, api, fr) {
  const seen = new Map()
  const blocks = []
  for (const { path, file } of lib.entries) {
    if (!file) {
      blocks.push('## `' + path + '`\n\n`import "' + path + '"`')
      continue
    }
    const definitions = []
    const classes = []
    const repeated = []
    const exports = api
      .lookup(file)
      .sort((a, b) => a.name.localeCompare(b.name))
    for (const { name, target, typeOnly } of exports) {
      const nodes = target.declarations.filter(
        (node) =>
          ts.isClassDeclaration(node) ||
          (!typeOnly &&
            (ts.isVariableDeclaration(node) ||
              ts.isFunctionDeclaration(node) ||
              ts.isEnumDeclaration(node))),
      )
      if (!nodes.length) continue
      if (seen.get(target) === name) {
        repeated.push('`' + name + '`')
        continue
      }
      seen.set(target, name)
      const node = nodes[0]
      if (ts.isClassDeclaration(node)) {
        classes.push(...classDocs(name, node, typeOnly, api, fr, exports))
        continue
      }
      const sigs = nodes.flatMap((n) => signatures(n, api.checker))
      if (sigs.length) {
        definitions.push(
          callable(
            name,
            node,
            sigs,
            api,
            fr,
            heading('Function', 'Fonction', fr),
          ),
        )
        const result = sigs[0].type
        if (result && ts.isTypeLiteralNode(result)) {
          const owner =
            {
              createFormFlow: 'flow',
              createRuleEngine: 'engine',
              createFormDocument: 'session',
              restoreWorkflow: 'restored',
            }[name] ?? name.replace(/^create(?=[A-Z])/, '')
          definitions.push(...members(result.members, owner, api, fr).methods)
        }
      } else {
        const [kind, body] = describe(name, node, fr, exports)
        definitions.push(
          detail(name, kind, body, notes(node), null, fr, api.sections),
        )
      }
      for (const module of target.declarations.filter(ts.isModuleDeclaration)) {
        if (module.body && ts.isModuleBlock(module.body)) {
          const props = module.body.statements
            .filter(ts.isVariableStatement)
            .flatMap((statement) => [...statement.declarationList.declarations])
          definitions.push(...members(props, name, api, fr).methods)
        }
      }
      if (
        ts.isVariableDeclaration(node) &&
        node.type &&
        ts.isTypeLiteralNode(node.type)
      ) {
        definitions.push(...members(node.type.members, name, api, fr).methods)
      }
    }
    definitions.push(...classes)
    if (!definitions.length && !repeated.length) continue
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
  const api = declarations(libs)
  const catalog = packageCatalog(fr)
  return libs.map((lib) => {
    const { slug, description } = catalog.get(lib.name) ?? {}
    if (!slug) throw Error('Missing API link for ' + lib.name)
    const [en, french, ...lines] = read(
      resolve(here, 'examples', slug + '.ts'),
    ).split(/\r?\n/)
    const demo = lines.join('\n').trim()
    const extra = resolve(here, 'usage', slug + '.ts')
    const [moreEn, moreFr, ...snippet] = existsSync(extra)
      ? read(extra).split(/\r?\n/)
      : []
    const related = new Set(
      Array.from(
        (demo + '\n' + snippet.join('\n')).matchAll(
          /from '(@formivue(?:-design)?\/[^/']+)/g,
        ),
        (m) => m[1],
      ),
    )
    related.delete(lib.name)
    const links = [...related].map(
      (n) => '[`' + n + '`](./' + catalog.get(n).slug + '.md)',
    )
    const { markdown, sections } = readingGuide(slug, fr)
    const content = [
      '# ' + lib.name,
      description.replaceAll('](./', '](../'),
      markdown,
      fr ? '## Exemple d’intégration' : '## Integration example',
      (fr ? french : en).slice(3),
      '```ts\n' + demo + '\n```',
      ...(moreEn
        ? [
            '## ' + (fr ? 'Mise en pratique' : 'Worked example'),
            (fr ? moreFr : moreEn).slice(3),
            '```ts\n' + snippet.join('\n').trim() + '\n```',
          ]
        : []),
      [
        ...links,
        fr
          ? '[Toutes les bibliothèques](../packages.md)'
          : '[All packages](../packages.md)',
      ].join(' · '),
      fr
        ? 'Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. `?` indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.'
        : 'Expand a function or method to see its parameters and return value. `?` marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.',
      reference(lib, { ...api, sections }, fr),
    ].join('\n\n')
    return { params: { pkg: slug }, content }
  })
}
