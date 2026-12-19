import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { expect, vi, test, onTestFinished } from 'vitest'
import { createDesigner, TreeNode, GlobalRegistry } from '@formivue-design/core'
import { Designer } from '@formivue-design/vue'
import { ReactionEditorKey, ReactionsSetter } from '../index'
import {
  ReactionEditor,
  DesignerReactionEditor,
  reactionTemplate,
  fieldContext,
} from '../reaction-editor'
import type { ReactionContext } from '../reaction-structure'
import { compileExpression } from '@formivue/shared/expressions'

const context: ReactionContext = {
  locale: 'fr-FR',
  valueType: 'number',
  sources: [
    { scope: 'field', path: 'price', type: 'number' },
    { scope: 'field', path: 'price', property: 'visible', type: 'boolean' },
    { scope: 'field', path: 'title', type: 'string' },
  ],
}
function setup(initial?: ReturnType<typeof reactionTemplate>) {
  const view = mount(ReactionEditor, {
    attachTo: document.body,
    props: { context, initial },
  })
  onTestFinished(() => view.unmount())
  const click = async (label: string) => {
    await view
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
    await nextTick()
  }
  const row = async (label: string) =>
    view
      .findAll('[role=treeitem]')
      .find((el) => el.get('.fv-structure-name').text() === label)!
      .trigger('click')
  const panel = () => view.get('.fv-structure-properties')
  return { view, click, row, panel }
}
test('starts with an empty transaction, applies a numeric template and edits the typed condition', async () => {
  const { view, click, panel } = setup()
  expect(
    view.get('.fv-rx-footer .fv-rx-primary').attributes('disabled'),
  ).toBeDefined()
  await view.get('[aria-label=Modèle]').setValue('threshold')
  await click('Utiliser ce modèle')
  expect(panel().get('.fv-expression').exists()).toBe(true)
  await panel().get('[data-path="/right"] input').setValue('25')
  await panel().get('.fv-ex-samples input').setValue('26')
  expect(panel().get('output').text()).toContain('true')
  expect(view.emitted('confirm')).toBeUndefined()
  await click('Valider le brouillon')
  const draft = view.emitted('confirm')![0][0] as ReturnType<
    typeof reactionTemplate
  >
  expect(draft.dependencies[0].source.path).toBe('price')
  expect(compileExpression(draft.when).evaluate(() => 24)).toBe(false)
  expect(compileExpression(draft.when).evaluate(() => 25)).toBe(true)
  expect(draft.otherwise[0].value).toEqual({ kind: 'literal', value: false })
  expect(JSON.stringify(draft)).not.toContain('26')
})
test('creates a reaction through the inspector, repairs a type error and cancels without mutation', async () => {
  const initial = { dependencies: [], fulfill: [] }
  const { view, click, row, panel } = setup(initial)
  await row('dependencies · Dépendances')
  await click('Ajouter une dépendance')
  await panel().get('input').setValue('total')
  await panel().get('select').setValue('visible')
  await row('fulfill · Alors')
  await click('Ajouter une action')
  await panel().get('select').setValue('title')
  await click('Corriger les erreurs')
  expect(view.emitted('confirm')).toBeUndefined()
  expect(panel().text()).toContain('Type incompatible')
  await panel().get('.fv-expression select').setValue('string')
  await panel().get('.fv-expression input').setValue('Exemple')
  const json = JSON.parse(
    (view.get('.fv-rx-footer textarea').element as HTMLTextAreaElement).value,
  )
  expect(json.dependencies[0]).toMatchObject({
    name: 'total',
    property: 'visible',
  })
  expect(json.fulfill[0].value.value).toBe('Exemple')
  await click('Annuler')
  expect(view.emitted('cancel')).toHaveLength(1)
  expect(view.emitted('confirm')).toBeUndefined()
  expect(initial).toEqual({ dependencies: [], fulfill: [] })
})
test('requires confirmation before replacing a draft and rechecks the allowed sources', async () => {
  const initial = reactionTemplate('visibility', context.sources[0])
  const { view, click } = setup(initial)
  await view.get('[aria-label=Modèle]').setValue('calculation')
  await click('Utiliser ce modèle')
  expect(view.text()).toContain('Remplacer le brouillon actuel')
  await click('Remplacer')
  await view.setProps({ context: { ...context, sources: [] } })
  await click('Corriger les erreurs')
  expect(view.emitted('confirm')).toBeUndefined()
  await view.setProps({ context })
  await click('Valider le brouillon')
  const doc = view.emitted('confirm')![0][0] as typeof initial
  expect(compileExpression(doc.fulfill[0].value).evaluate(() => 12)).toBe(24)
  expect(initial.when).toBeDefined()
})
test('opens from the designer and retains only confirmed drafts on the selected field', async () => {
  GlobalRegistry.setDesignerLanguage('en-US')
  const engine = createDesigner()
  engine.workbench.ensureWorkspace()
  const { tree, selection } = engine.workbench.currentWorkspace.operation
  const root = new TreeNode({
    id: 'form',
    componentName: 'Form',
    props: { type: 'object' },
  })
  tree.append(root)
  const fields = ['price', 'total'].map(
    (name) =>
      new TreeNode({
        id: name,
        componentName: 'Field',
        props: { name, type: 'number' },
      }),
  )
  root.append(...fields)
  selection.select(fields[1])
  const onChange = vi.fn()
  const view = mount(
    () =>
      h(
        Designer as any,
        { engine },
        { default: () => h(ReactionsSetter as any, { onChange }) },
      ),
    {
      attachTo: document.body,
      global: {
        provide: { [ReactionEditorKey as symbol]: DesignerReactionEditor },
      },
    },
  )
  onTestFinished(() => view.unmount())
  const codeButton = view.get('[data-reaction-editor=code]')
  expect(codeButton.attributes('aria-label')).toBe(codeButton.text())
  const dialog = () =>
    document.querySelector('[data-reaction-dialog=visual] .fv-rx')
  const open = async () => {
    await view.get('[data-reaction-editor=open]').trigger('click')
    await vi.waitFor(() => expect(dialog()).toBeTruthy())
  }
  const click = async (label: string) => {
    ;[...dialog().querySelectorAll('button')]
      .find((el) => el.textContent === label)!
      .click()
    await nextTick()
  }
  await open()
  await click('Use template')
  await click('Save reactions')
  await vi.waitFor(() => expect(dialog()).toBeNull())
  await open()
  const saved = () =>
    dialog().querySelector<HTMLTextAreaElement>('.fv-rx-footer textarea')?.value
  const snapshot = saved()
  expect(snapshot).toBeTruthy()
  expect(fields[1].props['x-declarative-reactions']).toEqual(
    JSON.parse(snapshot!),
  )
  expect(JSON.parse(snapshot!).version).toBe(1)
  const template = dialog().querySelector<HTMLSelectElement>(
    '.fv-rx-templates select',
  )!
  template.value = 'blank'
  template.dispatchEvent(new Event('change'))
  await nextTick()
  await click('Use template')
  await click('Replace')
  expect(saved()).toBeUndefined()
  await click('Cancel')
  await vi.waitFor(() => expect(dialog()).toBeNull())
  await open()
  expect(saved()).toBe(snapshot)
  await click('Cancel')
  await vi.waitFor(() => expect(dialog()).toBeNull())
  selection.select(fields[0])
  await open()
  expect(dialog().querySelector('.fv-rx-footer textarea')).toBeNull()
  expect(onChange).not.toHaveBeenCalled()
  expect(fields[1].props['x-reactions']).toBeUndefined()
})

test('offers canonical row references without the index, template or layout nodes', () => {
  const field = (name: string, type: string) =>
    new TreeNode({ id: name, componentName: 'Field', props: { name, type } })
  const root = new TreeNode({
    id: 'form',
    componentName: 'Form',
    props: { type: 'object' },
  })
  const list = field('lines', 'array'),
    item = field('item', 'object'),
    layout = field('grid', 'void'),
    group = field('product', 'object'),
    price = field('price', 'number'),
    total = field('total', 'number')
  root.append(list)
  list.append(item)
  item.append(layout, total)
  layout.append(group)
  group.append(price)
  const catalog = fieldContext(total)
  expect(catalog.sources).toContainEqual(
    expect.objectContaining({ scope: 'self', path: 'value', type: 'number' }),
  )
  expect(catalog.targets).toEqual([
    expect.objectContaining({
      scope: 'row',
      path: 'product.price',
      type: 'number',
    }),
  ])
})

test('offers absolute totals, child subtotals and parent fields without exposing columns as writable paths', async () => {
  const field = (name: string, type: string) =>
    new TreeNode({ componentName: 'Field', props: { name, type } })
  const root = new TreeNode({
    componentName: 'Form',
    props: { type: 'object' },
  })
  const orders = field('orders', 'array'),
    order = field('order', 'object'),
    lines = field('lines', 'array'),
    line = field('line', 'object'),
    column = field('column', 'void'),
    unit = field('unit', 'number'),
    rate = field('rate', 'number'),
    subtotal = field('subtotal', 'number'),
    grand = field('grand', 'number')
  root.append(orders, grand)
  orders.append(order)
  order.append(lines, subtotal, rate)
  lines.append(line)
  line.append(column)
  column.append(unit)
  expect(fieldContext(unit).sources).toContainEqual(
    expect.objectContaining({ scope: 'row', path: '^.rate' }),
  )
  expect(fieldContext(grand).sources).toContainEqual(
    expect.objectContaining({ scope: 'field', path: 'orders.*.lines.*.unit' }),
  )
  const context = fieldContext(subtotal)
  expect(context.sources).toContainEqual(
    expect.objectContaining({ scope: 'row', path: 'lines.*.unit' }),
  )
  expect(context.targets.some((s) => s.path.includes('*'))).toBe(false)
  const view = mount(ReactionEditor, { props: { context } })
  onTestFinished(() => view.unmount())
  await view.get('.fv-rx-templates select').setValue('total')
  await view.get('.fv-rx-templates > button').trigger('click')
  await view.get('.fv-rx-footer .fv-rx-primary').trigger('click')
  expect(view.emitted('confirm')![0][0]).toMatchObject({
    fulfill: [
      {
        property: 'value',
        value: {
          kind: 'round',
          decimals: 2,
          value: {
            kind: 'aggregate',
            source: { scope: 'row', path: 'lines.*.unit' },
          },
        },
      },
    ],
  })
})
