import * as AdvancedDesignerComponents from '../components/actions'
import * as AdvancedSchemas from '../schemas/actions'
import * as AdvancedLocales from '../locales/actions'
import { AdvancedMaterials } from '@formivue-design/shadcn-advanced-runtime/actions'
import { createAdvancedExtension, type AdvancedFamily } from './shared'
export { ButtonGroup, DropdownButton, ActionBar } from '../components/actions'
export {
  AdvancedDesignerComponents,
  AdvancedSchemas,
  AdvancedLocales,
  createAdvancedExtension,
}
export const advancedFamily: AdvancedFamily = {
  components: AdvancedDesignerComponents,
  materials: AdvancedMaterials,
}
export const advancedExtension = createAdvancedExtension(advancedFamily)
