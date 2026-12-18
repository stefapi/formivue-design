import { test, expect, vi } from 'vitest'
import {
  createScenarioRequestResolver,
  createScenarioRequestCheck,
  replayRuleScenarios,
  runRuleScenarios,
  validateRuleScenarios,
} from '../index'

const scenario = {
  name: 'zero',
  input: { lines: [{ n: 0 }] },
  expected: { 'lines.0.n': { value: 0, required: false } },
}
test('isolates inputs and reports errors, missing fields and exact typed differences', async () => {
  let iteration = 0
  const results = await runRuleScenarios(
    [
      scenario,
      { ...scenario, name: 'missing' },
      { ...scenario, name: 'wrong' },
      { ...scenario, name: 'ok' },
    ],
    (input) => {
      const rows = input.lines as { n: number }[]
      expect(rows[0].n).toBe(0)
      rows.pop()
      const n = iteration++
      if (n === 0) throw new Error('broken')
      if (n === 1) return Object.create(null)
      return {
        'lines.0.n': {
          value: n === 2 ? '0' : 0,
          required: false,
          visible: true,
        },
      }
    },
  )
  expect(scenario.input.lines).toHaveLength(1)
  expect(results.map((r) => r.passed)).toEqual([false, false, false, true])
  expect(results[0].error).toContain('broken')
  expect(results[1].differences).toHaveLength(2)
  expect(results[2].differences).toEqual([
    { path: 'lines.0.n', property: 'value', actual: '0', expected: 0 },
  ])
})
test('rejects unsafe inputs and invalid or ambiguous assertions', () => {
  for (const item of [
    { expected: {} },
    { expected: { a: { value: 1, unset: true } } },
    { expected: { a: { visible: 0 } } },
    { expected: { 'a.*.b': { value: null } } },
    { input: JSON.parse('{"rows":[{"__proto__":{}}]}') },
    { input: { n: Infinity } },
    { name: '  ' },
  ])
    expect(() => validateRuleScenarios([{ ...scenario, ...item }])).toThrow()
  expect(() => validateRuleScenarios([scenario, scenario])).toThrow()
})

const step = {
  interaction: { action: 'clear' as const, path: 'lines.0.n' },
  expected: { 'lines.0.n': { unset: true as const } },
}
test('rejects invalid sequence operations and step assertions', () => {
  for (const interaction of [
    { action: 'unknown' },
    { action: 'clear', path: 'lines.*.n' },
    { action: 'move', index: 0, to: -1 },
    { action: 'remove', index: 0.1 },
    { action: 'input', value: JSON.parse('{"constructor":true}') },
    { action: 'insert', index: 0, items: [] },
    { action: 'clear', value: false },
  ])
    expect(() =>
      validateRuleScenarios([
        {
          ...scenario,
          steps: [{ ...step, interaction: { path: 'lines', ...interaction } }],
        },
      ]),
    ).toThrow()
  expect(() =>
    validateRuleScenarios([
      { ...scenario, steps: [{ ...step, expected: {} }] },
    ]),
  ).toThrow()
})
test('stops a broken sequence, closes every session and isolates subsequent cases', async () => {
  let closed = 0
  let calls = 0
  const results = await replayRuleScenarios(
    [
      { ...scenario, steps: [step, step, step] },
      { ...scenario, name: 'later' },
    ],
    () => ({
      initial: scenario.expected,
      perform() {
        if (++calls === 2) throw new Error('not editable')
        return step.expected
      },
      close() {
        closed++
      },
    }),
  )
  expect(closed).toBe(2)
  expect(calls).toBe(2)
  expect(results[0].steps).toEqual([
    { passed: true },
    { passed: false, error: 'Error: not editable' },
  ])
  expect(results.map((r) => r.passed)).toEqual([false, true])
})
test('aborted sequence closes and drops partial results', async () => {
  const controller = new AbortController()
  let closed = false
  const results = await replayRuleScenarios(
    [{ ...scenario, steps: [step, step] }],
    () => ({
      initial: scenario.expected,
      perform() {
        controller.abort()
        return step.expected
      },
      close() {
        closed = true
      },
    }),
    controller.signal,
  )
  expect(results).toEqual([])
  expect(closed).toBe(true)
})

test('waits before each action, including a standalone checkpoint, and cancels pending timers', async () => {
  vi.useFakeTimers()
  try {
    const controller = new AbortController()
    const actions: string[] = []
    let closed = false
    const result = replayRuleScenarios(
      [
        {
          ...scenario,
          steps: [
            {
              ...step,
              interaction: { action: 'focus', path: 'lines.0.n' },
              delayMs: 100,
            },
            { ...step, interaction: { action: 'wait' }, delayMs: 70 },
            {
              ...step,
              interaction: { action: 'blur', path: 'lines.0.n' },
              delayMs: 5000,
            },
          ],
        },
      ],
      () => ({
        initial: scenario.expected,
        perform(op) {
          actions.push(op.action)
          return step.expected
        },
        close() {
          closed = true
        },
      }),
      controller.signal,
    )
    await vi.advanceTimersByTimeAsync(99)
    expect(actions).toEqual([])
    await vi.advanceTimersByTimeAsync(70)
    expect(actions).toEqual(['focus'])
    await vi.advanceTimersByTimeAsync(1)
    expect(actions).toEqual(['focus', 'wait'])
    controller.abort()
    expect(await result).toEqual([])
    expect(closed).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})
test('rejects invalid timings, focus paths and active states', () => {
  for (const entry of [
    ...[-1, 1.2, 2147483648, '10', null].map((delayMs) => ({
      ...step,
      delayMs,
    })),
    { ...step, interaction: { action: 'focus', path: 'lines.*.n' } },
    { ...step, interaction: { action: 'blur' } },
    { ...step, interaction: { action: 'wait', path: 'n' } },
    { ...step, expected: { n: { active: 1 } } },
  ])
    expect(() =>
      validateRuleScenarios([{ ...scenario, steps: [entry] }]),
    ).toThrow()
})

test('request waits compare fresh results at the initial state and only the selected steps', async () => {
  const waitForRequests = vi
    .fn()
    .mockResolvedValueOnce(scenario.expected)
    .mockResolvedValueOnce(step.expected)
  const [result] = await replayRuleScenarios(
    [
      {
        ...scenario,
        waitForRequestsMs: 100,
        steps: [{ ...step, waitForRequestsMs: 100 }, step],
      },
    ],
    () => ({
      initial: {},
      perform: vi
        .fn()
        .mockReturnValueOnce({})
        .mockReturnValueOnce(step.expected),
      waitForRequests,
      close() {},
    }),
  )
  expect(waitForRequests).toHaveBeenCalledTimes(2)
  expect(result.passed).toBe(true)
  for (const ms of [-1, 0, 0.5, NaN, '100', null, 2147483648]) {
    expect(() =>
      validateRuleScenarios([{ ...scenario, waitForRequestsMs: ms }]),
    ).toThrow()
    expect(() =>
      validateRuleScenarios([
        { ...scenario, steps: [{ ...step, waitForRequestsMs: ms }] },
      ]),
    ).toThrow()
  }
})
test('request timeout fails the selected step and cancellation stops pending waits immediately', async () => {
  vi.useFakeTimers()
  try {
    const cases = [
      { ...scenario, steps: [{ ...step, waitForRequestsMs: 50 }, step] },
    ]
    const close = vi.fn()
    const aborted = vi.fn()
    const open = () => ({
      initial: scenario.expected,
      perform: () => step.expected,
      close,
      waitForRequests: (signal: AbortSignal) =>
        new Promise<never>(() => signal.addEventListener('abort', aborted)),
    })
    const timed = replayRuleScenarios(cases, open)
    await vi.advanceTimersByTimeAsync(50)
    expect((await timed)[0].steps).toEqual([
      { passed: false, error: expect.stringContaining('50 ms') },
    ])
    const controller = new AbortController()
    const cancelled = replayRuleScenarios(cases, open, controller.signal)
    await vi.advanceTimersByTimeAsync(1)
    controller.abort()
    expect(await cancelled).toEqual([])
    expect(aborted).toHaveBeenCalledTimes(2)
    expect(close).toHaveBeenCalledTimes(2)
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})

test('validates simulated responses and gives each replay its own configuration', async () => {
  const mock = {
    url: '/lookup',
    method: 'GET' as const,
    status: 200,
    body: { name: 'Alice' },
    delayMs: 5,
  }
  const sequence = [
    mock,
    { method: 'GET' as const, url: '/lookup', error: 'Offline' },
    mock,
  ]
  const saved = { ...scenario, requestMocks: sequence }
  for (const invalid of [
    { url: 'javascript:alert(1)' },
    { url: ' ' },
    { method: 'INVALID' },
    { status: 600 },
    { status: 204 },
    { delayMs: 1.2 },
    { error: 'offline' },
    { unexpected: true },
    { text: 'ambiguous' },
    { body: JSON.parse('{"__proto__":{}}') },
  ])
    expect(() =>
      validateRuleScenarios([
        { ...scenario, requestMocks: [{ ...mock, ...invalid }] },
      ]),
    ).toThrow()
  validateRuleScenarios(JSON.parse(JSON.stringify([saved])))
  expect(() =>
    validateRuleScenarios([
      { ...scenario, requestMocks: [mock, { ...mock, delayMs: -1 }] },
    ]),
  ).toThrow()
  const results = await replayRuleScenarios(
    [saved, { ...saved, name: 'second' }],
    (_input, mocks) => {
      expect(mocks).toEqual(sequence)
      mocks!.splice(0)
      return { initial: scenario.expected, perform: () => ({}), close() {} }
    },
  )
  expect(results.every((r) => r.passed)).toBe(true)
  expect(saved.requestMocks).toHaveLength(3)
})

test('resolves equivalent URLs in one sequence without mutating the scenario', () => {
  const base = 'https://example.org/form/'
  const first = { method: 'GET', url: 'status', status: 202 } as const
  const last = { method: 'GET', url: base + 'status', status: 200 } as const
  const mocks = [first, first, last]
  const next = createScenarioRequestResolver(mocks, base)
  expect(next('get', '/form/status#ignored')).toEqual(first)
  expect(() => next('GET', 'status?id=2')).toThrow('No simulated response')
  expect(next('GET', 'status')).toEqual(first)
  expect(next('GET', 'status')).toEqual(last)
  expect(next('GET', 'status')).toEqual(last)
  expect(createScenarioRequestResolver(mocks, base)('GET', 'status')).toEqual(
    first,
  )
})

test('exhaustion modes are independent per route, including single responses and failures', () => {
  const base = 'https://example.org/'
  const initial = {
    method: 'GET',
    url: '/job',
    status: 202,
    onExhaustion: 'restart',
  } as const
  const failure = { method: 'GET', url: '/job', error: 'Offline' } as const
  const once = {
    method: 'POST',
    url: '/job',
    status: 201,
    onExhaustion: 'error',
  } as const
  const repeat = {
    method: 'GET',
    url: '/job?verbose',
    status: 200,
    onExhaustion: 'repeatLast',
  } as const
  const mocks = [initial, once, repeat, failure]
  const next = createScenarioRequestResolver(mocks, base)
  expect(next('POST', '/job')).toEqual(once)
  for (let i = 0; i < 3; i++) {
    expect(next('GET', '/job')).toEqual(initial)
    expect(next('GET', '/job?verbose')).toEqual(repeat)
    expect(() => next('POST', '/job')).toThrow(
      'sequence exhausted for POST https://example.org/job after 1 call',
    )
    expect(next('GET', base + 'job')).toEqual(failure)
  }
  expect(createScenarioRequestResolver(mocks, base)('POST', '/job')).toEqual(
    once,
  )
})

test('rejects invalid and conflicting exhaustion settings, including aliases at resolution time', () => {
  const a = {
    method: 'GET',
    url: '/job',
    status: 202,
    onExhaustion: 'restart',
  } as const
  const b = { ...a, onExhaustion: 'error' } as const
  for (const onExhaustion of ['unknown', null, 42, {}]) {
    expect(() =>
      validateRuleScenarios([
        { ...scenario, requestMocks: [{ ...a, onExhaustion }] },
      ]),
    ).toThrow('Invalid simulated response')
  }
  expect(() =>
    validateRuleScenarios([{ ...scenario, requestMocks: [a, b] }]),
  ).toThrow('Conflicting')
  expect(() =>
    createScenarioRequestResolver(
      [a, { ...b, url: 'https://example.org/job' }],
      'https://example.org/',
    ),
  ).toThrow('Conflicting')
})

test('checks exact counts and the first out-of-order dispatch without expanding repetitions', () => {
  const base = 'https://example.org/form/'
  const get = { method: 'GET', url: 'status?x=1', count: 2 } as const
  const post = { method: 'POST', url: 'status?x=1', count: 1 } as const
  for (const ordered of [true, false]) {
    const check = createScenarioRequestCheck(
      { ordered, calls: [get, post, { ...get, count: 1 }] },
      base,
    )
    check.observe('get', '/form/status?x=1#fragment')
    check.observe('POST', 'status?x=1')
    check.observe('GET', 'status?x=1')
    check.observe('GET', 'status?x=1')
    expect(check.result()).toMatchObject({
      passed: !ordered,
      expected: 4,
      actual: 4,
      differences: [],
    })
    if (ordered)
      expect(check.result().firstMismatch).toEqual({
        position: 2,
        expected: 'GET ' + base + get.url,
        actual: 'POST ' + base + post.url,
      })
  }
  const missing = createScenarioRequestCheck(
    {
      ordered: true,
      calls: [
        { ...get, count: 0 },
        { ...post, count: Number.MAX_SAFE_INTEGER },
      ],
    },
    base,
  )
  expect(missing.result()).toMatchObject({
    passed: false,
    actual: 0,
    firstMismatch: { position: 1, expected: 'POST ' + base + post.url },
  })
  missing.observe('GET', 'status?x=2')
  expect(missing.result().differences).toEqual([
    {
      route: 'POST ' + base + post.url,
      expected: Number.MAX_SAFE_INTEGER,
      actual: 0,
    },
    { route: 'GET ' + base + 'status?x=2', expected: 0, actual: 1 },
  ])
})

test('validates HTTP expectations and refuses to silently skip unsupported checks', async () => {
  const call = { method: 'GET', url: '/job', count: 1 }
  const expectedRequests = { ordered: true, calls: [] }
  const saved = { ...scenario, expected: {}, expectedRequests }
  for (const invalid of [
    {},
    null,
    { ...expectedRequests, ordered: 'true' },
    { ...expectedRequests, extra: 1 },
    ...[-1, 0.5, null, '1'].map((count) => ({
      ...expectedRequests,
      calls: [{ ...call, count }],
    })),
    { ...expectedRequests, calls: [{ ...call, url: 'javascript:foo' }] },
    { ...expectedRequests, calls: [{ ...call, headers: {} }] },
  ]) {
    expect(() =>
      validateRuleScenarios([{ ...saved, expectedRequests: invalid }]),
    ).toThrow()
  }
  const [unsupported] = await runRuleScenarios([saved], () => ({}))
  expect(unsupported).toMatchObject({
    passed: false,
    error: expect.stringContaining('HTTP expectations'),
  })
  const empty = createScenarioRequestCheck(
    expectedRequests,
    'https://example.org/',
  )
  expect(empty.result().passed).toBe(true)
  empty.observe('GET', '/job')
  expect(empty.result()).toMatchObject({
    passed: false,
    actual: 1,
    expected: 0,
  })
})

test('checks selected query keys, case-insensitive header names and structural JSON without returning values', () => {
  const call = {
    method: 'POST' as const,
    url: '/lookup',
    count: 2,
    query: { tag: ['one', 'two'], empty: '' },
    headers: { 'X-Mode': 'test' },
    body: { id: 42, items: [true, null] },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org/',
  )
  check.observe('post', '/lookup?empty=&tag=one&extra=1&tag=two', {
    headers: { 'x-mode': 'test', unused: '1' },
    body: { items: [true, null], id: 42 },
  })
  check.observe('POST', '/lookup?empty=&tag=two&tag=one', {
    headers: { 'X-MODE': 'private' },
    body: { id: '42', items: [true, null] },
  })
  expect(check.result()).toMatchObject({
    passed: false,
    differences: [],
    detailMismatches: [
      {
        position: 2,
        fields: [
          { kind: 'query', name: 'tag' },
          { kind: 'headers', name: 'X-Mode' },
          { kind: 'body' },
        ],
      },
    ],
  })
  expect(JSON.stringify(check.result())).not.toContain('private')
})

test('matches overlapping unordered expectations without consuming the only possible match', () => {
  const call = { method: 'POST' as const, url: '/send', count: 1 }
  const check = createScenarioRequestCheck(
    {
      ordered: false,
      calls: [call, { ...call, body: null }, { ...call, body: 'two' }],
    },
    'https://example.org',
  )
  check.observe('post', '/send', { body: null })
  check.observe('post', '/send', { body: 'two' })
  check.observe('post', '/send', { body: 'other' })
  expect(check.result().passed).toBe(true)
  for (const invalid of [
    { headers: { 'bad key': 'x' } },
    { headers: { a: 'x', A: 'y' } },
    { headers: { x: 'foo\nbar' } },
    { query: { tag: [] } },
    { query: { id: 2 } },
    { body: JSON.parse('{"__proto__":true}') },
  ]) {
    expect(() =>
      createScenarioRequestCheck(
        { ordered: true, calls: [{ ...call, ...invalid }] },
        'https://example.org',
      ),
    ).toThrow()
  }
})

test('partial bodies ignore extra object keys recursively but preserve array shape, order and types', () => {
  const base = 'https://example.org'
  const call = {
    method: 'POST' as const,
    url: '/orders',
    count: 1,
    body: { items: [{ id: 1 }, { id: 2 }], note: null },
  }
  const actual = {
    items: [{ id: 1, price: 3 }, { id: 2 }],
    timestamp: 42,
    note: null,
  }
  for (const ordered of [true, false]) {
    function matches(body: unknown, bodyMatch?: 'partial' | 'exact') {
      const check = createScenarioRequestCheck(
        { ordered, calls: [{ ...call, ...(bodyMatch ? { bodyMatch } : {}) }] },
        base,
      )
      check.observe('POST', '/orders', { body })
      return check.result().passed
    }
    expect(matches(actual)).toBe(false)
    expect(matches(actual, 'exact')).toBe(false)
    expect(matches(actual, 'partial')).toBe(true)
    for (const body of [
      { items: actual.items },
      { ...actual, items: [...actual.items].reverse() },
      { ...actual, items: [...actual.items, {}] },
      { ...actual, items: [{ id: '1' }, { id: 2 }] },
    ])
      expect(matches(body, 'partial')).toBe(false)
  }
  for (const bodyMatch of ['unknown', null, false]) {
    expect(() =>
      validateRuleScenarios([
        {
          ...scenario,
          expectedRequests: { ordered: true, calls: [{ ...call, bodyMatch }] },
        },
      ]),
    ).toThrow()
  }
})

test('array order and extra items are independent and preserve multiplicity in nested partial objects', () => {
  function accepts(
    body: unknown,
    received: unknown,
    ignoreArrayOrder = false,
    allowExtraArrayItems = false,
  ) {
    const check = createScenarioRequestCheck(
      {
        ordered: true,
        calls: [
          {
            method: 'POST',
            url: '/job',
            count: 1,
            body,
            bodyMatch: 'partial',
            ignoreArrayOrder,
            allowExtraArrayItems,
          },
        ],
      },
      'https://example.org',
    )
    check.observe('POST', '/job', { body: received })
    return check.result().passed
  }
  expect(accepts([1, 2], [2, 1])).toBe(false)
  expect(accepts([1, 2], [2, 1], true)).toBe(true)
  expect(accepts([1, 2], [2, 1, 3], true)).toBe(false)
  expect(accepts([1, 2], [0, 1, 3, 2, 4], false, true)).toBe(true)
  expect(accepts([1, 2], [2, 1, 3], false, true)).toBe(false)
  expect(accepts([1, 2], [2, 1, 3], true, true)).toBe(true)
  expect(accepts([1, 1], [1, '1', 2], true, true)).toBe(false)
  expect(accepts([], [1], true, true)).toBe(true)
  expect(accepts([], {}, true, true)).toBe(false)
  const expected = { items: [{ id: 1 }, { id: 1, tags: ['a', 'b'] }] }
  const specific = { id: 1, tags: ['b', 'c', 'a'], timestamp: 123 }
  expect(
    accepts(expected, { items: [specific, { id: 2 }, { id: 1 }] }, true, true),
  ).toBe(true)
  expect(accepts(expected, { items: [specific, { id: 2 }] }, true, true)).toBe(
    false,
  )
})

test('array options apply only to bodies and require boolean values', () => {
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    ignoreArrayOrder: true,
    allowExtraArrayItems: true,
  }
  const check = createScenarioRequestCheck(
    {
      ordered: false,
      calls: [{ ...call, body: [{ id: 1 }], query: { tag: ['a', 'b'] } }],
    },
    'https://example.org',
  )
  check.observe('POST', '/job?tag=b&tag=a', { body: [{ id: 1, extra: true }] })
  expect(check.result().detailMismatches).toEqual([
    { position: 1, fields: [{ kind: 'query', name: 'tag' }, { kind: 'body' }] },
  ])
  for (const invalid of [
    call,
    { ...call, body: [], ignoreArrayOrder: 'true' },
    { ...call, body: [], allowExtraArrayItems: 1 },
  ]) {
    expect(() =>
      validateRuleScenarios([
        { ...scenario, expectedRequests: { ordered: true, calls: [invalid] } },
      ]),
    ).toThrow()
  }
})

test('array overrides follow expected indices through reordered and skipped parent items', () => {
  const body = [{ tags: [1, 2] }, { tags: [1, 2] }]
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    body,
    bodyMatch: 'partial' as const,
    allowExtraArrayItems: true,
  }
  function accepts(received: unknown, unordered: boolean) {
    const check = createScenarioRequestCheck(
      {
        ordered: true,
        calls: [
          {
            ...call,
            arrayOverrides: {
              '': { ignoreArrayOrder: unordered },
              '/0/tags': {
                ignoreArrayOrder: true,
                allowExtraArrayItems: false,
              },
              '/1/tags': { ignoreArrayOrder: false },
            },
          },
        ],
      },
      'https://example.org',
    )
    check.observe('POST', '/job', { body: received })
    return check.result().passed
  }
  const reversed = { tags: [2, 1], id: 1 }
  const longer = { tags: [1, 3, 2] }
  expect(accepts([longer, {}, reversed], true)).toBe(true)
  expect(accepts([longer, {}, reversed], false)).toBe(false)
  expect(accepts([{}, reversed, {}, longer], false)).toBe(true)
  expect(accepts([longer, longer], true)).toBe(false)
  expect(accepts([reversed, reversed], true)).toBe(false)
  expect(accepts([{ tags: [1, 2] }, reversed], true)).toBe(true)
})

test('array paths escape object names, validate targets and isolate sibling defaults', () => {
  const body = { 'a/b~': [[1, 2]], second: [1, 2] }
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    body,
    ignoreArrayOrder: true,
  }
  const check = createScenarioRequestCheck(
    {
      ordered: false,
      calls: [
        {
          ...call,
          arrayOverrides: {
            '/a~1b~0/0': {
              ignoreArrayOrder: false,
              allowExtraArrayItems: true,
            },
          },
        },
      ],
    },
    'https://example.org',
  )
  check.observe('POST', '/job', {
    body: { 'a/b~': [[1, 3, 2]], second: [2, 1] },
  })
  expect(check.result().passed).toBe(true)
  for (const arrayOverrides of [
    null,
    [],
    { '': { ignoreArrayOrder: true } },
    { '/second/0': { ignoreArrayOrder: true } },
    { '/missing': { allowExtraArrayItems: true } },
    { '/second': { ignoreArrayOrder: 1 } },
    { '/second': { extra: true } },
    { '/second': {} },
  ]) {
    expect(() =>
      validateRuleScenarios([
        {
          ...scenario,
          expectedRequests: {
            ordered: true,
            calls: [{ ...call, arrayOverrides }],
          },
        },
      ]),
    ).toThrow()
  }
})

test('array identity keys require unique own string or numeric values and respect strict order', () => {
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    body: [{ sku: 0 }, { sku: '0' }],
    arrayOverrides: { '': { identityKey: 'sku' } },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org',
  )
  check.observe('POST', '/job', { body: [...call.body].reverse() })
  expect(check.result().passed).toBe(false)
  for (const invalid of [
    ...['', false, 'constructor', 'absent'].map((identityKey) => ({
      ...call,
      arrayOverrides: { '': { identityKey } },
    })),
    ...[0, ' ', null, {}, [], true].map((sku) => ({
      ...call,
      body: [{ sku: 0 }, { sku }],
    })),
  ])
    expect(() =>
      validateRuleScenarios([
        { ...scenario, expectedRequests: { ordered: true, calls: [invalid] } },
      ]),
    ).toThrow()
})

test('validates composite identity tuples by type and component boundaries', () => {
  const body = [
    { a: 'x|y', b: 'z' },
    { a: 'x', b: 'y|z' },
    { a: 1, b: 'z' },
    { a: '1', b: 'z' },
  ]
  function validate(identityKey: unknown, rows: unknown[] = body) {
    const call = {
      method: 'POST',
      url: '/job',
      count: 1,
      body: rows,
      arrayOverrides: { '': { identityKey } },
    }
    validateRuleScenarios([
      { ...scenario, expectedRequests: { ordered: true, calls: [call] } },
    ])
  }
  validate(['a', 'b'])
  for (const invalid of [
    [],
    ['a'],
    ['a', 'a'],
    ['a', ''],
    ['a', 1],
    ['a', 'constructor'],
    ['a', 'absent'],
  ])
    expect(() => validate(invalid)).toThrow()
  for (const row of [body[0], { a: 0 }, { a: '', b: 1 }, { a: 2, b: null }])
    expect(() => validate(['a', 'b'], [...body, row])).toThrow()
})

test('nested identifiers validate own object properties and preserve literal dotted names', () => {
  const body = [
    { p: { id: 0 }, 'p.id': 'A' },
    { p: { id: '0' }, 'p.id': 'B' },
  ]
  const field = { path: ['p', 'id'] }
  function validate(identityKey: unknown, rows: unknown[] = body) {
    const call = {
      method: 'POST',
      url: '/job',
      count: 1,
      body: rows,
      arrayOverrides: { '': { identityKey } },
    }
    validateRuleScenarios([
      { ...scenario, expectedRequests: { ordered: true, calls: [call] } },
    ])
  }
  validate(field)
  validate('p.id')
  validate([field, 'p.id'])
  for (const invalid of [
    { path: [] },
    { path: ['p'] },
    { path: ['p', ''] },
    { path: ['p', 'constructor'] },
    { path: ['p', 1] },
    { ...field, extra: true },
    [field, { ...field }],
  ])
    expect(() => validate(invalid)).toThrow()
  for (const p of [null, {}, [], { id: '' }, { id: 0 }, { id: false }])
    expect(() => validate(field, [body[0], { p }])).toThrow()
  expect(() => validate({ path: ['p', '0'] }, [{ p: [1] }])).toThrow()
})

test('pairs nested composite keys before comparing fields and keeps expected paths when rows move', () => {
  const line = (size: number | string, tags: number[]) => ({
    product: { sku: 'A' },
    size,
    tags,
  })
  const order = (code: string, items: unknown[]) => ({
    client: { code },
    items,
  })
  const a = order('A', [line(1, [1, 2]), line('1', [3, 4])])
  const b = order('B', [])
  const call = {
    method: 'POST' as const,
    url: '/orders',
    count: 1,
    body: [a, b],
    bodyMatch: 'partial' as const,
    arrayOverrides: {
      '': { identityKey: { path: ['client', 'code'] }, ignoreArrayOrder: true },
      '/0/items': {
        identityKey: [{ path: ['product', 'sku'] }, 'size'],
        ignoreArrayOrder: true,
      },
      '/0/items/0/tags': { ignoreArrayOrder: true },
    },
  }
  function run(items: unknown[], ordered = true) {
    const check = createScenarioRequestCheck(
      { ordered, calls: [call] },
      'https://example.org',
    )
    check.observe('POST', '/orders', {
      body: [b, { ...order('A', items), generated: true }],
    })
    return check.result()
  }
  for (const ordered of [true, false]) {
    expect(run([line('1', [3, 4]), line(1, [2, 1])], ordered).passed).toBe(true)
    expect(
      run([line('1', [4, 3]), line(1, [2, 1])], ordered).detailMismatches,
    ).toMatchObject([
      { fields: [{ name: '/0/items/1', identityIssue: 'rowContent' }] },
    ])
    expect(
      run([line(1, [1, 2]), line(1, [3, 4])], ordered).detailMismatches,
    ).toMatchObject([
      { fields: [{ name: '/0/items', identityIssue: 'duplicateKey' }] },
    ])
  }
})

test('key matching validates extra rows, relative order and field content without disclosing identifiers', () => {
  const row = (id: number | string) => ({ id, value: 1 })
  const a = row(0),
    b = row('0'),
    extra = row('private')
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    body: [a, b],
    arrayOverrides: { '': { identityKey: 'id' } },
  }
  function result(body: unknown[], allowExtraArrayItems = true) {
    const check = createScenarioRequestCheck(
      { ordered: true, calls: [{ ...call, allowExtraArrayItems }] },
      'https://example.org',
    )
    check.observe('POST', '/job', { body })
    return check.result()
  }
  expect(result([extra, a, b]).passed).toBe(true)
  expect(result([a, extra, b]).passed).toBe(true)
  for (const [body, issue] of [
    [[a, b, extra, extra], 'duplicateKey'],
    [[a, b, {}], 'missingKey'],
    [[a, b, { id: '' }], 'missingKey'],
    [[a, extra], 'missingRow'],
    [[extra, b, a], 'wrongOrder'],
    [[a, { ...b, value: 2 }], 'rowContent'],
  ] as const) {
    const report = result([...body])
    expect(report.passed).toBe(false)
    expect(report.detailMismatches?.[0].fields[0].identityIssue).toBe(issue)
    expect(JSON.stringify(report)).not.toContain('private')
  }
  expect(
    result([a, b, extra], false).detailMismatches?.[0].fields[0].identityIssue,
  ).toBe('extraRow')
  for (const options of [
    { matchByKey: true },
    { identityKey: 'id', matchByKey: 'false' },
  ]) {
    expect(() =>
      validateRuleScenarios([
        {
          ...scenario,
          expectedRequests: {
            ordered: true,
            calls: [{ ...call, arrayOverrides: { '': options } }],
          },
        },
      ]),
    ).toThrow()
  }
})

test('reports every keyed field difference using both paths, without serializing payload values', () => {
  const body = [
    {
      id: 'private-id',
      name: 'Alice',
      meta: { active: true, missing: null },
      lines: [
        { product: { sku: 'A' }, size: 1, qty: 3, 'cost/total~': 4 },
        { product: { sku: 'A' }, size: 2, qty: 5 },
      ],
    },
    { id: 'other', name: 'Bob', lines: [] },
  ]
  const call = {
    method: 'POST' as const,
    url: '/orders',
    count: 1,
    body,
    ignoreArrayOrder: true,
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/lines': { identityKey: [{ path: ['product', 'sku'] }, 'size'] },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org',
  )
  check.observe('POST', '/orders', {
    body: [
      { id: 'other', name: 'Robert', lines: [] },
      {
        id: 'private-id',
        name: 'Alicia',
        meta: { active: 'yes', extra: 42 },
        lines: [
          { product: { sku: 'A' }, size: 2, qty: 8 },
          { product: { sku: 'A' }, size: 1, qty: 9, 'cost/total~': 0 },
        ],
      },
    ],
  })
  const result = check.result()
  const rows = result.detailMismatches[0].fields[0].rows
  expect(rows).toMatchObject([
    {
      expectedPath: '/0',
      actualPath: '/1',
      changes: [
        { path: '/name', kind: 'changed' },
        { path: '/meta/active', kind: 'typeChanged' },
        { path: '/meta/missing', kind: 'missing', expectedType: 'null' },
        { path: '/meta/extra', kind: 'unexpected' },
      ],
    },
    {
      expectedPath: '/0/lines/0',
      actualPath: '/1/lines/1',
      changes: [{ path: '/qty' }, { path: '/cost~1total~0' }],
    },
    {
      expectedPath: '/0/lines/1',
      actualPath: '/1/lines/0',
      changes: [{ path: '/qty' }],
    },
    { expectedPath: '/1', actualPath: '/0', changes: [{ path: '/name' }] },
  ])
  expect(rows[1].changes[0].preview()).toEqual({ expected: '3', actual: '9' })
  expect(JSON.stringify(result)).not.toMatch(/Alice|Alicia|Robert|private-id/)
})

test('row details honor partial and local array settings, mask secrets and skip ambiguous pairs', () => {
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    bodyMatch: 'partial' as const,
    body: [
      { id: 1, tags: [1, 2], credentials: { access_token: 'old' } },
      { id: 2, value: 2 },
    ],
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/tags': { ignoreArrayOrder: true, allowExtraArrayItems: true },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: false, calls: [call] },
    'https://example.org',
  )
  check.observe('POST', '/job', {
    body: [
      {
        id: 1,
        tags: [2, 3, 1],
        extra: true,
        credentials: { access_token: 'new' },
      },
      { id: 2, value: 3 },
      { id: 2, value: 4 },
    ],
  })
  const field = check.result().detailMismatches[0].fields[0]
  expect(field.identityIssue).toBe('duplicateKey')
  expect(field.rows).toMatchObject([
    {
      expectedPath: '/0',
      changes: [{ path: '/credentials/access_token', masked: true }],
    },
  ])
  expect(field.rows[0].changes[0].preview).toBeUndefined()
})

test('lists all keyed array issues under moved parents without exposing identities', () => {
  const item = (size: string | number, qty = 1) => ({
    product: { sku: 'private-sku' },
    size,
    qty,
  })
  const call = {
    method: 'POST' as const,
    url: '/save',
    count: 1,
    body: [
      { id: 'a', 'items/~': [item(1), item('1'), item(2)] },
      { id: 'b' },
      { id: 'c' },
    ],
    allowExtraArrayItems: true,
    ignoreArrayOrder: true,
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/items~1~0': {
        identityKey: [{ path: ['product', 'sku'] }, 'size'],
        allowExtraArrayItems: false,
      },
    },
  }
  for (const ordered of [true, false]) {
    const check = createScenarioRequestCheck(
      { ordered, calls: [call] },
      'https://example.org',
    )
    check.observe('POST', '/save', {
      body: [
        { id: 'b' },
        {
          id: 'a',
          'items/~': [item(1), item(3), item(1), item(2, 4), {}, item(1)],
        },
        { id: 'private-extra' },
        { id: 'allowed' },
        { id: 'private-extra' },
      ],
    })
    const result = check.result()
    const field = result.detailMismatches[0].fields[0]
    expect(field.arrays).toMatchObject([
      {
        expectedPath: '/0/items~1~0',
        actualPath: '/1/items~1~0',
        issues: [
          {
            kind: 'duplicateKey',
            expectedIndex: 0,
            actualIndices: [0, 2, 5],
            comparisons: [0, 2, 5].map((i) => ({
              expectedPath: '/0/items~1~0/0',
              actualPath: '/1/items~1~0/' + i,
              matched: true,
              rows: [],
              arrays: [],
            })),
          },
          { kind: 'missingRow', expectedIndex: 1, actualIndices: [] },
          { kind: 'extraRow', actualIndices: [1] },
          { kind: 'missingKey', actualIndices: [4] },
        ],
      },
      {
        expectedPath: '',
        actualPath: '',
        issues: [
          { kind: 'missingRow', expectedIndex: 2, actualIndices: [] },
          { kind: 'duplicateKey', actualIndices: [2, 4] },
        ],
      },
    ])
    expect(field.rows).toMatchObject([
      {
        expectedPath: '/0/items~1~0/2',
        actualPath: '/1/items~1~0/3',
        changes: [{ path: '/qty' }],
      },
    ])
    expect(field.arrays[1].issues[1].comparisons).toBeUndefined()
    expect(JSON.stringify(result)).not.toMatch(/private|allowed/)
  }
})

test('snapshots only masked item previews for live keyed issues', () => {
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    body: {
      rows: [
        { id: 'missing', details: [{ token: 'private', qty: 3 }] },
        { id: 'both' },
      ],
      secret: [{ id: 'sensitive' }],
    },
    arrayOverrides: {
      '/rows': { identityKey: 'id' },
      '/secret': { identityKey: 'id' },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org',
  )
  const extra = {
    id: 'extra',
    data: { apiKey: 'private', text: 'x'.repeat(500) },
  }
  check.observe('POST', '/job', {
    body: {
      rows: [extra, { id: 'both', qty: 1 }, { id: 'both', qty: 2 }],
      secret: [],
    },
  })
  extra.id = 'mutated'
  const result = check.result()
  const [rows, secret] = result.detailMismatches[0].fields[0].arrays
  const [missing, duplicate, unexpected] = rows.issues.map((issue) =>
    issue.preview(),
  )
  expect(JSON.parse(missing.expected)).toEqual({
    id: 'missing',
    details: [{ token: '•••', qty: 3 }],
  })
  expect(JSON.parse(duplicate.expected)).toEqual({ id: 'both' })
  expect(duplicate.actual.map((value) => JSON.parse(value).qty)).toEqual([1, 2])
  expect(JSON.parse(unexpected.actual[0])).toEqual({
    id: 'extra',
    data: { apiKey: '•••', text: 'x'.repeat(256) + '…' },
  })
  expect(JSON.parse(secret.issues[0].preview().expected)).toBe('•••')
  expect(JSON.stringify(result)).not.toMatch(/sensitive|private|both|xxxxx/)
  expect(structuredClone(result)).toEqual(JSON.parse(JSON.stringify(result)))
})

test('compares duplicate occurrences recursively using the expected local options', () => {
  const item = (size: number, qty: number | string) => ({
    product: { sku: 'private' },
    size,
    qty,
  })
  const order = (lines: unknown[]) => ({
    id: 1,
    lines,
    token: 'expected-secret',
  })
  const a = item(1, 2),
    b = item(2, 3)
  const call = {
    method: 'POST' as const,
    url: '/orders',
    count: 1,
    body: [order([a, b])],
    bodyMatch: 'partial' as const,
    ignoreArrayOrder: true,
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/lines': {
        identityKey: [{ path: ['product', 'sku'] }, 'size'],
        ignoreArrayOrder: false,
        allowExtraArrayItems: true,
      },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org',
  )
  check.observe('POST', '/orders', {
    body: [
      { ...order([a, item(3, 4), b]), extra: true },
      { ...order([item(1, 'different'), b, a]), token: 'received-secret' },
      order([b, a]),
      order([item(1, 5)]),
    ],
  })
  const result = check.result()
  expect(result.passed).toBe(false)
  const field = result.detailMismatches[0].fields[0]
  expect(field.rows).toBeUndefined()
  const comparisons = field.arrays[0].issues[0].comparisons
  expect(comparisons.map((c) => c.matched)).toEqual([true, false, false, false])
  expect(comparisons[1].rows).toMatchObject([
    { actualPath: '/1', changes: [{ path: '/token', masked: true }] },
  ])
  const children = comparisons[1].arrays[0].issues[0].comparisons
  expect(children).toMatchObject([
    {
      expectedPath: '/0/lines/0',
      actualPath: '/1/lines/0',
      matched: false,
      rows: [{ changes: [{ path: '/qty', kind: 'typeChanged' }] }],
    },
    {
      expectedPath: '/0/lines/0',
      actualPath: '/1/lines/2',
      matched: true,
      rows: [],
    },
  ])
  expect(children[0].rows[0].changes[0].preview()).toEqual({
    expected: '2',
    actual: '"different"',
  })
  expect(comparisons[2].arrays[0].issues[0].kind).toBe('wrongOrder')
  expect(comparisons[3].arrays[0].issues[0].kind).toBe('missingRow')
  expect(comparisons[3].rows[0].actualPath).toBe('/3/lines/0')
  expect(JSON.stringify(result)).not.toMatch(/private|secret|different/)
})

test('compares arbitrary received duplicate pairs without an expected identity', () => {
  const call = {
    method: 'POST' as const,
    url: '/orders',
    count: 1,
    body: [{ id: 1, items: [] }, { id: 2 }],
    bodyMatch: 'partial' as const,
    ignoreArrayOrder: true,
    allowExtraArrayItems: true,
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/items': { identityKey: [{ path: ['product', 'sku'] }, 'size'] },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: false, calls: [call] },
    'https://example.org',
  )
  const base = { product: { sku: 'private' }, size: 1 }
  const a = {
    ...base,
    tags: [{ 'a/b~': 1 }],
    missing: null,
    password: 'secret1',
    long: 'x'.repeat(300) + 'a',
  }
  const b = {
    ...base,
    tags: [{ 'a/b~': '1' }],
    more: false,
    password: 'secret2',
    long: 'x'.repeat(300) + 'b',
  }
  check.observe('POST', '/orders', {
    body: [{ id: 2 }, { id: 1, items: [a, { ...base, size: 2 }, b, { ...b }] }],
  })
  const result = check.result()
  const issue = result.detailMismatches[0].fields[0].arrays[0].issues[0]
  expect(issue.expectedIndex).toBeUndefined()
  expect(issue.comparisons).toBeUndefined()
  const compare = issue.compareOccurrences
  expect(compare(0, 1)).toBeUndefined()
  expect(compare(2, 2)).toBeUndefined()
  b.tags[0]['a/b~'] = 'mutated'
  expect(compare(2, 3).changes).toEqual([])
  const pair = compare(0, 3)
  expect(pair).toMatchObject({
    expectedPath: '/1/items/0',
    actualPath: '/1/items/3',
    changes: [
      { path: '/tags/0/a~1b~0', kind: 'typeChanged' },
      { path: '/missing', kind: 'missing' },
      { path: '/password', kind: 'changed', masked: true },
      { path: '/long', kind: 'changed' },
      { path: '/more', kind: 'unexpected' },
    ],
  })
  expect(pair.changes[0].preview()).toEqual({ expected: '1', actual: '"1"' })
  expect(pair.changes[2].preview).toBeUndefined()
  expect(
    compare(3, 0).changes.find((change) => change.path === '/missing').kind,
  ).toBe('unexpected')
  expect(JSON.stringify([result, pair])).not.toMatch(
    /private|secret|xxxxx|compareOccurrences/,
  )
  expect(structuredClone(result)).toEqual(JSON.parse(JSON.stringify(result)))
})

test('peer comparisons resolve nested composite keys through reordered ancestors', () => {
  const part = (size: string | number, qty: number) => ({
    product: { sku: 'private' },
    size,
    qty,
  })
  const a = part(1, 2),
    b = part('1', 3)
  const group = (...parts: unknown[]) => ({
    key: 'sensitive',
    'parts/~': parts,
  })
  const other = { key: 'other' }
  const order = (...groups: unknown[]) => ({ id: 1, groups })
  const call = {
    method: 'POST' as const,
    url: '/orders',
    count: 1,
    body: [order(group(a, b), other), { id: 2 }],
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/groups': { identityKey: 'key' },
      '/0/groups/0/parts~1~0': {
        identityKey: [{ path: ['product', 'sku'] }, 'size'],
      },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org',
  )
  check.observe('POST', '/orders', {
    body: [
      { id: 2 },
      order(other, group(b, a)),
      order(group(a, b), other),
      order(group(part(1, 9), b), other),
      order(group(a, a, {}, part(5, 1)), other),
    ],
  })
  const result = check.result()
  const compare =
    result.detailMismatches[0].fields[0].arrays[0].issues[0].compareOccurrences
  expect(compare(1, 2).changes).toEqual([])
  const diff = compare(1, 3)
  expect(diff.changes).toMatchObject([
    {
      path: '/groups/1/parts~1~0/1/qty',
      actualPath: '/groups/0/parts~1~0/0/qty',
      kind: 'changed',
    },
  ])
  expect(diff.changes[0].preview()).toEqual({ expected: '2', actual: '9' })
  expect(compare(3, 1).changes[0].actualPath).toBe(diff.changes[0].path)
  expect(compare(2, 4).changes).toMatchObject([
    {
      kind: 'missingKey',
      path: '/groups/0/parts~1~0/2',
      expectedType: 'absent',
    },
    {
      kind: 'duplicateKey',
      path: '/groups/0/parts~1~0/0',
      expectedType: 'absent',
    },
    {
      kind: 'duplicateKey',
      path: '/groups/0/parts~1~0/1',
      expectedType: 'absent',
    },
    { kind: 'missing', path: '/groups/0/parts~1~0/1' },
    { kind: 'unexpected', path: '/groups/0/parts~1~0/3' },
  ])
  expect(
    compare(4, 2)
      .changes.filter((change) => change.kind === 'duplicateKey')
      .every((change) => change.actualType === 'absent'),
  ).toBe(true)
  expect(JSON.stringify([result, diff])).not.toMatch(/sensitive|private/)
})

test('peer arrays keep positional comparison for edit-only keys and unknown parents', () => {
  const a = { sku: 1 },
    b = { sku: 2 }
  const call = {
    method: 'POST' as const,
    url: '/job',
    count: 1,
    body: [{ id: 1, items: [a, b] }],
    arrayOverrides: {
      '': { identityKey: 'id' },
      '/0/items': { identityKey: 'sku', matchByKey: false },
    },
  }
  const check = createScenarioRequestCheck(
    { ordered: true, calls: [call] },
    'https://example.org',
  )
  check.observe('POST', '/job', {
    body: [1, 2].flatMap((id) => [
      { id, items: [a, b] },
      { id, items: [b, a] },
    ]),
  })
  const issues = check.result().detailMismatches[0].fields[0].arrays[0].issues
  for (const issue of issues)
    expect(
      issue
        .compareOccurrences(...issue.actualIndices)
        .changes.map((c) => c.path),
    ).toEqual(['/items/0/sku', '/items/1/sku'])
})

test('uses saved duplicate keys at multiple levels with no expected parent', () => {
  const keys = [
    { path: '/groups', identityKey: 'code' },
    {
      path: '/groups/*/parts~1~0',
      identityKey: [{ path: ['product', 'sku'] }, 'size'],
    },
  ]
  const expectedRequests = {
    ordered: true,
    calls: [
      {
        method: 'POST' as const,
        url: '/orders',
        count: 1,
        body: [],
        arrayOverrides: { '': { identityKey: 'id', duplicateKeys: keys } },
      },
    ],
  }
  const saved = JSON.parse(JSON.stringify([{ ...scenario, expectedRequests }]))
  validateRuleScenarios(saved)
  const check = createScenarioRequestCheck(
    saved[0].expectedRequests,
    'https://example.org',
  )
  const part = (size: number | string, qty: number) => ({
    product: { sku: 'private' },
    size,
    qty,
  })
  const a = part(1, 2),
    b = part('1', 3)
  const group = (...parts: unknown[]) => ({ code: 'x', 'parts/~': parts })
  const other = { code: 'y' }
  const order = (...groups: unknown[]) => ({ id: 42, groups })
  check.observe('POST', '/orders', {
    body: [
      order(other, group(b, a)),
      order(group(a, b), other),
      order(group(part(1, 8), b), other),
      order(other, group(b, b, {})),
    ],
  })
  const result = check.result()
  expect(result.passed).toBe(false)
  const issue = result.detailMismatches[0].fields[0].arrays[0].issues[0]
  expect(issue.expectedIndex).toBeUndefined()
  expect(issue.compareOccurrences(0, 1).changes).toEqual([])
  const diff = issue.compareOccurrences(0, 2).changes
  expect(diff).toMatchObject([
    {
      path: '/groups/1/parts~1~0/1/qty',
      actualPath: '/groups/0/parts~1~0/0/qty',
      kind: 'changed',
    },
  ])
  expect(diff[0].preview()).toEqual({ expected: '2', actual: '8' })
  expect(issue.compareOccurrences(0, 3).changes.map((c) => c.kind)).toEqual([
    'missingKey',
    'duplicateKey',
    'duplicateKey',
    'missing',
  ])
  expect(JSON.stringify([result, diff])).not.toContain('private')
})

test('prioritizes expected array keys and edit-only settings over peer defaults', () => {
  const a = { sku: 1 },
    b = { sku: 2 }
  const expectedRequests = {
    ordered: true,
    calls: [
      {
        method: 'POST' as const,
        url: '/orders',
        count: 1,
        body: [{ id: 1, lines: [a, b], other: [a, b] }],
        arrayOverrides: {
          '': {
            identityKey: 'id',
            duplicateKeys: [
              { path: '/lines', identityKey: 'nonexistent' },
              { path: '/other', identityKey: 'sku' },
            ],
          },
          '/0/lines': { identityKey: 'sku' },
          '/0/other': { identityKey: 'sku', matchByKey: false },
        },
      },
    ],
  }
  const check = createScenarioRequestCheck(
    expectedRequests,
    'https://example.org',
  )
  check.observe('POST', '/orders', {
    body: [
      { id: 1, lines: [a, b], other: [a, b] },
      { id: 1, lines: [b, a], other: [b, a] },
    ],
  })
  const issue = check.result().detailMismatches[0].fields[0].arrays[0].issues[0]
  expect(issue.compareOccurrences(0, 1).changes.map((c) => c.path)).toEqual([
    '/other/0/sku',
    '/other/1/sku',
  ])
})

test('rejects invalid peer key paths, duplicate settings and invalid fields', () => {
  const key = { path: '/items', identityKey: 'id' }
  for (const duplicateKeys of [
    [],
    [key, key],
    null,
    [{ ...key, identityKey: ['id', 'id'] }],
    [{ ...key, identityKey: { path: ['__proto__', 'id'] } }],
    ...['items', '', '/items//name', '/bad~2', '/constructor'].map((path) => [
      { ...key, path },
    ]),
  ]) {
    expect(() =>
      validateRuleScenarios([
        {
          ...scenario,
          expectedRequests: {
            ordered: true,
            calls: [
              {
                method: 'POST',
                url: '/x',
                count: 1,
                body: [],
                arrayOverrides: { '': { identityKey: 'id', duplicateKeys } },
              },
            ],
          },
        },
      ]),
    ).toThrow()
  }
})
