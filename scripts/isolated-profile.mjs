// Run in a fresh checkout. Leave existing developer installations untouched.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { excludedWorkspaces } from './profile-policy.mjs'

const profile = process.argv[2]
const excluded = excludedWorkspaces(profile)
const host = '@formivue-design/designer-playground-example'
const filters = excluded.flatMap((name) => [
  '--filter',
  '!@formivue-design/' + name,
])
function pnpm(...args) {
  const result = spawnSync('pnpm', args, { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
if (existsSync('node_modules'))
  throw new Error('Use a clean checkout for the isolated install.')
pnpm(
  '--filter',
  'root',
  '--filter',
  host + '...',
  ...filters,
  'install',
  '--frozen-lockfile',
)
for (const folder of readdirSync('node_modules/.pnpm')) {
  if (
    profile !== 'full' &&
    /^(@unovis\+|monaco-editor@|elkjs@|leaflet@|maplibre-gl@)/.test(folder)
  )
    throw new Error('Unexpected installation: ' + folder)
  if (excluded.includes('rich-text-runtime') && /^@tiptap\+/.test(folder))
    throw new Error('Unexpected installation: ' + folder)
}
pnpm('--filter', host + '^...', ...filters, 'build')
pnpm('--filter', host, 'run', 'build:profile:' + profile)
for (const name of excluded) {
  if (existsSync('design/' + name + '/dist'))
    throw new Error('Unexpected build: ' + name)
}
