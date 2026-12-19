import { defineConfig } from 'tsdown'

export default defineConfig({
  // Keep the document validators tree-shakeable for schema-only applications.
  entry: ['src/index.ts', 'src/document-data.ts', 'src/document-json.ts'],
  tsconfig: 'tsconfig.build.json',
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  minify: true,
  clean: true,
})
