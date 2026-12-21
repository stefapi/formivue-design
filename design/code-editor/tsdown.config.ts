import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  dts: true,
  // Inline the public Monaco types alongside the locally built editor assets.
  deps: { onlyBundle: ['monaco-editor'] },
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  clean: true,
  tsconfig: 'tsconfig.build.json',
})
