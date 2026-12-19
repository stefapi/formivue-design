import { test, expect, vi } from 'vitest'
import { createDesigner, TreeNode } from '@formivue-design/core'
import { useDocumentProject } from '@formivue-design/data-model'
import { mount } from '@vue/test-utils'
import { PreviewWidget } from '../widgets/PreviewWidget'
import {
  createFormDocument,
  parseFormDocuments,
} from '@formivue-design/formivue-transformer'
import { validateRuleDocument, type RuleDocument } from '@formivue/rules'
import {
  createProjectRules,
  validateRuleBindings,
} from '../service/project-rules'

const input = (name: string) => ({
  componentName: 'Field',
  props: { type: 'string', name, 'x-component': 'Input' },
})
function setup() {
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  tree.from({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: { name: 'section', type: 'void', 'x-component': 'FormLayout' },
        children: [input('country')],
      },
      input('code'),
      {
        componentName: 'Field',
        props: { type: 'object', name: 'details' },
        children: [input('name')],
      },
    ],
  })
  const model = useDocumentProject({
    extensionValidators: {
      rules: validateRuleDocument,
      ruleBindings: validateRuleBindings,
    },
    applyPreview: vi.fn(),
  })
  model.generate(tree)
  const paths = createProjectRules(model)
  paths.connect(tree)
  const doc: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'example',
        name: 'example',
        when: { field: 'country', operator: 'eq', value: 'country' },
        then: [{ action: 'setRequired', target: 'code', value: true }],
        else: [{ action: 'setReadOnly', target: 'details.name', value: true }],
      },
    ],
  }
  paths.apply(doc)
  return { tree, model, paths, doc, designer }
}
function references(doc: RuleDocument) {
  const rule = doc.rules[0]
  return [
    'field' in rule.when && rule.when.field,
    rule.then[0].target,
    rule.else[0].target,
  ]
}

test('canvas renames and reparenting update the saved rules through layouts and archive reload', () => {
  const { tree, model, paths, designer } = setup()
  const [layout, code, details] = tree.children
  layout.children[0].setProps({ name: 'region' })
  details.append(code)
  details.setProps({ name: 'customer' })
  const expected = ['region', 'customer.code', 'customer.name']
  expect(references(paths.editorRules.value)).toEqual(expected)
  expect(references(paths.previewRules.value)).toEqual(expected)
  const archive = model.readArchive(model.exportArchive(tree.serialize()))
  expect(references(archive.state.extensions.rules as RuleDocument)).toEqual(
    expected,
  )
  paths.disconnect()
  const restored = new TreeNode(archive.canvas)
  model.importArchive(archive, restored)
  paths.connect(restored)
  restored.children[1].setProps({ name: 'contact' })
  expect(references(paths.previewRules.value)).toEqual([
    'region',
    'contact.code',
    'contact.name',
  ])
  paths.disconnect()
  designer.unmount()
})

test('draft, applied and alternate variant keep independent paths, including after resetting the draft', () => {
  const { model, paths, doc, designer } = setup()
  model.addVariant('API', false)
  const rename = model.reviewRename({ path: ['country'], key: 'region' })
  expect(paths.editorRules.value).toEqual(doc)
  expect(rename.confirm()).toBe(true)
  expect(
    model.reviewMove({ path: ['code'], to: ['details', 'ref'] }).confirm(),
  ).toBe(true)
  expect(
    model.reviewRename({ path: ['details'], key: 'customer' }).confirm(),
  ).toBe(true)
  const expected = ['region', 'customer.ref', 'customer.name']
  expect(references(paths.editorRules.value)).toEqual(expected)
  expect(paths.toCanvas(paths.editorRules.value)).toEqual(doc)
  paths.apply(paths.editorRules.value)
  expect(paths.previewRules.value).toEqual(doc)
  model.apply(parseFormDocuments(model.files.value))
  expect(references(paths.previewRules.value)).toEqual(expected)
  model.addVariant('Other', false)
  expect(paths.editorRules.value).toEqual(doc)
  expect(references(paths.previewRules.value)).toEqual(expected)
  model.choose('API')
  expect(
    model.reviewRename({ path: ['region'], key: 'location' }).confirm(),
  ).toBe(true)
  expect(references(paths.editorRules.value)[0]).toBe('location')
  expect(references(paths.previewRules.value)[0]).toBe('region')
  model.resetDraft()
  expect(references(paths.editorRules.value)).toEqual(expected)
  model.clearPreview()
  expect(paths.previewRules.value).toEqual(doc)
  paths.disconnect()
  designer.unmount()
})

test('an archived variant executes remapped conditions and both branches in SchemaField', async () => {
  const { tree, model, paths, designer } = setup()
  model.addVariant('Service', false)
  model.reviewRename({ path: ['country'], key: 'region' }).confirm()
  model.reviewMove({ path: ['code'], to: ['details', 'ref'] }).confirm()
  model.apply({
    ...parseFormDocuments(model.files.value),
    data: { region: 'other', details: { ref: 'ref', name: 'name' } },
  })
  const archive = model.readArchive(model.exportArchive(tree.serialize()))
  paths.disconnect()
  const restored = new TreeNode(archive.canvas)
  model.importArchive(archive, restored)
  paths.connect(restored)
  const active = createFormDocument(archive.state.applied)
  const view = mount(PreviewWidget, {
    props: {
      tree: restored,
      document: active,
      rules: paths.previewRules.value,
    },
  })
  try {
    expect(
      view.findAll('input').find((input) => input.element.value === 'name')
        ?.element.readOnly,
    ).toBe(true)
    await view
      .findAll('input')
      .find((input) => input.element.value === 'other')!
      .setValue('country')
    expect(active.form.query('details.ref').take()).toMatchObject({
      required: true,
    })
  } finally {
    view.unmount()
    active.dispose()
    paths.disconnect()
    designer.unmount()
  }
})

test('older projects acquire identity bindings and a temporary name conflict does not merge references', () => {
  const { tree, model, paths, designer } = setup()
  const archive = model.readArchive(model.exportArchive(tree.serialize()))
  delete archive.state.extensions.ruleBindings
  paths.disconnect()
  model.importArchive(archive, tree)
  paths.connect(tree)
  const [layout, code] = tree.children
  layout.children[0].setProps({ name: 'code' })
  code.setProps({ name: 'country' })
  expect(references(paths.editorRules.value)).toEqual([
    'code',
    'country',
    'details.name',
  ])
  expect(paths.editorRules.value.rules[0].when).toMatchObject({
    value: 'country',
  })
  paths.disconnect()
  designer.unmount()
})

test('upgrades displayed subtotals only for legacy projects and preserves new rounded references on reimport', () => {
  const { tree, model, paths, designer } = setup()
  const ref = {
    field: 'lines.*.price',
    aggregate: 'footerSubtotal',
    group: 'A',
    footerId: 'paid',
    footerValue: 'rounded',
  } as const
  const total = {
    field: ref.field,
    aggregate: 'footerTotal',
    footerValue: 'rounded',
  } as const
  const doc: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'legacy',
        name: 'Legacy',
        when: { all: [{ ...ref, operator: 'lt', value: total }] },
        then: [
          {
            action: 'setValue',
            target: 'code',
            value: {
              formula: 'subtract',
              left: ref,
              right: { ...ref, footerValue: 'raw' },
            },
          },
        ],
        else: [{ action: 'setValue', target: 'code', value: ref }],
      },
    ],
  }
  try {
    paths.disconnect()
    model.setExtensions({ rules: doc, ruleSubtotalValues: undefined })
    const archive = model.readArchive(model.exportArchive(tree.serialize()))
    model.importArchive(archive, tree)
    paths.connect(tree)
    const adjusted = { ...ref, footerValue: 'adjusted' }
    expect(paths.previewRules.value.rules[0]).toMatchObject({
      when: { all: [{ ...adjusted, value: total }] },
      then: [
        { value: { left: adjusted, right: { ...ref, footerValue: 'raw' } } },
      ],
      else: [{ value: adjusted }],
    })
    expect(archive.state.extensions.rules).toEqual(doc)
    paths.apply(doc)
    paths.disconnect()
    const saved = model.readArchive(model.exportArchive(tree.serialize()))
    model.importArchive(saved, tree)
    paths.connect(tree)
    expect(paths.editorRules.value).toEqual(doc)
    expect(paths.previewRules.value).toEqual(doc)
  } finally {
    paths.disconnect()
    designer.unmount()
  }
})

test('binding redirects are simultaneous, projected to variants and persisted with the new field IDs', () => {
  const { tree, paths, model, designer } = setup()
  const [layout, code, details] = tree.children
  const country = layout.children[0]
  const name = details.children[0]
  try {
    model.addVariant('Service', false)
    model.reviewRename({ path: ['country'], key: 'region' }).confirm()
    model.apply(parseFormDocuments(model.files.value))
    paths.applyBindings(
      [
        [name.id, 'details.name'],
        [country.id, 'code'],
        [code.id, 'country'],
      ],
      tree,
    )
    expect(references(paths.canvasRules.value)).toEqual([
      'code',
      'country',
      'details.name',
    ])
    expect(references(paths.editorRules.value)).toEqual([
      'code',
      'region',
      'details.name',
    ])
    expect(paths.previewRules.value).toEqual(paths.editorRules.value)
    expect(paths.canvasRules.value.rules[0].when).toMatchObject({
      value: 'country',
    })
    expect(model.extensions.value.ruleBindings).toEqual([
      [code.id, 'code'],
      [country.id, 'country'],
      [name.id, 'details.name'],
    ])
    code.setProps({ name: 'number' })
    expect(references(paths.canvasRules.value)).toEqual([
      'number',
      'country',
      'details.name',
    ])
    const archive = model.readArchive(model.exportArchive(tree.serialize()))
    expect(archive.state.extensions.ruleBindings).toEqual(
      model.extensions.value.ruleBindings,
    )
    paths.disconnect()
    const restored = new TreeNode(archive.canvas)
    model.importArchive(archive, restored)
    paths.connect(restored)
    expect(references(paths.canvasRules.value)).toEqual([
      'number',
      'country',
      'details.name',
    ])
  } finally {
    paths.disconnect()
    designer.unmount()
  }
})

test('incomplete, duplicate, ambiguous and unknown bindings do not mutate project state', () => {
  const { tree, paths, model, designer } = setup()
  const snapshot = model.exportArchive(tree.serialize())
  const [first, second, third] = model.extensions.value
    .ruleBindings as string[][]
  try {
    for (const entries of [
      null,
      [],
      [first, second],
      [first, second, first],
      [first, second, [third[0], second[1]]],
      [first, second, ['absent', third[1]]],
      [first, second, [third[0], 'missing']],
    ]) {
      expect(() => paths.applyBindings(entries, tree)).toThrow()
      expect(model.exportArchive(tree.serialize())).toBe(snapshot)
    }
    tree.children[1].setProps({ name: 'country' })
    expect(() => paths.applyBindings([first, second, third], tree)).toThrow()
  } finally {
    paths.disconnect()
    designer.unmount()
  }
})
