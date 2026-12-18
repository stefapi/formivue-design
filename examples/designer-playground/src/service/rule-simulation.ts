import {
  createBrowserRequestCheck,
  type RequestObserver,
} from './request-check'
import type { SimulationHttpAdapter } from '@formivue-design/rule-debugger'
import { h, shallowRef, nextTick, render, type Component } from 'vue'
import {
  createForm,
  isField,
  isArrayField,
  LifeCycleTypes,
  type Form,
} from '@formivue/core'
import type { TreeNode } from '@formivue-design/core'
import { isRulePath, type RuleDocument, type RuleTrace } from '@formivue/rules'
import {
  replayRuleScenarios,
  type ScenarioInteraction,
  type ScenarioStep,
  type RuleScenario,
  type ScenarioOutput,
} from '@formivue/rules-inspector'
import { simulationRequests } from './simulation-requests'
import { PreviewWidget } from '../widgets/PreviewWidget'

function output(form: Form, focus?: Set<string>) {
  const results: ScenarioOutput = Object.create(null)
  for (const field of Object.values(form.fields)) {
    if (!isField(field)) continue
    const path = field.path.toString()
    if (!isRulePath(path) || path.includes('*')) continue
    const value = field.value
    results[path] = {
      active: focus ? focus.has(path) : field.active,
      visible: field.visible,
      readOnly: field.readOnly,
      required: field.required,
      ...(isArrayField(field) ? { length: field.value?.length ?? 0 } : {}),
      ...(value === undefined
        ? { unset: true as const }
        : value !== null && typeof value === 'object'
          ? {}
          : { value }),
    }
  }
  return results
}

export function simulationSession(
  input?: RuleScenario['input'],
  requestMocks?: RuleScenario['requestMocks'],
  httpAdapters?: readonly SimulationHttpAdapter[],
  recordHttp = false,
  observe?: RequestObserver,
) {
  let form: Form
  let requests: ReturnType<typeof simulationRequests>
  const recorder =
    shallowRef<ReturnType<typeof simulationRequests>['recorder']>()
  let resume: (() => void) | undefined
  let failure: unknown
  let checkpoint: (() => void) | undefined
  // Track the original value by field identity so moving a row also moves
  // its inputs. Calculated outputs must never seed their own regression test.
  const originals = new WeakMap<object, unknown>()
  function current() {
    requests?.check()
    if (failure !== undefined) throw failure
    if (!form) throw new Error('Simulation not ready')
    return form
  }
  return {
    input,
    get httpStats() {
      return recorder.value?.stats
    },
    recordedMocks: () => recorder.value?.snapshot(),
    ready(next: Form) {
      form = next
      failure = undefined
      requests = simulationRequests(
        form,
        requestMocks,
        httpAdapters,
        recordHttp,
        observe,
      )
      recorder.value = requests.recorder
      return requests
    },
    async waitForRequests(signal: AbortSignal) {
      await requests.idle(signal)
      resume?.()
      return output(current())
    },
    fail(error: unknown) {
      failure = error
    },
    record(trace: RuleTrace) {
      for (const rule of trace.evaluations) {
        for (const action of rule.actions) {
          if (action.status !== 'applied' || action.action !== 'setValue')
            continue
          const field = form.query(action.target).take()
          if (field && !originals.has(field))
            originals.set(field, action.before)
        }
      }
    },
    output: () => output(current()),
    pause() {
      checkpoint?.()
    },
    listen(
      add: (step: ScenarioStep) => void,
      failed: (message: string) => void,
    ) {
      const active = current()
      let listening = true
      let previous = Math.round(performance.now())
      resume = () => {
        previous = Math.round(performance.now())
      }
      function recordStep(interaction: ScenarioInteraction) {
        const now = Math.round(performance.now())
        const delayMs = now - previous
        previous = now
        // Blur and focus can arrive in the same browser task. Freeze the
        // focus state now, then wait for rule cascades and Vue field mounts.
        const focus = new Set<string>()
        for (const field of Object.values(active.fields)) {
          if (isField(field) && field.active) focus.add(field.path.toString())
        }
        queueMicrotask(() =>
          nextTick(() => {
            if (!listening) return
            try {
              add({ interaction, delayMs, expected: output(current(), focus) })
            } catch (e) {
              failed(String(e))
            }
          }),
        )
      }
      checkpoint = () => recordStep({ action: 'wait' })
      const id = active.subscribe(({ type, payload }) => {
        if (!listening) return
        if (type === LifeCycleTypes.ON_FORM_UNMOUNT) {
          failed('Simulation reset')
          return
        }
        if (!isField(payload)) return
        const path = payload.path.toString()
        if (type === LifeCycleTypes.ON_FIELD_FOCUS)
          return recordStep({ action: 'focus', path })
        if (type === LifeCycleTypes.ON_FIELD_BLUR)
          return recordStep({ action: 'blur', path })
        if (type !== LifeCycleTypes.ON_FIELD_INPUT_VALUE_CHANGE) return
        try {
          const op = isArrayField(payload) && payload.inputOperation
          recordStep(
            JSON.parse(
              JSON.stringify(
                op
                  ? { path, ...op }
                  : payload.inputValue === undefined
                    ? { path, action: 'clear' }
                    : { path, action: 'input', value: payload.inputValue },
              ),
            ),
          )
        } catch (e) {
          failed(String(e))
        }
      })
      return () => {
        resume = undefined
        checkpoint = undefined
        listening = false
        active.unsubscribe(id)
      }
    },
    async perform(op: ScenarioInteraction) {
      if (op.action === 'wait') {
        await nextTick()
        return output(current())
      }
      const field = current().query(op.path).take()
      if (
        !isField(field) ||
        field.path.toString() !== op.path ||
        (op.action !== 'blur' &&
          (!field.visible ||
            (!field.editable && !(op.action === 'focus' && field.readOnly))))
      )
        throw new Error('Field unavailable for input: ' + op.path)
      if (op.action === 'focus') {
        for (const other of Object.values(current().fields)) {
          if (isField(other) && other !== field && other.active)
            await other.onBlur()
        }
        await field.onFocus()
      } else if (op.action === 'blur') {
        await field.onBlur()
      } else if (op.action === 'input' || op.action === 'clear') {
        await field.onInput(op.action === 'clear' ? undefined : op.value)
      } else {
        if (!isArrayField(field)) throw new Error('Expected array: ' + op.path)
        const length = field.value?.length ?? 0
        if (
          op.index > length ||
          (op.action !== 'insert' && op.index === length) ||
          (op.action === 'move' && op.to >= length)
        )
          throw new Error('Invalid row index: ' + op.path)
        if (op.action === 'insert') await field.insert(op.index, ...op.items)
        else if (op.action === 'move') await field.move(op.index, op.to)
        else await field.remove(op.index)
      }
      await nextTick()
      return output(current())
    },
    capture() {
      const active = current()
      const values = createForm({
        values: JSON.parse(JSON.stringify(active.values)),
      })
      for (const field of Object.values(active.fields)) {
        if (!isField(field) || !originals.has(field)) continue
        const original = field.inputValues.length
          ? field.inputValue
          : originals.get(field)
        if (original === undefined) values.deleteValuesIn(field.path)
        else values.setValuesIn(field.path, original)
      }
      return {
        ...(recorder.value
          ? { requestMocks: recorder.value.snapshot() }
          : requestMocks
            ? { requestMocks }
            : {}),
        input: JSON.parse(JSON.stringify(values.values)),
        expected: output(active),
      }
    },
  }
}

export function replayScenarios(
  scenarios: RuleScenario[],
  preview: {
    tree: TreeNode
    rules: RuleDocument
    trusted: boolean
    httpAdapters?: readonly SimulationHttpAdapter[]
    materials?: Record<string, Component>
  },
  signal: AbortSignal,
) {
  return replayRuleScenarios(
    scenarios,
    async (input, mocks, expectedRequests) => {
      const host = document.createElement('div')
      const { httpAdapters, ...widget } = preview
      const check =
        expectedRequests && createBrowserRequestCheck(expectedRequests, signal)
      const simulation = simulationSession(
        input,
        mocks,
        httpAdapters,
        false,
        check?.observe,
      )
      try {
        render(h(PreviewWidget, { ...widget, simulation }), host)
        await nextTick()
        return {
          requestResult: check?.result,
          initial: simulation.output(),
          perform: simulation.perform,
          waitForRequests: simulation.waitForRequests,
          close: () => render(null, host),
        }
      } catch (error) {
        render(null, host)
        throw error
      }
    },
    signal,
  )
}
