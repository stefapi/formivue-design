import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { expect, test, onTestFinished } from 'vitest'
import { StructureTree } from '../vue'
import { projectStructure, type StructureAdapter } from '../index'

const adapter: StructureAdapter<boolean> = {
  id: 'sample',
  describe: (include) => ({
    kind: 'object',
    capabilities: ['expand', 'inspect'],
    children: [
      {
        slot: { kind: 'property', name: 'client' },
        kind: 'object',
        capabilities: ['expand', 'inspect'],
        children: include
          ? [
              {
                slot: { kind: 'property', name: 'city' },
                label: 'Localité',
                kind: 'string',
                capabilities: ['inspect'],
              },
            ]
          : [],
      },
      {
        slot: { kind: 'property', name: 'total' },
        kind: 'number',
        capabilities: ['inspect'],
      },
    ],
  }),
}
const root = projectStructure(adapter, true, undefined, { readOnly: true })
const [client, total] = root.children
const city = client.children[0]
function setup(selectedId = root.id) {
  const view = mount(StructureTree, {
    attachTo: document.body,
    props: {
      root,
      locale: 'fr',
      label: 'Commande',
      selectedId,
      readOnly: true,
    },
  })
  onTestFinished(() => view.unmount())
  const items = () => view.findAll('[role=treeitem]')
  const current = () => view.get('[role=treeitem][tabindex="0"]')
  const key = async (key: string) => {
    await current().trigger('keydown', { key })
    await nextTick()
    expect(document.activeElement).toBe(current().element)
    expect(view.findAll('[role=treeitem][tabindex="0"]')).toHaveLength(1)
  }
  return { view, items, current, key, input: view.get('input') }
}

test('describes a single-selection tree and its keyboard controls in read-only mode', () => {
  const { view, items, input } = setup()
  const tree = view.get('[role=tree]')
  expect(tree.attributes('aria-label')).toBe('Commande')
  expect(input.attributes('aria-controls')).toBe(tree.attributes('id'))
  expect(
    document.getElementById(tree.attributes('aria-describedby')!)?.textContent,
  ).toContain('Échap')
  expect(view.get('[role=status]').text()).toBe('Lecture seule')
  expect(items()).toHaveLength(3)
  expect(items()[0].attributes()).toMatchObject({
    'aria-level': '1',
    'aria-expanded': 'true',
    'aria-selected': 'true',
    tabindex: '0',
  })
  expect(items()[1].attributes()).toMatchObject({
    'aria-level': '2',
    'aria-posinset': '1',
    'aria-setsize': '2',
    'aria-expanded': 'false',
    tabindex: '-1',
  })
  expect(items()[2].attributes('aria-expanded')).toBeUndefined()
})

test('navigates only visible items, enters and leaves branches, and jumps by prefix', async () => {
  const { view, current, key, items } = setup()
  await key('ArrowDown')
  await key('ArrowRight')
  expect(items()).toHaveLength(4)
  await key('ArrowRight')
  expect(current().text()).toContain('Localité')
  await key('ArrowLeft')
  await key('ArrowLeft')
  expect(items()).toHaveLength(3)
  await key('End')
  expect(current().text()).toContain('total')
  await key('ArrowUp')
  expect(current().text()).toContain('client')
  await key('Home')
  await key('t')
  await key(' ')
  expect(view.emitted('select')?.at(-1)).toEqual([total])
  expect(view.emitted('update:selectedId')?.at(-1)).toEqual([total.id])
})

test('matches accents and paths, reveals ancestors and preserves expansion when cancelled', async () => {
  const { view, input, items } = setup()
  await input.setValue('LOCALITE')
  expect(view.get('[role=status]').text()).toContain('Résultats · 1')
  expect(items()).toHaveLength(3)
  expect(items()[2].attributes()).toMatchObject({
    'aria-level': '3',
    'data-match': 'true',
  })
  await input.trigger('keydown', { key: 'Escape' })
  expect(items()[1].attributes('aria-expanded')).toBe('false')
  await input.setValue('client.city')
  await input.trigger('keydown', { key: 'Enter' })
  await nextTick()
  expect(document.activeElement).toBe(items()[2].element)
  await items()[2].trigger('keydown', { key: 'Escape' })
  expect(document.activeElement).toBe(input.element)
  expect(items()[2].attributes('aria-selected')).toBe('true')
  expect(items()).toHaveLength(4)
})

test('announces empty search, restores focus on clearing and supports pointer controls', async () => {
  const { view, input, items } = setup()
  await input.setValue('unknown')
  expect(items()).toHaveLength(0)
  expect(view.get('[role=status]').text()).toContain('Aucun résultat')
  await view.get('button[aria-label="Effacer la recherche"]').trigger('click')
  expect(document.activeElement).toBe(input.element)
  await view.findAll('button')[0].trigger('click')
  expect(items()).toHaveLength(4)
  await items()[1].get('.fv-structure-toggle').trigger('click')
  expect(items()).toHaveLength(3)
  await view.findAll('button')[1].trigger('click')
  expect(items()).toHaveLength(1)
  await view.setProps({ selectedId: city.id })
  expect(items()[2].text()).toContain('Localité')
})

test('returns focus to the surviving parent after removal without stealing search focus', async () => {
  const { view, current, input } = setup(city.id)
  await current().trigger('click')
  await nextTick()
  await view.setProps({ root: projectStructure(adapter, false, undefined) })
  await nextTick()
  expect(current().text()).toContain('client')
  expect(document.activeElement).toBe(current().element)
  expect(view.emitted('update:selectedId')?.at(-1)).toEqual([client.id])
  input.element.focus()
  await view.setProps({ root, locale: 'es' })
  await nextTick()
  expect(input.attributes('aria-label')).toBe('Buscar en el árbol')
  expect(document.activeElement).toBe(input.element)
})

test('reveals a selected row moved under another parent and keeps focus by identity', async () => {
  const { view, current, items } = setup(city.id)
  await current().trigger('click')
  await nextTick()
  await view.setProps({
    root: {
      ...root,
      children: [
        { ...client, children: [] },
        {
          ...total,
          kind: 'object',
          capabilities: ['expand', 'inspect'],
          children: [{ ...city, path: ['total', 'city'] }],
        },
      ],
    },
  })
  await nextTick()
  expect(items()[2].attributes('aria-expanded')).toBe('true')
  expect(current().text()).toContain('Localité')
  expect(document.activeElement).toBe(current().element)
  expect(view.emitted('update:selectedId')).toBeUndefined()
})
