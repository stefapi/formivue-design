import { copyJson, isJsonObject, valueAt } from './document-json'
import {
  compileExpression,
  ExpressionError,
  type Expression,
  type Reference,
  type Scalar,
} from '@formivue/shared/expressions'
import {
  compileDeclarativeReactions,
  type DeclarativeReactions,
  type ReactionEffect,
} from './declarative'
import { reactionPath, project } from './reaction-paths'

export interface ReactionField {
  path: string
  document: DeclarativeReactions
  connectors?: readonly {
    id: string
    inputs: readonly string[]
    output: { kind: string }
  }[]
}
export interface ReactionWriter {
  id: string
  target: string
  property: string
  inputs: string[]
}
export interface ReactionSample {
  values?: Record<string, unknown>
  properties?: Record<string, Scalar>
  published?: Record<string, Scalar>
  responses?: Record<
    string,
    Scalar | { label: string; value: string | number }[]
  >
}
export interface ReactionTrace {
  id: string
  branch?: 'fulfill' | 'otherwise'
  reads: { key: string; value: unknown }[]
  writes: { key: string; before: unknown; after: unknown }[]
  issue?: string
}
export interface ReactionDiagnostic {
  code:
    'cycle' | 'conflict' | 'repeatWrite' | 'aliasCollision' | 'limit' | 'row'
  keys: string[]
}

const own = (obj: unknown, key: string) =>
  obj && typeof obj === 'object' && Object.hasOwn(obj, key)
    ? Reflect.get(obj, key)
    : undefined
const stateKey = (name: string, property: string) => name + '#' + property

// These accessors share one backing field in BaseField.
function channel(key: string) {
  return key
    .replace(/#(visible|hidden)$/, '#display')
    .replace(/#(disabled|editable|readOnly|readPretty)$/, '#pattern')
}
// Analyze possible writers independently of the test branch. Rule definitions
// supply edges only. They are never evaluated as executable code here.
function analyze(writers: ReactionWriter[], diagnostics: ReactionDiagnostic[]) {
  const owners = new Map<string, Set<string>>()
  const edges = new Map<string, Set<string>>()
  for (const { id, target, property, inputs } of writers) {
    const key = channel(stateKey(target, property))
    if (!owners.has(key)) owners.set(key, new Set())
    owners.get(key).add(id)
    if (!edges.has(key)) edges.set(key, new Set())
    for (const input of inputs) edges.get(key).add(channel(input))
  }
  for (const [key, ids] of owners)
    if (ids.size > 1)
      diagnostics.push({ code: 'conflict', keys: [key, ...ids] })
  const done = new Set<string>()
  const stack: string[] = []
  function visit(key: string) {
    const i = stack.indexOf(key)
    if (i >= 0) {
      diagnostics.push({ code: 'cycle', keys: [...stack.slice(i), key] })
      return
    }
    if (done.has(key)) return
    done.add(key)
    stack.push(key)
    for (const input of edges.get(key) ?? []) visit(input)
    stack.pop()
  }
  for (const key of edges.keys()) visit(key)
}

// Replay a single event and its observed cascades against disposable JSON.
// Requests can only consume explicitly supplied mapped test results.
export function simulateReactions(
  fields: readonly ReactionField[],
  sample: ReactionSample = {},
  event: ReactionEffect | 'observe' = 'observe',
  rules: readonly ReactionWriter[] = [],
) {
  if (fields.length > 512 || rules.length > 1024)
    throw new RangeError('Simulation limit')
  sample = copyJson(sample) as ReactionSample
  if (
    !isJsonObject(sample) ||
    Object.entries(sample).some(
      ([key, value]) =>
        !['values', 'properties', 'published', 'responses'].includes(key) ||
        !isJsonObject(value),
    )
  )
    throw new TypeError('Invalid sample')
  const values: Record<string, unknown> =
    (sample as ReactionSample).values ?? {}
  const state = new Map<string, unknown>(
    Object.entries(sample.properties ?? {}),
  )
  const diagnostics: ReactionDiagnostic[] = []
  const trace: ReactionTrace[] = []
  const writers: ReactionWriter[] = []
  let budget = 50000
  function check() {
    if (--budget < 0) throw new RangeError('Simulation limit')
  }
  function paths(pattern: string) {
    const out: string[] = []
    const parts = pattern.split('.')
    function visit(source: unknown, i: number, path: string[]) {
      check()
      if (i === parts.length) {
        out.push(path.join('.'))
        return
      }
      const key = parts[i]
      if (key === '*') {
        if (Array.isArray(source))
          source.forEach((v, n) => visit(v, i + 1, [...path, String(n)]))
      } else visit(own(source, key), i + 1, [...path, key])
    }
    visit(values, 0, [])
    return out
  }
  for (const rule of rules) {
    for (const target of paths(rule.target))
      writers.push({
        ...rule,
        target,
        inputs: rule.inputs.flatMap((name) =>
          paths(name).map((p) => stateKey(p, 'value')),
        ),
      })
  }
  const jobs: {
    owner: string
    triggers: readonly (ReactionEffect | 'observe')[]
    inputs: Set<string>
    run: () => string[]
  }[] = []
  for (const { path, document, connectors } of fields) {
    if (
      path.length > 1024 ||
      path
        .split('.')
        .some(
          (key) =>
            !key || ['prototype', 'constructor', '__proto__'].includes(key),
        )
    )
      throw new TypeError('Invalid field path')
    const owners = paths(path)
    if (owners.length > 512) throw new RangeError('Simulation limit')
    if (!owners.length) diagnostics.push({ code: 'row', keys: [path] })
    let duplicate = false
    document.entries.forEach(({ reaction }, index) => {
      const names = new Set<string>()
      for (const { name } of reaction.dependencies) {
        if (names.has(name)) {
          duplicate = true
          diagnostics.push({
            code: 'aliasCollision',
            keys: [path + ' · ' + (index + 1), name],
          })
        }
        names.add(name)
      }
    })
    if (duplicate) continue
    const programs = compileDeclarativeReactions(document)
    for (const owner of owners)
      programs.forEach((program, index) => {
        if (jobs.length >= 512 || writers.length > 1024)
          throw new RangeError('Simulation limit')
        check()
        const { reaction } = document.entries[index]
        const { request, target, triggers } = program
        const id = owner + ' · ' + (index + 1)
        const resolve = (ref: Reference) =>
          ref.scope === 'self'
            ? owner
            : ref.scope === 'steps' || ref.scope === 'context'
              ? '$' + ref.scope + '.' + ref.path
              : reactionPath(owner.split('.'), ref)
        const destination = target ? resolve(target) : owner
        if (!destination) {
          diagnostics.push({ code: 'row', keys: [id] })
          return
        }
        if (!triggers.length) return
        const inputs = new Set<string>()
        function references(expression?: Expression) {
          if (!expression) return []
          return compileExpression(expression).references.flatMap((ref) => {
            const dep =
              ref.scope === 'dependency'
                ? reaction.dependencies.find((d) => d.name === ref.path)
                : undefined
            const name = resolve(dep?.source ?? ref)
            if (!name) return []
            return paths(name).map((p) => stateKey(p, dep?.property ?? 'value'))
          })
        }
        const condition = references(reaction.when)
        if (triggers.includes('onFieldValueChange'))
          condition.push(stateKey(owner, 'value'))
        for (const branch of [reaction.fulfill, reaction.otherwise ?? []]) {
          const seen = new Set<string>()
          for (const action of branch) {
            const { property } = action
            if (seen.has(property))
              diagnostics.push({
                code: 'repeatWrite',
                keys: [id, stateKey(destination, property)],
              })
            seen.add(property)
            const reads = [...condition, ...references(action.value)]
            reads.forEach((key) => inputs.add(channel(key)))
            writers.push({ id, target: destination, property, inputs: reads })
          }
        }
        const connector = connectors?.find((c) => c.id === request?.connector)
        const output =
          connector?.output.kind === 'options' ? 'dataSource' : 'value'
        if (request) {
          const reads = (connector?.inputs ?? []).map((name) =>
            stateKey(name, 'value'),
          )
          writers.push({
            id: request.connector + ' · ' + id,
            target: destination,
            property: output,
            inputs: [...condition, ...reads],
          })
          if (request.mode === 'auto') reads.forEach((key) => inputs.add(key))
        }
        condition.forEach((key) => inputs.add(key))
        let manualUsed = false
        const read = (name: string, key: string) => {
          if (name.startsWith('$')) return own(sample.published, name)
          if (key !== 'value') {
            const id = stateKey(name, key)
            const group = channel(id)
            if (group !== id && state.has(group))
              return state.get(group) === key
            return state.get(id)
          }
          if (name.includes('.*.')) return project(values, name)
          return valueAt(values, name.split('.'))
        }
        jobs.push({
          owner,
          triggers,
          inputs,
          run() {
            const item: ReactionTrace = { id, reads: [], writes: [] }
            trace.push(item)
            const changed: string[] = []
            // The first pass uses possible inputs. Subsequent passes observe
            // only the references actually read, including short circuits.
            inputs.clear()
            try {
              const patch = program.evaluate(
                (ref, key) => {
                  const name = resolve(ref)
                  if (name)
                    for (const concrete of paths(name))
                      inputs.add(channel(stateKey(concrete, key)))
                  const value = name ? read(name, key) : undefined
                  item.reads.push({
                    key: stateKey(name ?? ref.path, key),
                    value,
                  })
                  return value
                },
                (branch) => (item.branch = branch),
              )
              function write(property: string, after: unknown) {
                const key = stateKey(destination, property)
                const before = read(destination, property)
                item.writes.push({ key, before, after })
                if (Object.is(before, after)) return
                if (property === 'value') {
                  const parts = destination.split('.')
                  const last = parts.pop()
                  let parent: Record<string, unknown> = values
                  for (const part of parts) {
                    if (!own(parent, part) || typeof parent[part] !== 'object')
                      Object.defineProperty(parent, part, {
                        value: {},
                        writable: true,
                        enumerable: true,
                        configurable: true,
                      })
                    parent = parent[part] as Record<string, unknown>
                  }
                  parent[last] = after
                } else {
                  state.set(key, after)
                  if (property === 'visible')
                    state.set(channel(key), after ? 'visible' : 'none')
                  if (property === 'hidden')
                    state.set(channel(key), after ? 'hidden' : 'visible')
                }
                changed.push(channel(key))
              }
              for (const [property, after] of Object.entries(patch))
                write(property, after)
              if (request && item.branch === 'fulfill' && !manualUsed) {
                manualUsed = request.mode === 'manual'
                let absent = false
                for (const name of connector?.inputs ?? []) {
                  if (!manualUsed) inputs.add(stateKey(name, 'value'))
                  const value = read(name, 'value')
                  item.reads.push({ key: stateKey(name, 'value'), value })
                  if (name.startsWith('$') && value === undefined) absent = true
                }
                const response = own(sample.responses, request.connector)
                if (absent) item.issue = 'missing'
                else if (response === undefined) item.issue = 'mock'
                else if (
                  output === 'dataSource'
                    ? !Array.isArray(response)
                    : response !== null && typeof response === 'object'
                )
                  item.issue = 'type'
                else write(output, response)
              }
            } catch (error) {
              if (!(error instanceof ExpressionError)) throw error
              item.issue = error.code
            }
            return changed
          },
        })
      })
  }
  if (jobs.length > 512 || writers.length > 1024)
    throw new RangeError('Simulation limit')
  analyze(writers, diagnostics)
  const pending = new Set(jobs.filter((job) => job.triggers.includes(event)))
  const counts = new Map<(typeof jobs)[number], number>()
  for (const job of pending) {
    pending.delete(job)
    const n = (counts.get(job) ?? 0) + 1
    if (n > 16 || trace.length >= 1024) {
      diagnostics.push({ code: 'limit', keys: [job.owner] })
      break
    }
    counts.set(job, n)
    for (const key of job.run()) {
      check()
      for (const next of jobs)
        if (
          (next.triggers.includes('observe') && next.inputs.has(key)) ||
          (next.triggers.includes('onFieldValueChange') &&
            key === stateKey(next.owner, 'value'))
        )
          pending.add(next)
    }
  }
  return { trace, diagnostics, values, properties: Object.fromEntries(state) }
}
