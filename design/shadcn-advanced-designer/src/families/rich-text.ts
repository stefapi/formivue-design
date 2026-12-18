import { RichText } from '../components/RichText'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/rich-text'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { RichText as RichTextSchema } from '../schemas/RichText'
import { RichText as RichTextLocale } from '../locales/RichText'
export { RichText }
export const AdvancedDesignerComponents = { RichText }
export const AdvancedSchemas = { RichText: RichTextSchema }
export const AdvancedLocales = { RichText: RichTextLocale }
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
