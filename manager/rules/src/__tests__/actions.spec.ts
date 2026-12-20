import { expect, test, vi } from 'vitest'
import { createActionEngine } from '@formivue/actions'
import { createForm } from '@formivue/core'
import { createRuleEngine, registerRuleActions, type Rule } from '../index'
const rule: Rule = {
  id: 'check',
  name: 'Check',
  mode: 'manual',
  when: { field: 'kind', operator: 'eq', value: 'business' },
  then: [{ action: 'setValue', target: 'code', value: 'B' }],
  else: [{ action: 'setValue', target: 'code', value: 'P' }],
}
const target = { nodeId: 'btn', event: 'click' } as const
function setup(item = rule) {
  const form = createForm({ values: { kind: 'business', code: 'initial' } })
  const code = form.createField({ name: 'code' })
  const onTrace = vi.fn()
  const rules = createRuleEngine({
    form,
    rules: { version: '1.0', rules: [item] },
    onTrace,
  })
  const engine = createActionEngine()
  registerRuleActions(
    engine.registry,
    rules,
    (_, apply, t) => !apply || t.nodeId === 'btn',
  )
  rules.start()
  const run = (type: string) =>
    engine.dispatch(
      { version: 1, events: { click: [{ id: 'step', type, rule: 'check' }] } },
      target,
    )
  return { form, code, engine, rules, run, onTrace }
}
test('dry evaluation does not write, applying reads again and manual rules stay idle afterwards', async () => {
  const { code, run, onTrace, form } = setup()
  expect(code.value).toBe('initial')
  expect(await run('rules.evaluate')).toMatchObject({
    status: 'success',
    results: {
      step: { data: { evaluated: 1, matched: true, planned: 1, applied: 0 } },
    },
  })
  expect(code.value).toBe('initial')
  expect(onTrace.mock.lastCall[0].evaluations[0].actions[0].status).toBe(
    'planned',
  )
  form.setValuesIn('kind', 'private')
  expect(code.value).toBe('initial')
  expect(await run('rules.apply')).toMatchObject({
    status: 'success',
    results: { step: { data: { matched: false, applied: 1 } } },
  })
  expect(code.value).toBe('P')
  form.setValuesIn('kind', 'business')
  expect(code.value).toBe('P')
})
test('checks disabled and missing rules and separate write permissions before first effects', async () => {
  const { engine } = setup()
  const check = (rule: string, type = 'rules.apply') =>
    engine.check(
      { version: 1, events: { click: [{ id: 'go', type, rule }] } },
      { ...target, nodeId: 'other' },
    )
  expect(check('check', 'rules.evaluate')).toBeUndefined()
  expect(check('check')?.code).toBe('denied')
  expect(check('absent', 'rules.evaluate')?.code).toBe('denied')
  expect(
    (await setup({ ...rule, enabled: false }).run('rules.apply')).diagnostic
      ?.code,
  ).toBe('denied')
})
test('refuses partial application on missing destinations and keeps the automatic engine alive', async () => {
  const { code, run, form } = setup({
    ...rule,
    then: [
      ...rule.then,
      { action: 'setRequired', target: 'missing', value: true },
    ],
  })
  expect((await run('rules.apply')).status).toBe('failed')
  expect(code.value).toBe('initial')
  form.createField({ name: 'missing' })
  expect((await run('rules.apply')).status).toBe('success')
  expect(code.value).toBe('B')
})
test('counts matching rows and evaluates both branches without mutating data', () => {
  const { form, rules } = setup({
    ...rule,
    when: { field: 'lines.*.kind', operator: 'eq', value: 'business' },
    then: [{ action: 'setValue', target: 'lines.*.code', value: 'B' }],
    else: [{ action: 'setValue', target: 'lines.*.code', value: 'P' }],
  })
  const lines = form.createArrayField({
    name: 'lines',
    value: [{ kind: 'business' }, { kind: 'private' }],
  })
  for (const i of [0, 1])
    form.createField({ basePath: 'lines.' + i, name: 'code' })
  expect(rules.evaluateRule('check')).toEqual({
    matched: true,
    evaluated: 2,
    matches: 1,
    planned: 2,
    applied: 0,
  })
  expect(lines.value[0].code).toBeUndefined()
  expect(rules.applyRule('check').applied).toBe(2)
  expect(lines.value.map((row) => row.code)).toEqual(['B', 'P'])
})
