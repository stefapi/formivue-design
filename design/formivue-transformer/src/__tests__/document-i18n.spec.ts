import { expect, test } from 'vitest'
import {
  createDocumentI18n,
  readDocumentTranslations,
} from '@formivue/json-schema'
import {
  compileFormDocuments,
  createFormDocumentProject,
  createFormDocumentVariant,
  renameFormDocumentProperty,
  exportFormDocumentVariant,
  prepareFormDocumentReconciliation,
  transformToTreeNode,
  transformToFormDocuments,
  stringifyFormDocuments,
  parseFormDocuments,
  createDocumentContractRegistry,
  createFormDocument,
  uiTextShape,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'

function sample(): FormDocuments {
  return {
    dataSchema: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          title: 'Ville',
          'x-i18n': { en: { title: 'City' }, es: { title: 'Ciudad' } },
        },
      },
    },
    data: { city: 'Paris' },
    ui: {
      version: 1,
      i18n: { defaultLocale: 'fr', locales: ['fr', 'en'] },
      nodes: [
        {
          id: 'city',
          kind: 'field',
          key: 'city',
          component: 'Input',
          bind: '/city',
          props: { placeholder: 'Votre ville' },
          'x-i18n': {
            en: {
              field: { title: 'Town' },
              props: { placeholder: 'Your town' },
            },
          },
        },
      ],
    },
  }
}
test('public API resolves UI properties independently and preserves source documents', () => {
  const docs = sample()
  const source = JSON.stringify(docs)
  const resolver = createDocumentI18n(docs.ui.i18n, 'en-AU')
  const ui = readDocumentTranslations(docs.ui.nodes[0]['x-i18n'], uiTextShape)
  const field = docs.dataSchema.properties.city
  const data = readDocumentTranslations(
    typeof field === 'object' && field['x-i18n'],
  )
  expect(resolver.resolve('Ville', ui['field.title'], data.title)).toBe('Town')
  expect(resolver.resolve('Votre ville', ui['props.placeholder'])).toBe(
    'Your town',
  )
  const doc = createFormDocument(docs)
  try {
    expect(doc.exportDocuments()).toEqual(docs)
  } finally {
    doc.dispose()
  }
  expect(JSON.stringify(docs)).toBe(source)
})
test('compilation rejects invalid UI and schema annotations even for trusted rendering', () => {
  for (const [changes, path] of [
    [{ i18n: { defaultLocale: 'fr', locales: [] } }, '/ui/i18n/locales'],
    [
      { nodes: [{ 'x-i18n': { en: { bind: '/other' } } }] },
      '/ui/nodes/0/x-i18n/en/bind',
    ],
    [
      {
        nodes: [
          {
            item: {
              children: [
                { 'x-i18n': { en: { field: { 'x-reactions': 'a' } } } },
              ],
            },
          },
        ],
      },
      '/ui/nodes/0/item/children/0/x-i18n/en/field/x-reactions',
    ],
    [
      { nodes: [{ props: { columns: [{ 'x-i18n': { en: { key: 'a' } } }] } }] },
      '/ui/nodes/0/props/columns/0/x-i18n/en/key',
    ],
    [
      {
        nodes: [
          {
            props: {
              options: [{ children: [{ 'x-i18n': { en: { value: 'b' } } }] }],
            },
          },
        ],
      },
      '/ui/nodes/0/props/options/0/children/0/x-i18n/en/value',
    ],
  ]) {
    const docs = sample()
    Object.assign(docs.ui, changes)
    for (const trusted of [true, false])
      expect(() => compileFormDocuments(docs, { trusted })).toThrow(
        expect.objectContaining({
          issues: [expect.objectContaining({ path })],
        }),
      )
  }
  const docs = sample()
  Object.assign(docs.dataSchema.properties.city, {
    'x-i18n': { en: { maximum: '3' } },
  })
  expect(() => compileFormDocuments(docs)).toThrow(
    '/dataSchema/properties/city/x-i18n/en/maximum',
  )
})

test('resolves UI before data within each locale and preserves the source', () => {
  const docs = sample()
  docs.ui.i18n = {
    defaultLocale: 'es',
    fallbackLocale: 'en',
    locales: ['es', 'en', 'fr'],
  }
  const source = JSON.stringify(docs)
  const spanish = createFormDocument(docs)
  const english = createFormDocument(docs, { locale: 'en-GB' })
  try {
    expect(spanish.schema.properties.city.title).toBe('Ciudad')
    expect(english.schema.properties.city.title).toBe('Town')
    expect(
      english.schema.properties.city['x-component-props'].placeholder,
    ).toBe('Your town')
    expect(english.exportDocuments()).toEqual(docs)
    expect(JSON.stringify(docs)).toBe(source)
  } finally {
    english.dispose()
    spanish.dispose()
  }
})

test('inherits individual annotations through local refs, allOf and repeated object rows', () => {
  const docs: FormDocuments = {
    dataSchema: {
      type: 'object',
      'x-i18n': { en: { title: 'Trip' } },
      $defs: {
        city: {
          type: 'string',
          minLength: 2,
          title: 'Ville',
          description: 'Nom',
          'x-i18n': {
            en: { title: 'City', description: 'City name' },
            'en-GB': { title: 'Town' },
          },
        },
        row: {
          type: 'object',
          'x-i18n': { en: { title: 'Stop' } },
          properties: {
            city: {
              $ref: '#/$defs/city',
              'x-i18n': { en: { title: 'Destination' } },
            },
            next: { $ref: '#/$defs/row' },
          },
        },
      },
      properties: {
        itinerary: {
          type: 'object',
          'x-i18n': { en: { title: 'Itinerary' } },
          properties: {
            stops: {
              type: 'array',
              'x-i18n': { en: { title: 'Stops', description: 'All stops' } },
              items: { $ref: '#/$defs/row' },
            },
            origin: {
              allOf: [
                { $ref: '#/$defs/city' },
                { 'x-i18n': { en: { description: '' } } },
              ],
            },
          },
        },
      },
    },
    ui: {
      version: 1,
      nodes: [
        {
          id: 'it',
          key: 'itinerary',
          kind: 'object',
          bind: '/itinerary',
          children: [
            {
              id: 'list',
              key: 'stops',
              component: 'ArrayTable',
              kind: 'array',
              bind: '/stops',
              item: {
                id: 'row',
                key: 'row',
                kind: 'object',
                children: [
                  {
                    id: 'city',
                    key: 'city',
                    kind: 'field',
                    component: 'Input',
                    bind: '/city',
                  },
                  {
                    id: 'next',
                    key: 'next',
                    kind: 'field',
                    component: 'Input',
                    bind: '/next/city',
                  },
                ],
              },
            },
            {
              id: 'origin',
              key: 'origin',
              kind: 'field',
              component: 'Input',
              bind: '/origin',
            },
          ],
        },
      ],
    },
    data: {
      itinerary: {
        origin: 'Lyon',
        stops: [{ city: 'Paris', next: { city: 'Nice' } }],
      },
    },
  }
  const doc = createFormDocument(docs, { locale: 'en' })
  try {
    expect(doc.schema.title).toBe('Trip')
    const it = doc.schema.properties.itinerary
    expect(it.title).toBe('Itinerary')
    const list = it.properties.stops
    expect(list).toMatchObject({
      title: 'Stops',
      description: 'All stops',
      items: { title: 'Stop' },
    })
    expect(list.items.properties.city).toMatchObject({
      title: 'Destination',
      description: 'City name',
    })
    expect(list.items.properties.next.title).toBe('Stop')
    expect(list.items.properties.next.properties.city.title).toBe('Destination')
    expect(it.properties.origin).toMatchObject({
      title: 'City',
      description: '',
    })
    expect(() => doc.replaceData({ itinerary: { origin: 'x' } })).toThrow()
    expect(doc.exportDocuments()).toEqual(docs)
    const uk = compileFormDocuments(docs, { locale: 'en-GB' })
    expect(
      uk.schema.properties.itinerary.properties.stops.items.properties.city
        .title,
    ).toBe('Town')
  } finally {
    doc.dispose()
  }
})

test('resolves registered resources and referenced const choices without translating their values', () => {
  const resource = 'https://example.org/status'
  const schemaValidation = {
    resources: {
      [resource]: {
        $id: resource,
        $defs: {
          open: {
            const: 0,
            title: 'Ouvert',
            'x-i18n': { en: { title: 'Open' } },
          },
          closed: {
            const: 1,
            title: 'Fermé',
            'x-i18n': { en: { title: 'Closed' } },
          },
        },
        type: 'integer',
        title: 'État',
        'x-i18n': { en: { title: 'Status', description: 'Current status' } },
        oneOf: [{ $ref: '#/$defs/open' }, { $ref: '#/$defs/closed' }],
      },
    },
  }
  const docs: FormDocuments = {
    ui: {
      version: 1,
      nodes: [
        {
          id: 'status',
          key: 'status',
          kind: 'field',
          component: 'Select',
          bind: '/status',
        },
        {
          id: 'list',
          key: 'list',
          kind: 'field',
          component: 'Select',
          bind: '/list',
          props: { multiple: true },
        },
        {
          id: 'raw',
          key: 'raw',
          kind: 'field',
          component: 'Select',
          bind: '/raw',
        },
      ],
    },
    dataSchema: {
      type: 'object',
      properties: {
        status: { $ref: resource, enum: [1, 0] },
        list: { type: 'array', items: { $ref: resource } },
        raw: { type: 'string', enum: ['ouvert', 'fermé'] },
      },
    },
    data: { status: 0, list: [0, 1], raw: 'ouvert' },
  }
  const before = JSON.stringify(schemaValidation)
  const doc = createFormDocument(docs, { locale: 'en', schemaValidation })
  try {
    const { status, list, raw } = doc.schema.properties
    const open = { value: 0, label: 'Open' },
      closed = { value: 1, label: 'Closed' }
    expect(status).toMatchObject({
      title: 'Status',
      description: 'Current status',
      enum: [closed, open],
    })
    expect(list).toMatchObject({
      enum: [open, closed],
      items: { title: 'Status' },
    })
    expect(raw.enum).toEqual(['ouvert', 'fermé'])
    expect(() => doc.replaceData({ status: 'Open' })).toThrow()
    expect(doc.exportDocuments()).toEqual(docs)
    expect(JSON.stringify(schemaValidation)).toBe(before)
    docs.ui.nodes[1].options = [{ label: 'Explicit', value: 1 }]
    expect(
      compileFormDocuments(docs, { locale: 'en', schemaValidation }).schema
        .properties.list.enum,
    ).toEqual(docs.ui.nodes[1].options)
    docs.ui.nodes[1].options = [{ label: 'Missing', value: 3 }]
    expect(() =>
      compileFormDocuments(docs, { locale: 'en', schemaValidation }),
    ).toThrow(/excluded/)
  } finally {
    doc.dispose()
  }
})

test('projects nested UI texts without replacing bindings or business payloads', () => {
  const docs = sample()
  const city = docs.ui.nodes[0]
  city.bindings = { tooltip: { path: '/city', types: ['string'] } }
  city['x-i18n'].en.props = {
    placeholder: '',
    tooltip: 'Ignored',
    help: 'Help',
    label: 'Label',
  }
  const payload = { 'x-i18n': { en: { id: 42 } } }
  docs.ui.nodes = [
    {
      id: 'card',
      key: 'card',
      kind: 'void',
      component: 'Card',
      props: { payload },
      'x-i18n': {
        en: {
          field: { title: 'Section', description: 'Details' },
          props: { title: 'Card', text: 'Text', description: 'Description' },
        },
      },
      children: [city],
    },
  ]
  const source = JSON.stringify(docs)
  const { schema, dependencies } = compileFormDocuments(docs, { locale: 'en' })
  const card = schema.properties.card
  expect(card).toMatchObject({
    title: 'Section',
    description: 'Details',
    'x-component-props': {
      title: 'Card',
      text: 'Text',
      description: 'Description',
      payload,
    },
  })
  expect(card.properties.city['x-component-props']).toMatchObject({
    placeholder: '',
    label: 'Label',
    help: 'Help',
    tooltip: '{{ $document.read("/city") }}',
  })
  expect(dependencies).toContainEqual(
    expect.objectContaining({ property: 'tooltip', path: ['city'] }),
  )
  expect(JSON.stringify(docs)).toBe(source)
})

test.each(['options', 'props.options'])(
  'translates %s recursively without changing values or exposing annotations',
  (slot) => {
    const docs = sample()
    const node = docs.ui.nodes[0]
    node.component = 'TreeSelect'
    const options = [
      {
        label: 'France',
        value: 'FR',
        'x-i18n': { en: { label: 'France (FR)' } },
        children: [
          {
            value: 'Paris',
            label: 'Paris',
            disabled: true,
            'x-i18n': { en: { label: 'Paris city' } },
          },
          { value: 'Lyon', label: 'Lyon' },
        ],
      },
    ]
    if (slot === 'options') node.options = options
    else node.props = { options }
    const source = JSON.stringify(docs)
    const city = compileFormDocuments(docs, { locale: 'en' }).schema.properties
      .city
    expect(
      slot === 'options' ? city.enum : city['x-component-props'].options,
    ).toEqual([
      {
        value: 'FR',
        label: 'France (FR)',
        children: [
          { value: 'Paris', label: 'Paris city', disabled: true },
          { value: 'Lyon', label: 'Lyon' },
        ],
      },
    ])
    expect(JSON.stringify(docs)).toBe(source)
  },
)

test('inherits labels by typed const and preserves explicit source labels', () => {
  const docs = sample()
  const node = docs.ui.nodes[0]
  node.component = 'Select'
  docs.dataSchema.properties.city = {
    oneOf: [
      { const: 0, title: 'Zéro', 'x-i18n': { en: { title: 'Zero' } } },
      { const: '0', title: 'Code', 'x-i18n': { en: { title: 'Code zero' } } },
    ],
  }
  node.options = [
    { value: '0' },
    { value: 0, label: 'Aucun', 'x-i18n': { es: { label: 'Ninguno' } } },
  ]
  docs.ui.i18n = { defaultLocale: 'fr', locales: ['fr', 'es', 'en'] }
  const choices = (locale: string) =>
    compileFormDocuments(docs, { locale }).schema.properties.city.enum
  expect(choices('en')).toEqual([
    { value: '0', label: 'Code zero' },
    { value: 0, label: 'Zero' },
  ])
  expect(choices('es')[1]).toEqual({ value: 0, label: 'Ninguno' })
  expect(choices('fr')[1]).toEqual({ value: 0, label: 'Aucun' })
})

test('projects grouped column titles through mapped row bindings before component compilation', () => {
  const docs = sample()
  docs.dataSchema.properties.rows = {
    type: 'array',
    items: {
      type: 'object',
      properties: { place: docs.dataSchema.properties.city },
    },
  }
  docs.ui.nodes = [
    {
      id: 'table',
      key: 'table',
      component: 'Grid',
      kind: 'void',
      bindings: {
        rows: { path: '/rows', columnPaths: { destination: '/place' } },
      },
      props: {
        columns: [
          {
            title: 'Voyage',
            'x-i18n': { en: { title: 'Trip' } },
            children: [
              { key: 'destination', 'x-i18n': { es: { title: 'Destino' } } },
            ],
          },
        ],
      },
    },
  ]
  const contracts = createDocumentContractRegistry([
    {
      name: 'grid',
      components: {
        Grid: {
          kind: 'void',
          bindings: {
            rows: {
              rows: { columns: [{ column: 'destination', types: ['string'] }] },
            },
          },
          compileProps(props) {
            return { ...props, headers: props.columns }
          },
        },
      },
    },
  ])
  const { schema } = compileFormDocuments(docs, { locale: 'en', contracts })
  expect(schema.properties.table['x-component-props'].headers).toEqual([
    { title: 'Trip', children: [{ key: 'destination', title: 'City' }] },
  ])
})

test('keeps locale changes local and transactional without replacing a conflicted draft', () => {
  const docs = sample()
  const first = createFormDocument(docs, { locale: 'en-GB' })
  const second = createFormDocument(docs)
  try {
    expect(first.locale).toBe('en')
    expect(second.locale).toBe('fr')
    first.form.setValuesIn('city', 'Oslo')
    first.replaceData({ city: 'Lyon' })
    const revision = first.revision
    first.setLocale()
    expect(first.schema.properties.city.title).toBe('Ville')
    expect(() => first.setLocale('bad_locale')).toThrow()
    expect(first.locale).toBe('fr')
    first.setLocale('en')
    expect(first.schema.properties.city.title).toBe('Town')
    expect(second.schema.properties.city.title).toBe('Ville')
    expect(first.revision).toBe(revision)
    expect(first.conflicts).toEqual(['/city'])
    expect(first.form.getValuesIn('city')).toBe('Oslo')
    expect(first.exportDocuments().ui).toEqual(docs.ui)
  } finally {
    first.dispose()
    second.dispose()
  }
})

test('splits source annotations through the tree, variant rename and JSON export', () => {
  const config = { defaultLocale: 'fr', locales: ['fr', 'en'] }
  const tree = transformToTreeNode({
    form: { i18n: config },
    schema: {
      type: 'object',
      'x-i18n': { en: { title: 'Travel' } },
      properties: {
        city: {
          type: 'string',
          'x-component': 'Input',
          'x-designable-id': 'city',
          'x-i18n': {
            en: {
              title: 'City',
              description: 'Postal address',
              field: { title: 'Town' },
              props: { placeholder: 'Your town' },
            },
          },
        },
      },
    },
  })
  const docs = transformToFormDocuments(tree, { city: 'Paris' })
  expect(docs.ui.i18n).toEqual(config)
  expect(docs.dataSchema['x-i18n']).toEqual({ en: { title: 'Travel' } })
  expect(docs.ui.nodes[0]['x-i18n']).toEqual(sample().ui.nodes[0]['x-i18n'])
  const project = createFormDocumentVariant(
    createFormDocumentProject(docs),
    'uk',
  )
  const renamed = renameFormDocumentProperty(
    project,
    'uk',
    { path: ['city'], key: 'town' },
    { locale: 'en' },
  ).project
  const result = parseFormDocuments(
    stringifyFormDocuments(
      exportFormDocumentVariant(renamed, 'uk', { locale: 'en' }),
    ),
  )
  expect(result.ui.nodes[0]).toMatchObject({
    bind: '/town',
    'x-i18n': docs.ui.nodes[0]['x-i18n'],
  })
  expect(result.dataSchema.properties.town).toEqual(
    docs.dataSchema.properties.city,
  )
  expect(result.data).toEqual({ town: 'Paris' })
  expect(
    compileFormDocuments(result, { locale: 'en' }).schema.properties.town,
  ).toMatchObject({ title: 'Town', description: 'Postal address' })
  expect(project.base).toEqual(docs)
})

test('reconciles translated options by value across a canvas reorder', () => {
  const docs = sample()
  const node = docs.ui.nodes[0]
  node.component = 'Select'
  node.options = [
    {
      value: 'Paris',
      label: 'Paris',
      'x-i18n': { en: { label: 'Paris city' } },
    },
    { value: 'Lyon', label: 'Lyon' },
  ]
  const project = createFormDocumentVariant(
    createFormDocumentProject(docs),
    'second',
  )
  const canvas = sample()
  delete canvas.ui.i18n
  delete canvas.ui.nodes[0]['x-i18n']
  delete canvas.dataSchema.properties.city['x-i18n']
  canvas.ui.nodes[0].component = 'Select'
  canvas.ui.nodes[0].options = [
    { value: 'Lyon', label: 'Lyon' },
    { value: 'Paris', label: 'Paris' },
  ]
  const result = prepareFormDocumentReconciliation(project, canvas).resolve()
  expect(result.diagnostics).toEqual([])
  const exported = exportFormDocumentVariant(result.project, 'second')
  expect(exported.ui.i18n).toEqual(docs.ui.i18n)
  expect(exported.ui.nodes[0]['x-i18n']).toEqual(node['x-i18n'])
  expect(exported.ui.nodes[0].options).toEqual([...node.options].reverse())
  expect(canvas.ui.i18n).toBeUndefined()
})
