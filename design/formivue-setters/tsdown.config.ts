import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/expressions.ts',
    'src/reaction-structure.ts',
    'src/reaction-editor.ts',
  ],
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  minify: true,
  clean: true,
  tsconfig: 'tsconfig.build.json',
})
