import {
  compileFormDocuments,
  createFormDocument,
  parseFormDocuments,
  stringifyFormDocuments,
  transformToTreeNode,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'
import { expect, test } from 'vitest'

const plain = (): FormDocuments => ({
  ui: {
    version: 1,
    nodes: [
      {
        id: 'sample',
        key: 'sample',
        kind: 'field',
        component: 'Input',
        bind: '/sample',
      },
    ],
  },
  dataSchema: { type: 'object', properties: { sample: { type: 'string' } } },
  data: { sample: '{{ a literal value }}' },
})

const restricted = expect.objectContaining({
  issues: [expect.objectContaining({ code: 'untrusted_rendering' })],
})

test('requires a caller to explicitly trust JavaScript reactions', () => {
  const documents = plain()
  const reactions = [{ fulfill: { run: 'void 0' } }]
  documents.ui.nodes[0].field = { 'x-reactions': reactions }
  const files = stringifyFormDocuments(documents)
  expect(() => parseFormDocuments(files)).toThrow(restricted)
  expect(() => createFormDocument(documents)).toThrow(restricted)
  const session = createFormDocument(
    parseFormDocuments(files, { trusted: true }),
    { trusted: true },
  )
  try {
    expect(session.schema.properties.sample['x-reactions']).toEqual(reactions)
    expect(session.exportData()).toEqual(documents.data)
  } finally {
    session.dispose()
  }
  expect(() => createFormDocument(documents)).toThrow(restricted)
})

test('keeps declarative bindings and data strings', () => {
  const documents = plain()
  documents.ui.nodes[0].bindings = {
    placeholder: { path: '/sample', types: ['string'] },
  }
  const session = createFormDocument(
    parseFormDocuments(stringifyFormDocuments(documents)),
  )
  try {
    expect(
      session.schema.properties.sample['x-component-props'].placeholder,
    ).toContain('$document.read')
    expect(session.scope.$document.read('/sample')).toBe(documents.data.sample)
  } finally {
    session.dispose()
  }
})

test('filters layout attributes and form submission props in restricted documents', () => {
  const documents = plain()
  const presentation = {
    class: 'account-form',
    style: { marginTop: '1rem' },
    'aria-label': 'Account',
    'data-section': 'account',
  }
  const submission = { action: 'https://example.test/submit', target: '_blank' }
  documents.ui.form = {
    ...presentation,
    ...submission,
    layout: 'horizontal',
    tag: 'section',
  }
  documents.ui.nodes = [
    {
      id: 'layout',
      key: 'layout',
      kind: 'void',
      component: 'FormLayout',
      props: { ...presentation, ...submission, labelWidth: 120 },
      children: documents.ui.nodes,
    },
  ]
  const account = documents.ui.nodes[0].children[0]
  account.field = {
    'x-decorator': 'FormItem',
    'x-decorator-props': { label: 'Account', formTarget: '_blank' },
  }
  const imported = parseFormDocuments(stringifyFormDocuments(documents))
  const { form, schema } = compileFormDocuments(imported)
  expect(form).toEqual({
    ...presentation,
    layout: 'horizontal',
    tag: 'section',
  })
  const layout = schema.properties.layout
  expect(layout['x-component-props']).toEqual({
    ...presentation,
    labelWidth: 120,
  })
  expect(layout.properties.sample['x-decorator-props']).toEqual({
    label: 'Account',
  })
  expect(imported.ui).toEqual(documents.ui)
  expect(compileFormDocuments(imported, { trusted: true }).form).toEqual(
    documents.ui.form,
  )
})

test('filters attributes on the legacy canvas and native tags', () => {
  const form = {
    id: 'legacy-form',
    method: 'post',
    action: 'https://example.test/submit',
  }
  const props = { title: 'Details', 'data-section': 'details', ping: '/ping' }
  const exported = {
    form,
    schema: {
      properties: {
        detail: {
          'x-component': 'span',
          'x-component-props': props,
        },
      },
    },
  }
  const tree = transformToTreeNode(exported, {
    designableFormName: 'CustomForm',
  })
  expect(tree.props).toEqual({ id: 'legacy-form' })
  expect(tree.children[0].props['x-component-props']).toEqual({
    title: 'Details',
    'data-section': 'details',
  })
  const trusted = transformToTreeNode(exported, { trusted: true })
  expect(trusted.props).toEqual(form)
  expect(trusted.children[0].props['x-component-props']).toEqual(props)
})

test.each([
  { props: { placeholder: '{{ 1 + 1 }}' } },
  { props: { innerHTML: '<b>example</b>' } },
  { props: { onChange: 'callback' } },
  { field: { 'x-linkages': [] } },
  { field: { 'x-content': { template: '<b>example</b>' } } },
  { bindings: { innerHTML: { path: '/sample', types: ['string'] } } },
])('rejects executable rendering settings in the compiler (%j)', (metadata) => {
  const documents = plain()
  Object.assign(documents.ui.nodes[0], metadata)
  expect(() => compileFormDocuments(documents)).toThrow(restricted)
})

test('applies the same trust policy to the legacy schema import', () => {
  const serialized = {
    schema: {
      properties: {
        sample: {
          type: 'string',
          'x-reactions': [{ fulfill: { run: 'void 0' } }],
        },
      },
    },
  }
  expect(() => transformToTreeNode(serialized)).toThrow(restricted)
  expect(
    transformToTreeNode(serialized, { trusted: true }).children[0].props[
      'x-reactions'
    ],
  ).toEqual(serialized.schema.properties.sample['x-reactions'])
})

test('restricted imports preserve versioned declarative data and reject executable fragments', () => {
  const documents = plain()
  const reaction = {
    dependencies: [],
    fulfill: [
      { property: 'visible', value: { kind: 'literal', value: false } },
    ],
  }
  const value = { version: 1, entries: [{ reaction }] }
  const field = { 'x-declarative-reactions': value }
  documents.ui.nodes[0].field = field
  const files = stringifyFormDocuments(documents)
  const session = createFormDocument(parseFormDocuments(files))
  expect(session.schema.properties.sample['x-declarative-reactions']).toEqual(
    value,
  )
  for (const invalid of [
    { ...value, version: 99 },
    { ...value, run: 'code' },
    {
      version: 1,
      entries: [{ reaction: { ...reaction, when: '{{ code }}' } }],
    },
  ]) {
    documents.ui.nodes[0].field = { 'x-declarative-reactions': invalid }
    expect(() => parseFormDocuments(stringifyFormDocuments(documents))).toThrow(
      restricted,
    )
    expect(() =>
      transformToTreeNode({
        schema: {
          type: 'object',
          properties: {
            sample: {
              type: 'string',
              'x-declarative-reactions': invalid as any,
            },
          },
        },
      }),
    ).toThrow(restricted)
  }
})

test.each([false, true])(
  'checks x-actions in UI documents (trusted=%s)',
  (trusted) => {
    const documents = plain()
    const actions = {
      version: 1,
      events: {
        change: [{ id: 'inform', type: 'host.emit', event: 'travel.changed' }],
      },
    }
    documents.ui.nodes[0].field = { 'x-actions': actions }
    const parsed = parseFormDocuments(stringifyFormDocuments(documents), {
      trusted,
    })
    const session = createFormDocument(parsed, { trusted })
    try {
      expect(session.schema.properties.sample['x-actions']).toEqual(actions)
      expect(session.exportData()).toEqual(documents.data)
    } finally {
      session.dispose()
    }
    actions.events.change[0].type = 'host.eval'
    expect(() =>
      parseFormDocuments(stringifyFormDocuments(documents), { trusted }),
    ).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({
            code: 'invalid_actions',
            path: '/ui/nodes/0/field/x-actions/events/change/0/type',
          }),
        ],
      }),
    )
  },
)

test.each([false, true])(
  'preserves a validated global library without projecting it into data (trusted=%s)',
  (trusted) => {
    const docs = plain()
    const library = {
      version: 1,
      actions: [
        {
          id: 'review',
          name: 'Review',
          steps: [{ id: 'a', type: 'form.validate' }],
        },
      ],
    }
    docs.ui.form = { 'x-action-library': library }
    const session = createFormDocument(
      parseFormDocuments(stringifyFormDocuments(docs), { trusted }),
      { trusted },
    )
    try {
      expect(session.formProps['x-action-library']).toEqual(library)
      expect(session.exportData()).toEqual(docs.data)
    } finally {
      session.dispose()
    }
    docs.ui.form = {
      'x-action-library': {
        version: 1,
        actions: [
          {
            id: 'loop',
            name: 'Loop',
            steps: [{ id: 'again', type: 'action.call', action: 'loop' }],
          },
        ],
      },
    }
    expect(() =>
      parseFormDocuments(stringifyFormDocuments(docs), { trusted }),
    ).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({
            code: 'invalid_actions',
            path: '/ui/form/x-action-library/actions/0/steps',
          }),
        ],
      }),
    )
  },
)

test.each([false, true])(
  'reserves action metadata for its correct owner and validates detached schema branches (trusted=%s)',
  (trusted) => {
    const actions = {
      version: 1,
      events: {
        click: [{ id: 'use', type: 'action.call', action: 'missing' }],
      },
    }
    const library = { version: 1, actions: [] }
    const invalid = expect.objectContaining({
      issues: [expect.objectContaining({ code: 'invalid_actions' })],
    })
    for (const key of ['items', 'additionalProperties', 'if']) {
      expect(() =>
        transformToTreeNode(
          { schema: { type: 'object', [key]: { 'x-actions': actions } } },
          { trusted },
        ),
      ).toThrow(invalid)
    }
    const docs = plain()
    docs.ui.nodes[0].props = { 'x-actions': actions }
    expect(() => compileFormDocuments(docs, { trusted })).toThrow(invalid)
    delete docs.ui.nodes[0].props
    docs.ui.nodes[0].field = { 'x-action-library': library }
    expect(() => compileFormDocuments(docs, { trusted })).toThrow(invalid)
    delete docs.ui.nodes[0].field
    docs.ui.form = { 'x-actions': actions }
    expect(() => compileFormDocuments(docs, { trusted })).toThrow(invalid)
  },
)
test('rejects oversized action text and executable metadata in restricted UI imports', () => {
  const docs = plain()
  for (const message of ['{{ run() }}', 'a'.repeat(1048576)]) {
    docs.ui.nodes[0].field = {
      'x-actions': {
        version: 1,
        events: { click: [{ id: 'tell', type: 'ui.notify', message }] },
      },
    }
    expect(() => parseFormDocuments(stringifyFormDocuments(docs))).toThrow()
  }
})
