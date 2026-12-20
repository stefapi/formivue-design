import { h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createDesigner, GlobalRegistry, TreeNode } from '@formivue-design/core'
import { Designer } from '@formivue-design/vue'
import { Button, Submit, Reset, Field } from '@formivue-design/formivue-vue'
import { SettingsForm } from '../index'
import { build, unpack, flowPages } from '../components/ActionSetter/model'

GlobalRegistry.registerDesignerBehaviors({ Button, Submit, Reset, Field })
GlobalRegistry.setDesignerLanguage('fr-FR')

function panel(action?: object) {
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { tree, selection } = engine.workbench.ensureWorkspace().operation
  const button = Button.Resource[0].node.children[0].serialize()
  if (action) button.props['x-actions'] = action
  tree.from({
    componentName: 'Form',
    children: [
      button,
      {
        componentName: 'Field',
        props: { type: 'void', name: 'layout' },
        children: [
          {
            componentName: 'Field',
            props: { type: 'object', name: 'customer' },
            children: [
              {
                componentName: 'Field',
                props: { type: 'integer', title: 'Âge', name: 'age' },
              },
              {
                componentName: 'Field',
                props: { type: 'string', title: 'Ville', name: 'city' },
              },
            ],
          },
          {
            componentName: 'Field',
            props: { type: 'array', name: 'lines' },
            children: [
              {
                componentName: 'Field',
                props: { type: 'string', name: 'article' },
              },
            ],
          },
        ],
      },
    ],
  })
  const node = tree.children[0]
  selection.select(node)
  const view = mount(Designer, {
    props: { engine },
    slots: { default: () => h(SettingsForm, { profile: 'business' }) },
  })
  const setting = (key: string) =>
    view.get('[data-action-setting="' + key + '"]')
  const dispose = () => {
    view.unmount()
    engine.unmount()
  }
  return { node, tree, view, setting, dispose }
}
test('edits a nested scalar in the business panel without committing partial drafts', async () => {
  const { node, view, setting, dispose } = panel({
    version: 1,
    policy: 'queue',
    events: { click: [{ type: 'form.submit', id: 'send' }] },
  })
  try {
    await flushPromises()
    expect(view.get('[data-settings-section="actions"]').text()).toContain(
      'Au clic, envoyer le formulaire.',
    )
    await setting('command').setValue('field.setValue')
    expect(setting('field').text()).toContain('Âge · customer.age')
    expect(setting('field').text()).not.toContain('article')
    await setting('field').setValue('customer.age')
    await setting('value').setValue('1.5')
    expect(view.get('[data-action-apply]').attributes('disabled')).toBeDefined()
    expect(node.props['x-actions'].events.click[0].type).toBe('form.submit')
    await setting('value').setValue('42')
    await view.get('[data-action-apply]').trigger('click')
    await flushPromises()
    expect(node.props['x-actions']).toEqual({
      version: 1,
      policy: 'queue',
      events: {
        click: [
          {
            type: 'field.setValue',
            field: 'customer.age',
            id: 'send',
            value: { kind: 'literal', value: 42 },
          },
        ],
      },
    })
    await setting('trigger').setValue('blur')
    expect(setting('command').findAll('option')).toHaveLength(2)
    await view.get('[data-action-apply]').trigger('click')
    expect(node.props['x-actions'].events).toEqual({
      blur: [{ id: 'send', type: 'field.validate', field: 'customer.age' }],
    })
  } finally {
    dispose()
  }
})
test('keeps complex sequences intact', async () => {
  const action = {
    version: 1,
    events: {
      click: [
        { type: 'form.validate', id: 'a' },
        { type: 'form.submit', id: 'b' },
      ],
    },
  }
  const { view, node, dispose } = panel(action)
  try {
    await flushPromises()
    expect(view.get('[data-action-readonly]').text()).toContain('lecture seule')
    expect(node.props['x-actions']).toEqual(action)
  } finally {
    dispose()
  }
})
test('does not silently retarget a deleted field', async () => {
  const { tree, node, view, setting, dispose } = panel()
  try {
    await flushPromises()
    await setting('command').setValue('hide')
    await setting('field').setValue('customer.city')
    tree.children[1].children[0].children[1].remove()
    await vi.waitFor(() =>
      expect(
        view.get('[data-action-apply]').attributes('disabled'),
      ).toBeDefined(),
    )
    expect(node.props['x-actions'].events.click[0].type).toBe('form.validate')
  } finally {
    dispose()
  }
})
test('field state shortcuts preserve their identifier and reject dynamic expressions', () => {
  const state = (value: object) => ({
    version: 1,
    events: {
      click: [
        {
          type: 'field.setState',
          field: 'city',
          id: 'show',
          state: { hidden: value },
        },
      ],
    },
  })
  const document = state({ kind: 'literal', value: false })
  const simple = unpack(document)
  expect(simple.draft.command).toBe('show')
  expect(
    build(simple, simple.draft, {
      path: 'city',
      type: 'string',
      label: 'City',
    }),
  ).toEqual(document)
  expect(
    unpack(state({ kind: 'ref', scope: 'field', path: 'flag' })),
  ).toBeUndefined()
})

test('cancels a draft and detects a competing edit without overwriting it', async () => {
  const { node, view, setting, dispose } = panel()
  try {
    await flushPromises()
    await setting('command').setValue('form.reset')
    await view.get('[data-action-editor] button').trigger('click')
    expect(node.props['x-actions'].events.click[0].type).toBe('form.validate')
    await setting('command').setValue('form.reset')
    node.props['x-actions'] = {
      version: 1,
      events: { click: [{ id: 'external', type: 'form.submit' }] },
    }
    await vi.waitFor(() =>
      expect(view.get('[role="alert"]').text()).toContain('changé'),
    )
    await view.get('[role="alert"] button').trigger('click')
    expect((setting('command').element as HTMLSelectElement).value).toBe(
      'form.submit',
    )
    expect(node.props['x-actions'].events.click[0].id).toBe('external')
  } finally {
    dispose()
  }
})

test('offers only visible pages from the closest flow around a nested button', () => {
  const field = (
    component: string,
    name: string,
    children: object[] = [],
    extra: object = {},
  ) => ({
    componentName: 'Field',
    props: { name, 'x-component': component, ...extra },
    children,
  })
  const tree = new TreeNode(
    field('Stepper', 'outside', [
      field('StepperStep', 'outer', [
        field('Questionnaire', 'survey', [
          field(
            'QuestionnaireStep',
            '1a2',
            [field('Card', 'group', [field('Button', 'next')])],
            { 'x-component-props': { title: 'Contact' } },
          ),
          field('QuestionnaireStep', 'hidden', [], { 'x-display': 'hidden' }),
          field('QuestionnaireStep', 'review', [], { title: 'Review' }),
        ]),
      ]),
    ]),
  )
  const button =
    tree.children[0].children[0].children[0].children[0].children[0]
  expect(flowPages(button)).toEqual([
    { id: '1a2', name: 'Contact' },
    { id: 'review', name: 'Review' },
  ])
  expect(flowPages(tree)).toEqual([])
})

test('shows events and nested branches without the optional builder or private inputs', async () => {
  const action = {
    version: 1,
    policy: 'queue',
    events: {
      click: [
        {
          id: 'safe',
          type: 'try',
          steps: [
            {
              id: 'parallel',
              type: 'parallel',
              steps: [
                {
                  id: 'request',
                  type: 'connector.run',
                  connector: 'book',
                  input: { token: { kind: 'literal', value: 'private-token' } },
                },
                { id: 'check', type: 'form.validate' },
              ],
            },
          ],
          catch: [
            { id: 'notice', type: 'ui.notify', message: 'private-message' },
          ],
          finally: [{ id: 'end', type: 'stop' }],
        },
      ],
      blur: [
        { id: 'validate', type: 'field.validate', field: 'customer.city' },
      ],
    },
  }
  const { view, node, dispose } = panel(action)
  try {
    await flushPromises()
    const overview = view.get('[data-action-overview]')
    expect(
      overview
        .findAll('[data-action-event]')
        .map((el) => el.attributes('data-action-event')),
    ).toEqual(['click', 'blur'])
    expect(
      overview
        .findAll('[data-action-step]')
        .map((el) => el.attributes('data-action-step')),
    ).toEqual([
      'safe',
      'parallel',
      'request',
      'check',
      'notice',
      'end',
      'validate',
    ])
    expect(overview.text()).toContain('En cas d’erreur')
    expect(overview.text()).toContain('Dans tous les cas')
    expect(overview.text()).toContain('customer.city')
    expect(overview.text()).not.toContain('private-')
    expect(view.get('[data-action-readonly]').text()).toContain('ActionBuilder')
    expect(node.props['x-actions']).toEqual(action)
  } finally {
    dispose()
  }
})

test('reports malformed actions without replacing them with a preset', async () => {
  const action = {
    version: 1,
    events: { click: [{ id: 'unsupported', type: 'unknown' }] },
  }
  const { view, node, dispose } = panel(action)
  try {
    await flushPromises()
    expect(view.get('[data-action-readonly]').text()).toContain('JSON UI')
    expect(view.find('[data-action-overview]').exists()).toBe(false)
    expect(node.props['x-actions']).toEqual(action)
  } finally {
    dispose()
  }
})

test('the standalone panel explains optional actions and only stages a simple replacement', async () => {
  const { node, view, dispose } = panel()
  try {
    await flushPromises()
    const catalog = view.get('[data-action-catalog]')
    const connector = catalog.get('[data-action-add=connector]')
    expect(connector.attributes('disabled')).toBeDefined()
    expect(connector.text()).toContain('ActionBuilder')
    await catalog.get('[data-action-add="form.reset"]').trigger('click')
    expect(node.props['x-actions'].events.click[0].type).toBe('form.validate')
    await view.get('[data-action-apply]').trigger('click')
    expect(node.props['x-actions'].events.click[0].type).toBe('form.reset')
  } finally {
    dispose()
  }
})
