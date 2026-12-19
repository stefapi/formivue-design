import {
  DataSchemaEditor,
  DataValuesEditor,
} from '@formivue-design/data-schema-editor'
import {
  createFormDocument,
  parseFormDocuments,
  stringifyFormDocuments,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import { DOMWrapper, mount } from '@vue/test-utils'
import { expect, test } from 'vitest'

type Schema = FormDocuments['dataSchema']

test('edits nested fields, array items and required names in the builder', async () => {
  const view = mount(DataSchemaEditor, {
    attachTo: document.body,
    props: {
      builder: true,
      modelValue: { type: 'object' },
      'onUpdate:modelValue': (value: Schema) =>
        view.setProps({ modelValue: value }),
    },
  })
  const button = (name: string) => view.get(`button[aria-label="${name}"]`)
  const rename = async (pointer: string, name: string) => {
    const field = view.get(`input[data-field-name="${pointer}"]`)
    await field.setValue(name)
    await field.trigger('blur')
  }
  const type = (pointer: string, name: string) =>
    view.get(`select[data-field-type="${pointer}"]`).setValue(name)
  try {
    await button('Add field').trigger('click')
    await rename('/properties/field', 'items')
    await type('/properties/items', 'array')
    await button('Array items · items').trigger('click')
    await type('/properties/items/items', 'object')
    await button('Add field · Array items').trigger('click')
    await view.get('input[aria-label="Required · field"]').setValue(true)
    await rename('/properties/items/items/properties/field', 'amount')
    await type('/properties/items/items/properties/amount', 'number')
    await button('Field settings · amount').trigger('click')
    const dialog = new DOMWrapper(document.body).get('[role="dialog"]')
    const required = dialog.get<HTMLInputElement>('input[type="checkbox"]')
    expect(required.element.checked).toBe(true)
    await required.setValue(false)
    expect(
      view.get<HTMLInputElement>('input[aria-label="Required · amount"]')
        .element.checked,
    ).toBe(false)
    await required.setValue(true)
    await dialog.get('[data-schema-keyword="minimum"]').setValue('1')
    await dialog
      .get('[role="tab"]:nth-child(2)')
      .trigger('keydown', { key: 'Enter' })
    await dialog.get('[data-schema-keyword="title"]').setValue('Amount')
    expect(dialog.find('[data-schema-keyword="minimum"]').exists()).toBe(false)
    await dialog
      .get('[role="tab"]:last-child')
      .trigger('keydown', { key: 'Enter' })
    expect(dialog.find('[data-schema-keyword="oneOf"]').exists()).toBe(false)
    await dialog.get('[data-advanced-rule="oneOf"]').trigger('click')
    expect(dialog.find('[data-schema-keyword="oneOf"]').exists()).toBe(true)
    await dialog
      .findAll('button')
      .find((button) => button.text() === 'Close settings')
      .trigger('click')

    const documents = portable(view.props('modelValue'))
    documents.data.items = [{ amount: 2 }]
    const session = createFormDocument(documents)
    expect(session.exportDocuments().dataSchema.properties.items).toEqual({
      type: 'array',
      items: {
        type: 'object',
        properties: { amount: { type: 'number', minimum: 1, title: 'Amount' } },
        required: ['amount'],
      },
    })
    session.dispose()
    await button('Delete · amount').trigger('click')
    expect(view.props('modelValue').properties.items).toEqual({
      type: 'array',
      items: { type: 'object' },
    })
    await view.findAll('[role=treeitem]')[1].trigger('click')
    await button('Delete · items').trigger('click')
    expect(view.props('modelValue')).toEqual({ type: 'object' })
  } finally {
    view.unmount()
  }
})

test('finds and edits advanced rules and returns to the rule after visiting a branch', async () => {
  const view = mount(DataSchemaEditor, {
    attachTo: document.body,
    props: {
      builder: true,
      locale: 'fr',
      modelValue: {
        type: 'object',
        additionalProperties: false,
        oneOf: [{ required: ['code'] }],
      },
      'onUpdate:modelValue': (value: Schema) =>
        view.setProps({ modelValue: value }),
    },
  })
  try {
    await view.get('button[aria-label="Réglages du schéma"]').trigger('click')
    const dialog = new DOMWrapper(document.body).get('[role="dialog"]')
    await dialog
      .get('[role="tab"]:last-child')
      .trigger('keydown', { key: 'Enter' })
    const rule = (keyword: string) =>
      dialog.get(`[data-advanced-rule="${keyword}"]`)
    const search = () => dialog.get('input[type="search"]')
    const back = () =>
      dialog
        .findAll('button')
        .find((button) => button.text() === '← Retour aux règles')!
        .trigger('click')

    expect(rule('additionalProperties').text()).toContain('Refuse tout')
    await search().setValue('proprietes supplementaires')
    await search().trigger('keydown', { key: 'Enter' })
    const behavior = dialog.get<HTMLSelectElement>(
      '[data-schema-keyword="additionalProperties"] select',
    )
    expect(behavior.element.value).toBe('false')
    await behavior.setValue('true')
    expect(view.props('modelValue').additionalProperties).toBe(true)
    await back()
    expect(rule('additionalProperties').text()).toContain('Accepte tout')

    await search().setValue('no-such-keyword')
    expect(dialog.get('[role="status"]').text()).toBe(
      'Aucune règle correspondante.',
    )
    await search().setValue('oneOf')
    await rule('oneOf').trigger('click')
    await dialog.get('[data-add-schema="oneOf"]').trigger('click')
    await dialog
      .get('[role="tab"]:nth-child(2)')
      .trigger('keydown', { key: 'Enter' })
    await dialog.get('[data-schema-keyword="title"]').setValue('Alternative')
    await dialog
      .findAll('button')
      .find((button) => button.text() === '← Champ précédent')!
      .trigger('click')
    const group = dialog.get('[data-schema-keyword="oneOf"]')
    expect(group.get('[data-open-schema="1"]').text()).toBe('Branche 2')
    expect(view.props('modelValue').oneOf).toEqual([
      { required: ['code'] },
      { title: 'Alternative' },
    ])
    await group.get('[data-remove-schema="Branche 2"]').trigger('click')
    expect(view.props('modelValue').oneOf).toEqual([{ required: ['code'] }])
  } finally {
    view.unmount()
  }
})

test('renaming a field retargets local pointers and preserves dependencies', async () => {
  const view = mount(DataSchemaEditor, {
    props: {
      builder: true,
      modelValue: {
        type: 'object',
        properties: {
          original: { type: 'string' },
          other: { $ref: '#/properties/original' },
          bound: { type: 'string' },
        },
        dependentRequired: { original: ['other'], other: ['original'] },
        dependentSchemas: { original: { $ref: '#/properties/original' } },
      },
      dependencies: [
        {
          componentId: 'input',
          property: 'value',
          path: ['bound'],
          types: ['string'] as const,
        },
      ],
      componentLabel: () => 'Customer name',
      'onUpdate:modelValue': (value: Schema) =>
        view.setProps({ modelValue: value }),
    },
  })
  try {
    const rows = view.findAll('[role=treeitem]')
    expect(rows[3].text()).toContain('Customer name')
    await rows[3].trigger('click')
    expect(view.get('.schema-builder-linked').text()).toContain('Linked')
    expect(
      view.find('input[data-field-name="/properties/bound"]').exists(),
    ).toBe(false)
    await rows[1].trigger('click')
    const input = view.get('input[data-field-name="/properties/original"]')
    await input.setValue('other')
    await input.trigger('blur')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    expect(view.get('.fv-structure-issue').text()).toContain('unique name')
    await input.setValue('a/b c')
    await input.trigger('blur')
    const schema = view.props('modelValue')
    expect(schema.properties.other).toEqual({ $ref: '#/properties/a~1b%20c' })
    expect(schema.dependentRequired).toEqual({
      'a/b c': ['other'],
      other: ['a/b c'],
    })
    expect(schema.dependentSchemas).toEqual({
      'a/b c': { $ref: '#/properties/a~1b%20c' },
    })
  } finally {
    view.unmount()
  }
})

test('inserts a typed example explicitly in test data', async () => {
  const view = mount(DataValuesEditor, {
    props: {
      modelValue: { sample: 'kept' },
      schema: {
        type: 'object',
        properties: { sample: { $ref: '#examples' } },
        $defs: { sample: { $anchor: 'examples', examples: [false, null] } },
      },
    },
  })
  try {
    await view.findAll('[role=treeitem]')[1].trigger('click')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await view.get('[aria-label="Use a schema example"]').setValue('0')
    expect(view.emitted('update:modelValue')).toEqual([[{ sample: false }]])
  } finally {
    view.unmount()
  }
})
const portable = (dataSchema: Schema) =>
  parseFormDocuments(
    stringifyFormDocuments({
      ui: { version: 1, nodes: [] },
      dataSchema,
      data: {},
    }),
  )

function editor(schema: Schema = {}) {
  const wrapper = mount(DataSchemaEditor, {
    props: {
      modelValue: schema,
      tree: true,
      'onUpdate:modelValue': (value: Schema) =>
        wrapper.setProps({ modelValue: value }),
    },
  })
  return {
    wrapper,
    schema: () => wrapper.props('modelValue'),
    node: (pointer: string) =>
      wrapper.get(`button[data-schema-node="${pointer}"]`).trigger('click'),
    button: (label: string) =>
      wrapper.findAll('button').find((button) => button.text() === label),
    roundTrip() {
      const draft = wrapper.props('modelValue')
      const documents = portable({
        type: 'object',
        properties: { sample: draft },
      })
      const session = createFormDocument(documents)
      expect(session.exportDocuments().dataSchema).toEqual(documents.dataSchema)
      session.dispose()
    },
  }
}

test.each([
  ['minimum', 1, 2],
  ['maximum', 10, 12],
  ['exclusiveMinimum', 1, 2],
  ['exclusiveMaximum', 10, 12],
  ['multipleOf', 1, 2],
  ['minLength', 1, 2],
  ['maxLength', 4, 6],
  ['minProperties', 1, 2],
  ['maxProperties', 3, 4],
  ['minItems', 1, 2],
  ['maxItems', 5, 6],
  ['minContains', 1, 2],
  ['maxContains', 5, 6],
  ['pattern', '^A', '^B'],
  ['format', 'uri', 'email'],
  ['title', 'Alpha', 'Beta'],
  ['description', 'Alpha', 'Beta'],
  ['contentEncoding', 'base64', 'base16'],
  ['contentMediaType', 'application/json', 'text/plain'],
  ['$comment', 'first', 'second'],
  ['$anchor', 'alpha', 'beta'],
  ['$dynamicAnchor', 'alpha', 'beta'],
] as const)(
  'adds, edits, round-trips and removes %s',
  async (key, first, second) => {
    const view = editor()
    try {
      const control = view.wrapper.get(`[data-schema-keyword="${key}"]`)
      for (const value of [first, second]) {
        await control.setValue(String(value))
        expect(view.schema()[key]).toBe(value)
      }
      view.roundTrip()
      await control.setValue('')
      expect(view.schema()).not.toHaveProperty(key)
    } finally {
      view.wrapper.unmount()
    }
  },
)

test.each(['readOnly', 'writeOnly', 'deprecated', 'uniqueItems'] as const)(
  'round-trips both values of %s and removes it',
  async (key) => {
    const view = editor()
    try {
      const control = view.wrapper.get(`[data-schema-keyword="${key}"]`)
      for (const value of [true, false]) {
        await control.setValue(String(value))
        expect(view.schema()[key]).toBe(value)
        view.roundTrip()
      }
      await control.setValue('')
      expect(view.schema()).not.toHaveProperty(key)
    } finally {
      view.wrapper.unmount()
    }
  },
)

test.each([
  ['items', ''],
  ['contains', ''],
  ['unevaluatedItems', ''],
  ['additionalProperties', ''],
  ['propertyNames', ''],
  ['unevaluatedProperties', ''],
  ['not', ''],
  ['if', ''],
  ['then', ''],
  ['else', ''],
  ['contentSchema', ''],
  ['allOf', '0'],
  ['anyOf', '0'],
  ['oneOf', '0'],
  ['prefixItems', '0'],
  ['properties', 'child'],
  ['patternProperties', '^child'],
  ['dependentSchemas', 'trigger'],
  ['$defs', 'child'],
])(
  'creates, replaces, navigates and removes the %s subschema',
  async (key, name) => {
    const view = editor()
    try {
      const group = () =>
        view.wrapper.get(`fieldset[data-schema-keyword="${key}"]`)
      const input = group().find('input')
      if (input.exists()) await input.setValue(name)
      await group().get(`[data-add-schema="${key}"]`).trigger('click')
      const form = () => view.wrapper.get('select[aria-label="Schema form"]')
      await form().setValue('true')
      await form().setValue('false')
      const value = name === '' ? view.schema()[key] : view.schema()[key][name]
      expect(value).toBe(false)
      view.roundTrip()
      await view.node('')
      await group().get('[data-remove-schema]').trigger('click')
      expect(view.schema()).not.toHaveProperty(key)
    } finally {
      view.wrapper.unmount()
    }
  },
)

test.each([
  [
    '$schema',
    'https://json-schema.org/draft/2020-12/schema',
    'https://json-schema.org/draft/2020-12/schema#',
  ],
  ['$id', 'https://example.test/first', 'https://example.test/second'],
  ['$ref', '#/$defs/first', '#/$defs/second'],
  ['$dynamicRef', '#first', '#second'],
])('round-trips %s and its selected resource', async (key, first, second) => {
  const view = editor({
    type: 'object',
    $defs: {
      first: { $dynamicAnchor: 'first', type: 'object' },
      second: { $dynamicAnchor: 'second', type: 'object' },
    },
  })
  try {
    const control = view.wrapper.get(`[data-schema-keyword="${key}"]`)
    await control.setValue(first)
    expect(view.schema()[key]).toBe(first)
    await control.setValue(second)
    const session = createFormDocument(portable(view.schema()))
    expect(session.exportDocuments().dataSchema[key]).toBe(second)
    session.dispose()
    if (key === '$ref' || key === '$dynamicRef') {
      await view
        .button(key === '$ref' ? 'Open reference' : 'Open dynamic reference')
        .trigger('click')
      expect(
        view.wrapper
          .get('[data-schema-node="/$defs/second"]')
          .attributes('aria-current'),
      ).toBe('true')
      await view.node('')
    }
    await control.setValue('')
    expect(view.schema()).not.toHaveProperty(key)
  } finally {
    view.wrapper.unmount()
  }
})

test('round-trips required dependencies and vocabulary declarations', async () => {
  const view = editor({ type: 'object' })
  try {
    for (const key of ['required', 'dependentRequired', '$vocabulary']) {
      const section = () => view.wrapper.get(`[data-schema-keyword="${key}"]`)
      await section()
        .get('input')
        .setValue(
          key === '$vocabulary'
            ? 'https://json-schema.org/draft/2020-12/vocab/core'
            : 'test',
        )
      await section().get(`[data-add-schema="${key}"]`).trigger('click')
      if (key === 'dependentRequired') {
        await section().get('[aria-label="Name"]').setValue('other')
        await section()
          .get('[data-add-schema="dependentRequired/test"]')
          .trigger('click')
        expect(view.schema().dependentRequired).toEqual({ test: ['other'] })
      }
      if (key === '$vocabulary')
        await section().get('input[type="checkbox"]').setValue(false)

      const documents = portable(view.schema())
      if (key === 'required') documents.data.test = true
      const session = createFormDocument(documents)
      session.dispose()
      await section().get('[data-remove-schema]').trigger('click')
      expect(view.schema()).not.toHaveProperty(key)
    }
  } finally {
    view.wrapper.unmount()
  }
})

test('round-trips multi-types and typed enum, const, default and examples', async () => {
  const view = editor()
  try {
    const label = (name: string) =>
      view.wrapper
        .findAll('label')
        .find((field) => field.text() === name)
        .get('input')
    await label('String').setValue(true)
    await label('Null').setValue(true)
    expect(view.schema().type).toEqual(['string', 'null'])
    await label('Null').setValue(false)
    await label('String').setValue(false)
    for (const [key, add, value, remove] of [
      ['enum', 'Add allowed value', 'Allowed values 1', 'Remove value'],
      ['const', 'Set value', 'Constant', 'Clear value'],
      ['default', 'Set value', 'Default value', 'Clear value'],
      ['examples', 'Add example', 'Examples 1', 'Remove value'],
    ]) {
      const choices = view.wrapper
        .findAll('button')
        .filter((button) => button.text() === add)
      await choices[key === 'default' ? 1 : 0].trigger('click')
      await view.wrapper
        .get(`select[aria-label="${value} · Type"]`)
        .setValue('number')
      await view.wrapper.get(`input[aria-label="${value}"]`).setValue('3')
      expect(view.schema()[key]).toEqual(
        key === 'enum' || key === 'examples' ? [3] : 3,
      )
      view.roundTrip()
      await view.button(remove).trigger('click')
      expect(view.schema()).not.toHaveProperty(key)
    }
  } finally {
    view.wrapper.unmount()
  }
})

test('creates a shared definition from a filtered tree and keeps its selection across source edits', async () => {
  const view = mount(DataSchemaEditor, {
    attachTo: document.body,
    props: {
      builder: true,
      searchable: true,
      modelValue: { type: 'object', properties: { title: { type: 'string' } } },
      'onUpdate:modelValue': (value: Schema) =>
        view.setProps({ modelValue: value }),
    },
  })
  try {
    await view.get('.fv-structure-search input').setValue('nothing matches')
    await view.get('button[aria-label="Add definition"]').trigger('click')
    const name = view.get<HTMLInputElement>(
      '[data-field-name="/$defs/definition"]',
    )
    expect(document.activeElement).toBe(name.element)
    expect(
      view.get<HTMLInputElement>('.fv-structure-search input').element.value,
    ).toBe('')
    await name.setValue('contact')
    await name.trigger('blur')
    await view
      .get('input[aria-label="Description · contact"]')
      .setValue('Postal address')
    expect(view.props('modelValue').$defs.contact).toEqual({
      type: 'object',
      description: 'Postal address',
    })
    await view.setProps({
      modelValue: {
        type: 'object',
        $defs: {
          contact: {
            type: ['object', 'null'],
            title: 'Contact',
            additionalProperties: false,
          },
        },
      },
    })
    expect(view.get('[role=treeitem][aria-selected=true]').text()).toContain(
      'contact',
    )
    expect(
      view.get<HTMLSelectElement>('[data-field-type="/$defs/contact"]').element
        .value,
    ).toBe('union')
    await view.get('button[aria-label="Add field · contact"]').trigger('click')
    expect(view.props('modelValue').$defs.contact).toEqual({
      type: ['object', 'null'],
      title: 'Contact',
      additionalProperties: false,
      properties: { field: { type: 'string' } },
    })
  } finally {
    view.unmount()
  }
})

test('creates only the selected missing JSON key and restores its example after removal', async () => {
  const view = mount(DataValuesEditor, {
    props: {
      modelValue: { other: 0, empty: '', flag: false },
      schema: {
        type: 'object',
        properties: {
          'a/b~': { $ref: '#sample' },
          other: {},
          missing: { type: 'object', properties: { nested: {} } },
        },
        $defs: { s: { $anchor: 'sample', examples: [null, false] } },
      },
      'onUpdate:modelValue': (value) => view.setProps({ modelValue: value }),
    },
  })
  const rows = () => view.findAll('[role=treeitem]')
  const area = () => view.get<HTMLTextAreaElement>('textarea')
  const click = async (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  try {
    expect(rows()).toHaveLength(6)
    await area().setValue('[]')
    await click('Set test value')
    expect(area().attributes('aria-invalid')).toBe('true')
    await rows()
      .find((r) => r.text().includes('a/b~'))!
      .trigger('click')
    expect(area().element.value).toBe('')
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await view.get('[aria-label="Use a schema example"]').setValue('0')
    expect(view.props('modelValue')).toEqual({
      other: 0,
      empty: '',
      flag: false,
      'a/b~': null,
    })
    expect(area().element.value).toBe('null')
    await area().setValue('{')
    await click('Set test value')
    expect(area().attributes('aria-invalid')).toBe('true')
    expect(view.emitted('update:modelValue')).toHaveLength(1)
    await area().setValue('false')
    await click('Set test value')
    expect(view.props('modelValue')['a/b~']).toBe(false)
    await click('Remove value')
    expect(view.props('modelValue')).toEqual({
      other: 0,
      empty: '',
      flag: false,
    })
    expect(
      rows().some(
        (r) => r.text().includes('a/b~') && r.text().includes('Absent'),
      ),
    ).toBe(true)
  } finally {
    view.unmount()
  }
})

test('keeps test values with their array row and resolves examples at the new tuple index', async () => {
  const view = mount(DataValuesEditor, {
    props: {
      modelValue: { rows: [{ id: 1 }, { id: 2 }] },
      schema: {
        type: 'object',
        properties: {
          rows: {
            type: 'array',
            prefixItems: [{ examples: [1] }, { examples: [2] }],
          },
        },
      },
      'onUpdate:modelValue': (value) => view.setProps({ modelValue: value }),
    },
  })
  try {
    const rows = () => view.findAll('[role=treeitem]')
    await rows()[1].trigger('keydown', { key: 'ArrowRight' })
    const first = rows().find((r) => r.text().includes('[0]'))!
    await first.trigger('click')
    await first.trigger('keydown', { key: 'ArrowDown', altKey: true })
    expect(view.props('modelValue')).toEqual({ rows: [{ id: 2 }, { id: 1 }] })
    expect(view.get('[aria-label="Use a schema example"]').text()).toContain(
      '2',
    )
    await view.get('[aria-label="Use a schema example"]').setValue('0')
    expect(view.props('modelValue')).toEqual({ rows: [{ id: 2 }, 2] })
  } finally {
    view.unmount()
  }
})
