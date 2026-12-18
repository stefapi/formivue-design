import { inject, type App, type Component, type InjectionKey } from 'vue'

export interface CodeEditorExtension {
  id: string
  settings: { MonacoInput: Component }
  prepareReactions?: () => Promise<void>
  loader?: {
    init(): PromiseLike<any>
    config(options: { paths: { vs: string } }): void
  }
}

const editorKey: InjectionKey<CodeEditorExtension> = Symbol('code-editor')
export const useCodeEditor = () => inject(editorKey, null)

// The historical static loader and its asset URL are shared by Monaco itself.
// Rendering and reaction support are scoped to the current Vue application.
let loader: CodeEditorExtension['loader']
let registryBase = '/editor-assets'
let path = 'monaco/vs'
const configure = () =>
  loader?.config({ paths: { vs: registryBase + '/' + path } })

export const setNpmCDNRegistry = (
  registry: string,
  monacoPath = 'monaco-editor@0.30.1/min/vs',
) => {
  registryBase = registry.replace(/\/$/, '')
  path = monacoPath
  configure()
}

export const getNpmCDNRegistry = () => registryBase
export const getEditorLoader = () => loader

export function provideCodeEditor(app: App, extension: CodeEditorExtension) {
  app.provide(editorKey, extension)
  if (extension.loader) {
    loader = extension.loader
    configure()
  }
}
