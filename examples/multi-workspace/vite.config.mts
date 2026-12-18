import { copyCodeEditorAssets } from '@formivue-design/code-editor/assets'
import { createFormivueDesignViteConfig } from '../../scripts/vite.config.base.mts'

export default createFormivueDesignViteConfig({
  editorAssets: copyCodeEditorAssets,
  port: 3001,
  root: import.meta.dirname,
})
