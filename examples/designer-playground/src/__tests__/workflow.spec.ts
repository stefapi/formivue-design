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
    await click('Workflow (0)')
    await click('Add approval')
    await view.findAll('li')[1].get('select').setValue('amount')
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
    await click('Cancel')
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
    await app.get('.fv-workflow input').setValue('Expense review')
    await click('Add approval')
    await click('Submit')
    await app
      .get('.fv-wf-simulation > label input')
      .setValue('Receipts checked')
    await click('Approve')
    await app.get('.fv-wf-saves input').setValue('Expenses')
    await click('Save instance')
    await click('Apply')
    expect(localStorage.getItem(storage)).not.toContain('Receipts checked')
    expect(
      JSON.parse(localStorage.getItem(storage)).extensions.workflow.name,
    ).toBe('Expense review')
    app.unmount()
    app = mountApp()
    await click('Workflow (2)')
    await app.get('.fv-wf-saves select').setValue('Expenses')
    await click('Resume')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toContain(
      'Approval 2',
    )
    expect(app.get('.fv-wf-simulation ol').text()).toContain('Receipts checked')
    await click('Approve')
    expect(app.get('.fv-wf-simulation [role=status]').text()).toBe('Approved')
    await click('Save instance')
    await click('Restart')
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
