import { readFileSync } from 'node:fs'
import { h, ref } from 'vue'
import { DOMWrapper, mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createDesigner, GlobalRegistry, TreeNode } from '@formivue-design/core'
import { Designer } from '@formivue-design/vue'
import { Button, Field } from '@formivue-design/formivue-vue'
import { ActionBar } from '@formivue-design/shadcn-advanced-designer/actions'
import { GlobalActionManager } from '@formivue-design/action-builder'
import { SettingsForm } from '@formivue-design/vue-settings-form'
import { useDocumentProject } from '@formivue-design/data-model'
import {
  transformToSchema,
  transformToFormDocuments,
} from '@formivue-design/formivue-transformer'
import {
  createActionEngine,
  registerFeedbackActions,
  type ActionLibrary,
  type ActionDocument,
} from '@formivue/actions'
import { createForm } from '@formivue/core'
import { registerFormActions } from '@formivue/actions/form'
import { registerWorkflowActions, createWorkflow } from '@formivue/workflow'
import {
  createRuleEngine,
  registerRuleActions,
  validateRuleDocument,
  type RuleDocument,
} from '@formivue/rules'
import { validateRuleScenarios } from '@formivue/rules-inspector'
import { validateConnectorDocument } from '@formivue/connectors'
import {
  validateWorkflowDocument,
  type WorkflowDocument,
} from '@formivue/workflow/document'
import { installBusinessDemo } from '../service/business-demo'
import { travelActions, travelLibrary } from '../service/travel-actions'
import { bundles, hasBusinessTools, resolveProfile } from '../profiles'
import { loadProfile } from '../load-profile'
import { createAdvancedPlayground } from '../extensions'
import { ImportedActionsKey, PreviewWidget } from '../widgets/PreviewWidget'

const steps = {
  checkTrip: ['policy', 'validate', 'route', 'finance', 'manager'],
  sendTrip: ['policy', 'send'],
  reviseTrip: ['policy', 'resend'],
  returnTrip: ['revise'],
  rejectTrip: ['confirm', 'decline'],
  approveTrip: ['accept'],
}
type Key = keyof typeof steps
const keys = Object.keys(steps) as Key[]

type Documents = Record<Key, ActionDocument>

// Use real rule, form and approval handlers. Only the people and their answers are fixtures.
async function decisions(
  docs: Documents,
  library: ActionLibrary,
  rules: RuleDocument,
  workflow: WorkflowDocument,
  restricted: boolean,
) {
  const results = []
  for (const route of [
    'approval',
    'finance',
    'correction',
    'refusal',
  ] as const) {
    const amount = route === 'finance' ? 500 : 320
    const form = createForm({
      values: {
        amount,
        transport: 'rail',
        city: 'lyon',
        reason: 'Visit regional office',
      },
    })
    const reason = form.createField({ name: 'reason' })
    const flightReason = form.createField({ name: 'flightReason' })
    const policy = createRuleEngine({ form, rules })
    const trip = createWorkflow(workflow)
    let granted = !restricted
    const engine = createActionEngine({
      library,
      restricted,
      authorize: () => granted,
    })
    const notices: string[] = []
    let confirm = false
    let actor = { id: 'traveller', roles: [] as string[] }
    registerFormActions(engine.registry, form)
    registerRuleActions(engine.registry, policy)
    registerFeedbackActions(engine.registry, {
      confirm: () => confirm,
      notify: ({ message }) => {
        notices.push(message)
      },
    })
    registerWorkflowActions(engine.registry, {
      instance: () => trip,
      actor: () => actor,
      readValues: async () => {
        await form.validate()
        return { ...form.values }
      },
    })
    const run = (key: Key) =>
      engine.dispatch(docs[key], {
        nodeId: 'travel-' + key,
        event: 'click',
        read: ({ scope, path }) =>
          scope === 'field' ? form.getValuesIn(path) : undefined,
      })
    try {
      if (restricted) {
        for (const key of keys)
          expect((await run(key)).diagnostic?.code, key).toBe('denied')
        expect(trip.state.history).toEqual([])
        expect(notices).toEqual([])
        granted = true
      }
      const act = async (key: Key, status = 'success') => {
        const outcome = await run(key)
        expect(
          outcome.status,
          key + ' ' + JSON.stringify(outcome.diagnostic),
        ).toBe(status)
      }
      if (route === 'finance') {
        form.setValuesIn('reason', '')
        await act('checkTrip', 'failed')
        expect(notices).toEqual([])
        expect(trip.state.status).toBe('draft')
        form.setValuesIn('reason', 'Visit regional office')
      }
      await act('checkTrip')
      expect(flightReason.visible).toBe(false)
      expect(reason.required).toBe(amount >= 500)
      expect(notices).toEqual([
        amount >= 500
          ? 'Manager and Finance review required.'
          : 'Ready for manager review.',
      ])
      await act('sendTrip')
      expect(trip.state.current?.id).toBe('manager')
      const manager = { id: 'reviewer', roles: ['manager'] }
      actor = manager
      if (route === 'correction') {
        await act('returnTrip')
        expect(trip.state.status).toBe('returned')
        actor = { id: 'traveller', roles: [] }
        form.setValuesIn('reason', 'Annual customer meeting')
        await act('reviseTrip')
        actor = manager
      }
      if (route === 'refusal') {
        await act('rejectTrip', 'cancelled')
        expect(trip.state.status).toBe('pending')
        confirm = true
        await act('rejectTrip')
        expect(trip.state.status).toBe('rejected')
      } else {
        await act('approveTrip')
        if (route === 'finance') expect(trip.state.current?.id).toBe('finance')
        else expect(trip.state.status).toBe('approved')
      }
      results.push({
        route,
        notices,
        status: trip.state.status,
        routeIds: trip.state.route,
        history: trip.state.history,
      })
    } finally {
      engine.dispose()
      policy.stop()
      form.onUnmount()
    }
  }
  return results
}

async function editLibrary(language: 'fr' | 'en') {
  const file =
    language === 'fr'
      ? 'fr/guide/action-walkthrough.md'
      : 'guide/action-walkthrough.md'
  const guide = readFileSync(
    new URL('../../../../manager/vue/docs/' + file, import.meta.url),
    'utf8',
  )
  const snippet = guide.split('```json')[1].split('```')[0]
  const manager = mount(GlobalActionManager, {
    props: {
      library: { version: 1, actions: [] },
      usages: [],
      context: {
        fields: [],
        locale: language,
        rules: [
          { id: 'budget', name: 'Budget' },
          { id: 'flight', name: 'Flight' },
        ],
      },
    },
  })
  try {
    await manager.get('[data-global=json]').trigger('click')
    await manager.get('textarea').setValue(snippet)
    await manager.get('[data-global=apply]').trigger('click')
    return manager.emitted<[ActionLibrary]>('apply')![0][0]
  } finally {
    manager.unmount()
  }
}

async function buildButton(key: Key) {
  const body = new DOMWrapper(document.body)
  const click = async (selector: string) => {
    const button = body.get(selector)
    expect(button.attributes('disabled'), key + ' ' + selector).toBeUndefined()
    await button.trigger('click')
    await flushPromises()
  }
  const add = async (name: string) => {
    const picker = body.get<HTMLDetailsElement>(
      '[data-action-sequence] > details',
    )
    if (!picker.element.open) picker.get<HTMLElement>('summary').element.click()
    await click('[data-action-add="' + name + '"]')
  }
  const set = (name: string, value: string) =>
    body.get('[data-action-control="' + name + '"]').setValue(value)
  await vi.waitFor(() =>
    expect(body.find('[data-action-step="default"]').exists()).toBe(true),
  )
  // Start with the palette's single validation, then replace it through the panel.
  await click('[data-step-operation=remove]')
  await vi.waitFor(() =>
    expect(body.find('[data-action-sequence]').exists()).toBe(true),
  )
  if (key === 'checkTrip' || key === 'sendTrip' || key === 'reviseTrip')
    await add('action.call')
  if (key === 'checkTrip') {
    await add('command')
    await add('condition')
    await click('.fv-variables button')
    await click('[data-path="amount"]')
    await set('comparison', 'gte')
    await set('value', '500')
    await click('[data-action-branch=then]')
    await add('ui.notify')
    await set('level', 'info')
    await set('message', 'Manager and Finance review required.')
    await click('[data-sequence-back="1"]')
    await click('[data-action-branch=else]')
    await add('ui.notify')
    await set('level', 'success')
    await set('message', 'Ready for manager review.')
  } else if (key === 'sendTrip' || key === 'reviseTrip') {
    await add(key === 'sendTrip' ? 'workflow' : 'workflow.resubmit')
  } else {
    if (key === 'rejectTrip') {
      await add('ui.confirm')
      await set('message', 'Reject this travel request? This ends the review.')
    }
    await add(
      key === 'returnTrip'
        ? 'workflow.return'
        : key === 'rejectTrip'
          ? 'workflow.reject'
          : 'workflow.approve',
    )
    await set('step', 'manager')
    if (key !== 'approveTrip') {
      await click('[data-action-add-param]')
      await body
        .get('fieldset[data-path=""] input')
        .setValue(
          key === 'returnTrip'
            ? 'Please clarify the purpose of this trip.'
            : 'Trip not authorized.',
        )
    }
  }
  await click('[data-actions-visual]')
  await vi.waitFor(() =>
    expect(body.find('[role=treeitem]').exists()).toBe(true),
  )
  await click('[data-actions-json]')
  const source = body.get<HTMLTextAreaElement>('.fv-actions-source textarea')
  const doc: ActionDocument = JSON.parse(source.element.value)
  // Only assign stable trace identifiers. All operations and parameters come from the UI.
  const list = doc.events.click!.flatMap((step) =>
    step.type === 'condition' ? [step, ...step.then, ...step.else!] : [step],
  )
  expect(list).toHaveLength(steps[key].length)
  list.forEach((step, i) => {
    step.id = steps[key][i]
  })
  await source.setValue(JSON.stringify(doc))
  await click('[data-actions-simulation]')
  await click('[data-action-run]')
  await click('[data-action-replay]')
  expect(body.get('.fv-action-simulation ol').text()).toContain(steps[key][0])
  await click('[data-actions-panel]')
  await click('[data-actions-apply]')
}

test('rebuilds the six travel buttons from palette resources and reopens the project', async () => {
  GlobalRegistry.registerDesignerBehaviors({ Button, Field, ActionBar })
  GlobalRegistry.setDesignerLanguage('en-US')
  const advanced = createAdvancedPlayground()
  const project = (trusted: boolean) =>
    useDocumentProject({
      documentOptions: { trusted, contracts: advanced.documentContracts },
      extensionValidators: {
        rules: validateRuleDocument,
        ruleScenarios: validateRuleScenarios,
        connectors: validateConnectorDocument,
        workflow: validateWorkflowDocument,
      },
      applyPreview: () => {},
    })
  const model = project(true)
  const engine = createDesigner({ rootComponentName: 'Form' })
  const { operation } = engine.workbench.ensureWorkspace()
  installBusinessDemo(engine, model)
  const tree = engine.getCurrentTree()
  const library = await editLibrary('en')
  expect(library).toEqual(travelLibrary())
  const french = await editLibrary('fr')
  expect(french.actions).toEqual([
    { ...library.actions[0], name: 'Conditions de voyage' },
  ])
  tree.setProps({ 'x-action-library': library })
  const reference = travelActions(true)
  const buttons = {
    ...reference.requestActions.properties,
    ...reference.managerActions.properties,
  }
  for (const [name, group] of Object.entries(reference)) {
    const bar = ActionBar.Resource[0].node.children[0].serialize()
    bar.id = 'travel-' + name
    bar.props = {
      ...bar.props,
      name,
      'x-component-props': group['x-component-props'],
    }
    bar.children = Object.keys(group.properties).map((key) => {
      const button = Button.Resource[0].node.children[0].serialize()
      button.id = 'travel-' + key
      button.props = {
        ...button.props,
        name: key,
        'x-component-props': buttons[key]['x-component-props'],
      }
      return button
    })
    tree.append(new TreeNode(bar))
  }
  const rules = model.extensions.value.rules as RuleDocument
  const workflow = model.extensions.value.workflow as WorkflowDocument
  const view = mount(Designer, {
    props: { engine },
    slots: {
      default: () =>
        h(SettingsForm, {
          profile: 'business',
          components: advanced.settings,
          actionRules: rules.rules,
          actionWorkflow: workflow.steps.filter((s) => !s.kind),
        }),
    },
    attachTo: document.body,
  })
  try {
    for (const key of keys) {
      const node = tree.findById('travel-' + key)
      operation.selection.select(node)
      await buildButton(key)
      expect(node.props['x-actions'], key).toEqual(buttons[key]['x-actions'])
    }
    const original = Object.fromEntries(
      keys.map((key) => [
        key,
        tree.findById('travel-' + key).props['x-actions'],
      ]),
    ) as Documents
    const expected = await decisions(
      original,
      tree.props['x-action-library'],
      rules,
      workflow,
      false,
    )
    model.generate(tree)
    const before = transformToFormDocuments(tree, undefined, {
      contracts: advanced.documentContracts,
    })
    const text = model.exportArchive(tree.serialize())
    for (const trusted of [true, false]) {
      const restored = project(trusted)
      const archive = restored.readArchive(text)
      const canvas = new TreeNode(archive.canvas)
      restored.importArchive(archive, canvas)
      expect(restored.extensions.value).toEqual(model.extensions.value)
      expect(restored.project.value?.base).toEqual(before)
      expect(restored.project.value?.base).toEqual(
        transformToFormDocuments(canvas, undefined, {
          contracts: advanced.documentContracts,
        }),
      )
      const schema = transformToSchema(canvas)
      expect(schema.form['x-action-library']).toEqual(travelLibrary())
      const docs = {} as Documents
      for (const key of keys) {
        const group =
          key in reference.requestActions.properties
            ? 'requestActions'
            : 'managerActions'
        const doc = schema.schema.properties[group].properties[key]['x-actions']
        expect(doc).toEqual(buttons[key]['x-actions'])
        docs[key] = doc
      }
      const extensions = restored.extensions.value
      expect(
        await decisions(
          docs,
          schema.form['x-action-library'],
          extensions.rules as RuleDocument,
          extensions.workflow as WorkflowDocument,
          !trusted,
        ),
      ).toEqual(expected)
      if (!trusted) {
        const preview = mount(PreviewWidget, {
          props: {
            tree: canvas,
            studioPreview: true,
            materials: advanced.materials,
            frame: advanced.previewFrame,
          },
          global: { provide: { [ImportedActionsKey as symbol]: ref(1) } },
        })
        try {
          await vi.waitFor(() =>
            expect(preview.findAll('[data-action-button]')).toHaveLength(6),
          )
          expect(preview.findAll('[data-action-bar]')).toHaveLength(2)
          expect(preview.find('[data-action-access]').exists()).toBe(true)
          for (const button of preview.findAll('[data-action-button]'))
            expect(button.attributes('disabled')).toBeDefined()
        } finally {
          preview.unmount()
        }
      }
    }
  } finally {
    view.unmount()
    engine.unmount()
  }
}, 30000)

test.each(bundles)(
  '%s offers only the button editors and workflow targets installed in the playground',
  async (bundle) => {
    const { advanced, editor } = await loadProfile(
      resolveProfile(new URLSearchParams({ bundle })),
    )
    const business = hasBusinessTools(bundle)
    const engine = createDesigner({ rootComponentName: 'Form' })
    const { tree, selection } = engine.workbench.ensureWorkspace().operation
    GlobalRegistry.registerDesignerBehaviors({ Button, Field })
    tree.from({
      componentName: 'Form',
      children: [Button.Resource[0].node.children[0].serialize()],
    })
    const node = tree.children[0]
    selection.select(node)
    const view = mount(Designer, {
      props: { engine },
      slots: {
        default: () =>
          h(SettingsForm, {
            profile: 'business',
            components: advanced?.settings,
            actionWorkflow: business
              ? [{ id: 'manager', name: 'Manager', role: 'manager' }]
              : undefined,
          }),
      },
    })
    try {
      await flushPromises()
      expect(view.find('[data-action-setting=command]').exists()).toBe(true)
      expect(view.find('[data-action-advanced]').exists()).toBe(
        bundle !== 'light',
      )
      expect(!!editor).toBe(bundle === 'full')
      const approve = view.get('[data-action-add="workflow.approve"]')
      expect(approve.attributes('disabled') === undefined).toBe(business)
      if (bundle === 'light') {
        await view.get('[data-action-setting=command]').setValue('form.reset')
        await view.get('[data-action-apply]').trigger('click')
        expect(node.props['x-actions'].events.click[0].type).toBe('form.reset')
      } else {
        await view
          .get(
            business
              ? '[data-action-add="workflow.approve"]'
              : '[data-action-add="form.reset"]',
          )
          .trigger('click')
        expect(
          view.get('[data-actions-apply]').attributes('disabled'),
        ).toBeUndefined()
        await view.get('[data-actions-apply]').trigger('click')
        expect(node.props['x-actions'].events.click[1]).toMatchObject(
          business
            ? { type: 'workflow.approve', step: 'manager' }
            : { type: 'form.reset' },
        )
      }
    } finally {
      view.unmount()
      engine.unmount()
    }
  },
  15000,
)
