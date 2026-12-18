import { advancedDocumentContracts } from '@formivue-design/data-schema-advanced'
import type { DnFC } from '@formivue-design/vue'
import type { Component } from 'vue'
import { familySources } from '../sources'

export interface AdvancedFamily {
  components: Readonly<Record<string, DnFC>>
  materials: Readonly<Record<string, Component>>
}

export function createAdvancedExtension(...families: AdvancedFamily[]) {
  const components: Record<string, DnFC> = Object.create(null)
  const materials: Record<string, Component> = Object.create(null)
  for (const family of families) {
    for (const [name, component] of Object.entries(family.components)) {
      if (components[name])
        throw new Error('Duplicate advanced component: ' + name)
      if (
        !family.materials[name] ||
        !Object.prototype.hasOwnProperty.call(
          advancedDocumentContracts.components,
          name,
        )
      )
        throw new Error('Missing advanced binding: ' + name)
      components[name] = component
      materials[name] = family.materials[name]
    }
  }
  const sources = familySources(
    components,
    components.RichText ? [components.RichText] : [],
  )
  const contracts = Object.fromEntries(
    Object.keys(components).map((name) => [
      name,
      advancedDocumentContracts.components[name],
    ]),
  )
  return {
    id: 'advanced',
    components,
    materials,
    documentContracts: [
      { name: advancedDocumentContracts.name, components: contracts },
    ],
    palette: Object.entries(sources)
      .filter(([, items]) => items.length)
      .map(([group, items]) => ({
        title: 'sources.Advanced' + group[0].toUpperCase() + group.slice(1),
        sources: items,
        className: 'dn-advanced-resource',
      })),
  }
}
