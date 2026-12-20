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

const library = (path: string) => ({
  version: 1,
  actions: [
    {
      id: 'amount',
      name: 'Save',
      steps: [
        {
          id: 'patch',
          type: 'form.patch',
          values: { [path]: { kind: 'ref', scope: 'field', path } },
        },
      ],
    },
  ],
})
const actions = (field: string) => ({
  version: 1,
  events: {
    click: [
      {
        type: 'sequence',
        id: 'group',
        steps: [
          { id: 'check', type: 'field.validate', field },
          { id: 'trigger', type: 'reaction.run', field, reaction: 'amount' },
          { id: 'run', type: 'action.call', action: 'amount' },
          {
            id: 'send',
            type: 'host.emit',
            event: 'amount',
            input: {
              amount: { kind: 'ref', scope: 'field', path: field },
              other: { kind: 'ref', scope: 'context', path: 'amount' },
              text: { kind: 'literal', value: 'amount' },
            },
          },
        ],
      },
    ],
  },
})
function field(name: string, props: Record<string, unknown> = {}) {
  return {
    componentName: 'Field',
    id: name,
    props: { type: 'string', name, ...props },
  }
}
const form = () =>
  new TreeNode({
    componentName: 'Form',
    id: 'form',
    props: { 'x-action-library': library('amount') },
    children: [
      field('amount'),
      field('note', { 'x-actions': actions('amount') }),
    ],
  })
test('stages the catalog and all local writes before mutating any owner', () => {
  const tree = form()
  tree.children[0].setProps({ name: 'cost' })
  expect(tree.props['x-action-library']).toEqual(library('cost'))
  expect(tree.children[1].props['x-actions']).toEqual(actions('cost'))
  tree.children[1].setProps({ 'x-actions': actions('missing') })
  const before = tree.serialize()
  expect(() => tree.children[0].setProps({ name: 'missing' })).toThrow(
    expect.objectContaining({
      issues: [expect.objectContaining({ code: 'ambiguous_action_path' })],
    }),
  )
  expect(tree.serialize()).toEqual(before)
})
test('relocates indexed targets and row expressions', () => {
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      {
        ...field('lines', { type: 'array' }),
        children: [
          {
            ...field('item', { type: 'object' }),
            children: [
              field('amount'),
              field('note', {
                'x-actions': {
                  version: 1,
                  events: {
                    click: [
                      {
                        id: 'take',
                        type: 'field.setValue',
                        field: 'lines.3.amount',
                        value: { kind: 'ref', scope: 'row', path: 'amount' },
                      },
                    ],
                  },
                },
              }),
            ],
          },
        ],
      },
    ],
  })
  const [amount, note] = tree.children[0].children[0].children
  amount.setProps({ name: 'net' })
  expect(note.props['x-actions'].events.click[0]).toMatchObject({
    field: 'lines.3.net',
    value: { path: 'net' },
  })
})
test.each([true, false])(
  'round trips variant references and rejects broken calls (trusted=%s)',
  (trusted) => {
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
        form: { 'x-action-library': library('amount') },
        nodes: [
          {
            kind: 'field',
            key: 'note',
            id: 'note',
            bind: '/note',
            component: 'Input',
            field: { 'x-actions': actions('amount') },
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
    const text = stringifyDocumentProject(form().serialize(), {
      version: 1,
      selected: 'API',
      drafts: {},
      project: moved.project,
    })
    const archive = parseDocumentProject(text, { trusted })
    const result = exportFormDocumentVariant(archive.state.project!, 'API')
    expect(result.ui.form!['x-action-library']).toEqual(
      library('details.price'),
    )
    expect(result.ui.nodes[0].field!['x-actions']).toEqual(
      actions('details.price'),
    )
    expect(base.ui.form!['x-action-library']).toEqual(library('amount'))
    expect(archive.canvas.props!['x-action-library']).toEqual(library('amount'))
    expect(archive.canvas.children![1].props!['x-actions']).toEqual(
      actions('amount'),
    )
    const broken = JSON.parse(text)
    broken.canvas.props['x-action-library'].actions = []
    expect(() =>
      parseDocumentProject(JSON.stringify(broken), { trusted }),
    ).toThrow()
  },
)
test('updates page references only inside the nearest navigation container', () => {
  function flow(id: string) {
    return {
      ...field(id, { type: 'void', 'x-component': 'Stepper' }),
      children: [
        {
          ...field(id + 'page', {
            name: 'first',
            type: 'void',
            'x-component': 'StepperStep',
          }),
          children: [
            field(id + 'button', {
              type: 'void',
              'x-actions': {
                version: 1,
                events: {
                  click: [{ id: 'go', type: 'flow.goTo', step: 'first' }],
                },
              },
            }),
          ],
        },
      ],
    }
  }
  const tree = new TreeNode({
    componentName: 'Form',
    children: [flow('a'), flow('b')],
  })
  tree.children[0].children[0].setProps({ name: 'start' })
  expect(
    tree.children.map(
      (node) =>
        node.children[0].children[0].props['x-actions'].events.click[0].step,
    ),
  ).toEqual(['start', 'first'])
})
