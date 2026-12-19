import { defineAsyncComponent, h } from 'vue'
import {
  isJsonObject,
  readDocumentI18n,
  readDocumentTranslations,
  type DocumentI18nConfig,
} from '@formivue/json-schema'
import {
  translationPreview,
  type TranslationModel,
  type DataSchema,
  type TranslationTarget,
} from '@formivue-design/formivue-transformer'
import type { Message } from './keywords'

export const ChoiceMatrix = defineAsyncComponent(
  async () => (await import('@formivue-design/i18n-editor')).TranslationMatrix,
)
const Origin = defineAsyncComponent(
  async () =>
    (await import('@formivue-design/i18n-editor')).TranslationOriginView,
)
const QuickEditor = defineAsyncComponent(
  async () =>
    (await import('@formivue-design/i18n-editor')).QuickTranslationEditor,
)
type Translate = (message: Message) => string
const labels = {
  title: ['Title', 'Titre', 'Título'],
  description: ['Description', 'Description', 'Descripción'],
} satisfies Record<string, Message>
type Key = keyof typeof labels
const keys = Object.keys(labels) as Key[]

export function activeLanguages(value?: DocumentI18nConfig) {
  if (!value) return
  try {
    const config = readDocumentI18n(value)
    if (config.locales.length > 1) return config
  } catch {
    // An invalid UI draft must not prevent editing the independent data schema.
  }
}

export function localTexts(node: unknown, config?: DocumentI18nConfig) {
  if (!config || !isJsonObject(node)) return
  try {
    const texts = readDocumentTranslations(
      node['x-i18n'] === undefined ? {} : node['x-i18n'],
    )
    // Only track text actually present in this schema or one of its translations.
    // An absent optional description does not create missing translations.
    const tracked = keys.filter(
      (key) =>
        (typeof node[key] === 'string' &&
          node[key] !== '' &&
          !node[key].includes('{{')) ||
        config.locales.some((tag) => texts[key]?.[tag] !== undefined),
    )
    const missing = config.locales.filter((tag) =>
      tracked.some((key) => texts[key]?.[tag] === undefined),
    )
    return { texts, missing, tracked }
  } catch {
    // Keep malformed annotations untouched and allow repairs in the source.
    return
  }
}

export type LocalTexts = ReturnType<typeof localTexts>
const invalid: Message = [
  'Invalid x-i18n annotation',
  'Annotation x-i18n invalide',
  'Anotación x-i18n no válida',
]

export function translationBadge(
  info: LocalTexts,
  config: DocumentI18nConfig,
  t: Translate,
) {
  if (!info?.tracked.length) return null
  const total = config.locales.length
  const message =
    t([
      'Languages with all local texts set or hidden',
      'Langues dont tous les textes locaux sont renseignés ou masqués',
      'Idiomas con todos los textos locales definidos u ocultos',
    ]) +
    ' · ' +
    (total - info.missing.length) +
    '/' +
    total +
    (info.missing.length
      ? ' · ' +
        t(['Missing', 'Manquantes', 'Faltan']) +
        ' · ' +
        info.missing.join(', ')
      : '')
  return h(
    'span',
    {
      class: 'schema-translation-badge',
      'data-translation-state': info.missing.length ? 'incomplete' : 'complete',
      title: message,
    },
    [
      h('span', { class: 'sr-only' }, message),
      h(
        'span',
        { 'aria-hidden': true },
        total - info.missing.length + '/' + total,
      ),
    ],
  )
}

export function translationButton(
  node: Exclude<DataSchema, boolean>,
  key: Key,
  config: DocumentI18nConfig,
  language: string,
  t: Translate,
  apply: (value: unknown) => void,
  model: TranslationModel,
  takeFocus?: () => string | undefined,
) {
  return h(QuickEditor, {
    takeFocus,
    label: t(labels[key]),
    language,
    multiline: key === 'description',
    target: { kind: 'model', node, property: key },
    options: { i18n: config, model },
    onApply: (updated: TranslationTarget['node']) => apply(updated['x-i18n']),
  })
}

export function translationCards(
  node: Exclude<DataSchema, boolean>,
  config: DocumentI18nConfig,
  language: string,
  t: Translate,
  apply: (value: unknown) => void,
  model: TranslationModel,
  focus?: { property: string; takeFocus: () => string | undefined },
) {
  const info = localTexts(node, config)
  if (!info) return h('p', { role: 'alert' }, t(invalid))
  return keys.map((key) => {
    let origins
    try {
      origins = translationPreview(
        { kind: 'model', node, property: key },
        { i18n: config, model },
      )()
    } catch {
      return h('p', { role: 'alert' }, t(invalid))
    }
    return h(
      'section',
      {
        key,
        class: 'rounded-xl border bg-background p-4 grid min-w-0 gap-3',
        'data-translation-property': key,
      },
      [
        h(
          'div',
          { class: 'flex items-center justify-between gap-2 flex-wrap' },
          [
            h('h3', { class: 'font-semibold' }, t(labels[key])),
            translationButton(
              node,
              key,
              config,
              language,
              t,
              apply,
              model,
              focus?.property === key ? focus.takeFocus : undefined,
            ),
          ],
        ),
        h('div', { class: 'rounded-md bg-muted p-2 text-sm' }, [
          h(
            'span',
            { class: 'text-xs font-medium text-muted-foreground' },
            t(['Source text', 'Texte source', 'Texto original']),
          ),
          h(
            'p',
            { class: 'whitespace-pre-wrap break-words', dir: 'auto' },
            typeof node[key] === 'string' ? node[key] : '—',
          ),
        ]),
        h(
          'dl',
          { class: 'divide-y' },
          config.locales.map((tag, i) => {
            const text = info.texts[key]?.[tag]
            return h(
              'div',
              {
                key: tag,
                class:
                  'grid grid-cols-[minmax(5rem,30%)_1fr] items-start gap-2 py-2 text-sm',
              },
              [
                h('dt', { class: 'grid gap-1 break-words font-medium' }, [
                  tag,
                  tag === config.defaultLocale &&
                    h('small', t(['Default', 'Par défaut', 'Predeterminado'])),
                  tag === config.fallbackLocale &&
                    h('small', t(['Fallback', 'Repli', 'Respaldo'])),
                ]),
                h('dd', { class: 'min-w-0' }, [
                  text === undefined &&
                    h(
                      'small',
                      { class: 'text-muted-foreground' },
                      t(['Inherit', 'Hériter', 'Heredar']),
                    ),
                  h(Origin, {
                    origin: origins[i],
                    locale: tag,
                    language,
                    openDefinition: model.openDefinition,
                  }),
                ]),
              ],
            )
          }),
        ),
      ],
    )
  })
}
