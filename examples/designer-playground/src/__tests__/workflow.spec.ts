import { test, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createDesigner } from '@formivue-design/core'
import { transformToTreeNode } from '@formivue-design/formivue-transformer'
import { useDocumentProject } from '@formivue-design/data-model'
import {
  validateWorkflowDocument,
  createWorkflow,
  type WorkflowDocument,
} from '@formivue/workflow'
import { WorkflowWidget } from '../widgets/WorkflowWidget'

test('saves the circuit separately from simulations and restores it from the project archive', async () => {
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          layout: {
            type: 'void',
            'x-component': 'FormLayout',
            properties: {
              amount: { type: 'number', 'x-component': 'NumberPicker' },
            },
          },
        },
      },
    }),
  )
  const project = () =>
    useDocumentProject({
      extensionValidators: { workflow: validateWorkflowDocument },
      applyPreview: vi.fn(),
    })
  const model = project()
  model.setExtension('other', { ok: true })
  const show = HTMLDialogElement.prototype.showModal
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = vi.fn()
  const view = mount(WorkflowWidget, {
    props: {
      modelValue: {
        version: '1.0',
        name: 'Legacy',
        steps: [{ id: 'one', name: 'Review', role: 'manager' }],
      },
      getTree: () => tree,
      'onUpdate:modelValue': (doc: WorkflowDocument) =>
        model.setExtension('workflow', doc),
    },
  })
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text() === label)
      .trigger('click')
  try {
    await click('Workflow (1)')
    await vi.waitFor(() => expect(view.find('dialog').exists()).toBe(true))
    await click('Add approval')
    await view.findAll('li')[1].get('select').setValue('amount')
    await vi.waitFor(() =>
      expect(view.find('.fv-wf-simulation').exists()).toBe(true),
    )
    await view.get('textarea').setValue('{"amount":0}')
    await click('Submit')
    await click('Apply')
    const source = model.exportArchive(tree.serialize())
    const restored = project()
    restored.importArchive(restored.readArchive(source))
    const { workflow, other } = restored.extensions.value
    expect(other).toEqual({ ok: true })
    validateWorkflowDocument(workflow)
    expect(
      createWorkflow(workflow).submit('user', { amount: 0 }).route,
    ).toHaveLength(2)
    expect(workflow).not.toHaveProperty('history')
    const broken = JSON.parse(source)
    broken.state.extensions.workflow.steps[0].role = ''
    expect(() => restored.readArchive(JSON.stringify(broken))).toThrow()
    await view.setProps({ modelValue: workflow })
    await click('Workflow (2)')
    await view.get('input').setValue('Cancelled')
    const second = view.findAll('.fv-wf-steps > li')[1]
    expect(view.get('.workflow-index em').text()).toBe('If')
    await second.findAll('input')[1].setValue('Contrôleur')
    await click('Add approval')
    await click('Add approval')
    const search = view.get('.workflow-nav input')
    await search.setValue('controleur')
    expect(view.findAll('.workflow-index button')).toHaveLength(1)
    const focus = vi.spyOn(second.get('input').element, 'focus')
    await search.trigger('keydown', { key: 'Enter' })
    expect(focus).toHaveBeenCalledOnce()
    await search.trigger('keydown', { key: 'Escape' })
    expect(view.findAll('.workflow-index button')).toHaveLength(4)
    await click('Cancel')
    expect(workflow.steps).toHaveLength(2)
    expect(workflow.name).not.toEqual('Cancelled')
  } finally {
    view.unmount()
    HTMLDialogElement.prototype.showModal = show
    HTMLDialogElement.prototype.close = close
  }
})

test('designer toolbar persists the applied workflow across reloads', async () => {
  const { App } = await import('../app')
  const storage = 'formivue-document-project'
  const show = HTMLDialogElement.prototype.showModal
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = vi.fn()
  const mountApp = () => mount(App, { attachTo: document.body })
  let app = mountApp()
  async function click(label: string) {
    const find = () =>
      app.findAll('button').find((button) => button.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find().trigger('click')
  }
  try {
    await click('Workflow (0)')
    await vi.waitFor(() =>
      expect(app.find('.fv-workflow input').exists()).toBe(true),
    )
    await app.get('.fv-workflow input').setValue('Expense review')
    await vi.waitFor(() => expect(app.find('.fv-wf-map').exists()).toBe(true))
    await click('Add approval')
    await click('Submit')
    await app
      .get('.fv-wf-simulation > label input')
      .setValue('Receipts checked')
    await app.get('.fv-wf-saves input').setValue('Expenses')
    await click('Approve')
    await app
      .get('dialog[aria-label=Workflow]')
      .findAll('button')
      .find((button) => button.text() === 'Apply')!
      .trigger('click')
    expect(localStorage.getItem(storage)).not.toContain('Receipts checked')
    expect(
      JSON.parse(localStorage.getItem(storage)).extensions.workflow.name,
    ).toBe('Expense review')
    app.unmount()
    app = mountApp()
    await click('Workflow (2)')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves select').exists()).toBe(true),
    )
    await app.get('.fv-wf-saves select').setValue('Expenses')
    await click('Resume')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toContain(
      'Approval 2',
    )
    expect(app.get('.fv-wf-simulation ol').text()).toContain('Receipts checked')
    await click('Approve')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toBe('Approved')
    await click('Restart')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves select').exists()).toBe(true),
    )
    await app.get('.fv-wf-saves select').setValue('Expenses')
    await click('Resume')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toBe('Approved')
    expect(app.get<HTMLInputElement>('.fv-workflow input').element.value).toBe(
      'Expense review',
    )
  } finally {
    app.unmount()
    localStorage.removeItem(storage)
    localStorage.removeItem('formivue-workflow-simulation:standard:Expenses')
    localStorage.removeItem('formivue-vue-schema')
    HTMLDialogElement.prototype.showModal = show
    HTMLDialogElement.prototype.close = close
  }
})

test('the preview submits a calculated amount, snapshots it and saves it for the workflow editor', async () => {
  const { App } = await import('../app')
  const { localProjectPersistence } = await import('../service')
  const storage = 'formivue-document-project'
  const canvas = 'formivue-vue-schema'
  const save = 'formivue-workflow-simulation:standard:Calculated'
  const model = useDocumentProject({
    persistence: localProjectPersistence(storage),
    applyPreview: vi.fn(),
    extensionValidators: { workflow: validateWorkflowDocument },
  })
  const number = {
    'x-decorator': 'FormItem',
    'x-component': 'NumberPicker',
    type: 'number',
  }
  localStorage.setItem(
    canvas,
    JSON.stringify({
      schema: {
        type: 'object',
        properties: {
          units: { ...number, default: 2 },
          price: { ...number, default: 100 },
          amount: { ...number, readOnly: true },
        },
      },
    }),
  )
  model.setExtensions({
    rules: {
      version: '1.0',
      rules: [
        {
          id: 'total',
          name: 'Total',
          when: { always: true },
          then: [
            {
              action: 'setValue',
              target: 'amount',
              value: {
                formula: 'multiply',
                left: { field: 'units' },
                right: { field: 'price' },
              },
            },
          ],
        },
      ],
    },
    workflow: {
      version: '1.0',
      name: 'Purchase',
      steps: [
        { id: 'manager', name: 'Manager', role: 'manager' },
        {
          id: 'finance',
          name: 'Finance',
          role: 'finance',
          when: { field: 'amount', operator: 'gte', value: 500 },
        },
      ],
    },
  })
  const app = mount(App, { attachTo: document.body })
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-simulation').exists()).toBe(true),
    )
    const panel = app.get('.fv-wf-simulation')
    const click = (label: string) =>
      panel
        .findAll('button')
        .find((b) => b.text() === label)!
        .trigger('click')
    const units = app.get('#units')
    await units.setValue('6')
    await units.trigger('blur')
    await click('Start workflow')
    await vi.waitFor(() => expect(panel.text()).toContain('Manager → Finance'))
    await units.setValue('1')
    await units.trigger('blur')
    await panel.get('.fv-wf-saves input').setValue('Calculated')
    await click('Approve')
    const saved = JSON.parse(localStorage.getItem(save)!)
    expect(JSON.parse(saved.input)).toEqual({
      units: 6,
      price: 100,
      amount: 600,
    })
    expect(saved.snapshot.state.route).toEqual(['manager', 'finance'])
    await click('Restart')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(JSON.parse(panel.get('pre').text()).amount).toBe(100),
    )
    await panel.get('.fv-wf-saves input').setValue('Second')
    await click('Approve')
    expect(panel.get('[role=status]').text()).toBe('Approved')
  } finally {
    app.unmount()
    localStorage.removeItem('formivue-workflow-simulation:standard:Second')
    for (const key of [storage, canvas, save]) localStorage.removeItem(key)
  }
})

test('applies a graph, reloads the project and resumes a bounded loop from the preview', async () => {
  const { App } = await import('../app')
  const show = HTMLDialogElement.prototype.showModal
  const close = HTMLDialogElement.prototype.close
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = vi.fn()
  const url = location.href
  history.replaceState(null, '', '?demo=business&legacy=2')
  const open = () => mount(App, { attachTo: document.body })
  let app = open()
  const click = async (label: string) => {
    const find = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
  }
  try {
    await click('Workflow (5)')
    const nodes = () => app.findAll('.fv-wf-node')
    await vi.waitFor(() => expect(nodes()).toHaveLength(6))
    await nodes()[2].trigger('click')
    await click('Connect to…')
    await nodes()[1].trigger('click')
    const loop = () => app.findAll('.fv-wf-link')[1]
    const selects = () => loop().findAll('select')
    await selects()[2].setValue('amount')
    await selects()[3].setValue('gte')
    await loop().get('input[type=number]').setValue('500')
    await app
      .get('dialog[aria-label=Workflow]')
      .findAll('button')
      .find((b) => b.text() === 'Apply')!
      .trigger('click')
    const doc = JSON.parse(
      localStorage.getItem('formivue-document-project-business-demo-v2')!,
    ).extensions.workflow
    expect(doc.version).toBe('2.0')
    expect(doc.transitions.at(-1).limit).toBe(1)
    app.unmount()
    app = open()
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".amount"]').exists()).toBe(true),
    )
    await app.get('[id$=".amount"]').setValue('600')
    await app.get('[id$=".amount"]').trigger('blur')
    await app.get('[id$=".reason"]').setValue('Conference')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves input').exists()).toBe(true),
    )
    await app.get('.fv-wf-saves input').setValue('Loop')
    await click('Approve')
    await click('Approve')
    expect(app.get('.fv-wf-simulation').text()).toContain(
      'Manager → Finance → Manager',
    )
    app.unmount()
    app = open()
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves select').exists()).toBe(true),
    )
    await app.get('.fv-wf-saves select').setValue('Loop')
    await click('Resume')
    await click('Approve')
    await click('Approve')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toBe('Approved')
  } finally {
    app.unmount()
    for (const key of [
      'formivue-document-project-business-demo-v2',
      'formivue-vue-schema-business-demo-v2',
      'formivue-workflow-simulation:standard-business-demo-v2:Loop',
    ])
      localStorage.removeItem(key)
    history.replaceState(null, '', url)
    HTMLDialogElement.prototype.showModal = show
    HTMLDialogElement.prototype.close = close
  }
})
