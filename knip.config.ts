import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  // The published API can have callers outside this workspace.
  exclude: ['exports', 'types', 'duplicates', 'unlisted', 'binaries'],
  workspaces: {
    '.': {
      // Both VitePress language guides include the Vue host as a source snippet.
      entry: [
        'scripts/*.{mjs,ts}',
        'scripts/__tests__/*.spec.ts',
        'examples/multilingual/TravelForm.vue',
      ],
    },
    'examples/*': {
      entry: ['src/{main,sandbox}.ts'],
    },
    'examples/designer-playground': {
      // This entry replaces the optional chart loaders in Vite.
      entry: ['src/without-charts.ts', 'src/without-business.ts'],
      // Tailwind scans this package's dist through @source in src/styles.css.
      ignoreDependencies: ['@formivue-design/data-schema-editor'],
    },
    'design/formivue-setters': {
      // The Vitest mocks resolve the loader from the setters test files.
      ignoreDependencies: ['@monaco-editor/loader'],
    },
    'manager/vue': {
      // VitePress discovers route loaders and the API generator reads snippets from disk.
      entry: [
        'docs/{guide,fr/guide}/api/*.paths.js',
        'docs/.vitepress/api/{examples,usage}/*.ts',
      ],
      // tsdown resolves this package when bundling Vue's type declarations.
      ignoreDependencies: ['@vue/runtime-core'],
    },
  },
  ignore: [
    '**/benchmark.ts',
    // This composable is used in the ecosystem-bridges guide.
    'examples/vite-usage/src/useFormValues.ts',
  ],
}

export default config
