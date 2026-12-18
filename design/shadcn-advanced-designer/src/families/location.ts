import { Address } from '../components/Address'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/location'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
import { Address as AddressSchema } from '../schemas/Address'
import { Address as AddressLocale } from '../locales/Address'
export { Address }
export const AdvancedDesignerComponents = { Address }
export const AdvancedSchemas = { Address: AddressSchema }
export const AdvancedLocales = { Address: AddressLocale }
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
export { createAdvancedExtension } from './shared'
