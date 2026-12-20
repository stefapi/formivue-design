import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import type { ActionDocument, ActionStep } from '@formivue/actions'
import {
  ActionBuilder,
  createActionSession,
  type ActionBuilderContext,
} from '../index'

const fields = [
  { path: 'total', type: 'number', label: 'Total' },
  { path: 'valid', type: 'boolean', label: 'Valide' },
  { path: 'city', type: 'string', label: 'Ville' },
]
const context = { fields, locale: 'fr' }
const doc = (...click: ActionStep[]): ActionDocument => ({
  version: 1,
  events: { click },
})
const flag = { kind: 'ref', scope: 'field', path: 'valid' } as const
const state = {
  id: 'visibility',
  type: 'field.setState',
  field: 'city',
  state: { hidden: flag },
} as const
async function selectStep(
  inline: boolean,
  document: ActionDocument,
  options: Partial<ActionBuilderContext> = {},
  index = 0,
) {
  const view = mount(ActionBuilder, {
    props: { ...context, ...options, fields, document, inline },
  })
  if (inline)
    await view.findAll('[data-step-operation="edit"]')[index].trigger('click')
  else await view.findAll('[role=treeitem]')[index + 1].trigger('click')
  return view
}
for (const inline of [false, true]) {
  const mode = inline ? 'panel' : 'tree'
  test(
    mode +
      ' edits a reopened dynamic field state and offers only compatible keys',
    async () => {
      const view = await selectStep(inline, doc(state))
      try {
        await view.get('[data-action-control="field"]').setValue('total')
        const choices = view.get('[data-action-param]')
        expect(choices.find('option[value="visible"]').exists()).toBe(false)
        expect(choices.find('option[value="display"]').exists()).toBe(false)
        await choices.setValue('title')
        await view.get('[data-action-add-param]').trigger('click')
        expect(
          view.findAll('.fv-param-name small').map((x) => x.text()),
        ).toEqual(['Booléen', 'Texte'])
        await view.get('[data-actions-apply]').trigger('click')
        expect(view.emitted('apply')?.[0][0]).toEqual(
          doc({
            ...state,
            field: 'total',
            state: { hidden: flag, title: { kind: 'literal', value: '' } },
          }),
        )
      } finally {
        view.unmount()
      }
    },
  )
  test(
    mode + ' searches targets without implicitly replacing a missing one',
    async () => {
      const rules = Array.from({ length: 8 }, (_, i) => ({
        id: 'rule' + i,
        name: 'Vérification ' + i,
      }))
      const original = doc({
        id: 'check',
        type: 'rules.apply',
        rule: 'archived',
      })
      const view = await selectStep(inline, original, { rules })
      try {
        const target = view.get('[data-action-control="rule"]')
        expect(target.attributes('aria-invalid')).toBe('true')
        expect(
          view.get('[data-actions-apply]').attributes('disabled'),
        ).toBeDefined()
        expect(view.get('[data-action-target="rule"]').text()).toContain(
          'archived',
        )
        await view
          .get('[data-action-target="rule"] input')
          .setValue('verification 6')
        expect(target.findAll('option:not(:disabled)')).toHaveLength(1)
        await target.setValue('rule6')
        expect(target.attributes('aria-invalid')).toBeUndefined()
        await view.get('[data-actions-apply]').trigger('click')
        expect(view.emitted('apply')?.[0][0]).toEqual(
          doc({ id: 'check', type: 'rules.apply', rule: 'rule6' }),
        )
        await view.setProps({ rules: rules.slice(0, 3) })
        expect(
          view.get('[data-actions-apply]').attributes('disabled'),
        ).toBeDefined()
        expect(target.text()).toContain('rule6')
      } finally {
        view.unmount()
      }
    },
  )
  test(
    mode +
      ' retains shared connector expressions and removes undeclared overrides on explicit retargeting',
    async () => {
      const base = { method: 'GET', kind: 'value', field: 'city' } as const
      const connectors = [
        { ...base, id: 'a', name: 'A', parameters: ['active', 'other'] },
        { ...base, id: 'b', name: 'B', parameters: ['active', 'query'] },
      ]
      const view = await selectStep(
        inline,
        doc({
          id: 'call',
          type: 'connector.run',
          connector: 'a',
          input: { active: flag, other: { kind: 'literal', value: 'old' } },
        }),
        { connectors },
      )
      try {
        await view.get('[data-action-control="connector"]').setValue('b')
        expect(view.get('[data-action-param]').text()).toContain('query')
        await view.get('[data-actions-apply]').trigger('click')
        expect(view.emitted('apply')?.[0][0]).toEqual(
          doc({
            id: 'call',
            type: 'connector.run',
            connector: 'b',
            input: { active: flag },
          }),
        )
      } finally {
        view.unmount()
      }
    },
  )
  test(
    mode +
      ' binds a typed previous result and can switch back to the fixed value',
    async () => {
      const producer = {
        id: 'price',
        type: 'host.call',
        handler: 'price',
      } as const
      const original = doc(producer, {
        id: 'amount',
        type: 'field.setValue',
        field: 'total',
        value: { kind: 'literal', value: 42 },
      })
      const host = [
        {
          type: 'host.call',
          id: 'price',
          name: 'Tarif',
          outputs: { net: 'number', label: 'string' },
        },
      ] as const
      const view = await selectStep(inline, original, { host }, 1)
      try {
        await view.get('[data-action-expression]').trigger('click')
        const root = view.get('fieldset[data-path=""]')
        await root.get('select').setValue('ref')
        await root.get('button').trigger('click')
        expect(view.find('[data-path="price.data.label"]').exists()).toBe(false)
        await view.get('[data-path="price.data.net"]').trigger('click')
        await view.get('[data-actions-apply]').trigger('click')
        expect(view.emitted('apply')?.[0][0]).toMatchObject({
          events: {
            click: [
              producer,
              {
                value: {
                  kind: 'ref',
                  scope: 'results',
                  path: 'price.data.net',
                },
              },
            ],
          },
        })
        await view.get('[data-action-fixed]').trigger('click')
        await view.get('[data-actions-apply]').trigger('click')
        expect(view.emitted('apply')?.[1][0]).toEqual(original)
      } finally {
        view.unmount()
      }
    },
  )
}
test('refuses contradictory display properties and unsupported state values', () => {
  const display = { kind: 'literal', value: 'hidden' } as const
  for (const patch of [
    { hidden: flag, display },
    { display: { kind: 'literal', value: 'show' } },
    { unknown: flag },
  ] as const)
    expect(
      createActionSession(doc({ ...state, state: patch }), context).valid,
    ).toBe(false)
})
