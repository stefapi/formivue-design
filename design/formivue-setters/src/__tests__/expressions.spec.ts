import { mount } from '@vue/test-utils'
import { h, shallowRef } from 'vue'
import { expect, test, vi } from 'vitest'
import {
  compileExpression,
  type Expression,
} from '@formivue/shared/expressions'
import {
  ExpressionBuilder,
  previewExpression,
  ReactionExpressionDraft,
} from '../expressions'
import type { VariableSource } from '@formivue-design/structure-editor/variables'

const sources: VariableSource[] = [
  { scope: 'dependency', path: 'price', type: 'number', label: 'Prix' },
  { scope: 'dependency', path: 'qty', type: 'number' },
  { scope: 'field', path: 'code', type: 'string' },
  { scope: 'row', path: 'active', type: 'boolean' },
]
const literal = (value: number | boolean | string): Expression => ({
  kind: 'literal',
  value,
})
const price = { kind: 'ref', scope: 'dependency', path: 'price' } as const

test('composes typed branches, nested AND/OR and formulas using only compatible operands', async () => {
  const initial = Object.freeze(literal(1))
  const model = shallowRef<Expression>(initial)
  const view = mount(() =>
    h(ExpressionBuilder, {
      modelValue: model.value,
      'onUpdate:modelValue': (v) => (model.value = v),
      expectedType: 'number',
      sources,
      locale: 'fr-FR',
    }),
  )
  const node = (path = '') => view.get('fieldset[data-path="' + path + '"]')
  const kind = (path = '') => node(path).get('select')
  const output = () => view.get('output').text()
  expect(kind().text()).not.toContain('Comparaison')
  await kind().setValue('if')
  await kind('/condition').setValue('all')
  const group = node('/condition')
  await group
    .findAll('button')
    .find((b) => b.text() === 'Ajouter un groupe')!
    .trigger('click')
  const nested = '/condition/items/1'
  expect(kind(nested).element).toHaveProperty('value', 'any')
  await kind(nested + '/items/0').setValue('boolean')
  await node(nested + '/items/0')
    .get('[aria-label=Valeur]')
    .setValue('false')
  await group
    .findAll('button')
    .find((b) => b.text() === 'Ajouter une condition')!
    .trigger('click')
  expect(node(nested + '/items/1').exists()).toBe(true)
  await node(nested + '/items/1')
    .get('[aria-label=Opérateur]')
    .setValue('contains')
  expect(kind(nested + '/items/1/left').text()).not.toContain('Formule')
  await node(nested + '/items/1/left')
    .get('input')
    .setValue('abc')
  await node(nested + '/items/1/right')
    .get('input')
    .setValue('ab')
  await kind('/then').setValue('formula')
  await node('/then').get('[aria-label=Opérateur]').setValue('multiply')
  await kind('/then/left').setValue('ref')
  await node('/then/left').get('button').trigger('click')
  expect(
    view.findAll('[role=option]').map((o) => o.attributes('data-path')),
  ).toEqual(['price', 'qty'])
  await view.get('[role=option][data-path=qty]').trigger('click')
  await node('/then/right').get('input').setValue('3')
  expect(output()).toContain('Valeur de test manquante · /then/left')
  await view.get('.fv-ex-samples input').setValue('4')
  expect(output()).toContain('Nombre · 12')
  const exported = JSON.parse(
    (view.get('textarea').element as HTMLTextAreaElement).value,
  )
  expect(exported).toEqual(model.value)
  expect(
    compileExpression(exported).evaluate((r) =>
      r.path === 'qty' ? 4 : undefined,
    ),
  ).toBe(12)
  await kind(nested).setValue('all')
  expect(output()).toContain('Nombre · 0')
  await node(nested)
    .findAll('button')
    .find((b) => b.text() === 'Supprimer')!
    .trigger('click')
  expect(output()).toContain('Nombre · 12')
  expect(initial).toEqual(literal(1))
  view.unmount()
})

test('reports typed failures at their own path and never reads forbidden or skipped sources', () => {
  const read = vi.fn(() => 5)
  const tree: Expression = {
    kind: 'if',
    condition: literal(false),
    then: price,
    else: literal(0),
  }
  expect(previewExpression(tree, [], read).error).toMatchObject({
    code: 'reference',
    path: '/then',
  })
  expect(previewExpression(tree, sources, read, 'boolean').error).toMatchObject(
    { code: 'type', path: '/then' },
  )
  expect(previewExpression(tree, sources, read, 'number')).toMatchObject({
    type: 'number',
    value: 0,
  })
  expect(read).not.toHaveBeenCalled()
  expect(
    previewExpression(price, [...sources, sources[0]], read).error.code,
  ).toBe('reference')
  expect(read).not.toHaveBeenCalled()
  const broken = {
    ...tree,
    else: { kind: 'binary', op: 'divide', left: price, right: literal(0) },
  }
  expect(previewExpression(broken, sources, read).error).toMatchObject({
    code: 'division-by-zero',
    path: '/else',
  })
  expect(read).toHaveBeenCalledTimes(1)
})
test('renders a localized diagnostic, repairs unavailable references and rejects unsafe trees before display', async () => {
  const view = mount(ExpressionBuilder, {
    props: {
      locale: 'es',
      modelValue: { kind: 'not', value: price },
      sources: [],
    },
  })
  expect(view.get('[aria-invalid=true]').attributes('data-path')).toBe('/value')
  expect(view.get('output').text()).toContain('Variable no disponible')
  await view.get('[data-path="/value"] select').setValue('boolean')
  expect(view.emitted('update:modelValue')[0][0]).toEqual({
    kind: 'not',
    value: literal(true),
  })
  const getter = vi.fn(() => false)
  await view.setProps({
    modelValue: Object.defineProperty({ kind: 'literal' }, 'value', {
      get: getter,
    }) as Expression,
  })
  expect(view.text()).toContain('Expresión mal formada')
  expect(getter).not.toHaveBeenCalled()
  const cycle: Expression = { kind: 'not', value: literal(true) }
  cycle.value = cycle
  await view.setProps({ modelValue: cycle })
  expect(view.text()).toContain('Demasiados niveles')
  expect(view.find('textarea').exists()).toBe(false)
  view.unmount()
})
test('keeps test drafts independent per target and apart from the executable property', async () => {
  const view = mount(ReactionExpressionDraft, {
    props: { property: 'visible', type: 'boolean', sources },
  })
  view.get('details').element.open = true
  await view.get('details').trigger('toggle')
  await view.get('select').setValue('any')
  await view.setProps({ property: 'title', type: 'string' })
  expect(view.get('select').element).toHaveProperty('value', 'string')
  await view.setProps({ property: 'visible', type: 'boolean' })
  expect(view.get('select').element).toHaveProperty('value', 'any')
  expect(view.emitted('update:modelValue')).toBeUndefined()
  view.unmount()
})

test('dynamic samples distinguish an absent value, an empty string, zero and false', async () => {
  const view = mount(ExpressionBuilder, {
    props: {
      modelValue: price,
      sources: [{ scope: 'dependency', path: 'price' }],
    },
  })
  const sample = () => view.get('.fv-ex-samples')
  const result = () => view.get('output').text()
  expect(result()).toContain('Missing test value')
  await sample().get('input').setValue('x')
  await sample().get('input').setValue('')
  expect(result()).toContain('""')
  await sample().get('select').setValue('number')
  expect(result()).toContain('Missing test value')
  await sample().get('input').setValue('0')
  expect(result()).toContain('· 0')
  await sample().get('select').setValue('boolean')
  await sample().findAll('select')[1].setValue('false')
  expect(result()).toContain('false')
  expect(view.emitted('update:modelValue')).toBeUndefined()
  view.unmount()
})

test('rejects an edit beyond the engine depth without discarding the draft', async () => {
  let value = literal(true)
  for (let i = 0; i < 32; i++) value = { kind: 'not', value }
  const view = mount(ExpressionBuilder, { props: { modelValue: value } })
  const path = '/value'.repeat(32)
  await view.get('[data-path="' + path + '"] select').setValue('not')
  expect(view.get('output').text()).toContain('Too deeply nested')
  expect(view.emitted('update:modelValue')).toBeUndefined()
  expect(
    JSON.parse((view.get('textarea').element as HTMLTextAreaElement).value),
  ).toEqual(value)
  view.unmount()
})

test('selects a column, previews a rounded total and changes rounding mode', async () => {
  const model = shallowRef<Expression>(literal(0))
  const view = mount(() =>
    h(ExpressionBuilder, {
      modelValue: model.value,
      'onUpdate:modelValue': (v) => (model.value = v),
      expectedType: 'number',
      sources: [{ scope: 'row', path: 'lines.*.unit', type: 'number' }],
      locale: 'fr',
    }),
  )
  await view.get('select').setValue('aggregate')
  expect(model.value).toMatchObject({ kind: 'aggregate', op: 'sum' })
  await view.get('.fv-ex-samples input').setValue('[1,0.005]')
  await view.get('select').setValue('round')
  expect(view.get('output').text()).toContain('1.01')
  await view.get('[aria-label="Mode d’arrondi"]').setValue('halfEven')
  expect(view.get('output').text()).toMatch(/· 1$/)
  await view.get('.fv-ex-samples input').setValue('[1.005,1.005]')
  await view.get('[aria-label="Étape de l’arrondi"]').setValue('row')
  expect(view.get('output').text()).toMatch(/· 2$/)
  await view.get('[aria-label="Opérateur"]').setValue('count')
  expect(view.get('output').text()).toMatch(/· 2$/)
  view.unmount()
})
