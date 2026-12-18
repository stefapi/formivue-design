import { copyFileSync, cpSync, mkdirSync } from 'node:fs'
import path from 'node:path'

export function copyCodeEditorAssets(publicDir, declarationsRoot) {
  cpSync(
    path.join(import.meta.dirname, 'dist/monaco'),
    path.join(publicDir, 'editor-assets/monaco'),
    { recursive: true },
  )
  if (!declarationsRoot) return
  for (const name of ['core', 'shared', 'path', 'validator']) {
    const declarations = path.join(
      publicDir,
      `editor-assets/@formivue/${name}/dist`,
    )
    mkdirSync(declarations, { recursive: true })
    copyFileSync(
      path.join(declarationsRoot, `${name}/dist/index.d.mts`),
      path.join(declarations, 'index.d.mts'),
    )
  }
}
