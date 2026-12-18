import { expect, test } from 'vitest'
import { excludedWorkspaces, inspectProfile } from '../profile-policy.mjs'

test('profile boundaries include lazy imports and normalize pnpm paths', () => {
  const modules = [
    '/app/design/core/dist/index.mjs',
    '/app/node_modules/.pnpm/vue@3/node_modules/vue/index.mjs',
  ]
  expect(inspectProfile('light', modules)).toEqual({
    profile: 'light',
    packages: ['vue'],
    workspaces: ['core'],
  })
  for (const id of [
    '/app/design/shadcn-advanced-runtime/dist/media.mjs',
    '/app/node_modules/.pnpm/elkjs@1/node_modules/elkjs/lib/elk.bundled.js',
    'C:\\app\\node_modules\\@tiptap\\core\\index.js',
    '/app/node_modules/@unovis/vue/components/graph.js',
    '/app/node_modules/prettier/standalone.mjs',
  ])
    expect(() => inspectProfile('light', [...modules, id])).toThrow(
      /unexpected/,
    )
  expect(() => inspectProfile('full', modules)).toThrow(/missing/)
  expect(() => excludedWorkspaces('other')).toThrow(/Invalid profile/)
})
