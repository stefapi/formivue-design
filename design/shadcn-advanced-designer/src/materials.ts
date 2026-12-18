import { familySources } from './sources'
import type { DnFC } from '@formivue-design/vue'
import * as components from './components'

export const AdvancedDesignerComponents = components

const { RichText: legacyRichText, ...AdvancedBaseDesignerComponents } =
  components
export { AdvancedBaseDesignerComponents }

export function createAdvancedSources(extraInputs: readonly DnFC[] = []) {
  return familySources(AdvancedBaseDesignerComponents, extraInputs)
}
export const AdvancedSources = createAdvancedSources([legacyRichText])
