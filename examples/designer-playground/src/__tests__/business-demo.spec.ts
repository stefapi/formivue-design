import { compileScript, parse } from 'vue/compiler-sfc'
import { TreeNode } from '@formivue-design/core'
import { transformToTreeNode } from '@formivue-design/formivue-transformer'
import { replayFields } from '@formivue-design/formivue-setters/reaction-editor'
import { simulateReactions } from '@formivue/json-schema'
import { travelInput } from '../service/travel-connectors'
import { playgroundTransport } from '../service/structure-demo'
import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { createWorkflow } from '@formivue/workflow'
import { workflowExecutor } from '../service/workflow-automation'
import { createStandardPlayground } from '../standard-extensions'
import { App } from '../app'
import { readFileSync } from 'node:fs'

// Three full designer mounts, workflow recovery and scenario replay share this timeout.
test('the travel example loads isolated project tools and replays its rules after reload', async () => {
  const url = location.href
  const project = 'formivue-document-project-business-demo-v8'
  const canvas = 'formivue-vue-schema-business-demo-v8'
  const original = localStorage.getItem('formivue-vue-schema')
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (path) => {
      return new Response(
        readFileSync(
          new URL('../../public' + String(path).split('?')[0], import.meta.url),
          'utf8',
        ),
      )
    })
  history.replaceState(null, '', '?demo=business')
  const open = () =>
    mount(App, {
      attachTo: document.body,
      props: {
        workspace: { advanced: false, charts: false, chartProfile: 'all' },
        advanced: createStandardPlayground(),
      },
    })
  let app = open()
  const click = async (label: string) => {
    const button = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(button()).toBeDefined())
    await button()!.trigger('click')
  }
  try {
    expect(app.text()).toContain('Travel request')
    const { extensions } = JSON.parse(localStorage.getItem(project)!)
    expect(extensions.ruleScenarios).toHaveLength(4)
    const tree = new TreeNode(
      transformToTreeNode(JSON.parse(localStorage.getItem(canvas)!)),
    )
    const report = simulateReactions(
      replayFields(tree, [
        { id: 'offices', inputs: ['city'], output: { kind: 'options' } },
      ]),
      {
        values: extensions.ruleScenarios[1].input,
        responses: { offices: [{ label: 'Atocha', value: 'madrid-0' }] },
      },
    )
    expect(report.properties['contact#required']).toBe(true)
    expect(report.properties['office#dataSource']).toEqual([
      { label: 'Atocha', value: 'madrid-0' },
    ])
    expect(report.values.expenseTotal).toBe(250)
    expect(report.trace.every((t) => !t.issue)).toBe(true)
    expect(extensions.ruleBindings).toContainEqual([
      'travel-difference',
      'difference',
    ])
    expect(extensions.workflow.version).toBe('2.0')
    const approve = (amount: number) => {
      const flow = createWorkflow(extensions.workflow)
      flow.submit('user', { amount })
      return flow.decide('manager', 'approve', {
        id: 'lead',
        roles: ['manager'],
      })
    }
    expect(approve(499).status).toBe('approved')
    expect(approve(500).current?.id).toBe('finance')
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".city"]').exists()).toBe(true),
    )
    await app.get('[id$=".city"]').trigger('pointerdown')
    await flushPromises()
    const choices = [...document.body.querySelectorAll('[role=option]')]
    expect(choices.map((option) => option.textContent.trim())).toEqual([
      'Lyon',
      'Madrid',
      'Paris',
    ])
    choices[1].dispatchEvent(new PointerEvent('pointerdown'))
    choices[1].dispatchEvent(new PointerEvent('pointerup'))
    await flushPromises()
    expect(fetch).not.toHaveBeenCalled()
    await app.get('[id$=".contact"]').setValue('Alex')
    await click('Run · Travel quote')
    await vi.waitFor(() =>
      expect(
        app.findAll<HTMLInputElement>('form input').map((i) => i.element.value),
      ).toContain('720'),
    )
    expect(fetch.mock.calls[0][0]).toBe(
      '/travel-quote.json?destination=madrid&transport=rail',
    )
    expect(app.get<HTMLInputElement>('[id$=".advance"]').element.value).toBe(
      '360',
    )
    expect(app.get('[data-slot=statistic]').text()).toContain('360')
    expect(app.get('[role=progressbar]').attributes('aria-valuemax')).toBe(
      '720',
    )
    await click('Run · Destinations')
    await vi.waitFor(() => expect(app.text().match(/Updated/g)).toHaveLength(2))
    expect(fetch).toHaveBeenCalledTimes(2)
    const panel = () => app.get('.fv-wf-simulation')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(panel().find('[role=alert]').exists()).toBe(true),
    )
    expect(panel().find('[role=status]').exists()).toBe(false)
    await app.get('[id$=".reason"]').setValue('Annual meeting')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(panel().get('[role=status]').text()).toContain('Manager'),
    )
    expect(JSON.parse(panel().get('pre').text())).toMatchObject({
      amount: 720,
      reason: 'Annual meeting',
    })
    await panel()
      .get('.fv-wf-simulation > label input')
      .setValue('Reviewed by manager')
    await panel().get('.fv-wf-saves input').setValue('Madrid trip')
    await click('Approve')
    const saved = () =>
      JSON.parse(
        localStorage.getItem(
          'formivue-workflow-simulation:standard-business-demo-v8:Madrid trip',
        )!,
      )
    await app.get('.preview-language [lang=fr]').trigger('click')
    await flushPromises()
    expect(app.get('[data-studio-preview]').text()).toContain(
      'Estimation en direct',
    )
    expect(app.get('[id$=".city"]').text()).toContain('Madrid')
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(saved().snapshot.state.current.id).toBe('finance')
    expect(panel().get('[role=status]').text()).toContain('Finance')
    await panel()
      .get('.fv-wf-simulation > label input')
      .setValue('Pending review')
    await click('Save instance')
    app.unmount()
    app = open()
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-saves select').exists()).toBe(true),
    )
    expect(app.find('.preview-language').exists()).toBe(true)
    expect(panel().find('ol').exists()).toBe(false)
    await panel().get('.fv-wf-saves select').setValue('Madrid trip')
    await click('Resume')
    expect(panel().get('[role=status]').text()).toContain('Finance')
    expect(panel().get('ol').text()).toContain('Reviewed by manager')
    expect(
      panel().get<HTMLInputElement>('.fv-wf-simulation > label input').element
        .value,
    ).toBe('Pending review')
    expect(app.get<HTMLInputElement>('[id$=".reason"]').element.value).toBe(
      'Annual meeting',
    )
    expect(app.get<HTMLInputElement>('[id$=".amount"]').element.value).toBe(
      '720',
    )
    expect(app.get('[id$=".city"]').text()).toContain('Madrid')
    expect(app.get<HTMLInputElement>('[id$=".contact"]').element.value).toBe(
      'Alex',
    )
    expect(fetch).toHaveBeenCalledTimes(2)
    await click('Return for changes')
    await app.get('[id$=".amount"]').setValue('400')
    await app.get('[id$=".amount"]').trigger('blur')
    expect(JSON.parse(panel().get('pre').text()).amount).toBe(720)
    await click('Resubmit form')
    await vi.waitFor(() =>
      expect(JSON.parse(panel().get('pre').text()).amount).toBe(400),
    )
    await click('Approve')
    expect(panel().get('[role=status]').text()).toBe('Approved')
    expect(panel().findAll('ol li')).toHaveLength(5)
    expect(saved().snapshot.state.status).toBe('approved')
    expect(saved().snapshot.state.history).toHaveLength(5)
    expect(JSON.parse(saved().input)).toMatchObject({
      amount: 400,
      city: 'madrid',
      contact: 'Alex',
    })
    app.unmount()
    app = open()
    await vi.waitFor(() => expect(app.find('dialog').exists()).toBe(true))
    app.get('dialog').element.showModal = vi.fn()
    await click('Simulator')
    await click('Replay all')
    await vi.waitFor(() =>
      expect(app.findAll('.fv-scenarios [data-status="matched"]')).toHaveLength(
        4,
      ),
    )
    for (const amount of [1000, 1200, 1500]) {
      if (amount === 1000)
        fetch.mockResolvedValueOnce(new Response(null, { status: 503 }))
      const flow = createWorkflow(extensions.workflow)
      const values = {
        amount,
        limit: 999,
        city: 'lyon',
        employee: 'Ada & Paul',
        transport: 'rail',
        services: ['hotel', 'metro'],
        reason: 'Conference',
        advance: amount / 2,
      }
      flow.submit('user', values)
      for (const role of ['manager', 'finance'])
        flow.decide(role, 'approve', { id: role, roles: [role] })
      const result = await flow.runAutomatic(
        values,
        workflowExecutor({ ...extensions, context: { locale: 'fr-FR' } }),
      )
      if (amount === 1000) {
        expect(
          result.state.history.some((event) => event.action === 'failure'),
        ).toBe(true)
        expect(result.state.current?.id).toBe('director')
        continue
      }
      expect(result.values).toMatchObject({
        limit: 1200,
        difference: amount - 1200,
      })
      if (amount === 1200) {
        expect(result.state.status).toBe('approved')
        expect(result.values).toMatchObject({
          reservation: 'TRV-LYON-1200',
          ticketNumber: 'TKT-TRV-LYON-1200',
          ledgerEntry: 'EXP-TRV-LYON-1200',
        })
      } else expect(result.state.current?.id).toBe('director')
    }
    expect(localStorage.getItem('formivue-vue-schema')).toBe(original)
  } finally {
    app.unmount()
    fetch.mockRestore()
    localStorage.removeItem(
      'formivue-workflow-simulation:standard-business-demo-v8:Madrid trip',
    )
    localStorage.removeItem(project)
    localStorage.removeItem(canvas)
    history.replaceState(null, '', url)
  }
}, 20000)

test('the travel preview deposits a local file and completes the four POSTs after finance approval', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('unexpected network'))
  const app = mount(App, { attachTo: document.body })
  const click = async (label: string) => {
    const find = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
  }
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".amount"]').exists()).toBe(true),
    )
    const file = app.get('form input[type=file]')
    Object.defineProperty(file.element, 'files', {
      value: [new File(['test'], 'proof.txt')],
    })
    await file.trigger('change')
    await click('Run · Submit receipts · Multipart')
    const read = (key: string) =>
      app.get<HTMLInputElement>('[id$=".' + key + '"]').element.value
    await vi.waitFor(() => expect(read('proofReference')).toBe('DOC-1 · 4 B'))
    const amount = app.get('[id$=".amount"]')
    await amount.setValue('720')
    await amount.trigger('blur')
    await app.get('[id$=".reason"]').setValue('Annual meeting')
    await click('Start workflow')
    await click('Approve')
    await click('Approve')
    await vi.waitFor(() =>
      expect(app.get('.fv-wf-simulation [role=status]').text()).toBe(
        'Approved',
      ),
    )
    expect(read('reservation')).toBe('TRV-LYON-720')
    expect(read('ticketNumber')).toBe('TKT-TRV-LYON-720')
    expect(read('ledgerEntry')).toBe('EXP-TRV-LYON-720')
    expect(read('notification')).toContain(
      'Camille Martin · lyon · TKT-TRV-LYON-720',
    )
    expect(network).not.toHaveBeenCalled()
    for (const key of Object.keys(localStorage).filter((key) =>
      key.includes('business-demo-v8'),
    ))
      expect(localStorage.getItem(key)).not.toContain('demo-travel-')
  } finally {
    app.unmount()
    network.mockRestore()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})

test('offers editable POST samples in the designer and routes unavailable seats to the travel desk', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const show = HTMLDialogElement.prototype.showModal
  HTMLDialogElement.prototype.showModal = vi.fn()
  const app = mount(App, { attachTo: document.body })
  try {
    const find = () =>
      app.findAll('button').find((b) => b.text() === 'Connectors (9)')
    await vi.waitFor(() => expect(find()).toBeDefined())
    await find()!.trigger('click')
    await vi.waitFor(() =>
      expect(app.findAll('.connector-links button')).toHaveLength(9),
    )
    const entry = app
      .findAll('.connector-links button')
      .find((b) => b.text().includes('Reserve trip'))!
    await entry.trigger('click')
    expect(app.get('.fv-rest-testbar').text()).toContain('Local simulation')
    expect(
      app
        .get('dialog[aria-label=Connectors]')
        .findAll('button')
        .find((b) => b.text() === 'Apply')!
        .attributes('disabled'),
    ).toBeUndefined()
    await app.get('.fv-rest-testbar button').trigger('click')
    await flushPromises()
    await app
      .findAll('.fv-rest-test [role=tab]')
      .find((b) => b.text() === 'Response')!
      .trigger('click')
    expect(app.get('.fv-rest-test [role=tabpanel]').text()).toContain(
      'TRV-MADRID-720',
    )
    const { extensions } = JSON.parse(
      localStorage.getItem('formivue-document-project-business-demo-v8')!,
    )
    const values = { ...travelInput(), amount: 999 }
    const flow = createWorkflow(extensions.workflow)
    flow.submit('Camille', values)
    for (const role of ['manager', 'finance'])
      flow.decide(role, 'approve', { id: role, roles: [role] })
    const transport = vi.fn(playgroundTransport)
    const result = await flow.runAutomatic(
      values,
      workflowExecutor({ ...extensions, transport }),
    )
    expect(result.state.current?.id).toBe('support')
    expect(transport).toHaveBeenCalledTimes(1)
    expect(JSON.parse(String(transport.mock.calls[0][1].body))).toMatchObject({
      trip: {
        services: [{ code: 'hotel' }, { code: 'metro' }],
        contact: 'Alex',
      },
      approval: { requester: 'Camille', reviewers: ['manager', 'finance'] },
      budget: { balance: 639 },
    })
    expect(flow.snapshot().results).toBeUndefined()
  } finally {
    app.unmount()
    HTMLDialogElement.prototype.showModal = show
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})

test('local offices follow the destination and estimated expenses follow editable rows', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const network = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('external request'))
  const app = mount(App, { attachTo: document.body })
  const click = async (label: string) => {
    const button = () => app.findAll('button').find((b) => b.text() === label)
    await vi.waitFor(() => expect(button()).toBeDefined())
    await button()!.trigger('click')
  }
  const options = async (key: string) => {
    await app.get('[id$=".' + key + '"]').trigger('pointerdown')
    await flushPromises()
    return [...document.body.querySelectorAll('[role=option]')]
  }
  const choose = async (option: Element) => {
    option.dispatchEvent(new PointerEvent('pointerdown'))
    option.dispatchEvent(new PointerEvent('pointerup'))
    await flushPromises()
  }
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    const read = () =>
      app.get<HTMLInputElement>('[id$=".expenseTotal"]').element.value
    await vi.waitFor(() => expect(read()).toBe('250'))
    const quantity = app.findAll<HTMLInputElement>(
      'input[aria-label="Quantity"]',
    )[0]
    await quantity.setValue('3')
    await quantity.trigger('blur')
    await vi.waitFor(() => expect(read()).toBe('345'))
    await app.get('[aria-label="Move down"]').trigger('click')
    await flushPromises()
    expect(
      app.findAll<HTMLInputElement>('input[aria-label="Unit price (€)"]')[1]
        .element.value,
    ).toBe('95')
    await app.get('[aria-label="Remove expense"]').trigger('click')
    await vi.waitFor(() => expect(read()).toBe('285'))
    await click('Enable automatic loading · Local offices')
    await vi.waitFor(() => expect(app.text()).toContain('Updated'))
    const lyon = await options('office')
    expect(lyon.map((o) => o.textContent.trim())).toEqual([
      'Part-Dieu',
      'Confluence',
    ])
    await choose(lyon[0])
    await choose((await options('city'))[1])
    await vi.waitFor(() => expect(app.text()).toContain('Updated'))
    expect(app.get('[id$=".office"]').text()).not.toContain('Part-Dieu')
    const madrid = await options('office')
    expect(madrid.map((o) => o.textContent.trim())).toEqual([
      'Atocha',
      'Castellana',
    ])
    await choose(madrid[0])
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(app.find('.fv-wf-simulation [role=alert]').exists()).toBe(true),
    )
    await app.get('[id$=".contact"]').setValue('Alex')
    await click('Start workflow')
    await vi.waitFor(() =>
      expect(app.get('.fv-wf-simulation [role=status]').text()).toContain(
        'Manager',
      ),
    )
    expect(network).not.toHaveBeenCalled()
  } finally {
    app.unmount()
    network.mockRestore()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})

test('guide shortcuts select editable travel reactions', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, { attachTo: document.body })
  try {
    await flushPromises()
    const buttons = app.findAll('.travel-reactions button')
    expect(buttons).toHaveLength(5)
    for (const [index, button] of buttons.entries()) {
      await button.trigger('click')
      await vi.waitFor(() =>
        expect(app.find('[data-reaction-editor=open]').exists()).toBe(true),
      )
      await flushPromises()
      await app.get('[data-reaction-editor=open]').trigger('click')
      await vi.waitFor(() =>
        expect(
          document.querySelector('.fv-rx-order [aria-pressed=true]')
            ?.textContent,
        ).toContain(
          ['This field', 'office', 'Local offices', 'This field', 'This field'][
            index
          ],
        ),
      )
      await vi.waitFor(() =>
        expect(
          document.querySelector('.fv-rx-footer .fv-rx-primary')?.textContent,
        ).toBe('Save reactions'),
      )
      const cancel = [
        ...document.querySelectorAll<HTMLButtonElement>('.fv-rx-footer button'),
      ].find((b) => b.textContent === 'Cancel')!
      cancel.click()
      await flushPromises()
    }
  } finally {
    app.unmount()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})

test('project files expose saved extensions and compare the canvas without overwriting JSON drafts', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, { attachTo: document.body })
  const engine = (globalThis as any).engine
  const project = 'formivue-document-project-business-demo-v8'
  try {
    const { extensions } = JSON.parse(localStorage.getItem(project)!)
    const select = 'select[aria-label="JSON document"]'
    const file = () => app.get<HTMLTextAreaElement>('.project-files textarea')
    const action = async (label: string) => {
      const button = app
        .findAll('.project-files button')
        .find((b) => b.text() === label)
      expect(button, label).toBeDefined()
      await button!.trigger('click')
    }
    engine.workbench.setWorkbenchType('JSONTREE')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    expect(app.text()).toContain('Matches canvas')
    engine.workbench.setWorkbenchType('FORMIVUEDESIGN')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(false))
    const card = engine.getCurrentTree().children[0]
    card.setProps({ ...card.props, title: 'Updated mission' })
    engine.workbench.setWorkbenchType('JSONTREE')
    await vi.waitFor(() => expect(app.text()).toContain('ui.json differs'))
    await action('Sync from canvas')
    await vi.waitFor(() =>
      expect(file().element.value).toContain('Updated mission'),
    )
    expect(app.text()).toContain('Matches canvas')
    await app.get(select).setValue('data')
    await file().setValue('{"unfinished":')
    for (const key of [
      'rules',
      'connectors',
      'workflow',
      'ruleBindings',
      'ruleScenarios',
    ]) {
      await app.get(select).setValue(key)
      expect(file().element.readOnly).toBe(false)
      expect(JSON.parse(file().element.value)).toEqual(extensions[key])
      expect(file().element.value).not.toContain('demo-travel-')
    }
    await action('Vue TSX')
    await vi.waitFor(() => expect(app.text()).toContain('Vue TSX generated'))
    const snapshot = JSON.parse(
      JSON.stringify(engine.getCurrentTree().serialize()),
    )
    const original = file().element.value
    expect(original).toContain('Updated mission')
    expect(file().element.readOnly).toBe(false)
    await file().setValue(original.replace('Updated mission', 'Mission TSX'))
    await action('Apply TSX')
    expect(app.get('.vue-source span').text()).toBe('Synced with canvas')
    expect(engine.getCurrentTree().children[0].props.title).toBe('Mission TSX')
    expect(engine.getCurrentTree().children[0].id).toBe(card.id)
    snapshot.children[0].props.title = 'Mission TSX'
    expect(
      JSON.parse(JSON.stringify(engine.getCurrentTree().serialize())),
    ).toEqual(snapshot)
    engine.getCurrentTree().children[0].setProps({ title: 'From canvas' })
    await vi.waitFor(() =>
      expect(file().element.value).toContain('From canvas'),
    )
    await action('Form.vue')
    expect(file().attributes('aria-label')).toBe('Form.vue')
    const vue = file().element.value
    expect(vue).toContain('<script setup>')
    expect(vue).toContain('From canvas')
    const { descriptor, errors } = parse(vue, { filename: 'Form.vue' })
    expect(errors).toEqual([])
    expect(
      compileScript(descriptor, { id: 'travel', inlineTemplate: true }).content,
    ).toContain('From canvas')
    const create = URL.createObjectURL
    const revoke = URL.revokeObjectURL
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    URL.createObjectURL = () => 'blob:travel'
    URL.revokeObjectURL = vi.fn()
    try {
      await action('Download Form.vue')
      expect(click.mock.contexts[0]).toMatchObject({ download: 'Form.vue' })
      await vi.waitFor(() =>
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:travel'),
      )
    } finally {
      click.mockRestore()
      URL.createObjectURL = create
      URL.revokeObjectURL = revoke
    }
    await file().setValue(vue.replace('From canvas', 'Vue mission'))
    await action('Apply .vue')
    expect(app.get('.vue-source span').text()).toBe('Synced with canvas')
    expect(engine.getCurrentTree().children[0].props.title).toBe('Vue mission')
    await file().setValue('unfinished SFC')
    await action('Vue TSX')
    expect(file().element.value).toContain('Vue mission')
    await file().setValue('incomplete')
    await action('Form.vue')
    expect(file().element.value).toBe('unfinished SFC')
    await action('Discard draft')
    await action('Vue TSX')
    expect(file().element.value).toBe('incomplete')
    await action('Apply TSX')
    expect(app.find('.vue-source [role=alert]').exists()).toBe(true)
    await action('Form')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    engine.getCurrentTree().children[0].setProps({ title: 'Updated mission' })
    await action('Vue TSX')
    await vi.waitFor(() => expect(file().element.value).toBe('incomplete'))
    expect(app.get('.vue-source [role=alert]').text()).toContain(
      'Canvas changed',
    )
    await action('Discard draft')
    expect(file().element.value).toContain('Updated mission')
    await action('Form')
    await vi.waitFor(() => expect(app.find(select).exists()).toBe(true))
    const ui = JSON.parse(file().element.value)
    ui.nodes[0].key = 'otherKey'
    await file().setValue(JSON.stringify(ui))
    expect(app.text()).toContain('ui.json differs')
    await action('View canvas JSON')
    expect(file().element.readOnly).toBe(true)
    expect(JSON.parse(file().element.value).nodes[0].key).not.toBe('otherKey')
    await action('Back to files')
    expect(JSON.parse(file().element.value)).toEqual(ui)
    await app.get(select).setValue('data')
    expect(file().element.value).toBe('{"unfinished":')
  } finally {
    app.unmount()
    engine.unmount()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
})

test('business JSON and the three graphical editors commit in both directions without losing concurrent drafts', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const { showModal, close } = HTMLDialogElement.prototype
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = function () {
    this.dispatchEvent(new Event('close'))
  }
  const app = mount(App, { attachTo: document.body })
  const engine = (globalThis as any).engine
  const stored = () =>
    JSON.parse(
      localStorage.getItem('formivue-document-project-business-demo-v8')!,
    ).extensions
  const file = () => app.get<HTMLTextAreaElement>('.business-json textarea')
  const button = (label: string) =>
    app.findAll('button').find((b) => b.text() === label)
  const click = async (label: string) => {
    await vi.waitFor(() => expect(button(label), label).toBeDefined())
    await button(label)!.trigger('click')
  }
  try {
    engine.workbench.setWorkbenchType('JSONTREE')
    const selector = 'select[aria-label="JSON document"]'
    await vi.waitFor(() => expect(app.find(selector).exists()).toBe(true))
    for (const [key, tool] of [
      ['rules', 'Rules (5)'],
      ['connectors', 'Connectors (9)'],
      ['workflow', 'Workflow (10)'],
    ] as const) {
      await app.get(selector).setValue(key)
      const doc = stored()[key]
      const item = (value: any) => (key === 'workflow' ? value : value[key][0])
      await file().setValue('{')
      await click('Apply JSON')
      expect(app.get('.business-json [role=alert]').text()).toContain(
        'Invalid JSON',
      )
      await file().setValue('{}')
      await click('Apply JSON')
      await vi.waitFor(() =>
        expect(app.find('.business-json [role=alert]').exists()).toBe(true),
      )
      expect(stored()[key]).toEqual(doc)
      const invalid = structuredClone(doc)
      if (key === 'workflow')
        invalid.steps.find(
          (s: { kind?: string }) => s.kind === 'connector',
        ).ref = 'missing'
      else invalid[key] = []
      await file().setValue(JSON.stringify(invalid))
      await click('Apply JSON')
      await vi.waitFor(() =>
        expect(app.get('.business-json [role=alert]').text()).toContain(
          'Check fields',
        ),
      )
      expect(stored()[key]).toEqual(doc)
      item(doc).name = 'JSON ' + key
      await file().setValue(JSON.stringify(doc))
      await click('Format')
      expect(file().element.value).toBe(JSON.stringify(doc, null, 2))
      await click('Apply JSON')
      await vi.waitFor(() =>
        expect(
          item(stored()[key]).name,
          app.get('.business-json span').text(),
        ).toBe('JSON ' + key),
      )
      await click(tool)
      const name = () =>
        app
          .findAll<HTMLInputElement>('dialog input')
          .find((input) => input.element.value === 'JSON ' + key)
      await vi.waitFor(() => expect(name(), key).toBeDefined())
      await name()!.setValue('Visual ' + key)
      const apply = app
        .findAll('.' + key + '-dialog button')
        .find((b) => b.text() === 'Apply')!
      expect(apply.attributes('disabled')).toBeUndefined()
      await apply.trigger('click')
      await vi.waitFor(() =>
        expect(item(JSON.parse(file().element.value)).name).toBe(
          'Visual ' + key,
        ),
      )
    }
    await file().setValue('{"unfinished":')
    await app.get(selector).setValue('rules')
    await app.get(selector).setValue('workflow')
    expect(file().element.value).toBe('{"unfinished":')
    await click('Workflow (10)')
    const name = () =>
      app
        .findAll<HTMLInputElement>('dialog input')
        .find((i) => i.element.value === 'Visual workflow')
    await vi.waitFor(() => expect(name()).toBeDefined())
    await name()!.setValue('Concurrent')
    await app
      .findAll('.workflow-dialog button')
      .find((b) => b.text() === 'Apply')!
      .trigger('click')
    expect(app.get('.business-json [role=alert]').text()).toContain(
      'Project changed',
    )
    expect(button('Apply JSON')!.attributes('disabled')).toBeDefined()
    await click('Discard draft')
    expect(JSON.parse(file().element.value).name).toBe('Concurrent')
    expect(stored().ruleBindings.length).toBeGreaterThan(0)
    expect(stored().ruleScenarios).toHaveLength(4)
  } finally {
    app.unmount()
    engine.unmount()
    HTMLDialogElement.prototype.showModal = showModal
    HTMLDialogElement.prototype.close = close
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
  }
}, 15000)

test('switches travel form languages without resetting edits, expenses or the designer', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business')
  const app = mount(App, { attachTo: document.body })
  try {
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".employee"]').exists()).toBe(true),
    )
    const employee = app.get<HTMLInputElement>('[id$=".employee"]')
    await employee.setValue('Nora Martin')
    const quantity = app.get<HTMLInputElement>('input[aria-label="Quantity"]')
    await quantity.setValue('3')
    await quantity.trigger('blur')
    const read = () =>
      app.get<HTMLInputElement>('[id$=".expenseTotal"]').element.value
    await vi.waitFor(() => expect(read()).toBe('345'))
    const preview = () => app.get('[data-studio-preview]')
    expect(preview().find('.preview-language').exists()).toBe(true)
    await preview().get('.preview-language [lang=fr]').trigger('click')
    await flushPromises()
    expect(preview().text()).toContain('Voyageur')
    expect(preview().text()).toContain('01 · Mission')
    expect(preview().text()).toContain('Quantité')
    expect(preview().find('[aria-label="Quantité"]').exists()).toBe(true)
    expect(preview().find('[aria-label="Supprimer la dépense"]').exists()).toBe(
      true,
    )
    expect(
      preview().get('.preview-language [lang=fr]').attributes('aria-pressed'),
    ).toBe('true')
    expect(preview().text()).toContain('Hôtel')
    expect(app.get('[id$=".reason"]').attributes('placeholder')).toContain(
      'mission',
    )
    await preview().get('.preview-language [lang=es]').trigger('click')
    await flushPromises()
    expect(preview().text()).toContain('Viajero')
    expect(preview().text()).toContain('Tren')
    expect(preview().text()).toContain('Cantidad')
    expect(read()).toBe('345')
    expect(app.get('[id$=".employee"]').element).toBe(employee.element)
    expect(employee.element.value).toBe('Nora Martin')
    expect(app.find('[aria-label="Exit preview"]').exists()).toBe(true)

    // Reopen the preview from an applied model, including a custom translation.
    const workbench = (globalThis as any).engine.workbench
    workbench.setWorkbenchType('JSONTREE')
    const selector = 'select[aria-label="JSON document"]'
    await vi.waitFor(() => expect(app.find(selector).exists()).toBe(true))
    await app.get(selector).setValue('dataSchema')
    const editor = app.get<HTMLTextAreaElement>('.project-files textarea')
    const schema = JSON.parse(editor.element.value)
    schema.properties.employee['x-i18n'].fr.title = 'Collaborateur'
    await editor.setValue(JSON.stringify(schema))
    await app
      .findAll('button')
      .find((button) => button.text() === 'Apply to preview')!
      .trigger('click')
    workbench.setWorkbenchType('PREVIEW')
    await vi.waitFor(() => expect(preview().text()).toContain('Viajero'))
    await preview().get('.preview-language [lang=fr]').trigger('click')
    await vi.waitFor(() => expect(preview().text()).toContain('Collaborateur'))
  } finally {
    app.unmount()
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v8')) localStorage.removeItem(key)
    history.replaceState(null, '', url)
  }
})

test('switches travel variants and unpublished drafts without replacing the base or prior saves', async () => {
  const url = location.href
  const key = 'formivue-document-project-business-demo-v8'
  const open = (legacy = '') => {
    history.replaceState(
      null,
      '',
      '?demo=business' + (legacy ? '&legacy=' + legacy : ''),
    )
    return mount(App, { attachTo: document.body })
  }
  let app = open('6')
  try {
    const previous = localStorage.getItem(
      'formivue-document-project-business-demo-v6',
    )
    expect(previous).toBeTruthy()
    expect(app.get('.studio-preview-source').text()).not.toContain('Variant')
    app.unmount()
    app = open('7')
    const oldKey = 'formivue-document-project-business-demo-v7'
    const old = localStorage.getItem(oldKey)!
    expect(JSON.parse(old).project.variants[0].uiOverrides).toBeUndefined()
    app.unmount()
    app = open()
    await flushPromises()
    expect(localStorage.getItem(oldKey)).toBe(old)
    const source = () =>
      app.get<HTMLSelectElement>('.studio-preview-source select')
    const initial = JSON.parse(localStorage.getItem(key)!)
    expect(initial.selected).toBe('')
    expect(initial.applied).toBeUndefined()
    expect(source().element.value).toBe('canvas')
    const read = (name: string) =>
      app.get<HTMLInputElement>('[data-studio-preview] [id$=".' + name + '"]')
        .element.value
    for (const [id, employee, amount, advance] of [
      ['variant:Madrid', 'Nora Benali', '720', '360'],
      ['draft:Madrid', 'Nora Benali', '1440', '864'],
      ['variant:Paris', 'Hugo Perrin', '380', '114'],
      ['draft:Paris', 'Hugo Perrin', '840', '420'],
      ['canvas', 'Camille Martin', '320', '160'],
    ]) {
      await source().setValue(id)
      await vi.waitFor(() => {
        expect(read('employee')).toBe(employee)
        expect(read('amount').replace(',', '')).toBe(amount)
        expect(read('advance')).toBe(advance)
        const titles = app
          .findAll('[data-studio-preview] .travel-card [data-slot=card-title]')
          .map((title) => title.text())
        if (id.endsWith('Madrid')) {
          expect(titles[0]).toBe('Madrid · Mission budget')
          expect(app.find('.travel-cover.travel-madrid').exists()).toBe(true)
        } else if (id.endsWith('Paris')) {
          expect(titles.slice(0, 2)).toEqual([
            'Paris · Site audit',
            'Travel and accommodation',
          ])
          expect(app.find('.travel-cover.travel-paris').exists()).toBe(true)
        } else {
          expect(titles[0]).toBe('01 · Trip details')
          expect(app.find('.travel-cover').exists()).toBe(false)
        }
        if (id !== 'canvas')
          expect(read('expenseTotal').replace(',', '')).toBe(amount)
      })
    }
    await source().setValue('draft:Paris')
    app.unmount()
    app = open()
    expect(source().element.value).toBe('canvas')
    expect(JSON.parse(localStorage.getItem(key)!).drafts).toEqual(
      initial.drafts,
    )
    expect(
      localStorage.getItem('formivue-document-project-business-demo-v6'),
    ).toBe(previous)
  } finally {
    app.unmount()
    history.replaceState(null, '', url)
    for (const k of Object.keys(localStorage))
      if (/business-demo-v[678]/.test(k)) localStorage.removeItem(k)
  }
}, 20000)
