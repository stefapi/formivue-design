import {
  advancedFamily as selection,
  createAdvancedExtension,
} from '@formivue-design/shadcn-advanced-designer/selection'
import { advancedFamily as inputs } from '@formivue-design/shadcn-advanced-designer/inputs'
import { advancedFamily as display } from '@formivue-design/shadcn-advanced-designer/display'
import { advancedFamily as data } from '@formivue-design/shadcn-advanced-designer/data'
import { advancedFamily as navigation } from '@formivue-design/shadcn-advanced-designer/navigation'
import { AdvancedPreviewFrame } from '@formivue-design/shadcn-advanced-runtime/shared'
import { createExtensionRegistry } from '@formivue-design/formivue-transformer'
import { localizedMaterials } from './localized-materials'
import type { AdvancedPlayground } from './app'
import { standardFamilies } from './profiles'

export function createStandardPlayground(): AdvancedPlayground {
  const families = { selection, inputs, display, data, navigation }
  const extension = createAdvancedExtension(
    ...standardFamilies.map((key) => families[key]),
  )
  return {
    ...createExtensionRegistry([
      { ...extension, materials: localizedMaterials(extension.materials) },
    ]),
    previewFrame: AdvancedPreviewFrame,
    charts: false,
  }
}
