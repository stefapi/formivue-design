import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { compileExpression } from '@formivue/shared/expressions'
import {
  createVariableCatalog,
  VariablePicker,
  type VariableSource,
} from '../variables'

const sources: VariableSource[] = [
  {
    scope: 'field',
    path: 'price',
    type: 'number',
    label: 'Coût estimé',
    alias: 'cost',
    property: 'value',
  },
  { scope: 'row', path: 'price', type: 'string' },
  { scope: 'row', path: '', type: 'object' },
  { scope: 'self', path: 'visible', type: 'boolean' },
  { scope: 'dependency', path: 'cost', type: 'number' },
  { scope: 'context', path: 'user.id' },
  { scope: 'steps', path: 'approval.status', type: 'string' },
]
test('keeps scope and path distinct and never infers availability from the value', () => {
  const catalog = createVariableCatalog(sources)
  expect(catalog.search('VALUE cout cost')).toEqual([sources[0]])
  expect(catalog.search('$context.user.id')).toEqual([sources[5]])
  expect(catalog.resolve().status).toBe('unset')
  expect(catalog.resolve({ scope: 'row', path: '' }).status).toBe('available')
  expect(catalog.typeOf(sources[2])).toBe('unknown')
  expect(catalog.typeOf(sources[5])).toBe('unknown')
  for (const [index, value] of [
    [0, 0],
    [1, ''],
    [3, false],
  ] as const) {
    const { scope, path, type } = sources[index]
    const expression = compileExpression({ kind: 'ref', scope, path }, catalog)
    expect(expression.type).toBe(type)
    expect(expression.evaluate(() => value)).toBe(value)
  }
  const missing = { scope: 'context', path: 'price' } as const
  expect(catalog.resolve(missing).status).toBe('missing')
  expect(() =>
    compileExpression({ kind: 'ref', ...missing }, catalog),
  ).toThrow()
  const duplicate = createVariableCatalog([...sources, sources[0]])
  expect(duplicate.resolve(sources[0]).status).toBe('ambiguous')
  expect(duplicate.typeOf(sources[0])).toBeUndefined()
})

test('filters and selects by keyboard, restores focus and retains unavailable references', async () => {
  const view = mount(VariablePicker, {
    attachTo: document.body,
    props: { locale: 'fr-FR', sources, current: sources[0] },
  })
  try {
    const trigger = view.get('button')
    await trigger.trigger('click')
    const input = view.get('[role=combobox]')
    expect(document.activeElement).toBe(input.element)
    await input.setValue('price')
    expect(view.findAll('[role=option]')).toHaveLength(2)
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-activedescendant')).toBe(
      view.findAll('[role=option]')[1].attributes('id'),
    )
    await input.trigger('keydown', { key: 'Enter' })
    expect(view.emitted('select')).toEqual([[sources[1]]])
    expect(document.activeElement).toBe(trigger.element)
    await view.setProps({ sources: sources.slice(1) })
    expect(trigger.text()).toContain('price')
    expect(view.text()).toContain('Source indisponible')
    await trigger.trigger('click')
    await view.get('[role=combobox]').setValue('absent')
    expect(view.text()).toContain('Aucune variable trouvée')
    await view.get('[role=combobox]').trigger('keydown', { key: 'Escape' })
    expect(view.find('dialog').exists()).toBe(false)
    await view.setProps({ sources: [sources[0], sources[0]], locale: 'es' })
    expect(view.text()).toContain('Fuente ambigua')
    await trigger.trigger('click')
    await view.findAll('[role=option]')[0].trigger('click')
    expect(view.emitted('select')).toHaveLength(1)
    await view.setProps({ sources })
    expect(trigger.attributes('aria-invalid')).toBe('false')
  } finally {
    view.unmount()
  }
})
