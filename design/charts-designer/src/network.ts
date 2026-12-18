import * as components from './components/network'
import { ChartMaterials } from '@formivue-design/charts-runtime/network'
import { createChartExtension, type ChartFamily } from './extension'

export { createChartExtension } from './extension'
export { ChartDesignerLocale } from './shared/designer-locale'
export const chartFamily: ChartFamily = {
  components,
  materials: ChartMaterials,
}
export const chartExtension = createChartExtension(chartFamily)
