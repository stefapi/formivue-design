import type { App } from 'vue'
import {
  provideCodeEditor,
  type CodeEditorExtension,
} from '@formivue-design/vue-settings-form'
import { MonacoInput } from './components/MonacoInput'
import { initDeclaration } from './declarations'

export * from './components/MonacoInput'
export {
  setNpmCDNRegistry,
  getNpmCDNRegistry,
} from '@formivue-design/vue-settings-form'

export const codeEditor: CodeEditorExtension & { install(app: App): void } = {
  id: 'code-editor',
  settings: { MonacoInput },
  loader: MonacoInput.loader,
  prepareReactions: initDeclaration,
  install(app) {
    provideCodeEditor(app, codeEditor)
  },
}
