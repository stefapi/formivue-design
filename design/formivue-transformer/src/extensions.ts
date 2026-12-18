import type { IResourceHost } from '@formivue-design/core'
import {
  createDocumentContractRegistry,
  type DocumentContractExtension,
} from './document-contracts'

export interface ExtensionPaletteGroup {
  title: string
  sources: IResourceHost[]
  className?: string
  defaultExpand?: boolean
}

/** Host-specific component and editor types keep the transformer independent of Vue. */
export interface FormivueExtension<
  Material = unknown,
  Designer = Material,
  Section extends { id: string } = { id: string },
  Editor = Material,
> {
  id: string
  materials?: Readonly<Record<string, Material>>
  components?: Readonly<Record<string, Designer>>
  palette?: readonly ExtensionPaletteGroup[]
  settings?: Readonly<Record<string, Editor>>
  sections?: readonly Section[]
  documentContracts?: readonly DocumentContractExtension[]
}

function register<T>(
  target: Record<string, T>,
  entries: Readonly<Record<string, T>> | undefined,
  kind: string,
  id: string,
) {
  for (const [name, value] of Object.entries(entries ?? {})) {
    if (Object.prototype.hasOwnProperty.call(target, name))
      throw new Error(`Duplicate ${kind} "${name}" in extension "${id}"`)
    target[name] = value
  }
}

/** Build an isolated registry in host order. No global installation or mutation of plugins. */
export function createExtensionRegistry<
  M = unknown,
  D = M,
  S extends { id: string } = { id: string },
  E = M,
>(extensions: readonly FormivueExtension<M, D, S, E>[] = []) {
  const materials: Record<string, M> = Object.create(null)
  const components: Record<string, D> = Object.create(null)
  const settings: Record<string, E> = Object.create(null)
  const palette: ExtensionPaletteGroup[] = []
  const sections: S[] = []
  const contracts: DocumentContractExtension[] = []
  const ids = new Set<string>()
  const sectionIds = new Set<string>()
  for (const extension of extensions) {
    const { id } = extension
    if (!id.trim() || ids.has(id))
      throw new Error(`Invalid or duplicate extension "${id}"`)
    ids.add(id)
    register(materials, extension.materials, 'material', id)
    register(components, extension.components, 'component', id)
    register(settings, extension.settings, 'editor', id)
    for (const section of extension.sections ?? []) {
      if (!section.id.trim() || sectionIds.has(section.id))
        throw new Error(
          `Invalid or duplicate section "${section.id}" in extension "${id}"`,
        )
      sectionIds.add(section.id)
      sections.push(section)
    }
    for (const group of extension.palette ?? [])
      palette.push({ ...group, sources: [...group.sources] })
    contracts.push(...(extension.documentContracts ?? []))
  }
  return {
    materials,
    components,
    settings,
    palette,
    sections,
    documentContracts: createDocumentContractRegistry(contracts),
  }
}
