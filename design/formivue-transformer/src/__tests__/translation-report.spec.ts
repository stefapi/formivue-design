import { test, expect } from 'vitest'
import {
  createTranslationReport,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'

test('separates local coverage, inherited model and reference translations, fallback and source', () => {
  const docs: FormDocuments = {
    ui: {
      version: 1,
      i18n: {
        defaultLocale: 'fr',
        fallbackLocale: 'en',
        locales: ['fr', 'en', 'es'],
      },
      nodes: [
        {
          id: 'city',
          kind: 'field',
          component: 'Input',
          key: 'city',
          bind: '/city',
          props: {
            placeholder: 'Lieu',
            help: '{{ $values.name }}',
            rows: [{ title: 'Ignored' }],
          },
          'x-i18n': {
            en: { props: { placeholder: '' } },
            fr: { field: { title: 'Commune' } },
          },
        },
      ],
    },
    dataSchema: {
      type: 'object',
      $defs: {
        place: {
          type: 'string',
          title: 'Ville',
          'x-i18n': { en: { title: 'City' } },
        },
      },
      properties: { city: { $ref: '#/$defs/place', description: 'Nom' } },
    },
    data: { city: 'Paris' },
  }
  const original = JSON.stringify(docs)
  const { records, coverage } = createTranslationReport(docs, { trusted: true })
  expect(coverage.map((c) => c.locale)).toEqual(['fr', 'en', 'es'])
  expect(coverage[1]).toMatchObject({
    explicit: 1,
    hidden: 1,
    inherited: 2,
    missing: 1,
    total: 5,
    covered: 2,
  })
  expect(
    records.find((r) => r.locale === 'en' && r.property === 'field.title'),
  ).toMatchObject({
    from: 'reference',
    state: 'inherited',
    origin: { text: 'City', pointer: '/$defs/place' },
  })
  expect(
    records.find(
      (r) => r.locale === 'es' && r.property === 'props.placeholder',
    ),
  ).toMatchObject({
    from: 'ui',
    state: 'fallback',
    origin: { text: '', locale: 'en' },
  })
  expect(
    records.find((r) => r.locale === 'en' && r.property === 'description'),
  ).toMatchObject({ from: 'source', state: 'missing' })
  expect(JSON.stringify(docs)).toBe(original)
})

test('locates nested options and column groups by pointer and ignores business rows and inactive text', () => {
  const docs: FormDocuments = {
    dataSchema: {
      type: 'object',
      properties: {
        'a/b': {
          type: 'string',
          oneOf: [
            { const: 'T', title: 'Train', 'x-i18n': { en: { title: 'Rail' } } },
            { const: 'C', title: 'Car' },
          ],
        },
      },
    },
    ui: {
      version: 1,
      i18n: { locales: ['fr', 'en'], defaultLocale: 'fr' },
      nodes: [
        {
          id: 'vehicle',
          key: 'vehicle',
          component: 'Select',
          kind: 'field',
          bind: '/a~1b',
          options: [
            {
              label: 'Public',
              value: 'C',
              children: [
                {
                  label: 'Train',
                  value: 'T',
                  'x-i18n': { fr: { label: 'TER' } },
                },
              ],
            },
          ],
          props: {
            columns: [
              { title: 'Group', children: [{ key: 'name', title: 'Name' }] },
            ],
            rows: [{ title: 'Internal' }],
          },
          'x-i18n': { de: { props: { help: 'Nur Deutsch' } } },
        },
      ],
    },
    data: {},
  }
  const { records } = createTranslationReport(docs)
  expect(
    records.find(
      (r) =>
        r.locale === 'en' &&
        r.itemPath === '/0/children/0' &&
        r.kind === 'option',
    ),
  ).toMatchObject({
    setting: 'enum',
    pointer: '/nodes/0/options/0/children/0',
    origin: { pointer: '/properties/a~1b/oneOf/0', text: 'Rail' },
    state: 'inherited',
  })
  expect(
    records
      .filter((r) => r.kind === 'column' && r.locale === 'fr')
      .map((r) => r.itemPath),
  ).toEqual(['/0', '/0/children/0'])
  expect(
    records.some(
      (r) =>
        r.source === 'Internal' ||
        r.property === 'props.help' ||
        r.locale === 'de',
    ),
  ).toBe(false)
})
