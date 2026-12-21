import { TreeNode } from '@formivue-design/core'
import { transformToTreeNode } from '@formivue-design/formivue-transformer'
import { replayFields } from '@formivue-design/formivue-setters/reaction-editor'
import { simulateReactions } from '@formivue/json-schema'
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
