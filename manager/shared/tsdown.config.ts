import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/expressions.ts'],
  tsconfig: 'tsconfig.build.json',
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  minify: true,
  clean: true,
})
