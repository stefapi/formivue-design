import { createRequire } from 'node:module'
const ts = createRequire(import.meta.url)('typescript')

// Use declaration identity for the examples. Some tests import source files
// instead of the published entry point. Match those by package and owner.
function key(node) {
  const pkg = node
    .getSourceFile()
    .fileName.match(/\/(manager|design)\/([^/]+)\/(src|dist)\//)
  if (!pkg || !node.name) return
  const owner = ts.isClassDeclaration(node.parent) ? node.parent.name.text : ''
  if (
    !owner &&
    !ts.isFunctionDeclaration(node) &&
    !ts.isVariableDeclaration(node) &&
    !ts.isClassDeclaration(node)
  )
    return
  if (
    ts.isVariableDeclaration(node) &&
    !ts.isSourceFile(node.parent.parent.parent)
  )
    return
  const prefix = node.modifiers?.some(
    (t) => t.kind === ts.SyntaxKind.StaticKeyword,
  )
    ? 'static '
    : ''
  return [pkg[1], pkg[2], owner, prefix + node.name.getText()].join('/')
}

// A negative assertion documents a failure, not a recommended invocation.
function usableTestCall(node, sample) {
  if (
    /throw|reject|invalid|expect\(|vi\.|\bas any\b|@ts-|\/\/|\.\.\.|\b(error|bad|cycle|xxx|null|undefined)\b/i.test(
      sample,
    )
  )
    return false
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (!ts.isCallExpression(parent)) continue
    const name = parent.expression.getText()
    if (/toThrow|\.rejects\b|\.not\./.test(name)) return false
    if (/^(test|it)$/.test(name)) {
      return !/invalid|reject|fail|throw|error|malformed|unsafe|forbid|missing|refus|conflict|broken|unsupported|cycle/i.test(
        parent.arguments[0]?.getText() ?? '',
      )
    }
  }
  return false
}

export function exampleCalls(program, files, tests) {
  const checker = program.getTypeChecker()
  const calls = new Map()
  const sourceCalls = new Map()
  function scan(file, fixture) {
    const source = program.getSourceFile(file)
    function visit(node) {
      if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
        let symbol = checker.getSymbolAtLocation(node.expression)
        if (symbol?.flags & ts.SymbolFlags.Alias)
          symbol = checker.getAliasedSymbol(symbol)
        const expression = ts.isAwaitExpression(node.parent)
          ? node.parent
          : node
        const statement = expression.parent
        const sample = ts.isVariableDeclaration(statement)
          ? statement.parent.getText()
          : expression.getText()
        if (
          sample.length < (fixture ? 145 : 520) &&
          (!fixture || usableTestCall(node, sample))
        ) {
          for (const decl of symbol?.declarations ?? []) {
            if (!fixture) {
              if (!calls.has(decl)) calls.set(decl, { sample })
              continue
            }
            if (!decl.getSourceFile().fileName.includes('/dist/') && !key(decl))
              continue
            const line =
              source.getLineAndCharacterOfPosition(node.getStart()).line + 1
            const path = file.match(/\/(?:manager|design)\/.+$/)?.[0]
            const example = { sample, path, line }
            const id = key(decl)
            if (id && !sourceCalls.has(id)) sourceCalls.set(id, example)
            if (!calls.has(decl)) calls.set(decl, example)
          }
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  for (const file of files) scan(file, false)
  for (const file of tests) scan(file, true)
  return {
    get(node) {
      return calls.get(node) ?? sourceCalls.get(key(node))
    },
  }
}
