import { expect, test, vi } from 'vitest'
import { createForm } from '@formivue/core'
import {
  createRuleEngine,
  validateRuleDocument,
  type RuleDocument,
} from '../index'

const document = (): RuleDocument => ({
  version: '1.0',
  rules: [
    {
      id: 'company',
      name: 'Company',
      when: {
        all: [
          { field: 'type', operator: 'eq', value: 'company' },
          { not: { any: [{ field: 'country', operator: 'eq', value: 'BE' }] } },
        ],
      },
      then: [
        { action: 'setVisible', target: 'code', value: true },
        { action: 'setRequired', target: 'code', value: true },
      ],
      else: [
        { action: 'setVisible', target: 'code', value: false },
        { action: 'setRequired', target: 'code', value: false },
      ],
    },
  ],
})

test('applies nested conditions on late fields, preserves hidden values, stops and restarts', () => {
  const form = createForm({ values: { type: 'company', code: '123' } })
  const engine = createRuleEngine({ form, rules: document() })
  engine.start()
  const code = form.createField({ name: 'code' })
  expect(code.required).toBe(true)
  form.setValuesIn('country', 'BE')
  expect(code.visible).toBe(false)
  expect(code.value).toBe('123')
  expect(code.required).toBe(false)
  engine.stop()
  form.setValuesIn('country', 'FR')
  expect(code.visible).toBe(false)
  engine.start()
  expect(code.visible).toBe(true)
  form.onUnmount()
  form.setValuesIn('country', 'BE')
  expect(code.visible).toBe(true)
})
test('priority resolves conflicts and mutations cascade', () => {
  const form = createForm({ values: { type: 'company' } })
  const code = form.createField({ name: 'code' })
  const rules = document()
  rules.rules.push(
    {
      ...rules.rules[0],
      id: 'high',
      priority: 10,
      then: [
        { target: 'code', action: 'setRequired', value: false },
        { target: 'code', action: 'setValue', value: 42 },
      ],
    },
    {
      id: 'follow',
      name: 'Follow',
      when: { field: 'code', operator: 'gte', value: 42 },
      then: [{ target: 'code', action: 'setReadOnly', value: true }],
    },
  )
  const engine = createRuleEngine({ form, rules })
  engine.start()
  expect(code.required).toBe(false)
  expect(code.readOnly).toBe(true)
  engine.stop()
})
test('isolates extensions and avoids duplicate subscriptions', () => {
  const form = createForm()
  form.createField({ name: 'code' })
  const rules = document()
  rules.rules[0].when = { field: 'type', operator: 'custom', value: null }
  rules.rules[0].then = [{ action: 'custom', target: 'code', value: true }]
  const apply = vi.fn()
  const engine = createRuleEngine({
    form,
    rules,
    extensions: [
      {
        operators: { custom: { kind: 'none', test: () => true } },
        actions: { custom: { kind: 'boolean', apply } },
      },
    ],
  })
  engine.start()
  engine.start()
  expect(apply).toHaveBeenCalledTimes(1)
  engine.stop()
  expect(() => createRuleEngine({ form, rules })).toThrow()
})
test('rejects invalid documents before any action runs', () => {
  const rule = document().rules[0]
  for (const bad of [
    { version: '2' },
    { rules: [rule, rule] },
    ...[
      { when: { all: [] } },
      { when: { field: '__proto__.x', operator: 'eq', value: 1 } },
      { then: [{ target: 'code', action: 'toString', value: true }] },
      { then: [{ target: 'code', action: 'setVisible', value: 'false' }] },
    ].map((change) => ({ rules: [{ ...rule, ...change }] })),
  ]) {
    expect(() => validateRuleDocument({ ...document(), ...bad })).toThrow()
  }
})

test('stops an oscillating value rule and reports the error once', () => {
  const form = createForm()
  const field = form.createField({ name: 'toggle' })
  const onError = vi.fn()
  const engine = createRuleEngine({
    form,
    onError,
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'loop',
          name: 'Loop',
          when: { field: 'toggle', operator: 'eq', value: true },
          then: [{ action: 'setValue', target: 'toggle', value: false }],
          else: [{ action: 'setValue', target: 'toggle', value: true }],
        },
      ],
    },
  })
  engine.start()
  expect(onError).toHaveBeenCalledOnce()
  field.value = false
  expect(field.value).toBe(false)
})
