import { expect, test } from 'vitest'
import { compileDataValidator } from '../document-data'
import {
  createDocumentI18n,
  readDocumentI18n,
  readDocumentTranslations,
} from '../document-i18n'
import { DocumentValidationError } from '../document-json'

const settings = {
  defaultLocale: 'FR',
  fallbackLocale: 'en',
  locales: ['fr', 'EN', 'en-gb', 'zh', 'zh-Hant', 'zh-Hant-TW'],
}
function rejects(run: () => unknown, path: string) {
  expect(run).toThrow(DocumentValidationError)
  expect(run).toThrow(
    expect.objectContaining({
      issues: [
        expect.objectContaining({ path, code: 'invalid_document_i18n' }),
      ],
    }),
  )
}

test('canonicalizes language settings without mutation and resolves by locale before layer', () => {
  const snapshot = JSON.stringify(settings)
  const data = readDocumentTranslations({
    'en-GB': { title: 'Postcode' },
    en: { title: 'Postal code', description: 'Country' },
    fr: { title: 'Code postal' },
    de: { title: 'PLZ' },
  })
  const ui = readDocumentTranslations({
    en: { title: 'ZIP' },
    fr: { description: '' },
  })
  const gb = createDocumentI18n(settings, 'EN-gb')
  const fr = createDocumentI18n(settings)
  expect(gb.availableLocales).toEqual([
    'fr',
    'en',
    'en-GB',
    'zh',
    'zh-Hant',
    'zh-Hant-TW',
  ])
  expect(createDocumentI18n(undefined, 'fr').availableLocales).toEqual([])
  expect(gb.locales).toEqual(['en-GB', 'en'])
  expect(gb.resolve('Source', ui.title, data.title)).toBe('Postcode')
  expect(gb.resolve('Source', ui.description, data.description)).toBe('Country')
  expect(fr.resolve('Source', ui.title, data.title)).toBe('Code postal')
  expect(fr.resolve('Source', ui.description, data.description)).toBe('')
  expect(
    createDocumentI18n(settings, 'de').resolve('Source', ui.title, data.title),
  ).toBe('ZIP')
  expect(createDocumentI18n(settings, 'zh-Hant-TW-u-nu-latn').locales).toEqual([
    'zh-Hant-TW',
    'zh-Hant',
    'zh',
    'en',
  ])
  expect(
    createDocumentI18n(undefined, 'en-AU').resolve(
      'Source',
      ui.title,
      data.title,
    ),
  ).toBe('ZIP')
  expect(createDocumentI18n().resolve('Source', data.title)).toBe('Source')
  expect(gb.resolve(undefined, undefined)).toBeUndefined()
  expect(JSON.stringify(settings)).toBe(snapshot)
})

test('invalid language policies report the precise property', () => {
  for (const [patch, key] of [
    [{ locales: [] }, 'locales'],
    [{ locales: ['fr', 'FR'] }, 'locales/1'],
    [{ locales: ['fr', 'en_US'] }, 'locales/1'],
    [{ defaultLocale: 2 }, 'defaultLocale'],
    [{ defaultLocale: 'ja' }, 'defaultLocale'],
    [{ fallbackLocale: 'de' }, 'fallbackLocale'],
    [{ fallback: 'fr' }, 'fallback'],
  ] as const)
    rejects(
      () => readDocumentI18n({ ...settings, ...patch }),
      '/ui/i18n/' + key,
    )
  rejects(() => readDocumentI18n(null), '/ui/i18n')
  rejects(() => createDocumentI18n(settings, 'bad_tag'), '/locale')
})

test('data contracts validate all locales at schema locations but never inspect business values', () => {
  const literal = { 'x-i18n': { foo: 42 } }
  const validate = compileDataValidator({
    type: 'object',
    default: literal,
    examples: [literal],
    const: literal,
  })
  expect(validate(literal)).toEqual([])
  expect(validate({})).not.toEqual([])
  for (const [translations, pointer] of [
    [null, ''],
    [{ 'not valid': {} }, '/not valid'],
    [{ en: {}, EN: {} }, '/EN'],
    [{ en: [] }, '/en'],
    [{ en: { title: 3 } }, '/en/title'],
    [{ en: { description: '{{run()}}' } }, '/en/description'],
    [{ en: { default: 'a' } }, '/en/default'],
    [JSON.parse('{"en":{"__proto__":"bad"}}'), '/en/__proto__'],
  ] as const) {
    rejects(
      () =>
        compileDataValidator({
          $defs: {
            'a/b~': { oneOf: [{ const: 'a', 'x-i18n': translations }] },
          },
        }),
      '/$defs/a~1b~0/oneOf/0/x-i18n' + pointer,
    )
  }
  rejects(
    () =>
      compileDataValidator(
        {},
        {
          resources: {
            'https://example.org/a': { 'x-i18n': { fr: { type: 'string' } } },
          },
        },
      ),
    '/x-i18n/fr/type',
  )
})
