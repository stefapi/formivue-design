import { mount } from '@vue/test-utils'
import { test, expect } from 'vitest'
import { createScenarioRequestCheck } from '@formivue/rules-inspector'
import { ScenarioPanel } from '../index'

test('shows matched row paths and reveals safe scalar values only on demand', async () => {
  const expectedRequests = {
    ordered: true,
    calls: [
      {
        method: 'POST' as const,
        url: '/save',
        count: 1,
        body: [{ id: 1, qty: 2, password: 'private' }, { id: 2 }],
        ignoreArrayOrder: true,
        arrayOverrides: { '': { identityKey: 'id' } },
      },
    ],
  }
  function result(qty: number) {
    const check = createScenarioRequestCheck(
      expectedRequests,
      'https://example.org',
    )
    check.observe('POST', '/save', {
      body: [{ id: 2 }, { id: 1, qty, password: 'secret' }],
    })
    return {
      name: 'test',
      passed: false,
      differences: [],
      requests: check.result(),
    }
  }
  const view = mount(ScenarioPanel, {
    props: {
      locale: 'fr',
      scenarios: [{ name: 'test', input: {}, expected: {}, expectedRequests }],
      results: [result(79)],
    },
  })
  const details = view.get('.fv-request-row')
  expect(details.get('summary').text()).toContain('Attendu /0 → Reçu /1')
  expect(details.findAll('tbody tr')).toHaveLength(2)
  expect(details.text()).not.toContain('79')
  await details.get('button').trigger('click')
  expect(
    details
      .findAll('tbody tr')[0]
      .findAll('td')
      .map((cell) => cell.text()),
  ).toEqual(['Modifié', '2', '79'])
  expect(details.text()).toContain('Masqué')
  expect(details.text()).not.toMatch(/private|secret/)
  await view.setProps({ results: [result(80)] })
  expect(details.text()).not.toContain('80')
  view.unmount()
})

test('groups missing, duplicate and extra item paths in the moved array', async () => {
  const expectedRequests = {
    ordered: true,
    calls: [
      {
        method: 'POST' as const,
        url: '/save',
        count: 1,
        body: [
          { id: 1, lines: [{ id: 'hidden-a' }, { id: 'hidden-b', qty: 1 }] },
          { id: 2 },
        ],
        ignoreArrayOrder: true,
        arrayOverrides: {
          '': { identityKey: 'id' },
          '/0/lines': { identityKey: 'id' },
        },
      },
    ],
  }
  const check = createScenarioRequestCheck(
    expectedRequests,
    'https://example.org',
  )
  check.observe('POST', '/save', {
    body: [
      { id: 2 },
      {
        id: 1,
        lines: [
          { id: 'hidden-b', qty: 1 },
          { id: 'hidden-c', password: 'private' },
          { id: 'hidden-b', qty: 3 },
        ],
      },
    ],
  })
  const view = mount(ScenarioPanel, {
    props: {
      locale: 'fr',
      scenarios: [{ name: 'test', input: {}, expected: {}, expectedRequests }],
      results: [
        {
          name: 'test',
          passed: false,
          differences: [],
          requests: check.result(),
        },
      ],
    },
  })
  const group = view.get('.fv-request-array')
  expect(group.get('summary').text()).toContain('/0/lines → /1/lines')
  expect(
    group
      .get('table')
      .findAll('tbody tr')
      .map((row) => row.findAll('th,td').map((cell) => cell.text())),
  ).toEqual([
    ['Élément attendu absent', '/0/lines/0', '—'],
    ['Clé en double', '/0/lines/1', '/1/lines/0, /1/lines/2'],
    ['Élément supplémentaire', '—', '/1/lines/1'],
  ])
  expect(group.text()).not.toContain('hidden-')
  const comparisons = group.findAll('.fv-duplicate-comparison')
  expect(comparisons).toHaveLength(2)
  expect(comparisons[0].text()).toContain(
    'Attendu /0/lines/1 → Reçu /1/lines/0 · Contenu conforme',
  )
  expect(comparisons[1].get('summary').text()).toContain(
    'Attendu /0/lines/1 → Reçu /1/lines/2',
  )
  expect(comparisons[1].get('tbody').text()).toContain('/qty')
  await comparisons[1].get('button').trigger('click')
  expect(comparisons[1].findAll('td').map((cell) => cell.text())).toEqual([
    'Modifié',
    '1',
    '3',
  ])
  const buttons = group.get('table').findAll('button')
  expect(buttons).toHaveLength(5)
  await buttons[4].trigger('click')
  expect(group.get('.fv-request-content').text()).toContain('hidden-c')
  expect(group.text()).not.toContain('private')
  await buttons[4].trigger('click')
  expect(group.find('.fv-request-content').exists()).toBe(false)
  for (const button of buttons.slice(0, 4)) await button.trigger('click')
  expect(
    group.findAll('.fv-request-content').map((node) => JSON.parse(node.text())),
  ).toEqual([
    { id: 'hidden-a' },
    { id: 'hidden-b', qty: 1 },
    { id: 'hidden-b', qty: 1 },
    { id: 'hidden-b', qty: 3 },
  ])
  const report = JSON.parse(JSON.stringify(check.result()))
  await view.setProps({
    results: [
      { name: 'test', passed: false, differences: [], requests: report },
    ],
  })
  expect(group.find('button').exists()).toBe(false)
  expect(group.text()).not.toContain('hidden-')
  expect(group.text()).toContain('/1/lines/2')
  view.unmount()
})

test('selects and swaps received duplicates without an expected row and hides values on change', async () => {
  const expectedRequests = {
    ordered: true,
    calls: [
      {
        method: 'POST' as const,
        url: '/save',
        count: 1,
        body: [{ id: 0 }],
        arrayOverrides: { '': { identityKey: 'id' } },
      },
    ],
  }
  function run(qty: number) {
    const check = createScenarioRequestCheck(
      expectedRequests,
      'https://example.org',
    )
    check.observe('POST', '/save', {
      body: [{ id: 1, qty }, { id: 0 }, { id: 1, qty: 32 }, { id: 1, qty: 32 }],
    })
    return [
      {
        name: 'test',
        passed: false,
        differences: [],
        requests: check.result(),
      },
    ]
  }
  const view = mount(ScenarioPanel, {
    props: {
      locale: 'fr',
      scenarios: [{ name: 'test', input: {}, expected: {}, expectedRequests }],
      results: run(71),
    },
  })
  const peers = view.get('.fv-peer-comparison')
  const [reference, compared] = peers.findAll('select')
  expect(peers.get('summary').text()).toContain('/0 → /2')
  expect(peers.get('thead').text()).toContain('Référence')
  expect(peers.text()).not.toContain('71')
  await peers.get('button').trigger('click')
  expect(peers.findAll('td').map((cell) => cell.text())).toEqual([
    'Modifié',
    '71',
    '32',
  ])
  await reference.setValue('2')
  expect(peers.get('summary').text()).toContain('/2 → /0')
  expect(peers.text()).not.toContain('71')
  await compared.setValue('3')
  expect(peers.text()).toContain('Contenu identique')
  await view.setProps({ results: run(78) })
  expect(peers.get('summary').text()).toContain('/0 → /2')
  expect(peers.text()).not.toContain('78')
  view.unmount()
})

test('shows both field paths for keyed nested items in duplicate comparisons', async () => {
  const a = { id: 1, qty: 4 },
    b = { id: 2, qty: 5 }
  const order = (...items: unknown[]) => ({ id: 1, items })
  const expectedRequests = {
    ordered: true,
    calls: [
      {
        method: 'POST' as const,
        url: '/save',
        count: 1,
        body: [order(a, b)],
        arrayOverrides: {
          '': { identityKey: 'id' },
          '/0/items': { identityKey: 'id' },
        },
      },
    ],
  }
  const check = createScenarioRequestCheck(
    expectedRequests,
    'https://example.org',
  )
  check.observe('POST', '/save', {
    body: [
      order(a, b),
      order(b, { ...a, qty: 8 }),
      order(b, a),
      order(b, b, {}),
    ],
  })
  const view = mount(ScenarioPanel, {
    props: {
      locale: 'fr',
      scenarios: [{ name: 'test', input: {}, expected: {}, expectedRequests }],
      results: [
        {
          name: 'test',
          passed: false,
          differences: [],
          requests: check.result(),
        },
      ],
    },
  })
  const peers = view.get('.fv-peer-comparison')
  expect(peers.get('tbody th').text()).toBe('/items/0/qty → /items/1/qty')
  await peers.get('button').trigger('click')
  expect(peers.findAll('td').map((c) => c.text())).toEqual([
    'Modifié',
    '4',
    '8',
  ])
  const compared = peers.findAll('select')[1]
  await compared.setValue('2')
  expect(peers.text()).toContain('Contenu identique')
  await compared.setValue('3')
  expect(peers.text()).toContain('Clé en double')
  expect(peers.text()).toContain('Clé absente ou invalide')
  view.unmount()
})
