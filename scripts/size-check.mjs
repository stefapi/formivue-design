import {
  existsSync,
  readFileSync,
  realpathSync,
  readdirSync,
  statSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { profiles } from './profile-policy.mjs'

const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const root = resolve(import.meta.dirname, '..')

function externalCount(folder) {
  const visited = new Set()
  const external = new Set()
  function visit(file) {
    if (visited.has(file)) return
    visited.add(file)
    const pkg = json(file)
    if (!/^@(formivue(-design)?|types)\//.test(pkg.name)) external.add(pkg.name)
    const loader = createRequire(file)
    for (const name of Object.keys(pkg.dependencies ?? {})) {
      // Resolve manifests even when a package hides package.json in exports.
      const target = loader.resolve
        .paths('package')
        ?.map((dir) => join(dir, name, 'package.json'))
        .find(existsSync)
      if (!target) throw new Error(`Missing ${name} required by ${pkg.name}`)
      visit(realpathSync(target))
    }
  }
  visit(join(root, folder, 'package.json'))
  return external.size
}

function measure(app, profile) {
  const dist = join(
    root,
    'examples',
    app,
    profile ? 'profiles/' + profile : '',
    'dist',
  )
  const manifestPath = join(dist, '.vite/manifest.json')
  if (!existsSync(manifestPath))
    throw new Error(`Missing ${manifestPath}. Run pnpm size:build first.`)
  const manifest = json(manifestPath)
  for (const entry of Object.values(manifest)) {
    for (const file of [entry.file, ...(entry.css ?? [])]) {
      if (!existsSync(join(dist, file)))
        throw new Error('Missing asset: ' + file)
    }
  }
  const visited = new Set()
  const initial = new Set()
  function visit(key) {
    if (visited.has(key)) return
    visited.add(key)
    const chunk = manifest[key]
    initial.add(chunk.file)
    for (const css of chunk.css ?? []) initial.add(css)
    for (const dependency of chunk.imports ?? []) visit(dependency)
  }
  visit('index.html')
  const sizes = {
    staticBytes: 0,
    staticGzip: 0,
    totalBytes: 0,
    totalGzip: 0,
    largestJsGzip: 0,
  }
  const assets = join(dist, 'assets')
  const chunks = []
  for (const path of readdirSync(assets, { recursive: true })) {
    if (!/\.(m?js|css)$/.test(path)) continue
    const data = readFileSync(join(assets, path))
    const gzip = gzipSync(data).length
    const group = initial.delete('assets/' + path) ? 'static' : 'other'
    sizes.totalBytes += data.length
    sizes.totalGzip += gzip
    if (group === 'static') {
      sizes.staticBytes += data.length
      sizes.staticGzip += gzip
    }
    if (path.endsWith('.js') || path.endsWith('.mjs')) {
      sizes.largestJsGzip = Math.max(sizes.largestJsGzip, gzip)
      chunks.push({ path, group, bytes: data.length, gzip })
    }
  }
  if (initial.size || !sizes.staticBytes)
    throw new Error(`Incomplete build for ${app}: ${[...initial]}`)
  if (profile) {
    const report = json(join(dist, '.vite/profile.json'))
    if (report.profile !== profile) throw new Error('Wrong profile in ' + dist)
    sizes.packages = report.packages.length
    if (profile !== 'full' && existsSync(join(dist, 'editor-assets')))
      throw new Error('Unexpected editor assets in ' + dist)
  }
  if (app === 'designer-playground' && (!profile || profile === 'full')) {
    const monaco = join(dist, 'editor-assets/monaco')
    sizes.monacoBytes = 0
    for (const path of readdirSync(monaco, { recursive: true })) {
      const file = statSync(join(monaco, path))
      if (file.isFile()) sizes.monacoBytes += file.size
    }
  }
  console.log(profile ?? app)
  console.table(chunks.sort((a, b) => b.gzip - a.gzip).slice(0, 5))
  return sizes
}

const baseline = json(join(import.meta.dirname, 'size-baseline.json'))
const current = {}
const args = process.argv.slice(2)
if (args.length) {
  if (args.some((name) => !profiles.includes(name)))
    throw new Error('Invalid profile selection: ' + args)
  for (const name of args) current[name] = measure('designer-playground', name)
} else {
  current.external = {}
  for (const folder of Object.keys(baseline.external))
    current.external[folder] = externalCount(folder)
  for (const app of ['designer-playground', 'vite-usage'])
    current[app] = measure(app)
}
console.log(JSON.stringify(current, null, 2))
for (const [group, metrics] of Object.entries(current)) {
  for (const [name, value] of Object.entries(metrics)) {
    const reference = baseline[group]?.[name]
    const limit = Math.ceil(
      reference * (group === 'external' || name === 'packages' ? 1 : 1.05),
    )
    if (!Number.isFinite(limit) || value > limit) {
      console.error(
        `${group}/${name}: ${value} exceeds budget ${limit} (baseline ${reference})`,
      )
      process.exitCode = 1
    }
  }
}
