import { createFormivueDesignViteConfig } from '../../scripts/vite.config.base.mts'

import { inspectProfile, profiles } from '../../scripts/profile-policy.mjs'
import { gzipSync } from 'node:zlib'
import { defineConfig, type Plugin } from 'vite'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

export default defineConfig(async ({ mode }) => {
  const profile = mode.startsWith('profile-') ? mode.slice(8) : undefined
  if (profile !== undefined && !profiles.includes(profile))
    throw new Error('Invalid profile: ' + profile)
  const full = !profile || profile === 'full'
  const business = full || profile === 'business'
  const root = import.meta.dirname
  const charts =
    full &&
    mode !== 'without-charts' &&
    ['charts-designer', 'charts-runtime', 'data-schema-charts'].every((name) =>
      existsSync(
        resolve(root, 'node_modules/@formivue-design', name, 'dist/index.mjs'),
      ),
    )
  if (profile === 'full' && !charts)
    throw new Error('Full requires built chart packages')
  const config = createFormivueDesignViteConfig({
    editorAssets: full
      ? (await import('@formivue-design/code-editor/assets'))
          .copyCodeEditorAssets
      : undefined,
    port: 3004,
    root,
  })
  if (mode.startsWith('charts-')) config.plugins?.push(checkChartBundle(mode))
  if (profile)
    config.plugins?.push({
      name: 'formivue-profile-policy',
      apply: 'build',
      generateBundle(_, bundle) {
        const ids = Object.values(bundle).flatMap((chunk) =>
          chunk.type === 'chunk' ? chunk.moduleIds : [],
        )
        const report = inspectProfile(profile, ids)
        this.emitFile({
          type: 'asset',
          fileName: '.vite/profile.json',
          source: JSON.stringify(report, null, 2),
        })
      },
    })
  // Minify the playground assets in both standalone and profile builds.
  config.build = { ...config.build, minify: true, cssMinify: true }
  const alias = []
  if (!charts)
    alias.push({
      find: /^\.\/chart-features$/,
      replacement: resolve(root, 'src/without-charts.ts'),
    })
  if (!business)
    alias.push({
      find: /^\.\/business-tools$/,
      replacement: resolve(root, 'src/without-business.ts'),
    })
  return {
    ...config,
    define: {
      'import.meta.env.NO_CODE_EDITOR': JSON.stringify(!full),
      'import.meta.env.NO_ADVANCED': JSON.stringify(profile === 'light'),
      'import.meta.env.NO_BUSINESS': JSON.stringify(!business),
      'import.meta.env.BUSINESS_ONLY': JSON.stringify(!!profile && business),
    },
    build: profile
      ? {
          ...config.build,
          manifest: true,
          outDir: 'profiles/' + profile + '/dist',
        }
      : config.build,
    resolve: { alias },
  }
})

// Inspect the emitted modules, including lazy chunks, not the installed packages.
function checkChartBundle(mode: string): Plugin {
  return {
    name: 'formivue-chart-bundle',
    apply: 'build',
    generateBundle(_, bundle) {
      const chunks = Object.values(bundle).filter(
        (entry) => entry.type === 'chunk',
      )
      const engines = [
        { id: '/elkjs/', expected: mode === 'charts-network' },
        { id: '/@unovis/ts/maps/', expected: mode === 'charts-maps' },
        {
          id: '/@unovis/ts/components/topojson-map/',
          expected: mode === 'charts-maps',
        },
        { id: '/leaflet/', expected: false },
        { id: '/maplibre-gl/', expected: false },
      ]
      for (const { id, expected } of engines) {
        const matches = chunks.filter((chunk) =>
          chunk.moduleIds.some((path) => path.includes(id)),
        )
        if (Boolean(matches.length) !== expected)
          this.error(`${mode}: ${expected ? 'missing' : 'unexpected'} ${id}`)
        for (const chunk of matches) {
          if (
            !chunk.isDynamicEntry ||
            chunks.some((other) => other.imports.includes(chunk.fileName))
          )
            this.error(`${id} must load on demand`)
          console.info(
            mode,
            id,
            chunk.fileName,
            gzipSync(chunk.code).length,
            'bytes gzip',
          )
        }
      }
      console.info(
        mode,
        'total JS',
        chunks.reduce((total, chunk) => total + gzipSync(chunk.code).length, 0),
        'bytes gzip',
      )
    },
  }
}
