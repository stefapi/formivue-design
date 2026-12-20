import { test, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { App } from '../app'
import { TreeNode, type Engine } from '@formivue-design/core'
import {
  transformToTreeNode,
  transformToFormDocuments,
} from '@formivue-design/formivue-transformer'
import { useDocumentProject } from '@formivue-design/data-model'

const canvas = (name: string) => ({
  schema: {
    type: 'object',
    properties: {
      [name]: {
        type: 'string',
        'x-component': 'Input',
        'x-decorator': 'FormItem',
        title: name,
      },
    },
  },
})
const key = 'formivue-document-project'
function setup(invalid = false) {
  const old = new TreeNode(transformToTreeNode(canvas('historical')))
  const project = useDocumentProject({ applyPreview: () => {} })
  project.generate(old)
  project.apply({
    ...transformToFormDocuments(old),
    data: { historical: 'Applied' },
  })
  project.addVariant('Service', false)
  project.reviewRename({ path: ['historical'], key: 'renamed' }).confirm()
  project.edit({
    ...project.files.value,
    data: invalid ? '{' : JSON.stringify({ renamed: 'Draft' }),
  })
  const saved = JSON.parse(project.exportArchive(old.serialize())).state
  localStorage.setItem(key, JSON.stringify(saved))
  localStorage.setItem(
    'formivue-vue-schema',
    JSON.stringify(canvas('liveField')),
  )
  const app = mount(App, { attachTo: document.body })
  const engine = (globalThis as any).engine as Engine
  const source = () =>
    app.get<HTMLSelectElement>('.studio-preview-source select')
  const field = (name: string) =>
    app.find<HTMLInputElement>('form input#' + name)
  const close = () => {
    app.unmount()
    localStorage.removeItem(key)
    localStorage.removeItem('formivue-vue-schema')
  }
  return { app, engine, source, field, close, saved }
}
test('starts with the live canvas, switches snapshots without publishing, and follows subsequent edits', async () => {
  const { app, engine, source, field, close, saved } = setup()
  try {
    expect(source().element.value).toBe('canvas')
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() => expect(field('liveField').exists()).toBe(true))
    await source().setValue('applied')
    await vi.waitFor(() =>
      expect(field('historical').element.value).toBe('Applied'),
    )
    await source().setValue('variant:Service')
    await vi.waitFor(() => expect(field('historical').exists()).toBe(true))
    await source().setValue('draft:Service')
    await vi.waitFor(() => expect(field('renamed').element.value).toBe('Draft'))
    await field('renamed').setValue('Temporary input')
    await app.get('[aria-label="Reload this source"]').trigger('click')
    expect(source().element.value).toBe('draft:Service')
    await vi.waitFor(() => expect(field('renamed').element.value).toBe('Draft'))
    expect(JSON.parse(localStorage.getItem(key)!).drafts).toEqual(saved.drafts)
    expect(JSON.parse(localStorage.getItem(key)!).applied).toEqual(
      saved.applied,
    )
    await app.get('[aria-label="Exit preview"]').trigger('click')
    expect(engine.workbench.type).toBe('FORMIVUEDESIGN')
    await flushPromises()
    expect(source().element.value).toBe('draft:Service')
    const node = engine.getCurrentTree().children[0]
    node.setProps({ title: 'Last change' })
    await vi.waitFor(() => expect(source().element.value).toBe('canvas'))
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.get('[data-studio-preview]').text()).toContain('Last change'),
    )
    node.setProps({ title: 'Change while running' })
    await vi.waitFor(() =>
      expect(app.get('[data-studio-preview]').text()).toContain(
        'Change while running',
      ),
    )
    await source().setValue('base')
    await source().setValue('canvas')
    await vi.waitFor(() => expect(field('liveField').exists()).toBe(true))
  } finally {
    close()
  }
})
test('keeps the active form and project intact on an invalid JSON draft', async () => {
  const { app, source, field, close, saved } = setup(true)
  try {
    await source().setValue('applied')
    await vi.waitFor(() =>
      expect(field('historical').element.value).toBe('Applied'),
    )
    await field('historical').setValue('Unsaved input')
    await source().setValue('draft:Service')
    expect(source().element.value).toBe('applied')
    expect(app.get('.studio-preview-source [role=alert]').text()).toBeTruthy()
    expect(field('historical').element.value).toBe('Unsaved input')
    expect(JSON.parse(localStorage.getItem(key)!).drafts).toEqual(saved.drafts)
  } finally {
    close()
  }
})
