import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import type { ActionDocument, GlobalAction } from '@formivue/actions'
import { ActionBuilder } from '../index'

const stop = { id: 'done', type: 'stop' } as const
const when = {
  kind: 'binary',
  op: 'gt',
  left: { kind: 'ref', scope: 'field', path: 'price' },
  right: { kind: 'literal', value: 0 },
} as const
const props = {
  inline: true,
  fields: [{ path: 'price', type: 'number', label: 'Price' }],
  locale: 'fr',
}
const globals: GlobalAction[] = [
  {
    id: 'check',
    name: 'Contrôle',
    steps: [{ id: 'validate', type: 'form.validate' }],
  },
  {
    id: 'parent',
    name: 'Vérifications',
    steps: [{ id: 'child', type: 'action.call', action: 'check' }],
  },
]
const usages = [
  { nodeId: 'save', label: 'Sauvegarder', event: 'click', action: 'parent' },
]
test('edits nested branches, recovery and parallel steps and navigates to a local error', async () => {
  const document: ActionDocument = {
    version: 1,
    policy: 'queue',
    events: {
      change: [stop],
      click: [
        {
          id: 'outer',
          type: 'condition',
          when,
          then: [
            {
              id: 'inner',
              type: 'condition',
              when,
              then: [{ id: 'ok', type: 'form.validate' }],
            },
          ],
        },
      ],
    },
  }
  const view = mount(ActionBuilder, {
    props: { ...props, document, globals, usages },
  })
  const click = async (selector: string) => view.get(selector).trigger('click')
  const branch = (id: string) => click('[data-action-branch="' + id + '"]')
  const add = (id: string) => click('[data-action-add="' + id + '"]')
  try {
    await branch('then')
    await branch('else')
    expect(view.get('[data-sequence-path]').text()).toContain('Sinon')
    expect(view.get('[data-sequence-limits]').text()).toContain('3/8')
    await add('try')
    expect(
      view.get('[data-actions-apply]').attributes('disabled'),
    ).toBeDefined()
    await branch('steps')
    await add('parallel')
    await add('action.call')
    await view.get('[data-action-control="global"]').setValue('check')
    await click('[data-sequence-error]')
    expect(view.get('[aria-current=step]').text()).toContain('En cas d’erreur')
    await add('stop')
    await click('[data-sequence-back="0"]')
    await click('[data-actions-apply]')
    const applied = view.emitted<[ActionDocument]>('apply')![0][0]
    expect(applied).toMatchObject({
      policy: 'queue',
      events: {
        change: [stop],
        click: [
          {
            id: 'outer',
            then: [
              {
                id: 'inner',
                else: [
                  {
                    type: 'try',
                    steps: [
                      {
                        type: 'parallel',
                        steps: [{ type: 'action.call', action: 'check' }],
                      },
                    ],
                    catch: [{ type: 'stop' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })
    expect(document.events.click[0]).not.toHaveProperty('else')
  } finally {
    view.unmount()
  }
})

test('stages an edited definition with indirect usages and excludes recursive targets', async () => {
  const document: ActionDocument = {
    version: 1,
    events: { click: [{ id: 'run', type: 'action.call', action: 'check' }] },
  }
  const view = mount(ActionBuilder, {
    props: {
      ...props,
      document,
      globals,
      usages,
      initialEdit: { index: 0, operation: 'edit' },
    },
  })
  try {
    expect(view.get('[data-global-usages]').text()).toContain('Sauvegarder')
    expect(view.get('[data-global-usages]').text()).toContain('Vérifications')
    await view.get('[data-global-definition]').trigger('click')
    expect(
      view.get('[data-action-add="action.call"]').attributes('disabled'),
    ).toBeDefined()
    expect(
      view.get('[data-global=parameter]').attributes('disabled'),
    ).toBeDefined()
    await view.get('[data-global-name]').setValue('Contrôle partagé')
    await view.get('[data-action-add="form.reset"]').trigger('click')
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')).toBeUndefined()
    expect(globals[0].name).toBe('Contrôle')
    expect(view.get('[data-action-control="global"]').text()).toContain(
      'Contrôle partagé',
    )
    await view.get('[data-actions-apply]').trigger('click')
    expect(view.emitted('apply')?.[0]).toMatchObject([
      document,
      {
        actions: [
          {
            name: 'Contrôle partagé',
            steps: [{ type: 'form.validate' }, { type: 'form.reset' }],
          },
          globals[1],
        ],
      },
    ])
  } finally {
    view.unmount()
  }
})

test('at maximum depth a leaf can still be added but not a group', async () => {
  let step: import('@formivue/actions').ActionStep = stop
  for (let i = 0; i < 7; i++)
    step = { type: 'sequence', id: 's' + i, steps: [step] }
  const view = mount(ActionBuilder, {
    props: { ...props, document: { version: 1, events: { click: [step] } } },
  })
  try {
    for (let i = 0; i < 7; i++)
      await view.get('[data-step-operation=edit]').trigger('click')
    expect(view.get('[data-sequence-limits]').text()).toContain('8/8')
    expect(
      view.get('[data-action-add="condition"]').attributes('disabled'),
    ).toBeDefined()
    expect(
      view.get('[data-action-add="stop"]').attributes('disabled'),
    ).toBeUndefined()
  } finally {
    view.unmount()
  }
})
