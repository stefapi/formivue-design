import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { h, nextTick } from 'vue'
import type { RuleTrace } from '@formivue/rules-inspector'
import { RuleDebugger } from '../index'

test('allows browsing a past evaluation while the isolated form stays live', async () => {
  let trace: (event: RuleTrace) => void
  const wrapper = mount(RuleDebugger, {
    props: { locale: 'fr', limit: 3 },
    slots: {
      default: ({ onTrace }) => {
        trace = onTrace
        return h('div', 'Test')
      },
    },
  })
  const send = (value: number) =>
    trace({
      pass: 1,
      trigger: 'values',
      evaluations: [
        {
          id: 'tax',
          name: 'Taxe',
          priority: 2,
          row: 'lines.0',
          status: value ? 'matched' : 'unmatched',
          conditions: [
            {
              depth: 0,
              operator: 'gt',
              field: 'lines.*.price',
              actual: value,
              expected: 0,
              result: value > 0,
            },
          ],
          reads: [{ field: 'lines.0.price', value }],
          actions: [
            {
              target: 'lines.0.tax',
              action: 'setValue',
              value,
              status: 'applied',
              before: 0,
              after: value,
            },
          ],
        },
      ],
    })
  try {
    send(4)
    send(0)
    await nextTick()
    const history = () =>
      wrapper.get('[aria-label="Historique des évaluations"]')
    expect(history().findAll('option')).toHaveLength(3)
    expect(wrapper.get('summary').text()).toContain('Condition fausse')
    await history().setValue('1')
    expect(wrapper.get('summary').text()).toContain('Condition vraie')
    expect(wrapper.text()).toContain('lines.0.price = 4')
    expect(wrapper.text()).toContain('0 → 4')
    send(8)
    await nextTick()
    expect(wrapper.text()).toContain('lines.0.price = 4')
    expect(wrapper.find('.fv-trace-mode').exists()).toBe(false)
    await wrapper.setProps({ traceTools: true })
    expect(wrapper.get('.fv-trace-mode').text()).toBe('#1')
    await wrapper.get('.fv-trace-past button').trigger('click')
    expect(history().element).toHaveProperty('value', '')
    expect(wrapper.get('.fv-trace-mode').text()).toBe('En direct')
    expect(wrapper.text()).toContain('lines.0.price = 8')
    await wrapper.get('[aria-label="Filtrer par état"]').setValue('disabled')
    expect(wrapper.find('summary').exists()).toBe(false)
    await wrapper
      .findAll('button')
      .find((b) => b.text() === 'Effacer l’historique')!
      .trigger('click')
    expect(history().findAll('option')).toHaveLength(1)
  } finally {
    wrapper.unmount()
  }
})

test('opens and closes the visible rule evaluations together', async () => {
  let trace: (event: RuleTrace) => void
  const wrapper = mount(RuleDebugger, {
    props: { traceTools: true },
    slots: {
      default: ({ onTrace }) => {
        trace = onTrace
        return h('div')
      },
    },
  })
  try {
    trace({
      pass: 1,
      trigger: 'values',
      evaluations: ['one', 'two'].map((id) => ({
        id,
        priority: 0,
        status: 'matched' as const,
        conditions: [],
        reads: [],
        actions: [],
      })),
    })
    await nextTick()
    const buttons = wrapper.findAll('.fv-trace-disclosures button')
    await buttons[0].trigger('click')
    expect(wrapper.findAll('details[open]')).toHaveLength(2)
    await buttons[1].trigger('click')
    expect(wrapper.findAll('details[open]')).toHaveLength(0)
  } finally {
    wrapper.unmount()
  }
})
