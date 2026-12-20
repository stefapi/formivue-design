// Phase 7.3 — a11y (V8, cible 0) : axe-core sur le playground Vue complet —
// vue FORMIVUEDESIGN (studio assemblé comme main.ts : sources, canvas Form avec
// champs déposés, panneau de propriétés rempli) puis vue PREVIEW (bindings
// réelles de la carte Materials). Recette fork/vue-ui : Axe.run(document.body)
// + filtre des violations à nœuds réels ; le fond masqué par les modals reka
// est rendu inert au niveau APP (note 6.7 — useInertBackground dans app.ts,
// ici simplement hérité du montage réel de l'App).
// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import {
  ActionBuilder,
  GlobalActionManager,
} from '@formivue-design/action-builder'
import { DOMWrapper, mount, flushPromises } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { TreeNode } from '@formivue-design/core'
import { paletteSample } from '../widgets/palette-sample'
import { resourceKey } from '../widgets/palette-search'
import { PaletteWidget } from '../widgets/PaletteWidget'
import { App } from '../app'
import { createAdvancedPlayground } from '../extensions'
import { transformToMarkupSchemaCode } from '../widgets/MarkupSchemaWidget'
import { chartExtension } from '@formivue-design/charts-designer'
import {
  createExtensionRegistry,
  transformToSchema,
  transformToTreeNode,
} from '@formivue-design/formivue-transformer'

const delay = (ms = 80) => new Promise((r) => setTimeout(r, ms))

const mounted: any[] = []
afterEach(() => {
  while (mounted.length) {
    const { wrapper, engine } = mounted.pop()
    try {
      wrapper?.unmount()
    } catch {}
    try {
      engine?.unmount()
    } catch {}
  }
  document.body.innerHTML = ''
  localStorage.removeItem('formivue-palette-favorites')
  localStorage.removeItem('formivue-palette-recent')
  localStorage.removeItem('formivue-vue-schema')
  localStorage.removeItem('formivue-vue-schema-advanced')
  localStorage.removeItem('formivue-vue-schema-advanced-controls')
  localStorage.removeItem('formivue-document-project')
})

const runAxe = async () => {
  const { default: Axe } = await import('axe-core')
  // sémantique modale applicative (note 6.7) : reka masque les fonds des
  // dialogs par aria-hidden sans inert — l'App l'applique (useInertBackground)
  const results = await new Promise<any>((resolve, reject) => {
    Axe.run(document.body, {}, (err: unknown, r: unknown) =>
      err ? reject(err) : resolve(r),
    )
  })
  const violations = results.violations as Array<{
    id: string
    nodes: unknown[]
  }>
  const real = violations.filter((v) => v.nodes.length > 0)
  if (real.length > 0) {
    console.error(
      'violations axe :',
      JSON.stringify(
        real.map((v) => ({
          id: v.id,
          nodes: v.nodes.length,
          html: v.nodes.map(
            (n: any) => (n.html || '') + ' ||TARGET:' + (n.target?.[0] || ''),
          ),
        })),
        null,
        2,
      ),
    )
  }
  expect(real).toEqual([])
}

describe('playground formivue-vue — a11y (V8)', () => {
  beforeAll(() => {
    // #root attendu par useInertBackground + montage de l'App
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
  })

  test('requires confirmation to enable JavaScript for the current playground session', async () => {
    const confirm = vi
      .spyOn(window, 'confirm')
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true)
    try {
      const wrapper = mount(App, { attachTo: document.body })
      mounted.push({ wrapper, engine: (globalThis as any).engine })
      const button = () =>
        wrapper
          .findAll('button')
          .find(
            (candidate) => candidate.text() === 'Enable trusted JavaScript',
          )!
      await button().trigger('click')
      expect(button()).toBeDefined()
      await button().trigger('click')
      expect(wrapper.text()).toContain('Trusted JavaScript enabled')
      expect(confirm).toHaveBeenCalledTimes(2)
    } finally {
      confirm.mockRestore()
    }
  })

  test('quick insert works from the expanded canvas and respects text entry', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay()
    const tree = engine.workbench.currentWorkspace.operation.tree
    const expand = wrapper.get('.expand-workspace')
    await expand.trigger('click')
    expect(expand.attributes('aria-pressed')).toBe('true')
    const search = wrapper.get(
      '[data-slot=component-palette] input[type=search]',
    )
    await search.trigger('keydown', { ctrlKey: true, key: 'k' })
    expect(document.querySelector('.quick-dialog')).toBeNull()
    await wrapper.trigger('keydown', { ctrlKey: true, key: 'k' })
    await delay()
    const input = new DOMWrapper(
      document.querySelector<HTMLInputElement>('.quick-dialog input')!,
    )
    await input.setValue('nonexistentcomponent')
    await input.trigger('keydown', { key: 'Enter' })
    expect(tree.children).toHaveLength(0)
    await input.setValue('date')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(
      document
        .querySelectorAll('.quick-dialog [role=option]')[1]
        .getAttribute('aria-selected'),
    ).toBe('true')
    await runAxe()
    await input.trigger('keydown', { key: 'Enter' })
    await delay()
    expect(tree.children).toHaveLength(1)
    expect(tree.children[0].props['x-component']).toBe('DatePicker.RangePicker')
    expect(document.querySelector('.quick-dialog')).toBeNull()
    await wrapper.trigger('keydown', { key: 'Escape' })
    expect(expand.attributes('aria-pressed')).toBe('false')
    await search.setValue('mot de passe')
    await search.trigger('keydown', { key: 'Enter' })
    expect(tree.children.at(-1).props['x-component']).toBe('Password')
  })

  test('the empty canvas opens quick insert and business actions stay outside the tab list', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    mounted.push({ wrapper, engine: (globalThis as any).engine })
    await delay()
    const rail = wrapper.get('.dn-composite-panel-rail')
    await vi.waitFor(() =>
      expect(rail.findAll('.business-tool')).toHaveLength(4),
    )
    expect(rail.find('[role=tablist] .business-tool').exists()).toBe(false)
    expect(wrapper.find('.dn-main-panel-header .business-tool').exists()).toBe(
      false,
    )
    await wrapper.get('.canvas-add').trigger('click')
    await vi.waitFor(() =>
      expect(document.querySelector('.quick-dialog input')).not.toBeNull(),
    )
  })

  test('studio menu toggles without replacing the canvas welcome or its workspace', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay()
    const github = wrapper.get(
      '.dn-main-panel-header .studio-files a.studio-github',
    )
    expect(github.attributes('href')).toBe(
      'https://github.com/stefapi/formivue-design',
    )
    expect(github.text()).toContain('GitHub')
    const menu = wrapper.get('button[aria-label="Studio menu"]')
    const welcome = wrapper.get('.canvas-welcome')
    expect(welcome.text()).toContain('Build your form')
    for (const expanded of ['true', 'false']) {
      await menu.trigger('click')
      expect(menu.attributes('aria-expanded')).toBe(expanded)
      expect(wrapper.get('[data-menu-open]').attributes('data-menu-open')).toBe(
        expanded,
      )
      expect(wrapper.get('.canvas-welcome').element).toBe(welcome.element)
    }
    await menu.trigger('click')
    const workshop = wrapper.get('.studio-workshops a[href*="translations=1"]')
    expect(new URL(workshop.attributes('href')).searchParams.get('demo')).toBe(
      'business',
    )
    expect(workshop.attributes('target')).toBe('_blank')
    expect(
      wrapper.get('.studio-workshops a[href*="legacy=5"]').attributes('href'),
    ).not.toContain('translations=')
    const picker = wrapper.get('.studio-preferences select')
    ;(picker.element as HTMLSelectElement).focus()
    await picker.trigger('keydown', { key: 'Escape' })
    expect(menu.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(menu.element)
    await menu.trigger('click')
    await welcome.trigger('pointerdown')
    expect(menu.attributes('aria-expanded')).toBe('false')
    engine.workbench.setWorkbenchType('PREVIEW')
    await vi.waitFor(() =>
      expect(wrapper.find('.empty-preview button').exists()).toBe(true),
    )
    await wrapper.get('.empty-preview button').trigger('click')
    expect(engine.workbench.type).toBe('FORMIVUEDESIGN')
  })

  test('palette filters synonyms, previews without editing and remembers favorites and insertions', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay()
    const tree = engine.workbench.currentWorkspace.operation.tree
    const palette = wrapper.get('[data-slot=component-palette]')
    const search = palette.get('input[type=search]')
    const keys = () =>
      palette
        .findAll('[data-palette-key]')
        .map((tile) => tile.attributes('data-palette-key'))
    const tab = (label: string) =>
      palette
        .findAll('button')
        .find((button) => button.text() === label)!
        .trigger('click')
    expect(new Set(keys()).size).toBe(keys().length)
    await palette.get('[aria-label="Collapse categories"]').trigger('click')
    expect(palette.find('.dn-resource.expand').exists()).toBe(false)
    await search.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(
      palette.get('.dn-resource-header').element,
    )
    await palette.get('[aria-label="Expand categories"]').trigger('click')
    await palette.get('[aria-label="List view"]').trigger('click')
    expect(palette.attributes('data-view')).toBe('list')
    expect(localStorage.getItem('formivue-palette-view')).toBe('list')
    const tiles = palette.findAll('[data-designer-source-id]')
    await tiles[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(tiles[1].element)
    await palette.get('[aria-label="Grid view"]').trigger('click')
    await tiles[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(tiles[2].element)
    await search.setValue('PIÈCE JOINTE')
    expect(keys()).toContain('Upload')
    await search.setValue('no-such-widget')
    expect(palette.get('[role=status]').text()).toBe('No matching components')
    await search.setValue('mot de passe')
    expect(keys()).toEqual(['Password'])
    await palette.get('[aria-label^="Add to favorites"]').trigger('click')
    await search.setValue('')
    await tab('Favorites')
    expect(keys()).toEqual(['Password'])
    expect(
      JSON.parse(localStorage.getItem('formivue-palette-favorites')),
    ).toEqual(['Password'])
    const before = tree.children.length
    await palette.get('[aria-label^="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(
        document.querySelector(
          '[data-palette-dialog] [data-slot=palette-preview][data-studio-preview] input',
        ),
      ).toBeTruthy(),
    )
    const password = new DOMWrapper(
      document.querySelector(
        '[data-slot=palette-preview] input',
      ) as HTMLInputElement,
    )
    expect(password.element.value).not.toBe('')
    await password.setValue('preview-only')
    expect(tree.children).toHaveLength(before)
    const insert = [
      ...document.querySelectorAll<HTMLButtonElement>('[role=dialog] button'),
    ].find((button) => button.textContent === 'Insert')
    insert.click()
    await delay()
    expect(tree.children).toHaveLength(before + 1)
    expect(tree.children.at(-1).props.default).toBeUndefined()
    expect(tree.children.at(-1).props.title).not.toBe('Travel account password')
    expect(wrapper.find('.canvas-welcome').exists()).toBe(false)
    await tab('All')
    const source = palette.get(
      '[data-palette-key=Input] [data-designer-source-id]',
    )
    await source.trigger('click', { detail: 1 })
    await source.trigger('click', { detail: 2 })
    await source.trigger('dblclick', { detail: 2 })
    expect(tree.children).toHaveLength(before + 2)
    expect(tree.children.at(-1).props['x-component']).toBe('Input')
    await tab('Recent')
    expect(keys()).toEqual(['Input', 'Password'])
    await palette.get('[data-designer-source-id]').trigger('click')
    expect(keys()).toEqual(['Input', 'Password'])
    expect(tree.children).toHaveLength(before + 3)
    await tab('Favorites')
    await palette.get('[aria-label^="Remove from favorites"]').trigger('click')
    expect(keys()).toEqual([])
  })

  test('restores saved components and previews an editable grid without altering the template', async () => {
    localStorage.setItem(
      'formivue-palette-favorites',
      JSON.stringify(['FormGrid', 'missing', 'FormGrid']),
    )
    localStorage.setItem(
      'formivue-palette-recent',
      JSON.stringify(['Input', 'missing']),
    )
    const wrapper = mount(App, { attachTo: document.body })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay()
    const palette = wrapper.get('[data-slot=component-palette]')
    await palette
      .findAll('button')
      .find((b) => b.text() === 'Recent')!
      .trigger('click')
    expect(palette.findAll('[data-palette-key]')).toHaveLength(1)
    await palette
      .findAll('button')
      .find((b) => b.text() === 'Favorites')!
      .trigger('click')
    expect(palette.findAll('[data-palette-key]')).toHaveLength(1)
    await palette.get('[aria-label^=Preview]').trigger('click')
    await vi.waitFor(() =>
      expect(
        document.querySelectorAll(
          '[data-palette-dialog] [data-slot=palette-preview][data-studio-preview] input',
        ),
      ).toHaveLength(3),
    )
    const dialog = new DOMWrapper(document.querySelector('[role=dialog]'))
    await dialog
      .findAll('button')
      .find((button) => button.text() === 'Insert')!
      .trigger('click')
    await delay()
    const grid =
      engine.workbench.currentWorkspace.operation.tree.children.at(-1)
    expect(grid.props['x-component']).toBe('FormGrid')
    expect(
      grid.children.every((column: TreeNode) => !column.children.length),
    ).toBe(true)
  })

  test('inserts a fresh localized example only on request, preserving nested defaults and recent items', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay()
    const tree: TreeNode = engine.workbench.currentWorkspace.operation.tree
    const open = async (key: string) => {
      await wrapper
        .get(`[data-palette-key="${key}"] [aria-label^=Preview]`)
        .trigger('click')
      await vi.waitFor(() =>
        expect(document.querySelector('[data-palette-dialog]')).toBeTruthy(),
      )
      const dialog = new DOMWrapper(
        document.querySelector('[data-palette-dialog]'),
      )
      const choice = dialog.get<HTMLInputElement>('[data-include-sample] input')
      expect(choice.element.checked).toBe(false)
      await choice.setValue(true)
      return dialog
    }
    const add = async (key: string) => {
      const dialog = await open(key)
      if (key === 'FormGrid')
        await dialog
          .get('[data-slot=palette-preview] input')
          .setValue('private trial')
      await dialog.get('footer button').trigger('click')
      await delay()
      return tree.lastChild!
    }
    const grid = await add('FormGrid')
    const second = await add('FormGrid')
    expect(grid.id).not.toBe(second.id)
    expect(grid.children[0].children[0].id).not.toBe(
      second.children[0].children[0].id,
    )
    expect(grid.children.map((col) => col.children[0].props.default)).toEqual([
      'Paris',
      'Lyon',
      'TGV 6611',
    ])
    expect(JSON.stringify(tree.serialize())).not.toContain('private trial')
    const table = await add('ArrayTable')
    const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const schema = exported.schema.properties[table.id]
    expect(schema.default).toHaveLength(4)
    expect(schema.items.properties.cost.properties.amount['x-component']).toBe(
      'NumberPicker',
    )
    expect(
      JSON.parse(localStorage.getItem('formivue-palette-recent')).slice(0, 2),
    ).toEqual(['ArrayTable', 'FormGrid'])
    const dialog = await open('ArrayTable')
    await dialog.get('[data-include-sample] input').setValue(false)
    await dialog.get('footer button').trigger('click')
    await delay()
    expect(tree.lastChild.props.default).toBeUndefined()
    expect(tree.lastChild.children).toHaveLength(0)
  })

  test('the sidebar opens the data model in place of the component palette', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    mounted.push({ wrapper, engine: (globalThis as any).engine })
    const modelTab = wrapper.get('button[role="tab"]:last-child')
    expect(modelTab.text()).toBe('Data model')
    expect(wrapper.find('[data-designer-source-id]').exists()).toBe(true)

    await modelTab.trigger('click')
    await vi.waitFor(() =>
      expect(wrapper.find('.data-model-view').exists()).toBe(true),
    )
    expect(modelTab.attributes('aria-selected')).toBe('true')
    expect(wrapper.find('.dn-composite-panel-tabs-content').exists()).toBe(
      false,
    )

    const source = () =>
      wrapper.get<HTMLTextAreaElement>(
        'textarea[aria-label="data.schema.json"]',
      )
    await wrapper.get('button[aria-label="Add field"]').trigger('click')
    const name = wrapper.get('input[data-field-name="/properties/field"]')
    await name.setValue('customer')
    await name.trigger('blur')
    expect(JSON.parse(source().element.value).properties.customer).toEqual({
      type: 'string',
    })
    const valid = source().element.value
    const nested = {
      type: 'object',
      properties: {
        orders: {
          type: 'array',
          items: {
            type: 'object',
            properties: { 'a/b': { type: 'number', title: 'Montant réglé' } },
          },
        },
      },
    }
    await source().setValue(JSON.stringify(nested))
    const find = wrapper.get('.schema-builder .fv-structure-search input')
    await find.setValue('nonexistent')
    expect(wrapper.get('.schema-builder [role=status]').text()).toContain(
      'No results',
    )
    await find.trigger('keydown', { key: 'Escape' })
    expect(wrapper.get('.schema-builder [role=status]').text()).toBe('')
    await find.setValue('regle')
    const field = '[data-field-name="/properties/orders/items/properties/a~1b"]'
    expect(wrapper.find(field).exists()).toBe(false)
    await find.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(wrapper.get(field).element).toBeDefined()
    expect(document.activeElement).toBe(
      wrapper.get('.schema-builder [aria-selected=true]').element,
    )
    expect(JSON.parse(source().element.value)).toEqual(nested)
    await source().setValue('{')
    expect(source().element.value).toBe('{')
    expect(wrapper.find('.schema-builder').exists()).toBe(false)
    await source().setValue(
      JSON.stringify({
        ...JSON.parse(valid),
        properties: { customer: { type: 'integer', minimum: 0 } },
      }),
    )
    await wrapper.findAll('.schema-builder [role=treeitem]')[1].trigger('click')
    expect(
      wrapper.get<HTMLSelectElement>('[data-field-type="/properties/customer"]')
        .element.value,
    ).toBe('integer')
    await runAxe()
    await wrapper
      .get('button[aria-label="Field settings · customer"]')
      .trigger('click')
    const dialog = new DOMWrapper(document.body).get('[role="dialog"]')
    expect(dialog.get('[role="tab"][aria-selected="true"]').text()).toBe(
      'Validation',
    )
    await runAxe()
    await dialog
      .get('[role="tab"]:last-child')
      .trigger('keydown', { key: 'Enter' })
    expect(dialog.find('input[type="search"]').exists()).toBe(true)
    await runAxe()
    await dialog
      .findAll('button')
      .find((button) => button.text() === 'Close settings')
      .trigger('click')

    const workspaceButton = (label: string) =>
      wrapper
        .findAll('.dn-workspace-panel button')
        .find((button) => button.text() === label)!
    await workspaceButton('JSON documents').trigger('click')
    await vi.waitFor(() =>
      expect(workspaceButton('Back to data model')).toBeDefined(),
    )
    await wrapper
      .get('select[aria-label="JSON document"]')
      .setValue('dataSchema')
    expect(JSON.parse(source().element.value).properties.customer.minimum).toBe(
      0,
    )
    await workspaceButton('Back to data model').trigger('click')
    await vi.waitFor(() =>
      expect(wrapper.find('.data-model-view').exists()).toBe(true),
    )
    expect(modelTab.attributes('aria-selected')).toBe('true')
    expect(wrapper.find('[data-designer-source-id]').exists()).toBe(false)
    expect(JSON.parse(source().element.value).properties.customer.minimum).toBe(
      0,
    )

    await modelTab.trigger('click')
    await wrapper.get('button[role="tab"]:first-child').trigger('click')
    expect(wrapper.find('.data-model-view').exists()).toBe(false)
    expect(wrapper.find('.dn-viewport').exists()).toBe(true)
    expect(wrapper.find('[data-designer-source-id]').exists()).toBe(true)
  })

  test('an absent extension stays visible and preserves its JSON settings', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    mounted.push({ wrapper })
    await delay(150)
    const tree = (globalThis as any).engine.workbench.ensureWorkspace({
      id: 'form',
    }).operation.tree
    const config = { unit: 'km', bounds: [1, 25] }
    tree.append(
      new TreeNode({
        componentName: 'Field',
        props: {
          name: 'distance',
          type: 'number',
          'x-component': 'OptionalMeter',
          'x-component-props': config,
        },
      }),
    )
    await nextTick()
    expect(
      wrapper.get('[data-missing-component="OptionalMeter"]').text(),
    ).toContain('OptionalMeter')
    const schema = JSON.parse(JSON.stringify(transformToSchema(tree)))
    const reopened = transformToTreeNode(schema)
    expect(
      reopened.children?.find(
        (child) => child.props?.['x-component'] === 'OptionalMeter',
      )?.props?.['x-component-props'],
    ).toEqual(config)
    const registry = createExtensionRegistry([
      {
        id: 'meter',
        materials: {
          OptionalMeter: (props: { unit: string }) => h('output', props.unit),
        },
      },
    ])
    const { SchemaField } = createSchemaField({
      components: registry.materials,
    })
    const form = createForm()
    const runtime = mount({
      render: () =>
        h(
          FormProvider,
          { form },
          { default: () => h(SchemaField, { schema: schema.schema }) },
        ),
    })
    expect(runtime.get('output').text()).toBe('km')
    runtime.unmount()
  })

  test('vue FORMIVUEDESIGN : studio complet + champs déposés + panneau rempli = 0 violation', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    mounted.push({ wrapper })
    await delay(150)

    // champs réels dans le canvas (même forme que les resources déposées au
    // M1) : Field/Input décoré FormItem, conteneur Card, Select, DatePicker —
    // le panneau de propriétés exige une sélection pour se remplir
    const engine = (globalThis as any).engine
    const workspace = engine.workbench.ensureWorkspace({ id: 'form' })
    const tree = workspace.operation.tree
    tree.append(
      new TreeNode({
        id: 'fld-name',
        componentName: 'Field',
        props: {
          type: 'string',
          title: 'Customer Name',
          'x-decorator': 'FormItem',
          'x-component': 'Input',
        },
      }),
      new TreeNode({
        id: 'card-1',
        componentName: 'Field',
        props: { type: 'void', 'x-component': 'Card', title: 'Card' },
        children: [
          new TreeNode({
            id: 'fld-date',
            componentName: 'Field',
            props: {
              type: 'string',
              title: 'Date',
              'x-decorator': 'FormItem',
              'x-component': 'DatePicker',
              'x-component-props': {
                placeholder: 'Select a delivery date',
                showTime: true,
              },
            },
          }),
        ],
      }),
    )
    workspace.operation.selection.select('fld-name')
    await delay(600)

    expect(
      wrapper
        .get('nav[aria-label="Designer mode"] [aria-current="page"]')
        .text(),
    ).toBe('Standard')
    expect(wrapper.text()).not.toContain('Advanced inputs')
    expect(document.querySelector('.dn-viewport')).toBeTruthy()
    expect(document.querySelector('.dn-settings-panel')).toBeTruthy()
    expect(
      document.querySelectorAll('[data-designer-source-id]').length,
    ).toBeGreaterThan(10)
    expect(wrapper.get('.dn-viewport [data-slot="date-picker"]').text()).toBe(
      'Select a delivery date',
    )
    expect(
      wrapper
        .get('.dn-viewport [data-slot="date-picker-field"] input[type="time"]')
        .attributes('disabled'),
    ).toBeDefined()
    await runAxe()

    // Search includes collapsed sections and focuses the actual editor.
    const inspector = wrapper.get('.dn-settings-panel')
    const search = inspector.get('input[type="search"]')
    await inspector.get('[title="Collapse sections"]').trigger('click')
    const general = inspector.get('[data-settings-section="general"] > button')
    expect(general.attributes('aria-expanded')).toBe('false')
    await search.setValue('title')
    expect(inspector.get('.settings-matches button').text()).toContain('Title')
    await search.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(
      inspector.get('.settings-matches button').element,
    )
    await inspector.get('.settings-matches button').trigger('click')
    await nextTick()
    expect(general.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(
      inspector.get('[id="settings-general.title"]').element,
    )
    expect(inspector.find('.settings-matches').exists()).toBe(false)
    await inspector.get('[title="Expand sections"]').trigger('click')
    await search.setValue('xyzzy')
    expect(inspector.get('[role="status"]').text()).toBe('No matching settings')
    await search.trigger('keydown', { key: 'Escape' })
    expect(inspector.find('.settings-matches').exists()).toBe(false)

    // vue PREVIEW : bindings réelles (panneau + canvas coupés par le
    // workbench.type — réaction observée, pas supposée)
    const previewBtn = document
      .querySelector('[aria-label="Preview"]')
      ?.closest('button')
    ;(previewBtn as HTMLElement)?.click()
    await delay(600)
    await nextTick()
    expect((globalThis as any).engine.workbench.type).toBe('PREVIEW')
    expect(document.querySelector('.dn-settings-panel')).toBeNull()
    expect(document.querySelector('.dn-viewport')).toBeNull()
    await wrapper.get('[data-slot="date-picker"]').trigger('click')
    await nextTick()
    expect(document.querySelector('[data-slot="calendar-grid"]')).toBeTruthy()
    await runAxe()

    engine.workbench.setWorkbenchType('JSONTREE')
    const documents = 'select[aria-label="JSON document"]'
    await vi.waitFor(() => expect(wrapper.find(documents).exists()).toBe(true))
    await wrapper.get(documents).setValue('data')
    await wrapper
      .get('textarea[aria-label="data.json"]')
      .setValue(JSON.stringify({ 'fld-name': 'Imported customer' }))
    await wrapper
      .findAll('button')
      .find((button) => button.text() === 'Apply to preview')
      .trigger('click')
    await runAxe()
    engine.workbench.setWorkbenchType('PREVIEW')
    await vi.waitFor(() => {
      expect(
        wrapper
          .findAll('input')
          .some((input) => input.element.value === 'Imported customer'),
      ).toBe(true)
    })

    wrapper.unmount()
    engine.unmount()
  }, 30000)

  test('generated markup imports only the registered materials', () => {
    const tree = new TreeNode({ componentName: 'Form' })
    const code = transformToMarkupSchemaCode(tree, true)
    expect(code).toContain('RichTextMaterials')
    expect(code).not.toContain('charts-runtime')
    expect(code).not.toContain('ChartMaterials')
    expect(transformToMarkupSchemaCode(tree, true, true)).toContain(
      '...ChartMaterials',
    )
    for (const profile of ['classic', 'network', 'maps'] as const) {
      const markup = transformToMarkupSchemaCode(tree, true, true, profile)
      expect(markup).toContain('charts-runtime/classic')
      expect(markup).toContain('...ClassicMaterials')
      expect(markup).not.toContain("charts-runtime'")
      expect(markup.includes('charts-runtime/network')).toBe(
        profile === 'network',
      )
      expect(markup.includes('charts-runtime/maps')).toBe(profile === 'maps')
    }
  })

  test('the advanced profile works without the chart extension', async () => {
    const advanced = createAdvancedPlayground()
    expect(advanced.materials.DataTable).toBeTruthy()
    expect(advanced.documentContracts.resolve('DataTable')).toBeDefined()
    expect(advanced.components.BarChart).toBeUndefined()
    expect(advanced.materials.BarChart).toBeUndefined()
    expect(advanced.documentContracts.resolve('BarChart')).toBeUndefined()
    expect(
      advanced.sections.some((section) => section.id === 'chart-mapping'),
    ).toBe(false)
    const wrapper = mount(App, { attachTo: document.body, props: { advanced } })
    mounted.push({ wrapper, engine: (globalThis as any).engine })
    await delay(150)
    expect(
      wrapper.findAll('.dn-advanced-resource [data-designer-source-id]'),
    ).toHaveLength(39)
    expect(wrapper.find('.dn-chart-resource').exists()).toBe(false)
    expect(wrapper.find('a[href*="mode=charts"]').exists()).toBe(false)
    expect(wrapper.find('a[href*="mode=live-documents"]').exists()).toBe(false)
    expect(
      wrapper
        .get('nav[aria-label="Designer mode"] [aria-current="page"]')
        .text(),
    ).toBe('Advanced')
  })

  test('each palette sample has its own data and survives schema export in all three languages', async () => {
    const wrapper = mount(App, {
      attachTo: document.body,
      props: { advanced: createAdvancedPlayground([chartExtension]) },
    })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay(150)
    const groups = wrapper.getComponent(PaletteWidget).props('groups')
    const resources = groups.flatMap((group) =>
      group.sources.flatMap((source) => source.Resource ?? []),
    )
    expect(resources.map(resourceKey)).toEqual(
      expect.arrayContaining([
        'Input',
        'Button',
        'Submit',
        'Reset',
        'ArrayTable',
        'Descriptions',
        'RichText',
        'BarChart',
        'FlowMap',
      ]),
    )
    for (const resource of resources) {
      const key = resourceKey(resource)
      const nodes = resource.node.children.map((child) => child.serialize())
      const original = JSON.stringify(nodes)
      for (const lang of ['en', 'fr', 'es'] as const) {
        const children = paletteSample(key, nodes, lang)
        expect(JSON.stringify(children), key).not.toBe(original)
        const { schema } = transformToSchema({
          componentName: 'Form',
          children,
        })
        const [field] = Object.values(schema.properties)
        expect(field, key).toBeDefined()
        if (key === 'Input')
          expect(field.title).toBe(
            { en: 'Full name', fr: 'Nom complet', es: 'Nombre completo' }[lang],
          )
        if (key === 'Descriptions')
          expect(field['x-component-props'].staticItems[0].value).toBe(
            'Camille Martin',
          )
        if (key === 'ArrayTable') expect(field.default).toHaveLength(4)
        if (key === 'BarChart')
          expect(field['x-component-props'].series[0].title).toBe(
            { en: 'Rail', fr: 'Train', es: 'Tren' }[lang],
          )
        expect(JSON.stringify(nodes), key).toBe(original)
      }
    }
  })

  test('advanced palette, editable steps and preview share the same materials', async () => {
    const wrapper = mount(App, {
      attachTo: document.body,
      props: {
        advanced: createAdvancedPlayground([chartExtension]),
      },
    })
    const engine = (globalThis as any).engine
    mounted.push({ wrapper, engine })
    await delay(150)
    expect(
      wrapper
        .get('nav[aria-label="Designer mode"] [aria-current="page"]')
        .text(),
    ).toBe('Advanced + charts')
    for (const group of [
      'Selection',
      'Advanced inputs',
      'Data',
      'Indicators',
      'Journeys',
      'Advanced layouts',
    ])
      expect(wrapper.text()).toContain(group)
    expect(wrapper.text()).toContain('Questionnaire')
    const advancedTiles = wrapper.findAll(
      '.dn-advanced-resource [data-designer-source-id]',
    )
    expect(advancedTiles).toHaveLength(39)
    const chartTiles = wrapper.findAll(
      '.dn-chart-resource [data-designer-source-id]',
    )
    expect(chartTiles).toHaveLength(20)
    const palette = wrapper.get('[data-slot=component-palette]')
    const keys = palette
      .findAll('[data-palette-key]')
      .map((tile) => tile.attributes('data-palette-key'))
    expect(new Set(keys).size).toBe(keys.length)
    const search = palette.get('input[type=search]')
    await search.setValue('camembert')
    expect(
      palette
        .findAll('[data-palette-key]')
        .map((tile) => tile.attributes('data-palette-key')),
    ).toEqual(['PieChart'])
    expect(palette.get('.dn-resource-header').attributes('aria-expanded')).toBe(
      'true',
    )
    await search.setValue('')
    expect(chartTiles.some((tile) => tile.text() === 'Sankey')).toBe(true)
    expect(
      advancedTiles.every((tile) =>
        tile.find('svg[aria-hidden="true"]').exists(),
      ),
    ).toBe(true)
    const paletteLabels = wrapper
      .findAll('[data-designer-source-id]')
      .map((source) => source.text())
    for (const name of ['Accordion', 'Collapse', 'Alert']) {
      expect(paletteLabels).not.toContain(name)
    }

    const tree = engine.workbench.ensureWorkspace({ id: 'form' }).operation.tree
    const before = tree.children.length
    const tile = palette.get(
      '[data-palette-key=Questionnaire] [data-designer-source-id]',
    )
    await tile.trigger('click', { detail: 1 })
    await tile.trigger('click', { detail: 2 })
    await tile.trigger('dblclick', { detail: 2 })
    expect(tree.children).toHaveLength(before + 1)
    const questionnaire = tree.children.at(-1)
    await delay(100)
    const canvas = wrapper.get('.dn-viewport')
    expect(canvas.text()).toContain('Question 1')
    const firstStepId = questionnaire.children[0].id
    expect(
      canvas.findAll(`[data-designer-node-id="${firstStepId}"]`),
    ).toHaveLength(1)
    await canvas
      .findAll('button')
      .find((button) => button.text() === '+ Question')
      .trigger('click')
    expect(questionnaire.children).toHaveLength(2)
    questionnaire.children[0].append(
      new TreeNode({
        componentName: 'Field',
        props: {
          name: 'tags',
          type: 'array',
          title: 'Keywords',
          'x-decorator': 'FormItem',
          'x-component': 'TagsInput',
        },
      }),
    )
    await delay(100)
    expect(canvas.find('input[aria-label="Keywords"]').exists()).toBe(true)
    await runAxe()

    await wrapper.get('[aria-label="Preview"]').trigger('click')
    const field = await vi.waitFor(() =>
      wrapper.get('[data-studio-preview] input[aria-label="Keywords"]'),
    )
    expect(engine.workbench.type).toBe('PREVIEW')
    await field.setValue('alpha')
    await field.trigger('keydown', { key: 'Enter' })
    expect(wrapper.text()).toContain('alpha')
    await runAxe()
  }, 30000)
})

test('announces translation steps and returns focus after cancelling a batch', async () => {
  localStorage.setItem(
    'formivue-vue-schema',
    JSON.stringify({
      canvas: {
        componentName: 'Form',
        props: { i18n: { locales: ['en', 'fr'], defaultLocale: 'en' } },
        children: [
          {
            id: 'city',
            componentName: 'Field',
            props: {
              type: 'string',
              name: 'city',
              title: 'City',
              'x-component': 'Input',
            },
          },
        ],
      },
    }),
  )
  const wrapper = mount(App, { attachTo: document.body })
  mounted.push({ wrapper, engine: (globalThis as any).engine })
  const body = new DOMWrapper(document.body)
  const trigger = wrapper.get('[data-translation-manager]')
  const click = async (label: string) =>
    body
      .findAll('[role=dialog] button')
      .find((button) => button.text() === label)!
      .trigger('click')
  await trigger.trigger('click')
  await vi.waitFor(() =>
    expect(
      document.activeElement ===
        body.get('[role=dialog] input[type=search]').element,
    ).toBe(true),
  )
  await runAxe()
  await click('Bulk edit')
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toMatch(/^Bulk edit/),
  )
  await runAxe()
  await body.get('[role=dialog] textarea').setValue('Ville')
  await click('Preview')
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toBe('Preview changes'),
  )
  await runAxe()
  await click('Cancel')
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toBe('Bulk edit'),
  )
  await body.get('[role=dialog]').trigger('keydown', { key: 'Escape' })
  await vi.waitFor(() =>
    expect(document.activeElement === trigger.element).toBe(true),
  )
}, 20000)

test('action editor, simulation diagnostics, JSON and global library expose accessible controls', async () => {
  const root = document.createElement('main')
  document.body.appendChild(root)
  const steps = [{ id: 'review', type: 'form.validate' as const }]
  const view = mount(ActionBuilder, {
    attachTo: root,
    props: {
      document: { version: 1, events: { click: steps } },
      fields: [],
      locale: 'fr',
    },
  })
  mounted.push({ wrapper: view })
  await runAxe()
  const json = view.get<HTMLButtonElement>('[data-actions-json]')
  json.element.focus()
  await json.trigger('click')
  expect(document.activeElement === json.element).toBe(true)
  await runAxe()
  await view.get('[data-actions-simulation]').trigger('click')
  await view.get('[data-action-scenario]').setValue('{')
  await view.get('[data-action-run]').trigger('click')
  const error = view.get('[role=alert]')
  expect(
    view.get('textarea').attributes('aria-describedby').split(' '),
  ).toContain(error.attributes('id'))
  await runAxe()
  await view.get('textarea').setValue('{}')
  await view.get('[data-action-run]').trigger('click')
  await flushPromises()
  expect(view.get('[role=status]').text()).toContain('Échec')
  expect(view.get('ol').attributes('tabindex')).toBe('0')
  await runAxe()
  view.unmount()
  mounted.pop()
  const inline = mount(ActionBuilder, {
    attachTo: root,
    props: {
      inline: true,
      document: {
        version: 1,
        events: { click: [...steps, { id: 'send', type: 'form.submit' }] },
      },
      fields: [],
      locale: 'es',
    },
  })
  mounted.push({ wrapper: inline })
  await inline.get('[data-step-operation=edit]').trigger('click')
  await inline.get('[data-step-operation=down]').trigger('click')
  await flushPromises()
  expect(inline.get('.fv-actions-announcement').text()).toContain('Paso movido')
  await runAxe()
  inline.unmount()
  mounted.pop()
  const manager = mount(GlobalActionManager, {
    attachTo: root,
    props: {
      library: {
        version: 1,
        actions: [{ id: 'review', name: 'Review', steps }],
      },
      context: { fields: [], locale: 'en' },
      usages: [],
    },
  })
  mounted.push({ wrapper: manager })
  await runAxe()
  await manager.get('[data-global=edit]').trigger('click')
  await manager.get('[data-global=parameter]').trigger('click')
  await runAxe()
}, 20000)
