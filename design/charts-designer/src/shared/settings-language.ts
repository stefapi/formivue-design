import { GlobalRegistry } from '@formivue-design/core'
import { chartLanguageIndex } from '@formivue-design/charts-runtime/shared'
import type { LocaleText } from '../locales/shared'

export const text = (labels: LocaleText) =>
  labels[chartLanguageIndex(GlobalRegistry.getDesignerLanguage())]
