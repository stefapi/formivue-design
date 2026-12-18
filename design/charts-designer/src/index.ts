import { ChartDesignerComponents } from './materials'
import { ChartMaterials } from '@formivue-design/charts-runtime'
import { chartSections } from './shared/sections'
import { createChartExtension } from './extension'
export * from './components'
export * as ChartSchemas from './schemas/all'
export * as ChartLocales from './locales/all'
export { ChartDesignerComponents, ChartSources } from './materials'
export { ChartSettingsComponents } from './shared/settings'
export { ChartDesignerLocale } from './shared/designer-locale'
export const ChartSettingsSections = chartSections(ChartDesignerComponents)
export const chartExtension = createChartExtension({
  components: ChartDesignerComponents,
  materials: ChartMaterials,
})
export { createChartExtension, type ChartFamily } from './extension'
