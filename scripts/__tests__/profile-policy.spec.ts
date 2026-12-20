import { expect, test } from 'vitest'
import { excludedWorkspaces, inspectProfile } from '../profile-policy.mjs'

test('profile boundaries include lazy imports and normalize pnpm paths', () => {
  const modules = [
    '/app/design/core/dist/index.mjs',
    '/app/design/structure-editor/dist/vue.mjs',
    '/app/node_modules/jsonc-parser/lib/esm/main.js',
    '/app/node_modules/.pnpm/vue@3/node_modules/vue/index.mjs',
  ]
  expect(inspectProfile('light', modules)).toEqual({
    profile: 'light',
    packages: ['jsonc-parser', 'vue'],
    workspaces: ['core', 'structure-editor'],
  })
  for (const id of [
    '/app/design/formivue-setters/dist/reaction-editor.mjs?import',
    '/app/design/action-builder/dist/index.mjs',
    '/app/design/connector-builder/dist/index.mjs',
    '/app/node_modules/monaco-editor/esm/vs/editor/editor.api.js',
    '/app/design/shadcn-advanced-runtime/dist/media.mjs',
    '/app/node_modules/.pnpm/elkjs@1/node_modules/elkjs/lib/elk.bundled.js',
    'C:\\app\\node_modules\\@tiptap\\core\\index.js',
    '/app/node_modules/@unovis/vue/components/graph.js',
    '/app/node_modules/prettier/standalone.mjs',
  ])
    expect(() => inspectProfile('light', [...modules, id])).toThrow(
      /unexpected/,
    )
  expect(() =>
    inspectProfile(
      'light',
      modules.filter((id) => !id.includes('structure-editor')),
    ),
  ).toThrow(/missing structure-editor/)
  expect(() => inspectProfile('full', modules)).toThrow(/missing/)
  expect(() => excludedWorkspaces('other')).toThrow(/Invalid profile/)
})
