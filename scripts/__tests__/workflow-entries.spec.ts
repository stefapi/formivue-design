import { execFileSync } from 'node:child_process'
import { test } from 'vitest'

// Start with an empty module cache and use the same public exports as a host.
test.each(['editor', 'graph', 'simulation'])(
  'isolates the workflow %s entry',
  (entry) => {
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `
    import assert from 'node:assert/strict'
    import { registerHooks } from 'node:module'
    const modules = []
    registerHooks({
      load(url, context, next) {
        modules.push(url)
        return next(url, context)
      }
    })
    const entry = process.argv[1]
    await import('@formivue-design/workflow-builder/' + entry)
    const loaded = path => modules.some(url => url.includes(path))
    assert(loaded('/rules/dist/conditions.mjs'))
    assert(!loaded('/rules/dist/index.mjs'))
    assert.equal(loaded('/workflow/dist/index.mjs'), entry === 'simulation')
    for (const name of ['editor','graph','simulation']) {
      assert.equal(loaded('/workflow-builder/dist/' + name), entry === name, name)
    }
  `,
        entry,
      ],
      { cwd: 'examples/designer-playground', stdio: 'inherit', timeout: 5000 },
    )
  },
)
