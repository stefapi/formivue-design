import { copyCodeEditorAssets } from '@formivue-design/code-editor/assets'
import { createFormivueDesignViteConfig } from '../../scripts/vite.config.base.mts'

export default createFormivueDesignViteConfig({
  editorAssets: copyCodeEditorAssets,
  port: 3002,
  root: import.meta.dirname,
})
