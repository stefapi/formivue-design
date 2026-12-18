import { chartSources } from './shared/groups'
import { chartSections } from './shared/sections'
import { ChartSettingsComponents } from './shared/settings'
import { chartDocumentContracts } from '@formivue-design/data-schema-charts'
import type { FormivueExtension } from '@formivue-design/formivue-transformer'
import type { SettingsSection } from '@formivue-design/vue-settings-form'
import type { DnFC } from '@formivue-design/vue'
import type { Component } from 'vue'

export interface ChartFamily {
  components: Readonly<Record<string, DnFC>>
  materials: Readonly<Record<string, Component>>
}

// A composition owns a single set of editors and a single mapping section.
export function createChartExtension(
  ...families: ChartFamily[]
): FormivueExtension<Component, DnFC, SettingsSection> {
  const components: Record<string, DnFC> = {}
  const materials: Record<string, Component> = {}
  for (const family of families) {
    for (const [name, component] of Object.entries(family.components)) {
      if (Object.prototype.hasOwnProperty.call(components, name))
        throw new Error(`Duplicate chart "${name}"`)
      components[name] = component
      materials[name] = family.materials[name]
    }
  }
  const contracts = Object.fromEntries(
    Object.keys(components).map((name) => [
      name,
      chartDocumentContracts.components[name],
    ]),
  )
  return {
    id: 'charts',
    components,
    materials,
    settings: ChartSettingsComponents,
    sections: chartSections(components),
    documentContracts: [
      { name: chartDocumentContracts.name, components: contracts },
    ],
    palette: Object.entries(chartSources(components)).map(
      ([group, sources]) => ({
        title: 'sources.' + group,
        sources,
        className: 'dn-chart-resource',
        defaultExpand: group === 'CartesianCharts',
      }),
    ),
  }
}
