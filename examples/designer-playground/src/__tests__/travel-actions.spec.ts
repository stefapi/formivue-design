import { createActionScenario, simulateActions } from '@formivue/actions'
import { travelLibrary, travelActions } from '../service/travel-actions'
import { mount, flushPromises } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { App } from '../app'
import { createStandardPlayground } from '../standard-extensions'
import { businessProfile } from '../service/business-demo'
const clear = () => {
  for (const k of Object.keys(localStorage))
    if (k.includes(businessProfile)) localStorage.removeItem(k)
}
test('traveller and manager share the approval, refusal and correction paths in the actual preview', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business&bundle=business')
  clear()
  const app = mount(App, {
    attachTo: document.body,
    props: {
      workspace: { advanced: false, charts: false, chartProfile: 'all' },
      advanced: createStandardPlayground(),
    },
  })
  const button = (label: string) =>
    app.findAll('[data-action-button]').find((b) => b.text() === label)
  async function click(label: string) {
    await vi.waitFor(() => expect(button(label)?.element).toBeTruthy())
    expect(button(label)!.attributes('disabled'), label).toBeUndefined()
    await button(label)!.trigger('click')
    await flushPromises()
  }
  const state = (value: string) =>
    vi.waitFor(() =>
      expect(
        app.find('.fv-wf-simulation [data-status]').attributes('data-status'),
      ).toBe(value),
    )
  async function restart() {
    await app
      .findAll('.fv-wf-simulation button')
      .find((b) => b.text() === 'Restart')!
      .trigger('click')
    await flushPromises()
  }
  try {
    expect(app.findAll('.travel-action-guide button')).toHaveLength(3)
    await app.get('.travel-action-guide button').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[data-action-advanced]').exists()).toBe(true),
    )
    const overview = app.get('[data-action-overview]')
    expect(overview.get('[data-action-step="policy"]').text()).toContain(
      'Travel policy',
    )
    expect(overview.get('[data-action-step="route"]').text()).toContain(
      'amount ≥ 500',
    )
    expect(overview.findAll('summary')).toHaveLength(1)
    expect(overview.text()).toContain('Otherwise')
    expect(app.find('[data-action-readonly]').exists()).toBe(false)
    await overview.get('[data-open-branch="else"]').trigger('click')
    expect(app.get('[data-sequence-path]').text()).toContain('Otherwise')
    await app.get('[data-actions-cancel]').trigger('click')
    await flushPromises()
    await app
      .get('[data-action-step="route"] [data-step-operation="edit"]')
      .trigger('click')
    expect(app.find('[data-actions-dialog]').exists()).toBe(false)
    await app.get('[data-action-control="value"]').setValue('800')
    await app.get('[data-actions-cancel]').trigger('click')
    await flushPromises()
    expect(app.get('[data-action-step="route"]').text()).toContain(
      'amount ≥ 500',
    )
    await app.get('[aria-label="Preview"]').trigger('click')
    await vi.waitFor(() =>
      expect(app.find('[id$=".city"]').exists()).toBe(true),
    )
    expect(app.findAll('[data-action-bar]')).toHaveLength(2)
    expect(button('Approve as manager')!.attributes('disabled')).toBeDefined()
    await vi.waitFor(
      () => expect(app.find('.fv-wf-simulation').exists()).toBe(true),
      { timeout: 4000 },
    )
    await click('Check request')
    expect(app.get('[data-action-notice=success]').text()).toContain(
      'Ready for manager review',
    )
    await click('Send for approval')
    await state('pending')
    await click('Approve as manager')
    await state('approved')
    await restart()
    await click('Send for approval')
    for (const choice of ['decline', 'accept']) {
      await click('Reject request')
      await vi.waitFor(() =>
        expect(
          document.querySelector('[data-action-' + choice + ']'),
        ).toBeTruthy(),
      )
      document
        .querySelector<HTMLButtonElement>('[data-action-' + choice + ']')!
        .click()
      await flushPromises()
      await state(choice === 'decline' ? 'pending' : 'rejected')
    }
    await restart()
    await click('Send for approval')
    await click('Request correction')
    await state('returned')
    await app.get('[id$=".reason"]').setValue('Annual customer meeting')
    await click('Resubmit correction')
    await state('pending')
    expect(JSON.parse(app.get('.fv-wf-simulation pre').text()).reason).toBe(
      'Annual customer meeting',
    )
    await click('Approve as manager')
    await state('approved')
    await restart()
    await app.get('[id$=".reason"]').setValue('')
    await app.get('[id$=".amount"]').setValue('500')
    await app.get('[id$=".amount"]').trigger('blur')
    await flushPromises()
    expect(button('Send for approval')!.attributes('disabled')).toBeDefined()
    expect(app.find('.fv-wf-simulation [data-status]').exists()).toBe(false)
    await app.get('[id$=".reason"]').setValue('Visit regional office')
    await click('Check request')
    expect(app.text()).toContain('Manager and Finance review required')
    await click('Send for approval')
    await state('pending')
    await click('Approve as manager')
    await state('pending')
    expect(app.get('.fv-wf-simulation [data-status]').text()).toContain(
      'Finance',
    )
    await app.get('.preview-language [lang=fr]').trigger('click')
    await flushPromises()
    expect(button('Vérifier la demande')).toBeDefined()
  } finally {
    app.unmount()
    clear()
    history.replaceState(null, '', url)
  }
}, 20000)

test('the offline examples use the actual shared policy and expose both routes', async () => {
  const options = { library: travelLibrary() }
  const { requestActions, managerActions } = travelActions(true)
  const check = (
    requestActions.properties.checkTrip as Record<string, unknown>
  )['x-actions']
  const scenario = createActionScenario(check, options)
  expect(Object.keys(scenario.responses!)).toEqual([
    'policy/budget',
    'policy/flight',
    'validate',
  ])
  for (const amount of [320, 500]) {
    const result = await simulateActions(
      check,
      { ...scenario, values: { amount } },
      options,
    )
    expect(result.status).toBe('success')
    expect(
      result.trace.some(
        (e) => e.path === (amount < 500 ? 'route/manager' : 'route/finance'),
      ),
    ).toBe(true)
  }
  const reject = (
    managerActions.properties.rejectTrip as Record<string, unknown>
  )['x-actions']
  const refusal = await simulateActions(
    reject,
    createActionScenario(reject, options),
    options,
  )
  expect(refusal.status).toBe('cancelled')
  expect(refusal.trace.some((e) => e.type === 'workflow.reject')).toBe(false)
})

test('legacy=5 keeps its original isolated travel project without action bars', async () => {
  const url = location.href
  history.replaceState(null, '', '?demo=business&legacy=5')
  const app = mount(App, { attachTo: document.body })
  try {
    const saved = localStorage.getItem('formivue-vue-schema-business-demo-v5')
    expect(saved).toContain('travel-city')
    expect(saved).not.toContain('travel-sendTrip')
    expect(app.find('.travel-action-guide').exists()).toBe(false)
  } finally {
    app.unmount()
    history.replaceState(null, '', url)
    for (const key of Object.keys(localStorage))
      if (key.includes('business-demo-v5')) localStorage.removeItem(key)
  }
})
