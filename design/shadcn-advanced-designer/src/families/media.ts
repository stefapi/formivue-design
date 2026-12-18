import { MediaUpload } from '../components/MediaUpload'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/media'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { MediaUpload as MediaUploadSchema } from '../schemas/MediaUpload'
import { MediaUpload as MediaUploadLocale } from '../locales/MediaUpload'
export { MediaUpload }
export const AdvancedDesignerComponents = { MediaUpload }
export const AdvancedSchemas = { MediaUpload: MediaUploadSchema }
export const AdvancedLocales = { MediaUpload: MediaUploadLocale }
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
