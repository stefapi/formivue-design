// Install Monaco before mounting the settings panel so descendants can access the editor through injection. `app.use(codeEditor)` installs the provider. Call `useCodeEditor()` in the descendant’s setup to retrieve the editor extension.
// Installez Monaco avant de monter le panneau de réglages pour que les descendants accèdent à l’éditeur par injection. `app.use(codeEditor)` installe le fournisseur. Appelez `useCodeEditor()` dans le setup du descendant pour obtenir l’extension d’édition.
import type { App } from 'vue'
import { codeEditor } from '@formivue-design/code-editor'
import { useCodeEditor } from '@formivue-design/vue-settings-form'
export function configure(app: App) {
  app.use(codeEditor)
}
export function usePanelEditor() {
  return useCodeEditor()
}
