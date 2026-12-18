import {
  AdvancedLocales,
  AdvancedSchemas,
  RichText,
} from '@formivue-design/shadcn-advanced-designer/rich-text'
import type { DnFC } from '@formivue-design/vue'
import type { SettingsSection } from '@formivue-design/vue-settings-form'

// Reuse the public static binding so legacy canvases and the extension share
// one behavior, one schema and one set of translations.
export { RichText }
export const RichTextDesignerComponents: { RichText: DnFC } = { RichText }
export const RichTextSchemas: Pick<typeof AdvancedSchemas, 'RichText'> = {
  RichText: AdvancedSchemas.RichText,
}
export const RichTextLocales: Pick<typeof AdvancedLocales, 'RichText'> = {
  RichText: AdvancedLocales.RichText,
}
export const RichTextSources: { inputs: DnFC[] } = { inputs: [RichText] }
export const RichTextSettingsSections: SettingsSection[] = [
  {
    id: 'rich-text-editor',
    title: {
      'en-US': 'Rich text editor',
      'fr-FR': 'Éditeur de texte riche',
      'es-ES': 'Editor de texto enriquecido',
    },
    match: (node) => node.props['x-component'] === 'RichText',
    paths: [
      'placeholder',
      'toolbar',
      'toolbarItems',
      'minHeight',
      'maxLength',
      'showCount',
      'locale',
    ].map((key) => 'x-component-props.' + key),
  },
]
export const richTextDesigner: {
  id: string
  components: typeof RichTextDesignerComponents
  sections: SettingsSection[]
  palette: { title: string; sources: DnFC[] }[]
} = {
  id: 'rich-text-designer',
  components: RichTextDesignerComponents,
  sections: RichTextSettingsSections,
  palette: [
    { title: 'sources.AdvancedInputs', sources: RichTextSources.inputs },
  ],
}
