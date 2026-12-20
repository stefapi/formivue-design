import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    selection: 'src/families/selection.ts',
    inputs: 'src/families/inputs.ts',
    display: 'src/families/display.ts',
    data: 'src/families/data.ts',
    actions: 'src/families/actions.ts',
    navigation: 'src/families/navigation.ts',
    flow: 'src/families/flow.ts',
    signature: 'src/families/signature.ts',
    media: 'src/families/media.ts',
    location: 'src/families/location.ts',
    'rich-text': 'src/families/rich-text.ts',
    shared: 'src/families/shared.ts',
  },
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  minify: true,
  clean: true,
  tsconfig: 'tsconfig.build.json',
})
