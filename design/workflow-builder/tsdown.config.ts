import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/editor.ts', 'src/graph.ts', 'src/simulation.ts'],
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  minify: true,
  clean: true,
  tsconfig: 'tsconfig.build.json',
})
