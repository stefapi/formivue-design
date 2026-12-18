export type ChartProfile = 'classic' | 'network' | 'maps' | 'all'

// Static mode comparisons allow Vite to discard the unused import sites.
const network =
  import.meta.env.MODE === 'charts-classic' ||
  import.meta.env.MODE === 'charts-maps'
    ? undefined
    : () => import('@formivue-design/charts-designer/network')
const maps =
  import.meta.env.MODE === 'charts-classic' ||
  import.meta.env.MODE === 'charts-network'
    ? undefined
    : () => import('@formivue-design/charts-designer/maps')

function profile(requested: string | null): ChartProfile {
  const graph = !!network && requested !== 'classic' && requested !== 'maps'
  const geography = !!maps && requested !== 'classic' && requested !== 'network'
  return graph
    ? geography
      ? 'all'
      : 'network'
    : geography
      ? 'maps'
      : 'classic'
}

export const chartFeatures = {
  profile,
  full: !!network && !!maps,
  async designer(requested: string | null) {
    const selected = profile(requested)
    const [classic, graph, geography] = await Promise.all([
      import('@formivue-design/charts-designer/classic'),
      selected === 'all' || selected === 'network' ? network?.() : undefined,
      selected === 'all' || selected === 'maps' ? maps?.() : undefined,
    ])
    return {
      profile: selected,
      ChartDesignerLocale: classic.ChartDesignerLocale,
      chartExtension: classic.createChartExtension(
        classic.chartFamily,
        ...(graph ? [graph.chartFamily] : []),
        ...(geography ? [geography.chartFamily] : []),
      ),
    }
  },
  live: () => import('./live-documents/main'),
}
