import type { DnFC } from '@formivue-design/vue'
const groups = {
  CartesianCharts: [
    'BarChart',
    'StackedBarChart',
    'LineChart',
    'AreaChart',
    'ScatterChart',
    'BoxplotChart',
    'TimelineChart',
    'HeatmapChart',
  ],
  ProportionCharts: [
    'PieChart',
    'DonutChart',
    'NestedDonutChart',
    'TreemapChart',
    'RadialBarChart',
    'CircularBarChart',
  ],
  FlowCharts: ['SankeyChart', 'NetworkGraph', 'ChordChart'],
  GeographicCharts: ['PointMap', 'ChoroplethMap', 'FlowMap'],
}

export function chartSources(components: Record<string, DnFC>) {
  const sources: Record<string, DnFC[]> = {}
  for (const [key, names] of Object.entries(groups)) {
    const group = names.map((name) => components[name]).filter(Boolean)
    if (group.length) sources[key] = group
  }
  return sources
}
