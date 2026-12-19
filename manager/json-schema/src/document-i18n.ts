import {
  DocumentValidationError,
  isJsonObject,
  jsonPointer,
} from './document-json'

/** ui.json owns the language policy. Shared data schemas may contain more locales. */
export type DocumentI18nConfig = {
  defaultLocale: string
  fallbackLocale?: string
  locales: readonly string[]
}

export type DocumentTranslations<T> = Record<string, T>
export type DataText = { title?: string; description?: string }
export type TranslationShape = {
  readonly [key: string]: true | TranslationShape
}
export const dataTextShape = { title: true, description: true } as const
type Path = readonly (string | number)[]
type LocalizedText = Readonly<Record<string, string>>

function invalid(path: Path, message: string): never {
  throw new DocumentValidationError([
    {
      path: jsonPointer(path),
      code: 'invalid_document_i18n',
      severity: 'error',
      message,
    },
  ])
}

function localeTag(value: unknown, path: Path, seen?: Set<string>): string {
  let tag: string
  if (typeof value === 'string') {
    try {
      tag = Intl.getCanonicalLocales(value)[0]
    } catch {
      /* Report the document pointer instead of an Intl RangeError. */
    }
  }
  if (!tag) invalid(path, 'Expected a valid locale tag')
  if (seen?.has(tag)) invalid(path, 'Duplicate locale')
  seen?.add(tag)
  return tag
}

export function readDocumentI18n(value: unknown): DocumentI18nConfig {
  const path = ['ui', 'i18n']
  if (!isJsonObject(value)) invalid(path, 'Expected language settings')
  for (const key of Object.keys(value)) {
    if (!['defaultLocale', 'fallbackLocale', 'locales'].includes(key))
      invalid([...path, key], 'Unknown language setting')
  }
  if (!Array.isArray(value.locales) || !value.locales.length)
    invalid([...path, 'locales'], 'Expected a non-empty list of locales')
  const seen = new Set<string>()
  const locales = value.locales.map((entry, index) =>
    localeTag(entry, [...path, 'locales', index], seen),
  )
  function configured(key: string, entry: unknown) {
    const tag = localeTag(entry, [...path, key])
    if (!seen.has(tag)) invalid([...path, key], 'Locale must appear in locales')
    return tag
  }
  return {
    locales,
    defaultLocale: configured('defaultLocale', value.defaultLocale),
    ...(value.fallbackLocale !== undefined && {
      fallbackLocale: configured('fallbackLocale', value.fallbackLocale),
    }),
  }
}

/** Validate all languages, then index by presentation property, e.g. "field.title". */
export function readDocumentTranslations(
  value: unknown,
  shape: TranslationShape = dataTextShape,
  path: Path = ['x-i18n'],
): Readonly<Partial<Record<string, LocalizedText>>> {
  if (!isJsonObject(value)) invalid(path, 'Expected translations by locale')
  const result: Record<string, Record<string, string>> = Object.create(null)
  const seen = new Set<string>()
  function visit(
    entry: unknown,
    allowed: TranslationShape,
    at: Path,
    prefix: string,
    tag: string,
  ) {
    if (!isJsonObject(entry)) invalid(at, 'Expected translated properties')
    for (const [key, text] of Object.entries(entry)) {
      const target = [...at, key]
      if (!Object.prototype.hasOwnProperty.call(allowed, key))
        invalid(target, 'Property cannot be translated')
      const child = allowed[key]
      if (child !== true) visit(text, child, target, prefix + key + '.', tag)
      else {
        if (typeof text !== 'string' || text.includes('{{'))
          invalid(target, 'Expected literal text')
        const labels = (result[prefix + key] ??= Object.create(null))
        labels[tag] = text
      }
    }
  }
  for (const [key, entry] of Object.entries(value)) {
    const at = [...path, key]
    visit(entry, shape, at, '', localeTag(key, at, seen))
  }
  return result
}

/** Resolve per locale, then per layer (UI before data). No global language state. */
export function createDocumentI18n(
  config?: DocumentI18nConfig,
  requested?: string,
) {
  const settings = config === undefined ? undefined : readDocumentI18n(config)
  const chain = new Set<string>()
  function add(tag: string) {
    chain.add(tag)
    const parts = new Intl.Locale(tag).baseName.split('-')
    while (parts.length) {
      chain.add(parts.join('-'))
      parts.pop()
    }
  }
  if (requested !== undefined) add(localeTag(requested, ['locale']))
  if (settings) {
    if (requested === undefined) add(settings.defaultLocale)
    add(settings.fallbackLocale ?? settings.defaultLocale)
  }
  const locales = [...chain].filter(
    (tag) => !settings || settings.locales.includes(tag),
  )
  function resolveWithOrigin(...layers: (LocalizedText | undefined)[]) {
    for (const locale of locales)
      for (let layer = 0; layer < layers.length; layer++) {
        const text = layers[layer]?.[locale]
        if (typeof text === 'string') return { text, locale, layer }
      }
  }
  return {
    availableLocales: Object.freeze(settings?.locales ?? []),
    locales: Object.freeze(locales),
    resolveWithOrigin,
    resolve(
      source: string | undefined,
      ...layers: (LocalizedText | undefined)[]
    ): string | undefined {
      return resolveWithOrigin(...layers)?.text ?? source
    },
  }
}
