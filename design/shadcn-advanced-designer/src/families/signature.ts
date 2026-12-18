import { Signature } from '../components/Signature'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/signature'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { Signature as SignatureSchema } from '../schemas/Signature'
import { Signature as SignatureLocale } from '../locales/Signature'
export { Signature }
export const AdvancedDesignerComponents = { Signature }
export const AdvancedSchemas = { Signature: SignatureSchema }
export const AdvancedLocales = { Signature: SignatureLocale }
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
