import { execFileSync } from 'node:child_process'
import { test } from 'vitest'

// A fresh module cache per family catches accidental imports of either root registry.
test.each([
  'selection',
  'inputs',
  'display',
  'data',
  'navigation',
  'actions',
  'flow',
  'signature',
  'media',
  'location',
  'rich-text',
])('loads only the %s family in a standalone host', (family) => {
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
    import assert from 'node:assert/strict'
    import {registerHooks} from 'node:module'
    const family = process.argv[1]
    const loaded = new Set()
    const prefix = '@formivue-design/shadcn-advanced-'
    registerHooks({
      resolve(name, context, next) {
        if (name.startsWith(prefix)) assert(name.endsWith('/' + family), name)
        loaded.add(name)
        return next(name, context)
      }
    })
    const runtime = await import(prefix + 'runtime/' + family)
    assert(!loaded.has('@formivue-design/core'))
    assert.equal(loaded.has('uqr'), family === 'display')
    assert.equal(loaded.has('@formivue/flow'), family === 'flow')
    const designer = await import(prefix + 'designer/' + family)
    const keys = Object.keys(runtime.AdvancedMaterials).sort()
    assert(keys.length > 0)
    for (const registry of [designer.AdvancedDesignerComponents, designer.AdvancedLocales,
      designer.AdvancedSchemas, designer.advancedExtension.documentContracts[0].components]) {
      assert.deepEqual(Object.keys(registry).sort(), keys)
    }
    for (const key of keys) {
      assert.equal(designer.advancedExtension.materials[key],runtime.AdvancedMaterials[key])
    }
  `,
      family,
    ],
    { cwd: 'examples/designer-playground', stdio: 'inherit', timeout: 10000 },
  )
})
