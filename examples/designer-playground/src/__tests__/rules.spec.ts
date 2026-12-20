import {
  useSimulationClient,
  type SimulationHttpAdapter,
} from '@formivue-design/rule-debugger'
import { defineComponent, ref } from 'vue'
import { simulationSession, replayScenarios } from '../service/rule-simulation'
import { validateRuleScenarios } from '@formivue/rules-inspector'
import { createProjectRules } from '../service/project-rules'
import { isField } from '@formivue/core'
import { mount, flushPromises } from '@vue/test-utils'
import { useDocumentProject } from '@formivue-design/data-model'
import { validateRuleDocument, type RuleDocument } from '@formivue/rules'
import { PreviewWidget } from '../widgets/PreviewWidget'
import { App } from '../app'
import { expect, test, vi } from 'vitest'
import { createDesigner, TreeNode } from '@formivue-design/core'
import {
  createFormDocument,
  transformToFormDocuments,
  transformToTreeNode,
  transformToSchema,
} from '@formivue-design/formivue-transformer'
import { RulesWidget, ruleFields } from '../widgets/RulesWidget'

test('edits a sidecar, reopens serialized JSON and runs rules through the canvas preview', async () => {
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  const input = { type: 'string', 'x-component': 'Input' } as const
  tree.from(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          layout: {
            type: 'void',
            'x-component': 'FormLayout',
            properties: { country: input, code: input },
          },
        },
      },
    }),
  )
  const exported = JSON.parse(JSON.stringify(transformToSchema(tree)))
  expect(ruleFields(exported.schema).map((f) => f.path)).toEqual([
    'country',
    'code',
  ])
  const wrapper = mount(RulesWidget, { props: { getTree: () => tree } })
  wrapper.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    wrapper
      .findAll('button')
      .find((b) => b.text().includes(label))!
      .trigger('click')
  try {
    await click('Rules')
    await click('Add rule')
    await wrapper.get('[aria-label="Value"]').setValue('FR')
    await wrapper.get('[aria-label="Action"]').setValue('setReadOnly')
    await click('rules.json')
    expect(
      JSON.parse(wrapper.get('textarea').element.value).rules[0].then[0].target,
    ).toBe('code')
    await click('Test')
    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)
    expect(inputs[1].element.readOnly).toBe(false)
    await inputs[0].setValue('FR')
    expect(inputs[1].element.readOnly).toBe(true)
    const panel = () => wrapper.get('[aria-label="Rule debugger"]')
    expect(panel().get('details').attributes('data-status')).toBe('matched')
    expect(panel().text()).toContain('country = "FR"')
    expect(panel().text()).toContain('Read only = True')
    expect(panel().text()).toContain('False → True')
    await click('Reset simulation')
    expect(wrapper.findAll('input')[0].element.value).toBe('')
    expect(wrapper.findAll('input')[1].element.readOnly).toBe(false)
    expect(panel().get('details').attributes('data-status')).toBe('unmatched')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(JSON.parse(JSON.stringify(transformToSchema(tree)))).toEqual(
      exported,
    )
    await click('Edit')
    expect(wrapper.find('.fv-rule-debugger').exists()).toBe(false)
  } finally {
    wrapper.unmount()
    designer.unmount()
  }
})

const sampleTree = () =>
  new TreeNode({
    componentName: 'Form',
    children: ['country', 'code'].map((name) => ({
      componentName: 'Field',
      props: { name, type: 'string', 'x-component': 'Input' },
    })),
  })
const rules: RuleDocument = {
  version: '1.0',
  rules: [
    {
      id: 'lock',
      name: 'Lock',
      when: { field: 'country', operator: 'eq', value: 'FR' },
      then: [
        { action: 'setReadOnly', target: 'code', value: true },
        { action: 'setRequired', target: 'code', value: true },
      ],
      else: [
        { action: 'setReadOnly', target: 'code', value: false },
        { action: 'setRequired', target: 'code', value: false },
      ],
    },
  ],
}
test('project extensions survive persistence and version 1 archives and validate before replacement', () => {
  let saved = ''
  const project = () =>
    useDocumentProject({
      extensionValidators: { rules: validateRuleDocument },
      applyPreview: vi.fn(),
      persistence: { read: () => saved, write: (value) => (saved = value) },
    })
  const tree = sampleTree()
  const model = project()
  const legacy = model.exportArchive(tree.serialize())
  model.setExtension('rules', rules)
  model.generate(tree)
  model.addVariant('Client', false)
  model.setExtension('other', { version: 2 })
  const again = project()
  expect(again.extensions.value.rules).toEqual(rules)
  const source = again.exportArchive(tree.serialize())
  const archive = model.readArchive(source)
  model.importArchive(model.readArchive(legacy))
  expect(model.extensions.value).toBeUndefined()
  model.importArchive(archive)
  expect(model.extensions.value).toEqual({ rules, other: { version: 2 } })
  const invalid = JSON.parse(source)
  invalid.state.extensions.rules.rules[0].then[0].action = 'run'
  const issue = expect.objectContaining({
    issues: [expect.objectContaining({ path: '/state/extensions/rules' })],
  })
  expect(() => model.readArchive(JSON.stringify(invalid))).toThrow(issue)
  expect(() => model.importArchive(invalid)).toThrow(issue)
  expect(model.extensions.value.rules).toEqual(rules)
  expect(model.selected.value).toBe('Client')
  model.setExtension('rules', undefined)
  expect(project().extensions.value).toEqual({ other: { version: 2 } })
  saved = JSON.stringify(invalid.state)
  const recovered = project()
  expect(recovered.storageError.value).toBe(true)
  expect(recovered.extensions.value).toEqual({ other: { version: 2 } })
  expect(recovered.selected.value).toBe('Client')
})
test('standard preview follows the active form and restores retained fields when rules change', async () => {
  const tree = sampleTree()
  const documents = transformToFormDocuments(tree)
  const active = createFormDocument({
    ...documents,
    data: { country: 'FR', code: 'stored' },
  })
  const view = mount(PreviewWidget, { props: { tree, rules } })
  try {
    const inputs = () => view.findAll('input')
    await inputs()[0].setValue('FR')
    expect(inputs()[1].element.readOnly).toBe(true)
    await view.setProps({ document: active })
    expect(inputs()[1].element.value).toBe('stored')
    expect(inputs()[1].element.readOnly).toBe(true)
    const field = active.form.query('code').take()
    if (!isField(field)) throw new Error('Expected the code input')
    expect(field.required).toBe(true)
    await view.setProps({ rules: undefined })
    expect(inputs()[1].element.readOnly).toBe(false)
    expect(field.required).toBe(false)
    await inputs()[1].setValue('edited')
    await view.setProps({ rules })
    expect(inputs()[1].element.value).toBe('edited')
    expect(inputs()[1].element.readOnly).toBe(true)
    await view.setProps({ document: undefined })
    active.form.setValuesIn('country', 'US')
    active.form.setValuesIn('country', 'FR')
    expect(field.readOnly).toBe(false)
  } finally {
    view.unmount()
    active.dispose()
  }
})

test('applies the rules dialog to the standard designer preview and restores the project after reload', async () => {
  const storage = 'formivue-document-project'
  const canvas = 'formivue-vue-schema'
  localStorage.setItem(
    canvas,
    JSON.stringify({ canvas: sampleTree().serialize() }),
  )
  const mountApp = () => mount(App, { attachTo: document.body })
  let app = mountApp()
  const click = async (label: string) => {
    await vi.waitFor(() =>
      expect(app.findAll('button').some((b) => b.text() === label)).toBe(true),
    )
    await app
      .findAll('button')
      .find((b) => b.text() === label)!
      .trigger('click')
  }
  try {
    await vi.waitFor(() => expect(app.find('dialog').exists()).toBe(true))
    const dialog = app.get('dialog').element
    dialog.showModal = vi.fn()
    dialog.close = () => dialog.dispatchEvent(new Event('close'))
    const tools = app.get(
      '.dn-composite-panel-rail [aria-labelledby="business-tools-title"]',
    )
    await vi.waitFor(() => {
      for (const label of [
        'Rules (0)',
        'Simulator',
        'Workflow (0)',
        'Connectors (0)',
      ]) {
        expect(tools.text()).toContain(label)
      }
    })
    await click('Simulator')
    expect(dialog.showModal).toHaveBeenCalled()
    expect(app.find('.fv-simulation input').exists()).toBe(true)
    await click('Cancel')
    await click('Rules (0)')
    await click('rules.json')
    await app
      .get('textarea[aria-label="rules.json"]')
      .setValue(JSON.stringify(rules))
    await click('Test')
    await app.get('.fv-simulation input').setValue('FR')
    await click('Capture scenario')
    await app.get('[aria-label="Scenario name"]').setValue('Lock in France')
    await click('Save scenario')
    await click('Apply')
    const saved = JSON.parse(localStorage.getItem(storage)).extensions
      .ruleScenarios
    expect(saved).toMatchObject([
      {
        name: 'Lock in France',
        input: { country: 'FR' },
        expected: { code: { readOnly: true } },
      },
    ])
    expect(JSON.parse(localStorage.getItem(storage)).extensions.rules).toEqual(
      rules,
    )
    app.unmount()
    app = mountApp()
    await vi.waitFor(() => expect(app.find('dialog').exists()).toBe(true))
    const restored = app.get('dialog').element
    restored.showModal = vi.fn()
    restored.close = () => restored.dispatchEvent(new Event('close'))
    await click('Rules (1)')
    await vi.waitFor(() =>
      expect(app.get('.fv-scenarios').text()).toContain('Passed 1/1'),
    )
    await app.get('dialog [aria-label="Value"]').setValue('US')
    await vi.waitFor(() =>
      expect(app.get('.fv-scenarios').text()).toContain('Failed'),
    )
    await click('Delete scenario')
    await click('Cancel')
    expect(
      JSON.parse(localStorage.getItem(storage)).extensions.ruleScenarios,
    ).toEqual(saved)
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.findAll<HTMLInputElement>('form input')).toHaveLength(2),
    )
    const inputs = app.findAll<HTMLInputElement>('form input')
    await inputs[0].setValue('FR')
    expect(inputs[1].element.readOnly).toBe(true)
  } finally {
    app.unmount()
    localStorage.removeItem(storage)
    localStorage.removeItem(canvas)
  }
})

test('opening a project defaults to the canvas and explicitly previews archived data without enabling JavaScript', async () => {
  const tree = sampleTree()
  const model = useDocumentProject({ applyPreview: vi.fn() })
  model.generate(tree)
  model.apply({
    ...transformToFormDocuments(tree),
    data: { country: 'FR', code: 'archived' },
  })
  model.setExtension('rules', rules)
  const archive = model.exportArchive(tree.serialize())
  const app = mount(App, { attachTo: document.body })
  try {
    await app.get('button[role="tab"]:last-child').trigger('click')
    const selector = 'input[aria-label="Import project"]'
    await vi.waitFor(() => expect(app.find(selector).exists()).toBe(true))
    const picker = app.get(selector)
    Object.defineProperty(picker.element, 'files', {
      value: [{ name: 'project.json', text: async () => archive }],
    })
    await picker.trigger('change')
    const open = () =>
      app.findAll('button').find((b) => b.text() === 'Open project')
    await vi.waitFor(() => expect(open()).toBeDefined())
    await open().trigger('click')
    await vi.waitFor(() => expect(app.text()).toContain('Rules (1)'))
    expect(app.text()).toContain('Enable trusted JavaScript')
    await app.get('[aria-label="Preview"]').trigger('click')
    const inputs = () => app.findAll<HTMLInputElement>('form input')
    await vi.waitFor(() => expect(inputs()).toHaveLength(2))
    const source = app.get<HTMLSelectElement>('.studio-preview-source select')
    expect(source.element.value).toBe('canvas')
    expect(inputs()[1].element.value).not.toBe('archived')
    await source.setValue('applied')
    await vi.waitFor(() => expect(inputs()[1].element.value).toBe('archived'))
    expect(inputs()[1].element.readOnly).toBe(true)
    await inputs()[0].setValue('BE')
    expect(inputs()[1].element.readOnly).toBe(false)
  } finally {
    app.unmount()
    localStorage.removeItem('formivue-document-project')
    localStorage.removeItem('formivue-vue-schema')
  }
})

test('captures inputs separately from calculated fields and automatically flags changed rules', async () => {
  const tree = sampleTree()
  const doc = structuredClone(rules)
  doc.rules[0].then.push({ action: 'setValue', target: 'code', value: 'Paris' })
  const view = mount(RulesWidget, {
    props: { modelValue: doc, getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().startsWith(label))!
      .trigger('click')
  const panel = () => view.get('.fv-scenarios')
  try {
    await click('Rules')
    await click('Test')
    await view.get('.fv-simulation input').setValue('FR')
    await click('Capture scenario')
    await panel().get('input').setValue('France')
    const [input, expected] = panel().findAll('textarea')
    expect(JSON.parse(input.element.value)).toEqual({ country: 'FR' })
    expect(JSON.parse(expected.element.value).code).toMatchObject({
      value: 'Paris',
      readOnly: true,
      required: true,
    })
    await expected.setValue(
      JSON.stringify({ code: { value: 'Paris', required: true } }),
    )
    await click('Save scenario')
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    expect(
      view.get<HTMLInputElement>('.fv-simulation input').element.value,
    ).toBe('FR')
    await click('rules.json')
    const changed = structuredClone(doc)
    changed.rules[0].then.pop()
    await view
      .get('[aria-label="rules.json"]')
      .setValue(JSON.stringify(changed))
    await vi.waitFor(() => expect(panel().text()).toContain('Failed'))
    expect(panel().text()).toContain('code.value')
    expect(panel().text()).toContain('Missing')
    await click('Apply')
    const [updated, cases] = view.emitted('update:modelValue')![0]
    expect(updated).toEqual(changed)
    expect(cases).toEqual([
      {
        name: 'France',
        input: { country: 'FR' },
        expected: { code: { value: 'Paris', required: true } },
      },
    ])
  } finally {
    view.unmount()
  }
})

test('archives validate scenarios and keep them independent of the rule document', () => {
  const project = () =>
    useDocumentProject({
      applyPreview: vi.fn(),
      extensionValidators: {
        rules: validateRuleDocument,
        ruleScenarios: validateRuleScenarios,
      },
    })
  const tree = sampleTree()
  const model = project()
  model.generate(tree)
  const scenarios = [
    {
      name: 'France',
      input: { country: 'FR' },
      expected: { code: { required: true } },
      waitForRequestsMs: 2000,
      expectedRequests: {
        ordered: true,
        calls: [
          {
            method: 'GET' as const,
            url: '/lookup',
            count: 3,
            query: { tag: ['FR', 'US'] },
            bodyMatch: 'partial' as const,
            ignoreArrayOrder: true,
            allowExtraArrayItems: true,
            headers: { 'X-Mode': 'demo' },
            body: {
              id: 42,
              items: [{ product: { sku: 'abc' }, size: 1, tags: [1, 2] }],
            },
            arrayOverrides: {
              '/items': { identityKey: [{ path: ['product', 'sku'] }, 'size'] },
              '/items/0/tags': { ignoreArrayOrder: false },
            },
          },
        ],
      },
      requestMocks: [
        {
          method: 'GET' as const,
          url: '/lookup',
          status: 200,
          body: { country: 'FR' },
          onExhaustion: 'restart' as const,
          delayMs: 50,
        },
        { method: 'GET' as const, url: '/lookup', error: 'Offline' },
        { method: 'GET' as const, url: '/lookup', status: 204 },
      ],
      steps: [
        {
          interaction: {
            path: 'country',
            action: 'input' as const,
            value: 'US',
          },
          expected: { code: { required: false } },
        },
        {
          delayMs: 35,
          waitForRequestsMs: 500,
          interaction: { action: 'focus' as const, path: 'country' },
          expected: { country: { active: true } },
        },
        {
          delayMs: 100,
          interaction: { action: 'wait' as const },
          expected: { country: { active: true } },
        },
        {
          delayMs: 10,
          interaction: { action: 'blur' as const, path: 'country' },
          expected: { country: { active: false } },
        },
      ],
    },
  ]
  createProjectRules(model).apply(rules, scenarios)
  const source = model.exportArchive(tree.serialize())
  const restored = project()
  restored.importArchive(restored.readArchive(source))
  expect(restored.extensions.value.ruleScenarios).toEqual(scenarios)
  const invalidCalls = JSON.parse(source)
  invalidCalls.state.extensions.ruleScenarios[0].expectedRequests.calls[0].count =
    -1
  expect(() => restored.importArchive(invalidCalls)).toThrow()
  const invalid = JSON.parse(source)
  invalid.state.extensions.ruleScenarios[0].steps[0].expected.code.required =
    'true'
  expect(() => restored.importArchive(invalid)).toThrow()
  expect(restored.extensions.value.ruleScenarios).toEqual(scenarios)
  const paths = createProjectRules(restored)
  paths.apply({ version: '1.0', rules: [] })
  expect(restored.extensions.value.ruleScenarios).toEqual(scenarios)
  paths.apply(rules, [])
  expect(restored.extensions.value.ruleScenarios).toBeUndefined()
})

test('records a sequence and detects a transient regression after editing rules', async () => {
  const tree = sampleTree()
  const view = mount(RulesWidget, {
    props: { modelValue: rules, getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().startsWith(label))!
      .trigger('click')
  const panel = () => view.get('.fv-scenarios')
  try {
    await click('Rules')
    await click('Test')
    await click('Record sequence')
    expect(
      view.findAll('button').find((b) => b.text() === 'Reset simulation')!
        .element.disabled,
    ).toBe(true)
    await view.get('.fv-simulation input').setValue('FR')
    await view.get('.fv-simulation input').setValue('US')
    await click('Stop recording')
    await panel().get('input').setValue('Return')
    expect(panel().findAll('details')).toHaveLength(2)
    await click('Save scenario')
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    await click('rules.json')
    const doc = structuredClone(rules)
    doc.rules[0].then[0].value = false
    await view.get('[aria-label="rules.json"]').setValue(JSON.stringify(doc))
    await vi.waitFor(() =>
      expect(panel().get('[data-step="1"]').text()).toContain('Failed'),
    )
    expect(panel().get('[data-step="2"]').text()).toContain('Passed')
    expect(panel().text()).toContain('code.readOnly')
    await click('Apply')
    const cases = view.emitted('update:modelValue')![0][1]
    expect(cases).toMatchObject([
      {
        name: 'Return',
        steps: [
          {
            interaction: { path: 'country', action: 'input', value: 'FR' },
            expected: { code: { readOnly: true } },
          },
          {
            interaction: { path: 'country', action: 'input', value: 'US' },
            expected: { code: { readOnly: false } },
          },
        ],
      },
    ])
  } finally {
    view.unmount()
  }
})

test('records timed focus transitions, edits pauses and replays without moving browser focus', async () => {
  const tree = sampleTree()
  const view = mount(RulesWidget, {
    attachTo: document.body,
    props: { modelValue: rules, getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().startsWith(label))!
      .trigger('click')
  const panel = () => view.get('.fv-scenarios')
  let time = 1000
  const clock = vi.spyOn(performance, 'now').mockImplementation(() => time)
  try {
    await click('Rules')
    await click('Test')
    await click('Record sequence')
    const [country, code] = view.findAll<HTMLInputElement>(
      '.fv-simulation input',
    )
    time += 30
    view.get('dialog').element.open = true
    country.element.focus()
    expect(document.activeElement === country.element).toBe(true)
    await flushPromises()
    time += 10
    await country.setValue('FR')
    time += 25
    code.element.focus()
    await flushPromises()
    time += 400
    await click('Mark pause')
    time += 15
    code.element.blur()
    await flushPromises()
    await click('Stop recording')
    clock.mockRestore()
    const name = panel().get<HTMLInputElement>('input')
    await name.setValue('Tab order')
    const delays = panel().findAll<HTMLInputElement>('input[type=number]')
    expect(delays.map((d) => d.element.value)).toEqual([
      '30',
      '10',
      '25',
      '0',
      '400',
      '15',
    ])
    await delays[4].setValue('20')
    await click('Save scenario')
    const button = panel().get('button').element
    button.focus()
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    expect(document.activeElement).toBe(button)
    await click('Apply')
    expect(view.emitted('update:modelValue')![0][1]).toMatchObject([
      {
        steps: [
          {
            interaction: { action: 'focus', path: 'country' },
            delayMs: 30,
            expected: { country: { active: true } },
          },
          {
            interaction: { action: 'input', path: 'country', value: 'FR' },
            delayMs: 10,
          },
          {
            interaction: { action: 'blur', path: 'country' },
            delayMs: 25,
            expected: { country: { active: false }, code: { active: false } },
          },
          {
            interaction: { action: 'focus', path: 'code' },
            expected: { code: { active: true, readOnly: true } },
          },
          {
            interaction: { action: 'wait' },
            delayMs: 20,
            expected: { code: { active: true } },
          },
          {
            interaction: { action: 'blur', path: 'code' },
            delayMs: 15,
            expected: { code: { active: false } },
          },
        ],
      },
    ])
  } finally {
    clock.mockRestore()
    view.unmount()
  }
})

test('records and replays a request wait through trusted reactions and delayed response bodies', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{$deps[0] === "FR"}}',
      fulfill: {
        run: `
    fetch('/cities').then(r=>r.json()).then(city=>fetch('/codes/'+city)).then(r=>r.json()).then(code=>{$self.value=code})
  `,
      },
    },
  ]
  const fetchMock = vi.fn(async (url: string) => ({
    ok: true,
    json: () =>
      new Promise((resolve) =>
        setTimeout(() => resolve(url === '/cities' ? 'Paris' : '75000'), 35),
      ),
  }))
  vi.stubGlobal('fetch', fetchMock)
  const view = mount(RulesWidget, {
    props: { trusted: true, getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().startsWith(label))!
      .trigger('click')
  const panel = () => view.get('.fv-scenarios')
  try {
    await click('Rules')
    await click('Test')
    await click('Record sequence')
    await view.get('.fv-simulation input').setValue('FR')
    await click('Wait for requests')
    await vi.waitFor(() =>
      expect(panel().text()).not.toContain('Waiting for requests'),
    )
    await click('Stop recording')
    await panel().get('input').setValue('Lookup')
    const timeout = panel().get<HTMLInputElement>(
      '[aria-label="Step 1 · Request timeout (ms)"]',
    )
    expect(timeout.element.value).toBe('5000')
    await timeout.setValue('1200')
    expect(
      JSON.parse(
        panel().get<HTMLTextAreaElement>(
          '[aria-label="Step 1 · Expected results"]',
        ).element.value,
      ).code.value,
    ).toEqual('75000')
    await click('Save scenario')
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/cities',
      '/codes/Paris',
      '/cities',
      '/codes/Paris',
    ])
    expect(globalThis.fetch).toBe(fetchMock)
    await click('Apply')
    expect(view.emitted('update:modelValue')![0][1]).toMatchObject([
      {
        steps: [
          { waitForRequestsMs: 1200, expected: { code: { value: '75000' } } },
        ],
      },
    ])
  } finally {
    view.unmount()
    vi.unstubAllGlobals()
  }
})

test('edits scoped responses, records the result and replays different failures without network access', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{$deps[0] === "FR"}}',
      fulfill: {
        run: `
    fetch('/cities').then(r=>r.ok?r.json():'HTTP '+r.status).then(city=>{$self.value=city},error=>{$self.value=error.message})
  `,
      },
    },
  ]
  const network = vi.fn()
  vi.stubGlobal('fetch', network)
  const view = mount(RulesWidget, {
    props: { trusted: true, getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().startsWith(label))!
      .trigger('click')
  const panel = () => view.get('.fv-scenarios')
  try {
    await click('Rules')
    await click('Simulate responses')
    await view.get('.fv-mocks [aria-label="URL"]').setValue('/cities')
    await view.get('.fv-mocks [aria-label="Response body"]').setValue('"Paris"')
    await view
      .get('.fv-mocks [aria-label="Response delay (ms)"]')
      .setValue('25')
    await click('Test')
    await click('Record sequence')
    await view.get('.fv-simulation input').setValue('FR')
    await click('Wait for requests')
    await vi.waitFor(() => expect(panel().text()).toContain('Results updated'))
    await click('Stop recording')
    await panel().get('[aria-label="Scenario name"]').setValue('Paris lookup')
    await click('Save scenario')
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    await click('Edit scenario')
    await panel().get('[aria-label="HTTP status"]').setValue('503')
    await click('Save scenario')
    await vi.waitFor(() => expect(panel().text()).toContain('HTTP 503'))
    await click('Edit scenario')
    await panel().get('[aria-label="Response type"]').setValue('error')
    await panel().get('[aria-label="Error message"]').setValue('Disconnected')
    await panel()
      .get('[aria-label="Step 1 · Expected results"]')
      .setValue(JSON.stringify({ code: { value: 'Disconnected' } }))
    await click('Save scenario')
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    await click('Try with these responses')
    await view.get('.fv-simulation input').setValue('FR')
    await vi.waitFor(() =>
      expect(
        view.findAll<HTMLInputElement>('.fv-simulation input')[1].element.value,
      ).toBe('Disconnected'),
    )
    await click('Apply')
    expect(view.emitted('update:modelValue')![0][1]).toMatchObject([
      {
        requestMocks: [
          { url: '/cities', method: 'GET', error: 'Disconnected', delayMs: 25 },
        ],
      },
    ])
    expect(network).not.toHaveBeenCalled()
  } finally {
    view.unmount()
    vi.unstubAllGlobals()
  }
})

test('trusted reactions share scoped browser HTTP clients across awaited calls and concurrent replays', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{$deps[0] === "FR"}}',
      fulfill: {
        run: `
    window.fetch('/start').then(r=>r.json()).then(data=>window.axios.get('/api/'+data.id,{adapter:'xhr'})).then(({data})=>{
      const xhr=new XMLHttpRequest()
      xhr.open('POST','/finish/'+data.code)
      xhr.onload=()=>{$self.value=xhr.responseText}
      xhr.send()
    })
  `,
      },
    },
  ]
  const network = vi.fn().mockRejectedValue(new Error('unexpected network'))
  vi.stubGlobal('fetch', network)
  const open = vi.spyOn(XMLHttpRequest.prototype, 'open')
  try {
    const cases = await Promise.all(
      ['A', 'B'].map((code) =>
        replayScenarios(
          [
            {
              name: code,
              input: {},
              expected: { country: { unset: true } },
              requestMocks: [
                {
                  url: '/start',
                  method: 'GET',
                  status: 200,
                  body: { id: code },
                  delayMs: 5,
                },
                {
                  url: '/api/' + code,
                  method: 'GET',
                  status: 200,
                  body: { code },
                },
                {
                  url: '/finish/' + code,
                  method: 'POST',
                  status: 200,
                  text: code,
                  delayMs: 5,
                },
              ],
              steps: [
                {
                  interaction: {
                    action: 'input',
                    path: 'country',
                    value: 'FR',
                  },
                  waitForRequestsMs: 1000,
                  expected: { code: { value: code } },
                },
              ],
            },
          ],
          { tree, trusted: true, rules: { version: '1.0', rules: [] } },
          new AbortController().signal,
        ),
      ),
    )
    expect(cases).toMatchObject([[{ passed: true }], [{ passed: true }]])
    expect(network).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
  } finally {
    open.mockRestore()
    vi.unstubAllGlobals()
  }
})

test('the preview upload uses the injected XHR instead of opening a connection', async () => {
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: {
          name: 'files',
          type: 'array',
          'x-component': 'Upload',
          'x-component-props': { action: '/upload' },
        },
      },
    ],
  })
  const simulation = simulationSession({}, [
    {
      url: '/upload',
      method: 'POST',
      status: 201,
      body: { url: '/mock.txt' },
      delayMs: 10,
    },
  ])
  const open = vi.spyOn(XMLHttpRequest.prototype, 'open')
  const create = URL.createObjectURL
  URL.createObjectURL = () => 'blob:mock'
  const view = mount(PreviewWidget, {
    props: { simulation, tree, trusted: true },
  })
  try {
    const picker = view.get('input[type="file"]')
    Object.defineProperty(picker.element, 'files', {
      value: [new File(['test'], 'file.txt')],
    })
    await picker.trigger('change')
    await simulation.waitForRequests(new AbortController().signal)
    expect(simulation.capture().input.files).toMatchObject([
      { status: 'done', url: '/mock.txt', percent: 100 },
    ])
    expect(open).not.toHaveBeenCalled()
  } finally {
    view.unmount()
    open.mockRestore()
    URL.createObjectURL = create
  }
})

test('external SDK transports use the responses of each isolated replay', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{$deps[0] === "FR"}}',
      fulfill: {
        run: `$clients.directory.lookup('FR').then(code => { $self.value = code })`,
      },
    },
  ]
  class Directory {
    constructor(private dispatch: (country: string) => Promise<unknown>) {}
    lookup(country: string) {
      return this.dispatch(country)
    }
  }
  const closed = vi.fn()
  const results = await Promise.all(
    ['A', 'B'].map((code) =>
      replayScenarios(
        [
          {
            name: code,
            input: {},
            expected: { country: { unset: true } },
            requestMocks: [
              {
                url: '/country/FR',
                method: 'POST',
                status: 200,
                body: { code },
                delayMs: 10,
              },
            ],
            steps: [
              {
                interaction: { action: 'input', path: 'country', value: 'FR' },
                waitForRequestsMs: 1000,
                expected: { code: { value: code } },
              },
            ],
          },
        ],
        {
          tree,
          trusted: true,
          rules: { version: '1.0', rules: [] },
          httpAdapters: [
            {
              name: 'directory',
              create({ request, signal, track }) {
                signal.addEventListener('abort', closed)
                return new Directory((country) =>
                  track(
                    request({
                      method: 'POST',
                      url: '/country/' + country,
                    }).then(async ({ data }) => {
                      await new Promise((resolve) => setTimeout(resolve, 20))
                      return (data as { code: string }).code
                    }),
                  ),
                )
              },
            },
          ],
        },
        new AbortController().signal,
      ),
    ),
  )
  expect(results).toMatchObject([[{ passed: true }], [{ passed: true }]])
  expect(closed).toHaveBeenCalledTimes(2)
  expect(window).not.toHaveProperty('$clients')
})

test('a material receives its simulation client only inside the live simulator', async () => {
  const tree = sampleTree()
  tree.children[0].props['x-component'] = 'Lookup'
  const adapter = {
    name: 'lookup',
    create: ({ request }) => ({
      read: async () => (await request({ url: '/lookup' })).data,
    }),
  } satisfies SimulationHttpAdapter
  const materials = {
    Lookup: defineComponent({
      setup() {
        const client = useSimulationClient(adapter)
        const label = ref('standard')
        client?.read().then((value) => {
          label.value = String(value)
        })
        return () => label.value
      },
    }),
  }
  const simulation = simulationSession(
    {},
    [{ method: 'GET', url: '/lookup', status: 200, text: 'simulation' }],
    [adapter],
  )
  const props = { tree, trusted: true, materials }
  const view = mount(PreviewWidget, { props: { ...props, simulation } })
  try {
    await simulation.waitForRequests(new AbortController().signal)
    expect(view.text()).toContain('simulation')
  } finally {
    view.unmount()
  }
  const standard = mount(PreviewWidget, { props })
  expect(standard.text()).toContain('standard')
  standard.unmount()
})

test('records live HTTP during a sequence and reviews generated mocks before offline replay', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{$deps[0] === "FR"}}',
      fulfill: {
        run: `const lookup = () => window.fetch('/lookup?country=FR',{method:'POST',headers:{Authorization:'secret','X-Mode':'demo'},body:JSON.stringify({city:'Paris',id:'private',tags:['a','b','c'],items:[{sku:'A',tags:[1,2]},{sku:'A',tags:[3]}]})}).then(r=>r.json())
        lookup().then(first=>lookup().then(second=>{$self.value=first.city+'-'+second.city}))`,
      },
    },
  ]
  const network = vi.fn(async () =>
    Response.json({ city: 'Paris', access_token: 'secret' }, { status: 201 }),
  )
  network.mockResolvedValueOnce(Response.json({ city: 'Lyon' }))
  vi.stubGlobal('fetch', network)
  const view = mount(RulesWidget, {
    props: { trusted: true, getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().startsWith(label))!
      .trigger('click')
  try {
    await click('Rules')
    const opt = view.get<HTMLInputElement>(
      '[aria-label="Record HTTP requests"]',
    )
    expect(opt.element.checked).toBe(false)
    await opt.setValue(true)
    await click('Test')
    await click('Record sequence')
    await view.get('.fv-simulation input').setValue('FR')
    await click('Wait for requests')
    await vi.waitFor(() => expect(view.text()).toContain('Results updated'))
    await click('Stop recording')
    expect(view.text()).toContain('Routes 1')
    expect(view.text()).toContain('Responses 2')
    expect(view.text()).toContain('Call 2/2')
    const policy = () =>
      view.get<HTMLSelectElement>('[aria-label="After the last response"]')
    expect(policy().element.value).toBe('repeatLast')
    await policy().setValue('restart')
    await click('Duplicate response')
    expect(view.text()).toContain('Call 3/3')
    await click('Remove response')
    await click('Move later')
    expect(
      view.get<HTMLTextAreaElement>('[aria-label="Response body"]').element
        .value,
    ).toContain('Paris')
    await click('Move earlier')
    expect(policy().element.value).toBe('restart')
    const panel = view.get('.fv-scenarios')
    expect(
      panel.get<HTMLInputElement>('[aria-label="URL"]').element.value,
    ).toBe('/lookup?country=FR')
    await panel.get('[aria-label="Scenario name"]').setValue('Recorded')
    await click('Verify HTTP calls')
    expect(panel.findAll('[aria-label="Expected URL"]')).toHaveLength(2)
    await click('Remove expected call')
    await click('Save scenario')
    await vi.waitFor(() =>
      expect(panel.text()).toContain('Expected 1 · Actual 2'),
    )
    expect(panel.text()).toContain('HTTP call 2')
    await click('Edit scenario')
    await panel.get('[aria-label="Call count"]').setValue('2')
    await panel.get('[aria-label="HTTP verification"]').setValue('counts')
    await panel
      .get('[aria-label="Query parameters"]')
      .setValue('{"country":"FR"}')
    await panel
      .get('[aria-label="Request headers"]')
      .setValue('{"x-mode":"demo"}')
    const bodyField = () => panel.get('[aria-label="Request body"]')
    await bodyField().setValue('{')
    await click('Save scenario')
    expect(panel.text()).toContain('Invalid JSON')
    await bodyField().setValue('"wrong"')
    await click('Save scenario')
    await vi.waitFor(() =>
      expect(panel.text()).toContain('Mismatch · Request body'),
    )
    expect(panel.text()).not.toContain('private')
    await click('Edit scenario')
    await bodyField().setValue(
      '{"city":"Paris","tags":["c","a"],"items":[{"sku":"A","tags":[1,2]}]}',
    )
    await panel
      .get('[aria-label="/tags · Ignore array order"]')
      .setValue('true')
    await panel
      .get('[aria-label="/items/0/tags · Allow extra array items"]')
      .setValue('false')
    await panel.get('[aria-label="Allow extra array items"]').setValue(true)
    await panel.get('[aria-label="Body comparison"]').setValue('partial')
    await panel
      .get('[aria-label="/items · Identification key"]')
      .setValue('sku')
    const matchByKey = () =>
      panel.get<HTMLInputElement>(
        '[aria-label="/items · Match received items by key"]',
      )
    expect(matchByKey().element.checked).toBe(true)
    await click('Save scenario')
    await vi.waitFor(() =>
      expect(panel.text()).toContain('/items · Duplicate key'),
    )
    await click('Edit scenario')
    await matchByKey().setValue(false)
    await click('Save scenario')
    await vi.waitFor(() => expect(view.text()).toContain('Passed 1/1'))
    await click('Reset simulation')
    await vi.waitFor(() => expect(view.text()).toContain('Routes 0'))
    await click('Capture scenario')
    await panel.get('[aria-label="Scenario name"]').setValue('Empty')
    await click('Save scenario')
    await vi.waitFor(() => expect(view.text()).toContain('Passed 2/2'))
    await click('Apply')
    const saved = view.emitted('update:modelValue')![0][1]
    expect(saved).toMatchObject([
      {
        expectedRequests: {
          ordered: false,
          calls: [
            {
              method: 'POST',
              url: '/lookup?country=FR',
              count: 2,
              query: { country: 'FR' },
              headers: { 'x-mode': 'demo' },
              body: {
                city: 'Paris',
                tags: ['c', 'a'],
                items: [{ sku: 'A', tags: [1, 2] }],
              },
              bodyMatch: 'partial',
              arrayOverrides: {
                '/items': { identityKey: 'sku', matchByKey: false },
                '/tags': { ignoreArrayOrder: true },
                '/items/0/tags': { allowExtraArrayItems: false },
              },
              allowExtraArrayItems: true,
            },
          ],
        },
        requestMocks: [
          {
            method: 'POST',
            status: 200,
            body: { city: 'Lyon' },
            onExhaustion: 'restart',
          },
          {
            method: 'POST',
            status: 201,
            delayMs: expect.any(Number),
            body: { city: 'Paris', access_token: '[redacted]' },
          },
        ],
      },
      { name: 'Empty', requestMocks: [] },
    ])
    expect(JSON.stringify(saved)).not.toMatch(/secret|private|Authorization/)
    expect(network).toHaveBeenCalledTimes(2)
  } finally {
    view.unmount()
    vi.unstubAllGlobals()
  }
})

test('replays each exhaustion mode and reports excess calls even when the reaction handles rejection', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{$deps[0] === "FR"}}',
      fulfill: {
        run: `Promise.all([1,2,3].map(()=>fetch('/job').then(r=>r.text()))).then(values=>{$self.value=values.join('')},()=>{$self.value='caught'})`,
      },
    },
  ]
  const network = vi.fn()
  vi.stubGlobal('fetch', network)
  try {
    const results = await replayScenarios(
      (['restart', 'error', 'repeatLast'] as const).map((onExhaustion) => ({
        name: onExhaustion,
        input: {},
        expected: { country: { unset: true } },
        requestMocks: [
          {
            method: 'GET',
            url: '/job',
            status: 200,
            text: 'A',
            delayMs: 10,
            onExhaustion,
          },
          { method: 'GET', url: '/job', status: 200, text: 'B' },
        ],
        steps: [
          {
            interaction: { action: 'input', path: 'country', value: 'FR' },
            waitForRequestsMs: 1000,
            expected: {
              code: {
                value:
                  onExhaustion === 'restart'
                    ? 'ABA'
                    : onExhaustion === 'error'
                      ? 'caught'
                      : 'ABB',
              },
            },
          },
        ],
      })),
      { tree, trusted: true, rules: { version: '1.0', rules: [] } },
      new AbortController().signal,
    )
    expect(results).toMatchObject([
      { passed: true },
      { passed: false },
      { passed: true },
    ])
    expect(JSON.stringify(results[1])).toContain('sequence exhausted for GET')
    expect(network).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})

test('checks dispatch order independently of completion order, including calls across steps', async () => {
  const tree = sampleTree()
  tree.children[1].props['x-reactions'] = [
    {
      dependencies: ['country'],
      when: '{{!!$deps[0]}}',
      fulfill: { run: `fetch('/lookup/'+$deps[0])` },
    },
  ]
  const calls = ['FR', 'BE'].map((country) => ({
    method: 'GET' as const,
    url: '/lookup/' + country,
    count: 1,
  }))
  const scenarios = [true, false].map((ordered) => ({
    name: String(ordered),
    input: {},
    expected: {},
    requestMocks: calls.map(({ method, url }, i) => ({
      method,
      url,
      status: 200,
      delayMs: i === 0 ? 30 : 0,
    })),
    expectedRequests: { ordered, calls: [...calls].reverse() },
    steps: ['FR', 'BE'].map((value, i) => ({
      interaction: { action: 'input' as const, path: 'country', value },
      expected: {},
      ...(i === 1 ? { waitForRequestsMs: 1000 } : {}),
    })),
  }))
  const results = await replayScenarios(
    scenarios,
    { tree, trusted: true, rules: { version: '1.0', rules: [] } },
    new AbortController().signal,
  )
  expect(results).toMatchObject([
    {
      passed: false,
      requests: {
        actual: 2,
        expected: 2,
        differences: [],
        firstMismatch: {
          position: 1,
          expected: expect.stringContaining('/BE'),
          actual: expect.stringContaining('/FR'),
        },
      },
    },
    { passed: true, requests: { actual: 2, expected: 2 } },
  ])
})

test('navigates the full rules draft by target and keeps siblings when editing or removing a rule', async () => {
  const designer = createDesigner({ rootComponentName: 'Form' })
  const { tree } = designer.workbench.ensureWorkspace({ id: 'form' }).operation
  const input = { type: 'string', 'x-component': 'Input' } as const
  tree.from(
    transformToTreeNode({
      schema: { type: 'object', properties: { country: input, code: input } },
    }),
  )
  const view = mount(RulesWidget, {
    attachTo: document.body,
    props: { getTree: () => tree },
  })
  view.get('dialog').element.showModal = vi.fn()
  try {
    await view.get('[data-tool=rules]').trigger('click')
    const add = () =>
      view.get('.fv-rule-builder > .fv-row button').trigger('click')
    await add()
    await view.get('[aria-label="Name"]').setValue('Vérifier')
    await add()
    await view.get('[aria-label="Target"]').trigger('click')
    await view.get('[role=option][data-path="country"]').trigger('click')
    expect(view.findAll('.rule-links button')).toHaveLength(2)
    expect(view.findAll('.fv-rule-builder section')).toHaveLength(1)
    const search = view.get('.rule-list input')
    await search.setValue('code')
    expect(view.findAll('.rule-links button')).toHaveLength(1)
    await search.trigger('keydown', { key: 'Enter' })
    expect(
      view.get<HTMLInputElement>('[aria-label="Name"]').element.value,
    ).toBe('Vérifier')
    await search.setValue('verifier')
    expect(view.findAll('.rule-links button')).toHaveLength(1)
    await search.trigger('keydown', { key: 'Escape' })
    await view.get('.fv-rule-heading input[type=checkbox]').setValue(false)
    await view.get('.rule-modes button:nth-child(2)').trigger('click')
    const doc = JSON.parse(view.get('textarea').element.value)
    expect(doc.rules).toMatchObject([
      { name: 'Vérifier', enabled: false, then: [{ target: 'code' }] },
      { then: [{ target: 'country' }] },
    ])
    await view.get('.rule-modes button:first-child').trigger('click')
    await view.get('.fv-rule-heading .fv-remove').trigger('click')
    expect(view.findAll('.rule-links button')).toHaveLength(1)
    expect(
      view.get<HTMLButtonElement>('[aria-label="Target"]').element.value,
    ).toBe('country')
    expect(view.emitted('update:modelValue')).toBeUndefined()
  } finally {
    view.unmount()
    designer.unmount()
  }
})

test('replays declarative reactions and diagnoses business rule conflicts without opening a live preview', async () => {
  const tree = new TreeNode({
    componentName: 'Form',
    children: [
      {
        componentName: 'Field',
        props: { name: 'layout', type: 'void' },
        children: [
          {
            componentName: 'Field',
            props: {
              type: 'string',
              name: 'city',
              'x-component': 'Input',
              'x-declarative-reactions': {
                version: 1,
                entries: [
                  {
                    reaction: {
                      dependencies: [],
                      fulfill: [
                        {
                          property: 'value',
                          value: {
                            kind: 'ref',
                            scope: 'steps',
                            path: 'city.value',
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    ],
  })
  const modelValue: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'one',
        name: 'Default city',
        when: { always: true },
        then: [{ action: 'setValue', target: 'city', value: 'Paris' }],
      },
    ],
  }
  const view = mount(RulesWidget, {
    props: { getTree: () => tree, modelValue },
  })
  view.get('dialog').element.showModal = vi.fn()
  const click = (label: string) =>
    view
      .findAll('button')
      .find((b) => b.text().includes(label))!
      .trigger('click')
  try {
    await click('Rules')
    await click('Reactions')
    const box = view.get('.fv-rx-replay')
    await box.get('textarea').setValue(
      JSON.stringify({
        values: { city: 'Nice' },
        published: { '$steps.city.value': 'Lyon' },
      }),
    )
    await click('Replay offline')
    expect(box.text()).toContain('Default city')
    expect(box.text()).toContain('Potential concurrent writes')
    expect(box.get('article').text()).toContain('Nice')
    expect(box.get('article').text()).toContain('Lyon')
    expect(view.find('.fv-rule-debugger').exists()).toBe(false)
    expect(view.emitted('update:modelValue')).toBeUndefined()
  } finally {
    view.unmount()
  }
})

test('scenario JSON and the simulator share applied cases and preserve conflicting edits', async () => {
  const storage = 'formivue-document-project'
  const canvas = 'formivue-vue-schema'
  localStorage.setItem(
    canvas,
    JSON.stringify({ canvas: sampleTree().serialize() }),
  )
  const app = mount(App, { attachTo: document.body })
  const extensions = () => JSON.parse(localStorage.getItem(storage)!).extensions
  const select = 'select[aria-label="JSON document"]'
  const editor = () => app.get<HTMLTextAreaElement>('.business-json textarea')
  const click = async (label: string) => {
    const button = app.findAll('button').find((b) => b.text() === label)
    expect(button, label).toBeDefined()
    await button!.trigger('click')
  }
  const scenario = {
    name: 'France',
    input: { country: 'FR' },
    expected: { code: { readOnly: true } },
  }
  try {
    await vi.waitFor(() =>
      expect(app.find('.rules-dialog').exists()).toBe(true),
    )
    const dialog = app.get<HTMLDialogElement>('.rules-dialog').element
    dialog.showModal = vi.fn()
    dialog.close = () => dialog.dispatchEvent(new Event('close'))
    await app.get('[aria-label="Project JSON files"]').trigger('click')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    await app.get(select).setValue('rules')
    await editor().setValue(JSON.stringify(rules))
    await click('Apply JSON')
    const before = extensions()
    await app.get(select).setValue('ruleScenarios')
    expect(editor().element.value).toBe('[]')
    await editor().setValue(JSON.stringify([scenario]))
    await click('Apply JSON')
    expect(extensions()).toEqual({ ...before, ruleScenarios: [scenario] })
    await click('Simulator')
    const panel = () => app.get('.fv-scenarios')
    await vi.waitFor(() => expect(panel().text()).toContain('Passed 1/1'))
    expect(panel().text()).toContain('France')
    await click('Edit scenario')
    await panel().get('[aria-label="Scenario name"]').setValue('From simulator')
    await click('Save scenario')
    await click('Apply')
    const saved = [{ ...scenario, name: 'From simulator' }]
    expect(JSON.parse(editor().element.value)).toEqual(saved)
    for (const invalid of [
      {},
      [scenario, scenario],
      [{ ...scenario, expected: {} }],
    ]) {
      await editor().setValue(JSON.stringify(invalid))
      await click('Apply JSON')
      expect(app.find('.business-json [role=alert]').exists()).toBe(true)
      expect(extensions().ruleScenarios).toEqual(saved)
    }
    await editor().setValue('[')
    await click('Simulator')
    await click('Delete scenario')
    await click('Cancel')
    expect(extensions().ruleScenarios).toEqual(saved)
    await click('Simulator')
    await click('Delete scenario')
    await click('Apply')
    expect(editor().element.value).toBe('[')
    expect(app.get('.business-json [role=alert]').text()).toContain(
      'Project changed',
    )
    await click('Discard draft')
    expect(editor().element.value).toBe('[]')
    await editor().setValue(JSON.stringify([scenario]))
    await click('Apply JSON')
    await editor().setValue('[]')
    await click('Apply JSON')
    expect(extensions()).toEqual(before)
    await click('Simulator')
    expect(panel().text()).not.toContain('France')
  } finally {
    app.unmount()
    localStorage.removeItem(storage)
    localStorage.removeItem(canvas)
  }
})

test('field binding JSON redirects the visual rule and follows subsequent graphical changes', async () => {
  const storage = 'formivue-document-project'
  const canvas = 'formivue-vue-schema'
  const tree = sampleTree().serialize()
  tree.children.push({
    componentName: 'Field',
    props: { name: 'region', type: 'string', 'x-component': 'Input' },
  })
  localStorage.setItem(canvas, JSON.stringify({ canvas: tree }))
  const app = mount(App, { attachTo: document.body })
  const selector = 'select[aria-label="JSON document"]'
  const file = () => app.get<HTMLTextAreaElement>('.business-json textarea')
  const click = async (label: string) => {
    const button = app.findAll('button').find((b) => b.text() === label)
    expect(button, label).toBeDefined()
    await button!.trigger('click')
  }
  try {
    await vi.waitFor(() =>
      expect(app.find('.rules-dialog').exists()).toBe(true),
    )
    const dialog = app.get<HTMLDialogElement>('.rules-dialog').element
    dialog.showModal = vi.fn()
    dialog.close = () => dialog.dispatchEvent(new Event('close'))
    await app.get('[aria-label="Project JSON files"]').trigger('click')
    await vi.waitFor(() => expect(app.find(selector).exists()).toBe(true))
    await app.get(selector).setValue('rules')
    await file().setValue(JSON.stringify(rules))
    await click('Apply JSON')
    await app.get(selector).setValue('ruleBindings')
    expect(app.get('.business-json details').text()).toContain('region')
    const bindings = JSON.parse(file().element.value)
    const updated = bindings.map(([id, path]: string[]) => [
      id,
      path === 'country' ? 'region' : path,
    ])
    await file().setValue(JSON.stringify(updated))
    await click('Apply JSON')
    expect(JSON.parse(file().element.value)[0][0]).not.toBe(bindings[0][0])
    await click('Rules (1)')
    const field = app.get<HTMLButtonElement>(
      '.rules-dialog [aria-label="Field"]',
    )
    expect(field.element.value).toBe('region')
    await field.trigger('click')
    await app
      .get('.rules-dialog [role=option][data-path=country]')
      .trigger('click')
    await click('Apply')
    await vi.waitFor(() =>
      expect(JSON.parse(file().element.value)).toEqual(bindings),
    )
    await file().setValue(JSON.stringify(updated))
    await app.get(selector).setValue('rules')
    await file().setValue(JSON.stringify(rules).replace('Lock', 'New lock'))
    await click('Apply JSON')
    await app.get(selector).setValue('ruleBindings')
    expect(app.get('.business-json [role=alert]').text()).toContain(
      'Project changed',
    )
    expect(JSON.parse(file().element.value)).toEqual(updated)
    await click('Discard draft')
    expect(JSON.parse(file().element.value)).toEqual(bindings)
    const engine = (globalThis as any).engine
    engine.getCurrentTree().children[0].setProps({ name: 'origin' })
    await vi.waitFor(() =>
      expect(JSON.parse(file().element.value)[0]).toEqual([
        bindings[0][0],
        'origin',
      ]),
    )
  } finally {
    app.unmount()
    localStorage.removeItem(storage)
    localStorage.removeItem(canvas)
  }
})
