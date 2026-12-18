import type { ScenarioRowDifference } from './request-fields'
export type {
  ScenarioFieldChange,
  ScenarioRowDifference,
} from './request-fields'
import type { ScenarioArrayDifference } from './request-differences'
export type {
  ScenarioOccurrenceComparison,
  ScenarioArrayDifference,
} from './request-differences'
import { requestArrayAt } from './request-array-edits'
import { validRequestArrayKey } from './request-identity'
export { requestArrayPaths } from './request-details'
import {
  requestArrayPaths,
  compareDetails,
  createUnorderedMatcher,
} from './request-details'
import { isRulePath } from '@formivue/rules'

// Timers use a signed 32-bit millisecond interval.
export const MAX_SCENARIO_DELAY_MS = 2_147_483_647

type Scalar = string | number | boolean | null
export type FieldResult = {
  value?: Scalar
  length?: number
  unset?: true
  readOnly?: boolean
  required?: boolean
  visible?: boolean
  active?: boolean
}
export type ScenarioOutput = Record<string, FieldResult>
export type ScenarioInteraction =
  | { action: 'wait' }
  | ({ path: string } & (
      | { action: 'focus' }
      | { action: 'blur' }
      | { action: 'input'; value: unknown }
      | { action: 'clear' }
      | { action: 'insert'; index: number; items: unknown[] }
      | { action: 'remove'; index: number }
      | { action: 'move'; index: number; to: number }
    ))
export interface ScenarioStep {
  waitForRequestsMs?: number
  delayMs?: number
  interaction: ScenarioInteraction
  expected: ScenarioOutput
}
export const SCENARIO_HTTP_METHODS = [
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
] as const
export const SCENARIO_EXHAUSTION_MODES = [
  'repeatLast',
  'restart',
  'error',
] as const
export type ScenarioExhaustionMode = (typeof SCENARIO_EXHAUSTION_MODES)[number]

export type ScenarioRequestMock = {
  onExhaustion?: ScenarioExhaustionMode
  method: (typeof SCENARIO_HTTP_METHODS)[number]
  url: string
  delayMs?: number
} & ({ status: number; body?: unknown; text?: string } | { error: string })

export interface ScenarioRequestDetails {
  headers?: Record<string, string>
  body?: unknown
}
export interface ScenarioArrayOptions {
  ignoreArrayOrder?: boolean
  allowExtraArrayItems?: boolean
}
export type ScenarioIdentityField = string | { path: string[] }
export type ScenarioIdentityKey =
  ScenarioIdentityField | ScenarioIdentityField[]
export interface ScenarioArrayOverride extends ScenarioArrayOptions {
  identityKey?: ScenarioIdentityKey
  matchByKey?: boolean
  duplicateKeys?: { path: string; identityKey: ScenarioIdentityKey }[]
}
export interface ScenarioExpectedCall
  extends
    ScenarioRequestDetails,
    ScenarioArrayOptions,
    Pick<ScenarioRequestMock, 'method' | 'url'> {
  count: number
  bodyMatch?: 'exact' | 'partial'
  arrayOverrides?: Record<string, ScenarioArrayOverride>
  query?: Record<string, string | string[]>
}
export interface ScenarioRequestMismatch {
  position: number
  fields: {
    kind: 'query' | 'headers' | 'body'
    name?: string
    rows?: ScenarioRowDifference[]
    arrays?: ScenarioArrayDifference[]
    identityIssue?:
      | 'missingKey'
      | 'duplicateKey'
      | 'missingRow'
      | 'extraRow'
      | 'wrongOrder'
      | 'rowContent'
  }[]
}
export interface ScenarioRequestExpectations {
  ordered: boolean
  calls: ScenarioExpectedCall[]
}

export interface ScenarioRequestResult {
  passed: boolean
  expected: number
  actual: number
  differences: { route: string; expected: number; actual: number }[]
  detailMismatches?: ScenarioRequestMismatch[]
  firstMismatch?: { position: number; expected?: string; actual?: string }
}

export interface RuleScenario {
  expectedRequests?: ScenarioRequestExpectations
  requestMocks?: ScenarioRequestMock[]
  waitForRequestsMs?: number
  name: string
  input: Record<string, unknown>
  expected: ScenarioOutput
  steps?: ScenarioStep[]
}
export interface ScenarioResult {
  requests?: ScenarioRequestResult
  name: string
  passed: boolean
  error?: string
  steps?: { passed: boolean; error?: string }[]
  differences: {
    step?: number
    path: string
    property: string
    expected: Scalar
    actual?: Scalar
  }[]
}

function object(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
}
function scalar(value: unknown) {
  return (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    Number.isFinite(value)
  )
}
function validInput(value: unknown, depth = 0): boolean {
  if (depth > 48) return false
  if (Array.isArray(value))
    return value.every((item) => validInput(item, depth + 1))
  if (object(value))
    return Object.entries(value).every(
      ([key, item]) =>
        !['__proto__', 'prototype', 'constructor'].includes(key) &&
        validInput(item, depth + 1),
    )
  return scalar(value)
}
export function scenarioRouteKey(
  method: string,
  path: string,
  baseURL: string,
) {
  const url = new URL(path, baseURL)
  url.hash = ''
  return method.toUpperCase() + ' ' + url.href
}

// Each session owns its cursors. Reserve a response before any asynchronous
// delay, including for errors. The last response repeats by default.
export function createScenarioRequestResolver(
  mocks: ScenarioRequestMock[],
  baseURL: string,
) {
  validateRequestMocks(mocks, baseURL)
  const routes = new Map<
    string,
    {
      responses: ScenarioRequestMock[]
      index: number
      mode: ScenarioExhaustionMode
    }
  >()
  for (const mock of mocks) {
    const key = scenarioRouteKey(mock.method, mock.url, baseURL)
    const route = routes.get(key)
    if (route) {
      route.responses.push(mock)
      if (mock.onExhaustion) route.mode = mock.onExhaustion
    } else
      routes.set(key, {
        responses: [mock],
        index: 0,
        mode: mock.onExhaustion ?? 'repeatLast',
      })
  }
  return (method: string, path: string) => {
    const key = scenarioRouteKey(method, path, baseURL)
    const route = routes.get(key)
    if (!route) throw new Error('No simulated response for ' + key)
    if (route.index === route.responses.length) {
      if (route.mode === 'error')
        throw new Error(
          'Simulated response sequence exhausted for ' +
            key +
            ' after ' +
            route.index +
            (route.index === 1 ? ' call' : ' calls'),
        )
      if (route.mode === 'repeatLast') return route.responses[route.index - 1]
      route.index = 0
    }
    return route.responses[route.index++]
  }
}

function validateRequestRoute(
  call: Record<string, unknown>,
  invalid: Error,
  baseURL = 'https://scenario.invalid/',
) {
  if (
    !SCENARIO_HTTP_METHODS.some((method) => method === call.method) ||
    typeof call.url !== 'string' ||
    !call.url ||
    call.url.trim() !== call.url ||
    call.url.includes('#')
  )
    throw invalid
  let url: URL
  try {
    url = new URL(call.url, baseURL)
  } catch {
    throw invalid
  }
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw invalid
  return url
}

export function validateRequestMocks(
  value: unknown,
  baseURL?: string,
): asserts value is ScenarioRequestMock[] {
  const policies = new Map<string, ScenarioExhaustionMode>()
  if (!Array.isArray(value)) throw new Error('Invalid simulated responses')
  for (const [i, mock] of value.entries()) {
    const invalid = new Error('Invalid simulated response ' + (i + 1))
    if (
      !object(mock) ||
      ('delayMs' in mock &&
        (!nonNegativeInteger(mock.delayMs) ||
          Number(mock.delayMs) > MAX_SCENARIO_DELAY_MS))
    )
      throw invalid
    const url = validateRequestRoute(mock, invalid, baseURL)
    const keys = ['method', 'url', 'delayMs', 'onExhaustion']
    if ('onExhaustion' in mock) {
      const mode = SCENARIO_EXHAUSTION_MODES.find(
        (entry) => entry === mock.onExhaustion,
      )
      if (!mode) throw invalid
      // Only the host knows whether relative and absolute URLs alias one route.
      const key = mock.method + ' ' + (baseURL ? url.href : mock.url)
      if (policies.has(key) && policies.get(key) !== mode)
        throw new Error('Conflicting exhaustion modes for ' + key)
      policies.set(key, mode)
    }
    if ('error' in mock) {
      if (typeof mock.error !== 'string' || !mock.error.trim()) throw invalid
      keys.push('error')
    } else {
      if (
        typeof mock.status !== 'number' ||
        !Number.isInteger(mock.status) ||
        mock.status < 200 ||
        mock.status > 599
      )
        throw invalid
      keys.push('status')
      if (mock.method !== 'HEAD' && ![204, 205, 304].includes(mock.status)) {
        if ('text' in mock) {
          if (typeof mock.text !== 'string') throw invalid
          keys.push('text')
        } else if ('body' in mock) {
          if (!validInput(mock.body)) throw invalid
          keys.push('body')
        }
      }
    }
    if (Object.keys(mock).some((k) => !keys.includes(k))) throw invalid
  }
}
export function validDuplicateKeys(
  value: unknown,
): value is NonNullable<ScenarioArrayOverride['duplicateKeys']> {
  if (!Array.isArray(value) || !value.length) return false
  const paths = new Set<string>()
  for (const entry of value) {
    if (
      !object(entry) ||
      Object.keys(entry).length !== 2 ||
      typeof entry.path !== 'string' ||
      !entry.path.startsWith('/') ||
      paths.has(entry.path) ||
      !validRequestArrayKey([], entry.identityKey)
    )
      return false
    const parts = entry.path.slice(1).split('/')
    if (
      parts.length > 48 ||
      parts[0] === '*' ||
      parts.some(
        (part) =>
          !part ||
          part.trim() !== part ||
          /~(?![01])/.test(part) ||
          ['__proto__', 'constructor', 'prototype'].includes(part),
      )
    )
      return false
    paths.add(entry.path)
  }
  return true
}

export function validateRequestExpectations(
  value: unknown,
): asserts value is ScenarioRequestExpectations {
  if (
    !object(value) ||
    typeof value.ordered !== 'boolean' ||
    !Array.isArray(value.calls) ||
    Object.keys(value).length !== 2
  )
    throw new Error('Invalid HTTP expectations')
  let total = 0
  for (const [i, call] of value.calls.entries()) {
    const invalid = new Error('Invalid expected HTTP call ' + (i + 1))
    if (
      !object(call) ||
      Object.keys(call).some(
        (key) =>
          ![
            'method',
            'url',
            'count',
            'headers',
            'query',
            'body',
            'bodyMatch',
            'arrayOverrides',
            'ignoreArrayOrder',
            'allowExtraArrayItems',
          ].includes(key),
      ) ||
      ('body' in call && !validInput(call.body)) ||
      ['ignoreArrayOrder', 'allowExtraArrayItems'].some(
        (key) =>
          key in call && (!('body' in call) || typeof call[key] !== 'boolean'),
      ) ||
      ('bodyMatch' in call &&
        (!('body' in call) ||
          (call.bodyMatch !== 'exact' && call.bodyMatch !== 'partial'))) ||
      !nonNegativeInteger(call.count)
    )
      throw invalid
    if ('arrayOverrides' in call) {
      if (!object(call.arrayOverrides) || !('body' in call)) throw invalid
      const paths = new Set(requestArrayPaths(call.body))
      for (const [path, options] of Object.entries(call.arrayOverrides)) {
        if (
          !paths.has(path) ||
          !object(options) ||
          !Object.keys(options).length ||
          (('matchByKey' in options || 'duplicateKeys' in options) &&
            !('identityKey' in options)) ||
          Object.entries(options).some(([key, value]) =>
            key === 'duplicateKeys'
              ? !validDuplicateKeys(value)
              : key === 'identityKey'
                ? !validRequestArrayKey(requestArrayAt(call.body, path), value)
                : ![
                    'ignoreArrayOrder',
                    'allowExtraArrayItems',
                    'matchByKey',
                  ].includes(key) || typeof value !== 'boolean',
          )
        )
          throw invalid
      }
    }
    if ('headers' in call) {
      const headers = call.headers
      if (
        !object(headers) ||
        !validInput(headers) ||
        !Object.keys(headers).length
      )
        throw invalid
      const names = new Set<string>()
      for (const [name, value] of Object.entries(headers)) {
        if (
          !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name) ||
          names.has(name.toLowerCase()) ||
          typeof value !== 'string' ||
          /[\r\n\0]/.test(value)
        )
          throw invalid
        names.add(name.toLowerCase())
      }
    }
    if ('query' in call) {
      if (
        !object(call.query) ||
        !validInput(call.query) ||
        !Object.keys(call.query).length
      )
        throw invalid
      for (const [name, value] of Object.entries(call.query)) {
        if (
          !name ||
          !(
            typeof value === 'string' ||
            (Array.isArray(value) &&
              value.length &&
              value.every((v) => typeof v === 'string'))
          )
        )
          throw invalid
      }
    }
    total += Number(call.count)
    if (!Number.isSafeInteger(total)) throw invalid
    validateRequestRoute(call, invalid)
  }
}

// Compare at dispatch, independent of response selection, failures and delays.
// Keep counters and the first mismatch without expanding repeated expectations.
export function createScenarioRequestCheck(
  expected: ScenarioRequestExpectations,
  baseURL: string,
) {
  validateRequestExpectations(expected)
  const counts = new Map<
    string,
    { route: string; expected: number; actual: number }
  >()
  const paths = new Set<string>()
  const keyFor = (method: string, url: URL) => {
    const path = method.toUpperCase() + ' ' + url.origin + url.pathname
    return paths.has(path) ? path : scenarioRouteKey(method, url.href, baseURL)
  }
  for (const call of expected.calls)
    if (call.query) {
      const url = new URL(call.url, baseURL)
      paths.add(call.method + ' ' + url.origin + url.pathname)
    }
  const groups = new Map<string, number[]>()
  const checkedRoutes = new Set<string>()
  const assign = createUnorderedMatcher(expected.calls)
  const detailMismatches: ScenarioRequestMismatch[] = []
  let total = 0
  const sequence = expected.calls.map((call, i) => {
    const { method, count } = call
    const url = new URL(call.url, baseURL)
    const route = keyFor(method, url)
    if (call.query || call.headers || 'body' in call) checkedRoutes.add(route)
    const group = groups.get(route) ?? []
    group.push(i)
    groups.set(route, group)
    const row = counts.get(route) ?? { route, expected: 0, actual: 0 }
    row.expected += count
    counts.set(route, row)
    total += count
    return { route, end: total, call, url }
  })
  let actual = 0
  let index = 0
  let firstMismatch: ScenarioRequestResult['firstMismatch']
  function next() {
    while (index < sequence.length && sequence[index].end <= actual) index++
    return sequence[index]?.route
  }
  return {
    observe(
      method: string,
      address: string,
      details: ScenarioRequestDetails = {},
    ) {
      const url = new URL(address, baseURL)
      const route = keyFor(method, url)
      const row = counts.get(route) ?? { route, expected: 0, actual: 0 }
      row.actual++
      counts.set(route, row)
      if (expected.ordered) {
        const wanted = next()
        if (wanted === route) {
          const item = sequence[index]
          const fields = compareDetails(item.call, item.url, url, details)
          if (fields.length)
            detailMismatches.push({ position: actual + 1, fields })
        } else if (!firstMismatch)
          firstMismatch = {
            position: actual + 1,
            expected: wanted,
            actual: route,
          }
      } else if (checkedRoutes.has(route) && row.actual <= row.expected) {
        const choices: number[] = []
        let closest: ScenarioRequestMismatch['fields'] | undefined
        for (const i of groups.get(route) ?? []) {
          const item = sequence[i]
          if (!item.call.count) continue
          const fields = compareDetails(item.call, item.url, url, details)
          if (!fields.length) choices.push(i)
          else if (!closest || fields.length < closest.length) closest = fields
        }
        if (!assign(choices))
          detailMismatches.push({ position: actual + 1, fields: closest ?? [] })
      }
      actual++
    },
    result(): ScenarioRequestResult {
      const differences = Array.from(counts.values())
        .filter((row) => row.actual !== row.expected)
        .map((row) => ({ ...row }))
      const mismatch =
        firstMismatch ??
        (expected.ordered && actual < total
          ? { position: actual + 1, expected: next() }
          : undefined)
      return {
        passed: !differences.length && !mismatch && !detailMismatches.length,
        ...(detailMismatches.length
          ? { detailMismatches: detailMismatches.slice() }
          : {}),
        expected: total,
        actual,
        differences,
        ...(mismatch ? { firstMismatch: mismatch } : {}),
      }
    },
  }
}

export function validateRuleScenarios(
  value: unknown,
): asserts value is RuleScenario[] {
  if (!Array.isArray(value)) throw new Error('Invalid scenario list')
  const names = new Set<string>()
  for (const item of value) {
    if (
      !object(item) ||
      Object.keys(item).some(
        (k) =>
          ![
            'name',
            'input',
            'expected',
            'steps',
            'waitForRequestsMs',
            'requestMocks',
            'expectedRequests',
          ].includes(k),
      ) ||
      !validWait(item) ||
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      names.has(item.name.trim()) ||
      !object(item.input) ||
      !validInput(item.input)
    )
      throw new Error(
        'Invalid scenario, duplicate name or missing expectations',
      )
    if ('expectedRequests' in item)
      validateRequestExpectations(item.expectedRequests)
    if ('requestMocks' in item) validateRequestMocks(item.requestMocks)
    names.add(item.name.trim())
    validateExpected(item.expected, !!item.expectedRequests)
    if (!('steps' in item)) continue
    if (!Array.isArray(item.steps)) throw new Error('Invalid steps')
    for (const [index, step] of item.steps.entries()) {
      if (
        !object(step) ||
        Object.keys(step).some(
          (k) =>
            ![
              'interaction',
              'expected',
              'delayMs',
              'waitForRequestsMs',
            ].includes(k),
        ) ||
        !validWait(step) ||
        ('delayMs' in step &&
          (!nonNegativeInteger(step.delayMs) ||
            Number(step.delayMs) > MAX_SCENARIO_DELAY_MS)) ||
        !validInteraction(step.interaction)
      )
        throw new Error('Invalid interaction at step ' + (index + 1))
      validateExpected(step.expected, !!item.expectedRequests)
    }
  }
}

function validWait(value: Record<string, unknown>) {
  if (!('waitForRequestsMs' in value)) return true
  const ms = value.waitForRequestsMs
  return (
    typeof ms === 'number' &&
    Number.isInteger(ms) &&
    ms > 0 &&
    ms <= MAX_SCENARIO_DELAY_MS
  )
}
function nonNegativeInteger(value: unknown) {
  return Number.isSafeInteger(value) && Number(value) >= 0
}
function validInteraction(op: unknown) {
  if (!object(op)) return false
  const size = Object.keys(op).length
  if (op.action === 'wait') return size === 1
  if (!isRulePath(op.path) || op.path.includes('*')) return false
  switch (op.action) {
    case 'input':
      return size === 3 && validInput(op.value)
    case 'focus':
    case 'blur':
    case 'clear':
      return size === 2
    case 'insert':
      return (
        size === 4 &&
        nonNegativeInteger(op.index) &&
        Array.isArray(op.items) &&
        op.items.length > 0 &&
        validInput(op.items)
      )
    case 'remove':
      return size === 3 && nonNegativeInteger(op.index)
    case 'move':
      return (
        size === 4 &&
        nonNegativeInteger(op.index) &&
        nonNegativeInteger(op.to) &&
        op.index !== op.to
      )
    default:
      return false
  }
}
function validateExpected(expected: unknown, allowEmpty = false) {
  if (!object(expected) || (!allowEmpty && !Object.keys(expected).length))
    throw new Error('Missing expectations')
  for (const [path, state] of Object.entries(expected)) {
    if (
      !isRulePath(path) ||
      path.includes('*') ||
      !object(state) ||
      !Object.keys(state).length ||
      ('value' in state && 'unset' in state)
    )
      throw new Error('Invalid expectation for ' + path)
    for (const [key, v] of Object.entries(state)) {
      if (
        key === 'length'
          ? !nonNegativeInteger(v)
          : key === 'value'
            ? !scalar(v)
            : key === 'unset'
              ? v !== true
              : !['readOnly', 'required', 'visible', 'active'].includes(key) ||
                typeof v !== 'boolean'
      )
        throw new Error('Invalid expectation for ' + path + '.' + key)
    }
  }
}

export interface ScenarioSession {
  requestResult?: () => ScenarioRequestResult | Promise<ScenarioRequestResult>
  waitForRequests?: RequestWaiter
  initial: ScenarioOutput
  perform: (
    interaction: ScenarioInteraction,
  ) => ScenarioOutput | Promise<ScenarioOutput>
  close: () => void
}

function compare(
  expected: ScenarioOutput,
  output: ScenarioOutput,
  result: ScenarioResult,
  step?: number,
) {
  const before = result.differences.length
  for (const [path, state] of Object.entries(expected)) {
    const actual = Object.prototype.hasOwnProperty.call(output, path)
      ? output[path]
      : undefined
    for (const [key, value] of Object.entries(state)) {
      const observed = actual?.[key as keyof FieldResult]
      if (observed !== value)
        result.differences.push({
          path,
          property: key,
          expected: value,
          actual: observed,
          ...(step ? { step } : {}),
        })
    }
  }
  return before === result.differences.length
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve) => {
    function finish() {
      clearTimeout(timer)
      signal?.removeEventListener('abort', finish)
      resolve()
    }
    const timer = setTimeout(finish, ms)
    signal?.addEventListener('abort', finish, { once: true })
  })
}

export type RequestWaiter = (signal: AbortSignal) => Promise<ScenarioOutput>

// Hosts own transport and field updates. Always compare a fresh snapshot
// supplied by the host after the pending operations have settled.
export async function awaitScenarioRequests(
  wait: RequestWaiter | undefined,
  ms: number,
  signal?: AbortSignal,
): Promise<ScenarioOutput> {
  if (!wait)
    throw new Error('This session does not support waiting for requests')
  if (!validWait({ waitForRequestsMs: ms }))
    throw new Error('Invalid request timeout')
  const controller = new AbortController()
  const cancel = () => controller.abort(new Error('Request wait cancelled'))
  if (signal?.aborted) throw new Error('Request wait cancelled')
  signal?.addEventListener('abort', cancel, { once: true })
  const timer = setTimeout(
    () => controller.abort(new Error('Request timeout after ' + ms + ' ms')),
    ms,
  )
  try {
    const stopped = new Promise<never>((_, reject) => {
      controller.signal.addEventListener(
        'abort',
        () => reject(controller.signal.reason),
        { once: true },
      )
    })
    return await Promise.race([wait(controller.signal), stopped])
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', cancel)
  }
}

function performStep(
  session: ScenarioSession,
  step: ScenarioStep,
  signal?: AbortSignal,
) {
  const interaction = JSON.parse(JSON.stringify(step.interaction))
  if (!step.waitForRequestsMs) return session.perform(interaction)
  // Include asynchronous input validation in the timeout budget.
  return awaitScenarioRequests(
    session.waitForRequests &&
      (async (requestSignal) => {
        await session.perform(interaction)
        requestSignal.throwIfAborted()
        return session.waitForRequests(requestSignal)
      }),
    step.waitForRequestsMs,
    signal,
  )
}

export async function replayRuleScenarios(
  scenarios: RuleScenario[],
  open: (
    input: RuleScenario['input'],
    requestMocks?: ScenarioRequestMock[],
    expectedRequests?: ScenarioRequestExpectations,
  ) => ScenarioSession | Promise<ScenarioSession>,
  signal?: AbortSignal,
): Promise<ScenarioResult[]> {
  validateRuleScenarios(scenarios)
  const results: ScenarioResult[] = []
  for (const {
    name,
    input,
    expected,
    steps,
    waitForRequestsMs,
    requestMocks,
    expectedRequests,
  } of scenarios) {
    if (signal?.aborted) break
    const result: ScenarioResult = { name, passed: false, differences: [] }
    try {
      const session = await open(
        JSON.parse(JSON.stringify(input)),
        requestMocks && JSON.parse(JSON.stringify(requestMocks)),
        expectedRequests && JSON.parse(JSON.stringify(expectedRequests)),
      )
      try {
        if (expectedRequests && !session.requestResult)
          throw new Error('This session does not support HTTP expectations')
        const initial = waitForRequestsMs
          ? await awaitScenarioRequests(
              session.waitForRequests?.bind(session),
              waitForRequestsMs,
              signal,
            )
          : session.initial
        result.passed = compare(expected, initial, result)
        if (steps?.length) {
          result.steps = []
          for (const [i, step] of steps.entries()) {
            if (signal?.aborted) break
            try {
              if (step.delayMs) await delay(step.delayMs, signal)
              if (signal?.aborted) break
              const output = await performStep(session, step, signal)
              const passed = compare(step.expected, output, result, i + 1)
              result.steps.push({ passed })
              if (!passed) result.passed = false
            } catch (e) {
              result.steps.push({ passed: false, error: String(e) })
              result.passed = false
              break
            }
          }
        }
      } finally {
        try {
          if (expectedRequests && session.requestResult && !signal?.aborted) {
            result.requests = await session.requestResult()
            if (!result.requests.passed) result.passed = false
          }
        } finally {
          session.close()
        }
      }
    } catch (error) {
      result.passed = false
      result.error = String(error)
    }
    if (!signal?.aborted) results.push(result)
  }
  return results
}

export function runRuleScenarios(
  scenarios: RuleScenario[],
  simulate: (
    input: RuleScenario['input'],
  ) => ScenarioOutput | Promise<ScenarioOutput>,
  signal?: AbortSignal,
) {
  return replayRuleScenarios(
    scenarios,
    async (input, mocks, expectedRequests) => {
      if (expectedRequests)
        throw new Error('Use replayRuleScenarios for HTTP expectations')
      if (mocks)
        throw new Error('Use replayRuleScenarios for simulated responses')
      return {
        initial: await simulate(input),
        perform() {
          throw new Error('Use replayRuleScenarios for interactions')
        },
        close() {},
      }
    },
    signal,
  )
}
