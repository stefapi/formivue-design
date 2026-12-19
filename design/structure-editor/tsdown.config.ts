import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/vue.ts', 'src/variables.ts'],
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  minify: true,
  clean: true,
  tsconfig: 'tsconfig.build.json',
})
