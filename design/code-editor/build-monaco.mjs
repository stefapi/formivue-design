// Monaco's prebuilt AMD files embed their own DOMPurify. Rebuild the editor
// from ESM so the sanitizer comes from our audited workspace lockfile.
import { build } from 'esbuild'
import { copyFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const vs = path.dirname(createRequire(import.meta.url).resolve('monaco-editor'))
const esm = path.resolve(vs, '../../esm/vs')
const outdir = 'dist/monaco/vs'
const workers = {
  editor: 'editor/editor.worker.js',
  ts: 'language/typescript/ts.worker.js',
  json: 'language/json/json.worker.js',
  css: 'language/css/css.worker.js',
  html: 'language/html/html.worker.js',
}
const options = {
  bundle: true,
  minify: true,
  target: 'es2022',
  loader: { '.ttf': 'dataurl' },
  plugins: [
    {
      name: 'workspace-dompurify',
      setup(context) {
        context.onResolve({ filter: /\/dompurify\/dompurify\.js$/ }, () => ({
          path: fileURLToPath(import.meta.resolve('dompurify')),
        }))
      },
    },
  ],
}
const result = await build({
  ...options,
  entryPoints: [path.join(esm, 'editor/editor.main.js')],
  outfile: outdir + '/editor/editor.main.js',
  format: 'iife',
  globalName: 'api',
  metafile: true,
  banner: {
    js: `define('vs/editor/editor.main', ['require'], function(require) {
    const asset = name => require.toUrl('vs/editor/' + name)
    const style = document.createElement('link')
    style.rel = 'stylesheet'
    style.href = asset('editor.main.css')
    document.head.appendChild(style)
    const workers = { typescript:'ts', javascript:'ts', json:'json', css:'css', scss:'css', less:'css', html:'html', handlebars:'html', razor:'html' }
    self.MonacoEnvironment = {
      getWorkerUrl: (_, label) => asset((workers[label] || 'editor') + '.worker.js'),
      ...self.MonacoEnvironment
    }`,
  },
  footer: {
    js: `
    for (const language of ['typescript','json','css','html']) api.languages[language] = api[language]
    return api
  })`,
  },
})
const inputs = Object.keys(result.metafile.inputs)
if (
  !inputs.some((id) => id.includes('dompurify/dist/')) ||
  inputs.some((id) => id.endsWith('dompurify/dompurify.js'))
)
  throw new Error('Monaco must use the installed DOMPurify')
await build({
  ...options,
  format: 'esm',
  entryPoints: Object.fromEntries(
    Object.entries(workers).map(([name, file]) => [
      name + '.worker',
      path.join(esm, file),
    ]),
  ),
  outdir: outdir + '/editor',
})
copyFileSync(path.join(vs, 'loader.js'), outdir + '/loader.js')
for (const notice of ['LICENSE', 'ThirdPartyNotices.txt'])
  copyFileSync(path.resolve(vs, '../..', notice), 'dist/monaco/' + notice)
