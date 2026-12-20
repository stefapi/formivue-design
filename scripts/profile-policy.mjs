export const profiles = ['light', 'standard', 'business', 'full']

// Workspace folders double as pnpm filter names and emitted module boundaries.
const layers = {
  standard: [
    'action-builder',
    'shadcn-advanced-designer',
    'shadcn-advanced-runtime',
    'data-schema-advanced',
  ],
  business: [
    'rich-text-designer',
    'rich-text-runtime',
    'workflow-builder',
    'connector-builder',
    'rule-builder',
    'rule-debugger',
  ],
  full: [
    'code-editor',
    'charts-designer',
    'charts-runtime',
    'data-schema-charts',
  ],
}
export function excludedWorkspaces(profile) {
  const index = profiles.indexOf(profile)
  if (index < 0) throw new Error('Invalid profile: ' + profile)
  return profiles.slice(index + 1).flatMap((name) => layers[name])
}

export function inspectProfile(profile, ids) {
  let reactionEditor = false
  const packages = new Set()
  const workspaces = new Set()
  for (const id of ids) {
    const path = id.replaceAll('\\', '/').split('?')[0]
    if (path.endsWith('/design/formivue-setters/dist/reaction-editor.mjs'))
      reactionEditor = true
    const dependency = path.split('/node_modules/').at(-1)
    if (dependency !== path) {
      const match = dependency.match(/^((?:@[^/]+\/)?[^/]+)/)
      if (match && !match[1].startsWith('.')) packages.add(match[1])
    }
    const match = path.match(/\/design\/([^/]+)\/dist\//)
    if (match) workspaces.add(match[1])
    if (path.includes('/manager/flow/dist/')) packages.add('@formivue/flow')
  }
  const excluded = excludedWorkspaces(profile)
  const check = (name, found, expected) => {
    if (found !== expected)
      throw new Error(
        profile + ': ' + (expected ? 'missing ' : 'unexpected ') + name,
      )
  }
  check('structure-editor', workspaces.has('structure-editor'), true)
  check('jsonc-parser', packages.has('jsonc-parser'), true)
  for (const name of Object.values(layers).flat())
    check(name, workspaces.has(name), !excluded.includes(name))
  const business = profile === 'business' || profile === 'full'
  check('reaction-editor', reactionEditor, business)
  const full = profile === 'full'
  for (const [name, expected] of [
    ['uqr', profile !== 'light'],
    ['@formivue/flow', business],
    ['@tiptap/core', business],
    ['@monaco-editor/loader', full],
    ['@babel/parser', full],
    ['prettier', full],
    ['@unovis/ts', full],
    ['elkjs', full],
    ['leaflet', false],
    ['maplibre-gl', false],
  ])
    check(name, packages.has(name), expected)
  for (const name of packages) {
    if (!business && /^(@tiptap\/|prosemirror-|axios$)/.test(name))
      check(name, true, false)
    if (!full && /^(@unovis\/|@monaco-editor\/|monaco-editor$)/.test(name))
      check(name, true, false)
  }
  return {
    profile,
    workspaces: [...workspaces].sort(),
    packages: [...packages].sort(),
  }
}
