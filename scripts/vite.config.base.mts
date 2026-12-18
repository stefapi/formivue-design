import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { UserConfig } from 'vite'

const workspaceRoot = fileURLToPath(new URL('../', import.meta.url))

export const createFormivueDesignViteConfig = (options: {
  port: number
  root: string
  editorAssets?: (publicDir: string, declarationsRoot: string) => void
}): UserConfig => {
  const { root, port } = options
  const publicDir = mkdtempSync(path.join(tmpdir(), 'formivue-demo-'))
  cpSync(path.join(workspaceRoot, 'branding'), publicDir, { recursive: true })
  const appAssets = path.join(root, 'public')
  if (existsSync(appAssets)) cpSync(appAssets, publicDir, { recursive: true })
  options.editorAssets?.(publicDir, path.join(workspaceRoot, 'manager'))

  return {
    root,
    publicDir,
    plugins: [
      Promise.all([
        import('@vitejs/plugin-vue'),
        import('@tailwindcss/vite'),
      ]).then(([vue, tailwindcss]) => [vue.default(), tailwindcss.default()]),
      {
        name: 'formivue-demo-assets',
        closeBundle() {
          rmSync(publicDir, { recursive: true, force: true })
        },
      },
    ],
    server: {
      port,
      host: '127.0.0.1',
    },
    build: {
      minify: false,
    },
  }
}
