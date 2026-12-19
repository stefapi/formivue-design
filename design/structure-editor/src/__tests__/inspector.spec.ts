import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { test, expect, onTestFinished } from 'vitest'
import { projectStructure, type StructureAdapter } from '../index'
import { StructureTree, type StructurePropertyContext } from '../vue'

const adapter: StructureAdapter<boolean> = {
  id: 'inspector',
  describe: (invalid) => ({
    kind: 'object',
    capabilities: ['expand', 'inspect'],
    diagnostics: [{ severity: 'info', code: 'root', message: 'Example' }],
    children: [
      {
        kind: 'object',
        slot: { kind: 'property', name: 'a/b~' },
        capabilities: ['expand', 'inspect'],
        children: [
          {
            kind: 'string',
            slot: { kind: 'property', name: 'city' },
            capabilities: ['edit', 'inspect'],
            diagnostics: [
              {
                severity: 'warning',
                field: 'label',
                message: 'Vérifiez le libellé',
                code: 'label',
              },
              ...(invalid
                ? [
                    {
                      severity: 'error' as const,
                      field: 'name',
                      message: 'Nom obligatoire',
                      code: 'required',
                    },
                    {
                      severity: 'info' as const,
                      field: 'name',
                      message: 'Nom technique',
                      code: 'hint',
                    },
                  ]
                : []),
            ],
          },
        ],
      },
      {
        kind: 'number',
        slot: { kind: 'property', name: 'total' },
        capabilities: ['inspect'],
      },
    ],
  }),
}
const root = projectStructure(adapter, true, undefined)
const city = root.children[0].children[0]
function setup(readOnly = false) {
  const view = mount(StructureTree, {
    attachTo: document.body,
    props: { root, locale: 'fr', readOnly },
    slots: {
      properties: ({ node, can, field }: StructurePropertyContext) =>
        node.kind === 'string'
          ? [
              h('input', { ...field('label'), 'aria-label': 'Libellé' }),
              h('input', {
                ...field('name'),
                'aria-label': 'Nom',
                'data-edit': can('edit'),
              }),
            ]
          : h('span', 'Objet'),
    },
  })
  onTestFinished(() => view.unmount())
  return view
}

test('summarizes collapsed branches and reaches the first error across search and disclosure state', async () => {
  const v = setup()
  expect(v.get('summary').text()).toContain('Erreur × 1')
  expect(
    v
      .get('[role=treeitem][aria-expanded=false] .fv-structure-badge')
      .attributes('aria-label'),
  ).toContain('Avertissement × 1')
  await v.get('[type=search]').setValue('total')
  await v.get('.fv-structure-first').trigger('click')
  await nextTick()
  expect(v.get('[role=treeitem][aria-selected=true]').text()).toContain('city')
  expect(v.get('.fv-structure-path').text()).toContain('/a~1b~0/city')
  const name = v.get('input[aria-label=Nom]')
  expect(document.activeElement).toBe(name.element)
  expect(name.attributes('data-edit')).toBe('true')
  expect(name.attributes('aria-invalid')).toBe('true')
  const messages = name
    .attributes('aria-describedby')!
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
  expect(messages).toHaveLength(2)
  expect(messages[0]).toContain('Nom obligatoire')
  expect(
    v.get('[aria-label=Libellé]').attributes('aria-invalid'),
  ).toBeUndefined()
  expect(v.emitted('update:selectedId')?.at(-1)).toEqual([city.id])
})

test('refreshes diagnostics without replacing focused controls and switches the slot on selection', async () => {
  const v = setup()
  await v.get('.fv-structure-first').trigger('click')
  await nextTick()
  const control = v.get('[aria-label=Nom]').element
  await v.setProps({ root: projectStructure(adapter, false, undefined) })
  expect(document.activeElement).toBe(control)
  expect(control.hasAttribute('aria-invalid')).toBe(false)
  expect(v.find('.fv-structure-first').exists()).toBe(false)
  expect(v.get('aside').text()).not.toContain('Nom obligatoire')
  await v.setProps({ selectedId: root.id })
  expect(v.find('aside input').exists()).toBe(false)
  expect(v.get('aside').text()).toContain('Example')
})

test('navigates to a warning via the summary and falls back to the row in read-only mode', async () => {
  const v = setup(true)
  const summary = v.get('details')
  summary.element.open = true
  await summary.findAll('button')[1].trigger('click')
  await nextTick()
  expect(summary.element.open).toBe(false)
  expect(v.get('[aria-label=Nom]').attributes('data-edit')).toBe('false')
  expect(v.get('fieldset').element.disabled).toBe(true)
  expect(document.activeElement).toBe(v.get('[aria-selected=true]').element)
})

test('supports the built-in panel without a slot and exposes first-error navigation', async () => {
  const v = mount(StructureTree, {
    attachTo: document.body,
    props: {
      root,
      properties: true,
      selectedId: root.children[1].id,
      locale: 'es',
    },
  })
  onTestFinished(() => v.unmount())
  expect(v.get('aside').text()).toContain('Propiedades')
  expect(v.get('aside').text()).toContain('total')
  const tree = v.vm as unknown as { focusFirstError(): boolean }
  expect(tree.focusFirstError()).toBe(true)
  await nextTick()
  await nextTick()
  expect(document.activeElement).toBe(v.get('[aria-invalid=true]').element)
  await v.setProps({ root: projectStructure(adapter, false, undefined) })
  expect(tree.focusFirstError()).toBe(false)
})
