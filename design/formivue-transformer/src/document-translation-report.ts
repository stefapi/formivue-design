import {
  createDocumentI18n,
  dataSchemaLocations,
  isJsonObject,
  jsonPointer,
  valueAt,
} from '@formivue/json-schema'
import {
  createTranslationEditor,
  createTranslationPreviews,
  translationProperties,
  type TranslationTarget,
  type TranslationOrigin,
} from './document-translation-editor'
import {
  compileFormDocuments,
  type FormDocuments,
  type CompileFormDocumentOptions,
  type UiDocumentNode,
} from './documents'
import { standardDocumentContracts } from './document-contracts'

export type TranslationState =
  'explicit' | 'hidden' | 'inherited' | 'fallback' | 'missing'
export type TranslationSource =
  TranslationTarget['kind'] | 'reference' | 'allOf' | 'source'

export interface TranslationLocation {
  /** JSON pointer of the owner in data.schema.json or ui.json. */
  pointer: string
  componentId?: string
  property: string
  /** Designer property, and path relative to the option or column matrix. */
  setting?: string
  itemPath?: string
}
export interface TranslationRecord extends TranslationLocation {
  /** Distinguish typed option values and reordered columns at the same pointer. */
  identity: string
  kind: TranslationTarget['kind']
  label: string
  source?: string
  locale: string
  origin: TranslationOrigin
  from: TranslationSource
  state: TranslationState
}

/** Inventory only presentation owners. Never inspect data, defaults or arbitrary props. */
export function createTranslationReport(
  documents: Pick<FormDocuments, 'ui' | 'dataSchema'>,
  options: CompileFormDocumentOptions = {},
) {
  const { ui, dataSchema } = documents
  const i18n = ui.i18n
  const locales = createDocumentI18n(i18n).availableLocales
  const records: TranslationRecord[] = []
  const contracts = options.contracts ?? standardDocumentContracts
  const config = { i18n, contracts }
  const resolver = createTranslationPreviews({
    ...config,
    model: { root: dataSchema, resources: options.schemaValidation?.resources },
  })
  const unbound = createTranslationPreviews(config)
  const compiled = compileFormDocuments(documents, options)
  const bindings = new Map(
    compiled.dependencies
      .filter((dep) => dep.property === 'bind')
      .map((dep) => [dep.componentId, dep.path]),
  )

  function collect(
    target: TranslationTarget,
    label: string,
    location: Omit<TranslationLocation, 'property'>,
    preview: typeof resolver.preview,
    identity: unknown[],
  ) {
    const editor = createTranslationEditor(target, config)
    if (editor.disabledReason) return
    const local =
      editor.source?.trim() ||
      editor.entries.some((entry) => entry.mode !== 'inherit')
    if (!local && target.kind === 'ui' && target.property.startsWith('props.'))
      return
    const origins = preview(target)()
    if (!local && !origins.some((origin) => origin.locale)) return
    editor.entries.forEach(({ locale, mode }, i) => {
      const origin = origins[i]
      const state: TranslationState =
        mode === 'hide'
          ? 'hidden'
          : mode === 'override'
            ? 'explicit'
            : !origin.locale
              ? 'missing'
              : origin.locale === locale
                ? 'inherited'
                : 'fallback'
      const from: TranslationSource = !origin.locale
        ? 'source'
        : origin.route?.includes('reference')
          ? 'reference'
          : origin.route?.includes('allOf')
            ? 'allOf'
            : origin.owner
      records.push({
        ...location,
        identity: JSON.stringify(identity),
        label,
        kind: target.kind,
        property: target.property,
        source: editor.source,
        locale,
        origin,
        state,
        from,
      })
    })
  }
  for (const path of dataSchemaLocations(dataSchema)) {
    const node = valueAt(dataSchema, path)
    if (!isJsonObject(node)) continue
    const pointer = jsonPointer(path)
    for (const property of translationProperties('model'))
      collect(
        { kind: 'model', node, property },
        pointer || '/',
        { pointer },
        resolver.preview,
        [node.$ref, node.const],
      )
  }
  function visit(node: UiDocumentNode, path: string[]) {
    const binding = bindings.get(node.id)
    const rows = compiled.rowBindings.get(node.id)
    const { preview } =
      binding || rows ? resolver.forBinding(binding, rows) : unbound
    const label = [node.component, node.key].filter(Boolean).join(' · ')
    const owner = [node.id, node.component, node.key, node.bind]
    const location = { componentId: node.id, pointer: jsonPointer(path) }
    const annotated = node['x-i18n']
    for (const property of translationProperties('ui')) {
      if (
        !annotated &&
        property.startsWith('props.') &&
        typeof node.props?.[property.slice(6)] !== 'string'
      )
        continue
      const setting = property
        .replace(/^field\./, '')
        .replace(/^props\./, 'x-component-props.')
      collect(
        { kind: 'ui', node, property },
        label,
        { ...location, setting },
        binding ? preview : unbound.preview,
        owner,
      )
    }
    function list(
      items: unknown,
      base: string[],
      setting: string,
      column: boolean,
      trail: string[] = [],
      parents: unknown[] = owner,
    ) {
      if (!Array.isArray(items)) return
      items.forEach((item, i) => {
        if (!isJsonObject(item)) return
        const at = [...trail, String(i)]
        const target: TranslationTarget = column
          ? { kind: 'column', node: item, property: 'title' }
          : { kind: 'option', node: item, property: 'label' }
        const key = column ? item.key : item.value
        const identity = [
          ...parents,
          column && key === undefined ? [item.title] : key,
        ]
        const itemPath = jsonPointer(at)
        collect(
          target,
          label + ' · ' + String(key ?? itemPath),
          {
            ...location,
            pointer: jsonPointer([...path, ...base, ...at]),
            setting,
            itemPath,
          },
          preview,
          identity,
        )
        list(
          item.children,
          base,
          setting,
          column,
          [...at, 'children'],
          identity,
        )
      })
    }
    list(node.options, ['options'], 'enum', false)
    const reserved = contracts.resolve(node.component, node.props)?.bindings
    for (const key of ['options', 'columns'])
      if (
        !Object.prototype.hasOwnProperty.call(reserved ?? {}, key) &&
        !Object.prototype.hasOwnProperty.call(node.bindings ?? {}, key)
      )
        list(
          node.props?.[key],
          ['props', key],
          'x-component-props.' + key,
          key === 'columns',
        )
    node.children?.forEach((child, i) =>
      visit(child, [...path, 'children', String(i)]),
    )
    if (node.item) visit(node.item, [...path, 'item'])
  }
  ui.nodes.forEach((node, i) => visit(node, ['nodes', String(i)]))
  const coverage = locales.map((locale) => {
    const counts: Record<TranslationState, number> = {
      explicit: 0,
      hidden: 0,
      inherited: 0,
      fallback: 0,
      missing: 0,
    }
    let total = 0
    for (const record of records)
      if (record.locale === locale) {
        counts[record.state]++
        total++
      }
    return {
      locale,
      total,
      covered: counts.explicit + counts.hidden,
      ...counts,
    }
  })
  return { coverage, records }
}
