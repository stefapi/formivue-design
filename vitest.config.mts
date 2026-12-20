import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const resolve = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Projects in the same Vitest group must share the worker limit.
const maxWorkers = Math.min(4, availableParallelism())

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'workspaces',
          maxWorkers,
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./scripts/test-setup.ts'],
          include: [
            'manager/**/__tests__/**/*.spec.[jt]s?(x)',
            'design/**/__tests__/**/*.spec.[jt]s?(x)',
            'examples/designer-playground/**/__tests__/**/*.spec.[jt]s?(x)',
            'scripts/**/__tests__/**/*.spec.[jt]s?(x)',
          ],
          alias: {
            // Manager tests consume the built packages. Designer tests use source.
            '@formivue/actions/connectors': resolve(
              './manager/actions/dist/connectors.mjs',
            ),
            '@formivue/actions/form': resolve(
              './manager/actions/dist/form.mjs',
            ),
            '@formivue/shared/expressions': resolve(
              './manager/shared/dist/expressions.mjs',
            ),
            '@formivue/rules/conditions': resolve(
              './manager/rules/dist/conditions.mjs',
            ),
            '@formivue/workflow/document': resolve(
              './manager/workflow/dist/document.mjs',
            ),
            '@formivue': resolve('./manager'),
            '@formivue-design/shared': resolve('./design/shared/src'),
            '@formivue-design/core': resolve('./design/core/src'),
            '@formivue-design/vue-ui': resolve('./design/vue-ui/src'),
            '@formivue-design/vue': resolve('./design/vue/src'),
            '@formivue-design/vue-sandbox': resolve('./design/vue-sandbox/src'),
            '@formivue-design/code-editor': resolve('./design/code-editor/src'),
            '@formivue-design/vue-settings-form': resolve(
              './design/vue-settings-form/src',
            ),
            '@formivue-design/formivue-transformer': resolve(
              './design/formivue-transformer/src',
            ),
            '@formivue-design/formivue-setters': resolve(
              './design/formivue-setters/src',
            ),
            '@formivue-design/formivue-vue': resolve(
              './design/formivue-vue/src',
            ),
          },
        },
      },
      {
        extends: './examples/vite-usage/vitest.config.ts',
        root: resolve('./examples/vite-usage'),
        test: { name: 'vite-usage', maxWorkers },
      },
    ],
  },
})
