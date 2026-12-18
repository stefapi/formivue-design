import * as components from './components/maps'
import { ChartMaterials } from '@formivue-design/charts-runtime/maps'
import { createChartExtension, type ChartFamily } from './extension'

export { createChartExtension } from './extension'
export { ChartDesignerLocale } from './shared/designer-locale'
export const chartFamily: ChartFamily = {
  components,
  materials: ChartMaterials,
}
export const chartExtension = createChartExtension(chartFamily)
