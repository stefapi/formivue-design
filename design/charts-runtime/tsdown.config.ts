import { WorldMapSimplestTopoJSON } from '@unovis/ts/maps'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/classic.ts',
    'src/network.ts',
    'src/maps.ts',
    'src/shared.ts',
    'src/data-contract.ts',
  ],
  define: {
    __FORMIVUE_COUNTRY_CODES__: JSON.stringify(
      [
        ...new Set(
          WorldMapSimplestTopoJSON.objects.countries.geometries
            .map(({ id }) => String(id))
            .filter(Boolean),
        ),
      ].sort(),
    ),
  },
  format: 'esm',
  dts: true,
  outDir: 'dist',
  target: 'es2020',
  sourcemap: true,
  clean: true,
  tsconfig: 'tsconfig.build.json',
})
