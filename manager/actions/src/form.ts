import { allowedState, validStateValue } from './field-state'
import {
  LifeCycleTypes,
  isField,
  isArrayField,
  isObjectField,
  type Field,
  type Form,
} from '@formivue/core'
import type { Expression, Scalar } from '@formivue/shared/expressions'
import type {
  ActionCommand,
  ActionContext,
  ActionOutcome,
  ActionRegistry,
  ActionTarget,
} from './registry'

export type FormAction = Extract<
  ActionCommand,
  { type: `form.${string}` | `field.${string}` }
>
export interface FormActionOptions<Values extends object> {
  /** The host owns delivery. Return no raw response to the action chain. */
  onSubmit?: (values: Values, context: ActionContext) => void | Promise<void>
  focus?: (
    field: Field,
    context: ActionContext,
  ) => void | boolean | Promise<void | boolean>
  allow?: (step: Readonly<FormAction>, target: ActionTarget) => boolean
}

const ok: ActionOutcome = { status: 'success' }
function failure(code: string, field?: string): ActionOutcome {
  return { status: 'failed', error: { code, ...(field && { field }) } }
}
function invalid(model: Form | Field) {
  const first = model.errors[0]
  return failure('validation_failed', first?.path ?? first?.address)
}

function lookup(form: Form, path: string): Field | undefined {
  const field = form.query(path).take()
  if (!isField(field) || field.destroyed || field.unmounted) return
  if (field.path.toString() !== path && field.address.toString() !== path)
    return
  return field
}
function scalar(field: Field) {
  return !isArrayField(field) && !isObjectField(field)
}
function targets(form: Form, values: Record<string, Expression>) {
  const fields = new Map<string, Field>()
  for (const name of Object.keys(values)) {
    const field = lookup(form, name)
    if (!field || !scalar(field)) return
    const path = field.path.toString()
    // Refuse aliases and overlapping destinations before any assignment.
    if (fields.has(path)) return
    fields.set(path, field)
  }
  for (const path of fields.keys()) {
    for (let i = path.indexOf('.'); i !== -1; i = path.indexOf('.', i + 1))
      if (fields.has(path.slice(0, i))) return
  }
  return fields.size ? [...fields.values()] : undefined
}

function supported(form: Form, step: FormAction, focus: boolean) {
  if (form.unmounted) return false
  if (step.type === 'form.patch') return !!targets(form, step.values)
  if (!('field' in step)) return true
  const field = lookup(form, step.field)
  if (!field) return false
  switch (step.type) {
    case 'field.setState':
      return allowedState(step.state)
    case 'field.setValue':
      return scalar(field)
    case 'field.focus':
      return focus || typeof field.actions.focus === 'function'
    default:
      return true
  }
}

// A validator may await external work. Its verdict only applies to the data
// and field graph on which it started.
function watchValidation(form: Form, context: ActionContext) {
  let changed = false
  const subscription = form.subscribe(({ type }) => {
    if (
      type === LifeCycleTypes.ON_FORM_VALUES_CHANGE ||
      type === LifeCycleTypes.ON_FORM_GRAPH_CHANGE
    )
      changed = true
  })
  let active = true
  const close = () => {
    if (!active) return
    active = false
    form.unsubscribe(subscription)
  }
  context.onCleanup(close)
  return {
    close,
    stale: () => changed || form.unmounted || !context.isCurrent(),
  }
}

async function validate(
  form: Form,
  context: ActionContext,
  model: Form | Field = form,
): Promise<ActionOutcome> {
  const guard = watchValidation(form, context)
  try {
    await model.validate()
    if (guard.stale()) return { status: 'stale' }
    return model.invalid ? invalid(model) : ok
  } catch {
    return guard.stale() ? { status: 'stale' } : invalid(model)
  } finally {
    guard.close()
  }
}

async function fieldAction(
  form: Form,
  step: Extract<FormAction, { field: string }>,
  context: ActionContext,
  focus?: FormActionOptions<object>['focus'],
): Promise<ActionOutcome> {
  const field = lookup(form, step.field)
  if (!field) return failure('missing_field', step.field)
  switch (step.type) {
    case 'field.validate':
      return validate(form, context, field)
    case 'field.reset':
      await field.reset()
      return ok
    case 'field.focus': {
      if (!field.visible || field.disabled || field.readPretty)
        return failure('focus_unavailable', step.field)
      const result = await (focus
        ? focus(field, context)
        : field.invoke('focus'))
      return result === false ? failure('focus_unavailable', step.field) : ok
    }
    case 'field.setValue': {
      const value = context.evaluate(step.value)
      if (!context.isCurrent() || lookup(form, step.field) !== field)
        return { status: 'stale' }
      field.setValue(value)
      return ok
    }
    case 'field.setState': {
      const patch: Record<string, Scalar> = {}
      for (const [key, expr] of Object.entries(step.state)) {
        const value = context.evaluate(expr)
        if (!validStateValue(key, value))
          return failure('invalid_state', step.field)
        patch[key] = value
      }
      if (!context.isCurrent() || lookup(form, step.field) !== field)
        return { status: 'stale' }
      field.setState((state) => Object.assign(state, patch))
      return ok
    }
  }
}

/** Bind once to a session registry. Unregister all commands with the returned function. */
export function registerFormActions<Values extends object>(
  registry: ActionRegistry,
  form: Form<Values>,
  options: FormActionOptions<Values> = {},
) {
  const { onSubmit, focus, allow } = options
  let submitting = false
  async function submit(context: ActionContext): Promise<ActionOutcome> {
    if (!onSubmit) return failure('missing_submit')
    if (submitting || form.submitting) return failure('submit_busy')
    submitting = true
    let delivered = false
    const guard = watchValidation(form, context)
    try {
      await form.submit(async (values) => {
        guard.close()
        if (guard.stale()) throw new Error('stale')
        delivered = true
        await onSubmit(values, context)
      })
      return guard.stale() ? { status: 'stale' } : ok
    } catch {
      if (guard.stale()) return { status: 'stale' }
      return delivered ? failure('submit_failed') : invalid(form)
    } finally {
      guard.close()
      submitting = false
    }
  }
  async function run(
    step: FormAction,
    context: ActionContext,
  ): Promise<ActionOutcome> {
    switch (step.type) {
      case 'form.validate':
        return validate(form, context)
      case 'form.submit':
        return submit(context)
      case 'form.reset':
        await form.reset()
        return ok
      case 'form.clearErrors':
        form.clearErrors()
        return ok
      case 'form.patch': {
        const fields = targets(form, step.values)
        if (!fields) return failure('invalid_patch')
        const entries = Object.entries(step.values)
        const values = entries.map(([, expr]) => context.evaluate(expr))
        if (
          !context.isCurrent() ||
          entries.some(([name], i) => lookup(form, name) !== fields[i])
        )
          return { status: 'stale' }
        form.setState(() => {
          fields.forEach((field, i) => field.setValue(values[i]))
        })
        return ok
      }
      default:
        return fieldAction(form, step, context, focus)
    }
  }
  const commands: FormAction['type'][] = [
    'form.validate',
    'form.reset',
    'form.clearErrors',
    'form.patch',
    'field.validate',
    'field.setValue',
    'field.setState',
    'field.reset',
    'field.focus',
  ]
  if (onSubmit) commands.push('form.submit')
  const remove: (() => void)[] = []
  const dispose = () => {
    for (const unregister of remove) unregister()
  }
  try {
    for (const type of commands)
      remove.push(
        registry.register(
          type,
          run,
          (step, target) =>
            (!allow || allow(step, target) === true) &&
            supported(form, step, !!focus),
        ),
      )
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
