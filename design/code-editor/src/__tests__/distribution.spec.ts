import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

test('the published editor and its types work without installing monaco-editor', () => {
  const root = resolve(import.meta.dirname, '../..')
  const manifest = JSON.parse(
    readFileSync(resolve(root, 'package.json'), 'utf8'),
  )
  for (const deps of [
    manifest.dependencies,
    manifest.peerDependencies,
    manifest.optionalDependencies,
  ]) {
    expect(deps ?? {}).not.toHaveProperty('monaco-editor')
  }
  const js = readFileSync(resolve(root, manifest.main), 'utf8')
  const types = readFileSync(resolve(root, manifest.types), 'utf8')
  expect(js + types).not.toMatch(/['"]monaco-editor(?:\/|['"])/)
  // The loader's upstream declarations also import the editor.
  expect(types).not.toContain('@monaco-editor/loader')
})
