import { expect, test } from 'vitest'
import { TreeNode } from '@formivue-design/core'
import {
  parseDocumentProject,
  stringifyDocumentProject,
} from '@formivue-design/data-model'
import {
  createFormDocumentProject,
  createFormDocumentVariant,
  renameFormDocumentProperty,
  moveFormDocumentProperty,
  exportFormDocumentVariant,
  type FormDocuments,
} from '@formivue-design/formivue-transformer'

const key = 'x-declarative-reactions'
const ref = (path: string, scope = 'field') => ({ kind: 'ref', path, scope })
const doc = (path: string) => ({
  version: 1,
  entries: [
    {
      target: ref(path),
      reaction: {
        dependencies: [
          { name: 'amount', source: ref(path) },
          { name: 'ctx', source: ref('amount', 'context') },
          { name: 'step', source: ref('review.value.amount', 'steps') },
        ],
        fulfill: [{ property: 'value', value: ref('amount', 'dependency') }],
        when: {
          kind: 'binary',
          op: 'eq',
          left: ref(path),
          right: { kind: 'literal', value: 'amount' },
        },
        otherwise: [{ property: 'value', value: ref(path) }],
      },
    },
  ],
})
const field = (
  name: string,
  document?: unknown,
  children: ReturnType<typeof leaf>[] = [],
  type = 'string',
) => ({
  ...leaf(name),
  props: { name, type, ...(document ? { [key]: document } : {}) },
  children,
})
function leaf(name: string) {
  return { id: name, componentName: 'Field' }
}
const form = (...children: ReturnType<typeof field>[]) =>
  new TreeNode({ componentName: 'Form', id: 'form', props: {}, children })
const ambiguous = expect.objectContaining({
  issues: [expect.objectContaining({ code: 'ambiguous_reaction_path' })],
})

test('renames typed references across nested rows, fixed indices and projections', () => {
  const inner = doc('orders.2.lines.0.amount')
  inner.entries[0].target = ref('amount', 'row')
  inner.entries[0].reaction.dependencies[0].source = ref('^.amount', 'row')
  const sum = {
    version: 1,
    entries: [
      {
        reaction: {
          dependencies: [],
          fulfill: [
            {
              property: 'value',
              value: {
                kind: 'aggregate',
                op: 'sum',
                source: ref('orders.*.lines.*.amount'),
              },
            },
          ],
        },
      },
    ],
  }
  const lines = field(
    'lines',
    undefined,
    [
      field(
        'line',
        undefined,
        [field('amount'), field('note', inner)],
        'object',
      ),
    ],
    'array',
  )
  const tree = form(
    field(
      'orders',
      undefined,
      [
        field(
          'order',
          undefined,
          [{ ...field('amount'), id: 'outer' }, lines],
          'object',
        ),
      ],
      'array',
    ),
    field('total', sum),
  )
  const [outer, array] = tree.children[0].children[0].children
  const [amount, note] = array.children[0].children
  amount.setProps({ name: 'price' })
  outer.setProps({ name: 'budget' })
  array.setProps({ name: 'items' })
  const expected = doc('orders.2.items.0.price')
  expected.entries[0].target = ref('price', 'row')
  expected.entries[0].reaction.dependencies[0].source = ref('^.budget', 'row')
  expect(note.props[key]).toEqual(expected)
  expect(
    tree.children[1].props[key].entries[0].reaction.fulfill[0].value.source
      .path,
  ).toBe('orders.*.items.*.price')
})

test('refuses collisions, captures and unsafe segments without a partial canvas edit', () => {
  for (const name of ['existing', 'missing', 'a.b', 'constructor']) {
    const tree = form(
      field('amount'),
      field('existing'),
      field('note', doc('amount')),
      field('other', doc('missing')),
    )
    const original = JSON.stringify(tree.serialize())
    expect(() => tree.children[0].setProps({ name, title: 'changed' })).toThrow(
      ambiguous,
    )
    expect(JSON.stringify(tree.serialize())).toBe(original)
  }
  const tree = form(
    field('amount'),
    { ...field('amount'), id: 'duplicate' },
    field('note', doc('amount')),
  )
  tree.children[0].props.name = 'price'
  expect(() => tree.children[0].notifyFieldRename('amount')).toThrow(ambiguous)
  expect(tree.children[0].props.name).toBe('amount')
})

test('replays rename and move through an archive, with layout addresses and immutable base', () => {
  const base: FormDocuments = {
    data: { amount: 1, note: '', details: {} },
    dataSchema: {
      type: 'object',
      properties: {
        amount: { type: 'number' },
        note: { type: 'string' },
        details: { type: 'object', properties: {} },
      },
    },
    ui: {
      version: 1,
      nodes: [
        {
          kind: 'void',
          key: 'layout',
          id: 'layout',
          component: 'FormLayout',
          children: [
            {
              kind: 'field',
              key: 'amount',
              id: 'amount',
              bind: '/amount',
              component: 'NumberPicker',
            },
            {
              kind: 'field',
              key: 'note',
              id: 'note',
              bind: '/note',
              component: 'Input',
              field: { [key]: doc('layout.amount') },
            },
          ],
        },
      ],
    },
  }
  const project = createFormDocumentVariant(
    createFormDocumentProject(base),
    'API',
  )
  const renamed = renameFormDocumentProperty(project, 'API', {
    path: ['amount'],
    key: 'cost',
  })
  expect(renamed.impact.componentIds).toContain('note')
  const moved = moveFormDocumentProperty(renamed.project, 'API', {
    path: ['cost'],
    to: ['details', 'price'],
  })
  const archive = parseDocumentProject(
    stringifyDocumentProject(
      form(field('amount'), field('note', doc('amount'))).serialize(),
      { version: 1, selected: 'API', drafts: {}, project: moved.project },
    ),
  )
  const result = exportFormDocumentVariant(archive.state.project!, 'API')
  expect(result.ui.nodes[0].children![1].field![key]).toEqual(
    doc('layout.details.price'),
  )
  expect(base.ui.nodes[0].children![1].field![key]).toEqual(
    doc('layout.amount'),
  )
  expect(archive.canvas.children![1].props![key]).toEqual(doc('amount'))
})

test('maps data-only columns and refuses captures or opaque scripts before committing a variant', () => {
  function projectFor(field: Record<string, ReturnType<typeof doc> | string>) {
    return createFormDocumentVariant(
      createFormDocumentProject(
        {
          data: { amount: 1, note: '' },
          dataSchema: {
            type: 'object',
            properties: {
              amount: { type: 'number' },
              note: { type: 'string' },
            },
          },
          ui: {
            version: 1,
            nodes: [
              {
                kind: 'field',
                key: 'note',
                id: 'note',
                bind: '/note',
                component: 'Input',
                field,
              },
            ],
          },
        },
        { trusted: true },
      ),
      'API',
    )
  }
  const rename = (project: ReturnType<typeof projectFor>) =>
    renameFormDocumentProperty(
      project,
      'API',
      { path: ['amount'], key: 'cost' },
      { trusted: true },
    )
  const result = rename(projectFor({ [key]: doc('amount') }))
  expect(
    exportFormDocumentVariant(result.project, 'API').ui.nodes[0].field![key],
  ).toEqual(doc('cost'))
  const conflicting = projectFor({ [key]: doc('cost') })
  const initial = JSON.stringify(conflicting)
  expect(() => rename(conflicting)).toThrow(ambiguous)
  expect(JSON.stringify(conflicting)).toBe(initial)
  const script = projectFor({
    'x-reactions': '{{ $form.getValuesIn(["amount"]) }}',
  })
  expect(() => rename(script)).toThrow(
    expect.objectContaining({
      issues: [expect.objectContaining({ code: 'unresolved_ui_expression' })],
    }),
  )
})
