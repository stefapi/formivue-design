import {
  ActionBuilder,
  GlobalActionManager,
} from '@formivue-design/action-builder'
import '@formivue-design/action-builder/styles.css'
import { richTextRuntime } from '@formivue-design/rich-text-runtime'
import {
  richTextDesigner,
  RichTextSources,
} from '@formivue-design/rich-text-designer'
import {
  AdvancedBaseDesignerComponents,
  createAdvancedSources,
} from '@formivue-design/shadcn-advanced-designer'
import {
  AdvancedBaseMaterials,
  AdvancedPreviewFrame,
} from '@formivue-design/shadcn-advanced-runtime'
import { localizedMaterials } from './localized-materials'
import { advancedDocumentContracts } from '@formivue-design/data-schema-advanced'

import type { Component } from 'vue'
import type { DnFC } from '@formivue-design/vue'
import type { SettingsSection } from '@formivue-design/vue-settings-form'
import {
  createExtensionRegistry,
  type FormivueExtension,
} from '@formivue-design/formivue-transformer'

type PlaygroundExtension = FormivueExtension<Component, DnFC, SettingsSection>

function playgroundRegistry(extensions: readonly PlaygroundExtension[]) {
  return createExtensionRegistry<Component, DnFC, SettingsSection>(extensions)
}

export function createAdvancedPlayground(
  extra: readonly PlaygroundExtension[] = [],
) {
  const sources = createAdvancedSources(RichTextSources.inputs)
  const registry = playgroundRegistry([
    {
      ...richTextRuntime,
      materials: localizedMaterials(richTextRuntime.materials),
    },
    // The host combines input resources into one translated palette group.
    { ...richTextDesigner, palette: [] },
    {
      id: 'advanced',
      settings: { ActionBuilder, GlobalActionManager },
      components: AdvancedBaseDesignerComponents,
      materials: localizedMaterials(AdvancedBaseMaterials),
      documentContracts: [advancedDocumentContracts],
      palette: Object.entries(sources).map(([group, sources]) => ({
        title: 'sources.Advanced' + group[0].toUpperCase() + group.slice(1),
        sources,
        className: 'dn-advanced-resource',
      })),
    },
    ...extra,
  ])
  return {
    ...registry,
    previewFrame: AdvancedPreviewFrame,
    charts: extra.some((extension) => extension.id === 'charts'),
  }
}
