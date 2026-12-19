import {
  createDocumentI18n,
  dataTextShape,
  DocumentValidationError,
  isJsonObject,
  jsonPointer,
  readDocumentTranslations,
  type DataSchemaRegistry,
  type DocumentI18nConfig,
  type JsonObject,
  type TranslationShape,
} from '@formivue/json-schema'
import {
  standardDocumentContracts,
  type DocumentContractOptions,
} from './document-contracts'
import { columnTextShape, optionTextShape, uiTextShape } from './document-i18n'
import { schemaLookup, type DataSchema } from './document-schema'
import type { UiDocumentNode } from './documents'

const shapes = {
  model: dataTextShape,
  ui: uiTextShape,
  option: optionTextShape,
  column: columnTextShape,
}
type Owners = {
  model: Exclude<DataSchema, boolean>
  ui: UiDocumentNode
  option: JsonObject
  column: JsonObject
}
type Leaves<T> = {
  [K in keyof T & string]: T[K] extends true ? K : `${K}.${Leaves<T[K]>}`
}[keyof T & string]

export type TranslationTarget = {
  [K in keyof Owners]: {
    kind: K
    node: Owners[K]
    property: Leaves<(typeof shapes)[K]>
  }
}[keyof Owners]

export type TranslationEdit =
  { mode: 'inherit' } | { mode: 'hide' } | { mode: 'override'; text: string }

export type TranslationDisabledReason =
  | 'binding'
  | 'reserved'
  | 'non-text'
  | 'expression'
  | 'unconfigured'
  | 'reaction'
  | 'connector'

export interface TranslationEditor<K extends keyof Owners> {
  readonly source: string | undefined
  readonly disabledReason: TranslationDisabledReason | undefined
  readonly entries: readonly (TranslationEdit & { locale: string })[]
  apply(changes: Readonly<Record<string, TranslationEdit>>): Owners[K]
}

export interface TranslationModel {
  root: DataSchema
  /** Absolute data binding for a UI field. null represents an array item. */
  binding?: readonly (string | null)[]
  /** Compiled rows binding and row-relative paths keyed by presentation column. */
  rows?: {
    path: readonly (string | null)[]
    columns: Readonly<Record<string, readonly string[]>>
  }
  resources?: DataSchemaRegistry
  openDefinition?: (pointer: string) => void
}

export interface TranslationOrigin {
  text?: string
  locale?: string
  owner: TranslationTarget['kind']
  route?: readonly ('reference' | 'allOf')[]
  pointer?: string
  external?: string
}

export interface TranslationEditorOptions extends DocumentContractOptions {
  i18n?: DocumentI18nConfig
  model?: TranslationModel
  /** JSON pointer segments of the annotation owner, for diagnostics. */
  path?: readonly (string | number)[]
  /** A dynamic producer known to the host, outside the document contracts. */
  controlledBy?: 'reaction' | 'connector'
}

/** Enumerates legal annotation paths, not the material's supported settings. */
export function translationProperties<K extends keyof Owners>(kind: K) {
  const shape: TranslationShape = shapes[kind]
  return Object.entries(shape).flatMap(([key, child]) =>
    child === true ? [key] : Object.keys(child).map((name) => key + '.' + name),
  ) as Extract<TranslationTarget, { kind: K }>['property'][]
}

const owns = (object: object, key: string) =>
  Object.prototype.hasOwnProperty.call(object, key)

/** Local edits only. Never persist a resolved label from a fallback or a reference. */
export function createTranslationEditor<T extends TranslationTarget>(
  target: T,
  options: TranslationEditorOptions = {},
): TranslationEditor<T['kind']> {
  const { kind, node, property } = target
  const path = [...(options.path ?? []), 'x-i18n']
  function fail(message: string, ...suffix: string[]): never {
    throw new DocumentValidationError([
      {
        severity: 'error',
        code: 'invalid_translation_edit',
        path: jsonPointer([...path, ...suffix]),
        message,
      },
    ])
  }
  if (
    !owns(shapes, kind) ||
    !translationProperties(kind).some((key) => key === property)
  )
    fail('Property cannot be translated', property)
  if (!isJsonObject(node)) fail('Expected an object owning translations')
  const shape = shapes[kind]
  const parts = property.split('.')
  const key = parts[parts.length - 1]
  const group = parts.length === 2 ? parts[0] : undefined
  const source =
    target.kind === 'ui'
      ? (group === 'props' ? target.node.props : target.node.field)?.[key]
      : target.node[key]
  function protection(): TranslationDisabledReason | undefined {
    if (options.controlledBy) return options.controlledBy
    if (target.kind === 'ui' && group === 'props') {
      const ui = target.node
      if (owns(ui.bindings ?? {}, key)) return 'binding'
      const registry = options.contracts ?? standardDocumentContracts
      if (owns(registry.resolve(ui.component, ui.props)?.bindings ?? {}, key))
        return 'reserved'
    }
    if (source !== undefined && typeof source !== 'string') return 'non-text'
    if (typeof source === 'string' && source.includes('{{')) return 'expression'
    if (!locales.length) return 'unconfigured'
  }
  const locales = createDocumentI18n(options.i18n).availableLocales
  const disabledReason = protection()
  const original: unknown = node['x-i18n'] === undefined ? {} : node['x-i18n']
  const index = readDocumentTranslations(original, shape, path)
  if (!isJsonObject(original)) fail('Expected translations by locale')
  const annotation = original
  const keys = new Map(
    Object.keys(original).map((key) => [Intl.getCanonicalLocales(key)[0], key]),
  )

  function read(locale: string): TranslationEdit {
    const text = index[property]?.[locale]
    if (text === undefined) return { mode: 'inherit' }
    return text === '' ? { mode: 'hide' } : { mode: 'override', text }
  }

  function apply(
    changes: Readonly<Record<string, TranslationEdit>>,
  ): Owners[T['kind']] {
    if (disabledReason)
      fail('Translation is read-only (' + disabledReason + ')')
    const translations: JsonObject = { ...annotation }
    const seen = new Set<string>()
    for (const [locale, edit] of Object.entries(changes)) {
      let tag: string
      try {
        tag = Intl.getCanonicalLocales(locale)[0]
      } catch {
        fail('Invalid locale', locale)
      }
      if (!locales.includes(tag) || seen.has(tag))
        fail('Unknown or duplicate locale', locale)
      seen.add(tag)
      const name = keys.get(tag) ?? tag
      const previous = translations[name]
      const entry = isJsonObject(previous) ? { ...previous } : {}
      const child = group && entry[group]
      const fields = group ? (isJsonObject(child) ? { ...child } : {}) : entry
      if (edit?.mode === 'inherit') {
        if (!owns(fields, key)) continue
        delete fields[key]
      } else if (edit?.mode === 'hide') fields[key] = ''
      else if (
        edit?.mode === 'override' &&
        typeof edit.text === 'string' &&
        edit.text !== ''
      )
        fields[key] = edit.text
      else
        fail('Expected inherit, hide or a non-empty override', name, ...parts)
      if (group) {
        if (Object.keys(fields).length) entry[group] = fields
        else delete entry[group]
      }
      if (Object.keys(entry).length) translations[name] = entry
      else delete translations[name]
    }
    readDocumentTranslations(translations, shape, path)
    const result = { ...node }
    if (Object.keys(translations).length) result['x-i18n'] = translations
    else delete result['x-i18n']
    return result as Owners[T['kind']]
  }
  return {
    source: typeof source === 'string' ? source : undefined,
    disabledReason,
    entries: locales.map((locale) => ({ locale, ...read(locale) })),
    apply,
  }
}

/** Prepare once per dialog. Apply draft rows before resolving any fallback. */
export function translationPreview(
  target: TranslationTarget,
  options: TranslationEditorOptions,
) {
  return createTranslationPreviews(options).preview(target)
}

/** Index the schema once for the whole matrix. Match constants without coercion. */
export function createTranslationPreviews(options: TranslationEditorOptions) {
  const { model, i18n } = options
  const index = model && schemaLookup(model.root, model.resources, true)
  const languages = createDocumentI18n(i18n).availableLocales.map((locale) =>
    createDocumentI18n(i18n, locale),
  )
  // The global manager resolves many UI bindings against the same schema.
  function forBinding(
    binding?: TranslationModel['binding'],
    rows?: TranslationModel['rows'],
  ) {
    const bound = index?.at(binding ?? [])
    function choices() {
      const result = new Map<unknown, DataSchema>()
      if (!index || !bound) return result
      const types = index.possible(bound).filter((type) => type !== 'null')
      const domain =
        types.length === 1 && types[0] === 'array'
          ? index.child(bound, null)
          : bound
      const branches = index.constraints(domain).oneOf
      if (Array.isArray(branches)) {
        for (const branch of branches) {
          const rule = index.constraints(branch)
          if (!owns(rule, 'const')) {
            result.clear()
            break
          }
          result.set(rule.const, branch)
        }
      }
      return result
    }
    let named: Map<unknown, DataSchema> | undefined
    function branch(node: DataSchema) {
      return (index ?? schemaLookup(node)).constraints(node)
    }
    function preview(target: TranslationTarget) {
      const editor = createTranslationEditor(target, options)
      const option = target.kind === 'option'
      const column = target.kind === 'column'
      const columnKey = column && target.node.key
      const group =
        column &&
        Array.isArray(target.node.children) &&
        target.node.children.length > 0
      const choice = option
        ? (named ??= choices()).get(target.node.value)
        : rows && typeof columnKey === 'string' && !group
          ? index.at([
              ...rows.path,
              null,
              ...(owns(rows.columns, columnKey)
                ? rows.columns[columnKey]
                : [columnKey]),
            ])
          : undefined
      const key = option ? 'title' : target.property.split('.').pop()!
      const layers: {
        origin: TranslationOrigin
        texts?: Readonly<Record<string, string>>
      }[] = []
      let source: TranslationOrigin | undefined
      if (
        target.kind === 'model' ||
        choice ||
        (target.kind === 'ui' && target.property.startsWith('field.') && model)
      ) {
        const root = model?.root ?? (target.node as DataSchema)
        const lookup = index ?? schemaLookup(root, model?.resources, true)
        const schema = target.kind === 'model' ? target.node : choice || bound
        lookup.constraints(schema, undefined, (node, route) => {
          const at = lookup.registry.locations.get(node)
          // Synthetic intersections from child() have no document location.
          if (!at) return
          const origin: TranslationOrigin = {
            owner: 'model',
            route,
            pointer: jsonPointer(at.path),
            ...(at.document !== root && { external: at.uri }),
          }
          const localModel = target.kind === 'model' && node === target.node
          if (typeof node[key] === 'string')
            source = {
              ...(localModel ? { owner: 'model' as const } : origin),
              text: node[key],
            }
          if (localModel) return
          const texts = lookup.registry.translations.get(node)?.[key]
          if (texts) layers.push({ origin, texts })
        })
        layers.reverse()
      }
      const local: TranslationOrigin = { owner: target.kind }
      return (
        rows: readonly {
          locale: string
          mode: TranslationEdit['mode']
          text?: string
        }[] = editor.entries,
      ): TranslationOrigin[] => {
        const values: Record<string, string> = Object.create(null)
        for (const row of rows) {
          if (row.mode === 'hide') values[row.locale] = ''
          if (row.mode === 'override' && row.text && !row.text.includes('{{'))
            values[row.locale] = row.text
        }
        // Explicit UI labels and titles stand alone until an annotation exists.
        if ((option || column) && editor.source !== undefined) {
          const active = new Set(rows.map((row) => row.locale))
          const annotations = target.node['x-i18n'] ?? {}
          const retained = Object.keys(annotations).some(
            (tag) => !active.has(Intl.getCanonicalLocales(tag)[0]),
          )
          if (!retained && !Object.keys(values).length)
            return languages.map(() => ({ ...local, text: editor.source }))
        }
        return languages.map((language) => {
          const hit = language.resolveWithOrigin(
            values,
            ...layers.map((layer) => layer.texts),
          )
          if (!hit)
            return (option || column) && editor.source !== undefined
              ? { ...local, text: editor.source }
              : (source ?? { ...local, text: editor.source })
          return {
            ...(hit.layer ? layers[hit.layer - 1].origin : local),
            locale: hit.locale,
            text: hit.text,
          }
        })
      }
    }
    return { branch, preview }
  }
  return { ...forBinding(model?.binding, model?.rows), forBinding }
}
