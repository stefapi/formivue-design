import type {
  ActionRegistry,
  ActionTarget,
  ActionOutcome,
} from '@formivue/actions'
import type { Form } from '@formivue/core'
import { reactionInput } from './reaction-context'
import { registerReactionRequest } from './reaction-sources'
import {
  onFieldInit,
  LifeCycleTypes,
  isField,
  type Field,
  type GeneralField,
} from '@formivue/core'
import { autorun, untracked, observable } from '@formivue/reactive'
import { ExpressionError, type Reference } from '@formivue/shared/expressions'
import { compileDeclarativeReactions, type ReactionEffect } from './declarative'

import { reactionPath, project } from './reaction-paths'

type Program = ReturnType<typeof compileDeclarativeReactions>[number]
type Hooks = Record<ReactionEffect, typeof onFieldInit>

type Manual = (current: () => boolean) => ActionOutcome
const programs = new WeakMap<Field, Map<string, Manual>>()
const revisions = new WeakMap<Form, { value: number }>()
function revision(form: Form) {
  if (!revisions.has(form)) revisions.set(form, observable.ref(0))
  return revisions.get(form)
}
function lookup(form: Form, path: string, id: string) {
  // A button can mount before its target field. Recheck availability when entries bind.
  void revision(form).value
  const field = form.query(path).take()
  if (isField(field) && !field.destroyed) return programs.get(field)?.get(id)
}

export function registerReactionActions(
  registry: ActionRegistry,
  form: Form,
  allow?: (field: string, id: string, target: ActionTarget) => boolean,
) {
  return registry.register(
    'reaction.run',
    (step, ctx) => {
      const run = lookup(form, step.field, step.reaction)
      return run
        ? untracked(() => run(ctx.isCurrent))
        : { status: 'failed', error: { code: 'reaction_unavailable' } }
    },
    (step, target) =>
      !!lookup(form, step.field, step.reaction) &&
      (!allow || allow(step.field, step.reaction, target)),
  )
}

function bind(
  field: Field,
  { id: manualId, target, triggers, evaluate, request, matches }: Program,
  hooks: Hooks,
) {
  function read(ref: Reference, key: string) {
    if (ref.scope === 'context' || ref.scope === 'steps')
      return reactionInput(field.form, '$' + ref.scope + '.' + ref.path)
    if (ref.scope === 'self') return Reflect.get(field, key)
    const name = reactionPath(field.path.segments, ref)
    if (!name) return
    if (ref.path.includes('.*.')) return project(field.form.values, name)
    const source = field.form.query(name).take()
    if (source) return Reflect.get(source, key)
    if (key === 'value') return field.form.getValuesIn(name)
    if (key === 'initialValue') return field.form.getInitialValuesIn(name)
  }
  if (request) {
    // Publishing loading must not invalidate or retrigger the request itself.
    registerReactionRequest(field, request, () =>
      matches((ref, key) =>
        key === 'loading' ? untracked(() => read(ref, key)) : read(ref, key),
      ),
    )
  }
  let pending: ReturnType<typeof evaluate> | undefined
  let running = false
  function apply(destination: GeneralField | undefined) {
    if (!pending || !isField(destination)) return
    const patch = pending
    pending = undefined
    destination.setState((state) => Object.assign(state, patch))
  }
  function execute() {
    if (running || field.destroyed) return
    running = true
    try {
      pending = undefined
      const patch = evaluate(read)
      if (!Object.keys(patch).length) return
      pending = patch
      untracked(() => {
        if (!target) return apply(field)
        const name = reactionPath(field.path.segments, target)
        if (name) apply(field.form.query(name).take())
      })
    } catch (error) {
      // A missing or temporarily incompatible input can become valid on the next change.
      if (!(error instanceof ExpressionError)) throw error
    } finally {
      running = false
    }
  }
  if (manualId) {
    const entries = programs.get(field) ?? new Map<string, Manual>()
    programs.set(field, entries)
    const run: Manual = (current) => {
      if (running)
        return { status: 'failed', error: { code: 'reaction_cycle' } }
      running = true
      try {
        let branch: string
        const patch = evaluate(read, (value) => {
          branch = value
        })
        const count = Object.keys(patch).length
        const path = target && reactionPath(field.path.segments, target)
        const destination = target
          ? path && field.form.query(path).take()
          : field
        if (!isField(destination) || destination.destroyed)
          return { status: 'failed', error: { code: 'reaction_target' } }
        if (!current()) return { status: 'stale' }
        // An explicit call must never leave a deferred write for a future field.
        if (count) destination.setState((state) => Object.assign(state, patch))
        return {
          status: 'success',
          data: { branch, matched: branch === 'fulfill', applied: count },
        }
      } catch {
        return { status: 'failed', error: { code: 'reaction_failed' } }
      } finally {
        running = false
      }
    }
    entries.set(manualId, run)
    revision(field.form).value++
    field.disposers.push(() => {
      if (entries.get(manualId) === run) {
        entries.delete(manualId)
        untracked(() => revision(field.form).value++)
      }
    })
  }
  // The concrete destination may move while its field is still unmounted.
  if (target && triggers.length) {
    const id = field.form.subscribe(({ type, payload }) => {
      if (!pending || type !== LifeCycleTypes.ON_FIELD_INIT) return
      const name = reactionPath(field.path.segments, target)
      if (name && payload.match(name)) untracked(() => apply(payload))
    })
    field.disposers.push(() => field.form.unsubscribe(id))
  }
  for (const effect of triggers)
    if (effect !== 'observe')
      hooks[effect](
        effect === 'onFieldInit' ? field.address : '*',
        (source) => {
          if (source === field) untracked(execute)
        },
      )

  return execute
}

// createReactions owns one autorun per entry and removes the effects with
// the source field. Never leave a deferred write in the form after disposal.
export function declarativeRuntime(input: unknown, hooks: Hooks) {
  if (input === undefined) return []
  return compileDeclarativeReactions(input).map((program) => (field: Field) => {
    const run = autorun.memo(
      () => untracked(() => bind(field, program, hooks)),
      [],
    )
    if (program.triggers.includes('observe')) run()
  })
}
