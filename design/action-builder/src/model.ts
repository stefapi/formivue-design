import { makeGlobalCall, isHostStep, hostChoice, makeHostStep } from './host'
import {
  changeOperation,
  processStep,
  processLabel,
  destinations,
} from './process'
import {
  losesResult,
  rebind,
  scopesFor,
  validParameters,
  withResultSources,
} from './parameters'
import type { Expression } from '@formivue/shared/expressions'
import type { VariableSource } from '@formivue-design/structure-editor'
import {
  acceptsActionCall,
  type GlobalAction,
  hostActionId,
  matchesHostInput,
  type HostActionChoice,
  parseActionDocument,
  actionLimits,
  type ActionDocument,
  type ActionStep,
} from '@formivue/actions'
import {
  actionCatalog,
  simpleActions as simple,
} from '@formivue-design/vue-settings-form'
import {
  createStructureSession,
  type StructureSessionAdapter,
  type StructureSeed,
  type StructureDraft,
  type StructureCapability,
  type StructureCommand,
  type StructureIssue,
} from '@formivue-design/structure-editor'
import { language, translate } from './labels'

type Condition = Extract<ActionStep, { type: 'condition' }>['when']
type Operator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains'
type Predicate =
  { field: string; op: Operator; value: string } | { raw: Condition }
type Branch = 'click' | 'then' | 'else' | 'steps' | 'catch' | 'finally'
export type Kind = actionCatalog.Kind
export type Value =
  | { kind: 'list'; name: Branch }
  | {
      kind: 'command'
      id: string
      draft: simple.Draft
      expression?: Expression
    }
  | { kind: 'condition'; id: string; test: Predicate }
  | { kind: 'opaque'; id: string; step: ActionStep }
  | { kind: 'sequence' | 'parallel' | 'stop' | 'try'; id: string }
type Seed = StructureSeed<Value>
type Row = StructureDraft<Value>
export type Context = {
  protectResults?: boolean
  excludesCallers?: boolean
  fields: readonly simple.Target[]
  locale: string
  sources?: readonly VariableSource[]
  connectors?: readonly simple.ConnectorChoice[]
  rules?: readonly simple.RuleChoice[]
  globals?: readonly GlobalAction[]
  host?: readonly HostActionChoice[]
  workflow?: readonly simple.ApprovalChoice[] | null
  pages?: readonly simple.RuleChoice[]
}
export const scalar = actionCatalog.scalar
export function operators(type?: string): Operator[] {
  const choices: Operator[] = ['eq', 'neq']
  if (type === 'string') choices.push('contains')
  if (type === 'number' || type === 'integer')
    choices.push('gt', 'gte', 'lt', 'lte')
  return choices
}
function predicate(when: Condition, ctx: Context): Predicate {
  if (
    when.kind === 'binary' &&
    when.left.kind === 'ref' &&
    when.left.scope === 'field' &&
    when.right.kind === 'literal'
  ) {
    const field = when.left.path
    const type = ctx.fields.find((f) => f.path === field)?.type
    const literalType = typeof when.right.value
    const op = operators(type ?? literalType).find((k) => k === when.op)
    if (
      op &&
      when.right.value !== null &&
      (!type || literalType === (type === 'integer' ? 'number' : type))
    )
      return { field, op, value: String(when.right.value) }
  }
  return { raw: when }
}
export function compile(test: Predicate, ctx: Context): Condition | undefined {
  if ('raw' in test) return test.raw
  const target = ctx.fields.find((f) => f.path === test.field)
  if (!target || !operators(target.type).includes(test.op)) return
  const value = simple.literalValue(target, test.value)
  if (value !== undefined)
    return {
      kind: 'binary',
      op: test.op,
      left: { kind: 'ref', scope: 'field', path: test.field },
      right: { kind: 'literal', value },
    }
}
const item = (index: number, collection?: string) => ({
  kind: 'item' as const,
  index,
  collection,
})
function items(steps: ActionStep[], ctx: Context, collection?: string) {
  return steps.map((step, index) => ({
    ...seed(step, ctx),
    slot: item(index, collection),
  }))
}
function branch(name: Branch, steps: ActionStep[] = [], ctx: Context) {
  return {
    slot: { kind: 'fixed' as const, name },
    value: { kind: 'list' as const, name },
    children: items(steps, ctx),
  }
}
function seed(step: ActionStep, ctx: Context): Seed {
  const { id } = step
  switch (step.type) {
    case 'condition':
      return {
        value: { id, kind: 'condition', test: predicate(step.when, ctx) },
        children: [
          branch('then', step.then, ctx),
          branch('else', step.else, ctx),
        ],
      }
    case 'sequence':
    case 'parallel':
      return {
        value: { id, kind: step.type },
        children: items(step.steps, ctx, 'steps'),
      }
    case 'try':
      return {
        value: { id, kind: 'try' },
        children: [
          branch('steps', step.steps, ctx),
          branch('catch', step.catch, ctx),
          branch('finally', step.finally, ctx),
        ],
      }
    case 'stop':
      return { value: { id, kind: 'stop' } }
    default: {
      const simpleStep = simple.unpack({
        version: 1,
        events: { click: [step] },
      })
      if (simpleStep) {
        const { draft } = simpleStep
        const target = ctx.fields.find((f) => f.path === draft.field)
        if (
          step.type !== 'field.setValue' ||
          !target ||
          (step.value.kind === 'literal' &&
            typeof step.value.value ===
              (target.type === 'integer' ? 'number' : target.type))
        )
          return { value: { kind: 'command', id, draft } }
      }
      if (step.type === 'field.setValue')
        return {
          value: {
            kind: 'command',
            id,
            draft: {
              command: 'field.setValue',
              event: 'click',
              field: step.field,
              value: '',
            },
            expression: step.value,
          },
        }
      return { value: { kind: 'opaque', id, step } }
    }
  }
}
export function accepts(value: Value) {
  return (
    value.kind === 'list' ||
    value.kind === 'sequence' ||
    value.kind === 'parallel'
  )
}
function commandLabel(step: ActionStep, ctx: Context) {
  const t = translate(ctx.locale)
  if (step.type === 'field.setState')
    return t('stateAction') + ' · ' + step.field
  if (step.type === 'ui.confirm' || step.type === 'ui.notify') {
    const label =
      step.type === 'ui.confirm' ? t(step.type) : t(step.level ?? 'info')
    return label + ' · ' + (step.message.trim().slice(0, 60) || '…')
  }
  if (step.type === 'action.call')
    return (
      t('global') +
      ' · ' +
      (ctx.globals?.find((item) => item.id === step.action)?.name ||
        step.action ||
        '…')
    )
  if (isHostStep(step))
    return (
      t(step.type) +
      ' · ' +
      (hostChoice(step, ctx.host)?.name ||
        hostActionId(step) ||
        t('chooseHost'))
    )
  if (processStep(step)) return processLabel(step, ctx)
  if (step.type === 'reaction.run')
    return t('reaction') + ' · ' + step.field + ' / ' + step.reaction
  if (step.type === 'rules.evaluate' || step.type === 'rules.apply')
    return (
      t(step.type === 'rules.evaluate' ? 'evaluateRule' : 'applyRule') +
      ' · ' +
      (ctx.rules?.find((r) => r.id === step.rule)?.name || step.rule)
    )
  if (step.type !== 'connector.run') return step.type
  const name = ctx.connectors?.find((c) => c.id === step.connector)?.name
  return (
    t('connector') + ' · ' + (name || step.connector || t('chooseConnector'))
  )
}
const adapter: StructureSessionAdapter<ActionDocument, Value, Context> = {
  rootPath: ['events', 'click'],
  open(doc, ctx) {
    return {
      value: { kind: 'list', name: 'click' },
      children: items(doc.events.click, ctx),
    }
  },
  describeNode({ value }, _, ctx) {
    const t = translate(ctx.locale)
    const capabilities: StructureCapability[] = ['inspect']
    const { kind } = value
    if (kind !== 'list')
      capabilities.push('move', 'duplicate', 'remove', 'reorder')
    if (accepts(value)) capabilities.push('add', 'expand')
    if (kind === 'condition' || kind === 'try') capabilities.push('expand')
    if (kind === 'command' || kind === 'condition' || kind === 'opaque')
      capabilities.push('edit')
    const label =
      kind === 'list'
        ? t(value.name)
        : kind === 'opaque'
          ? commandLabel(value.step, ctx)
          : kind === 'command'
            ? [
                simple.commands[value.draft.command][language(ctx.locale)],
                simple.requiresTarget(value.draft.command) && value.draft.field,
              ]
                .filter(Boolean)
                .join(' · ')
            : kind === 'condition' && 'field' in value.test
              ? [
                  t(kind),
                  value.test.field,
                  value.test.field && t(value.test.op),
                  value.test.value,
                ]
                  .filter(Boolean)
                  .join(' ')
              : t(kind)
    return {
      kind,
      label,
      capabilities,
      dropSlot: accepts(value)
        ? item(0, kind === 'list' ? undefined : 'steps')
        : undefined,
    }
  },
  validate(root, previous, command, ctx, change) {
    const t = translate(ctx.locale)
    const issues: StructureIssue[] = []
    const typed = withResultSources(root, ctx)
    const scopes = scopesFor(root)
    if (
      ctx.protectResults &&
      (command.type === 'remove' || command.type === 'reorder') &&
      losesResult(change.before, root, scopes)
    )
      return { status: 'rejected', reason: 'dependent-result' }
    function problem(
      row: Row,
      code:
        | 'empty'
        | 'missingReaction'
        | 'missingRule'
        | 'missingPage'
        | 'requiredMessage'
        | 'missingGlobal'
        | 'missingHost'
        | 'missingStep'
        | 'missingConnector'
        | 'invalid'
        | 'limit'
        | 'expression',
    ) {
      issues.push({ id: row.id, severity: 'error', code, message: t(code) })
    }
    if (command.type === 'edit') {
      const old = find(change.before, command.id)?.value
      if (
        !old ||
        old.kind === 'list' ||
        (command.value.kind !== old.kind &&
          !(
            old.kind === 'command' &&
            command.value.kind === 'opaque' &&
            command.value.step.type === 'field.setState' &&
            simple.commandStep(
              old.id,
              old.draft,
              ctx.fields.find((f) => f.path === old.draft.field),
            )?.type === 'field.setState'
          )) ||
        command.value.id !== old.id
      )
        return { status: 'rejected', reason: 'identity' }
    }
    function list(row: Row, depth: number, optional = false): ActionStep[] {
      if (!optional && !row.children.length) problem(row, 'empty')
      return row.children.flatMap((child) => {
        const v = child.value
        if (v.kind === 'list' || depth > actionLimits.depth) {
          problem(child, 'limit')
          return []
        }
        const { id, kind } = v
        let step: ActionStep
        switch (kind) {
          case 'opaque':
            step = { ...v.step, id }
            break
          case 'stop':
            step = { type: kind, id }
            break
          case 'command':
            step =
              v.expression && v.draft.command === 'field.setValue'
                ? {
                    id,
                    type: 'field.setValue',
                    field: v.draft.field,
                    value: v.expression,
                  }
                : simple.commandStep(
                    id,
                    v.draft,
                    ctx.fields.find((f) => f.path === v.draft.field),
                  )
            if (step?.type === 'field.setState' && v.expression)
              step = {
                ...step,
                state: { [Object.keys(step.state)[0]]: v.expression },
              }
            break
          case 'sequence':
          case 'parallel':
            step = { id, type: kind, steps: list(child, depth + 1) }
            break
          case 'condition': {
            const when = compile(v.test, ctx)
            const yes = list(child.children[0], depth + 1)
            const no = list(child.children[1], depth + 1, true)
            if (when)
              step = {
                id,
                type: kind,
                when,
                then: yes,
                ...(no.length ? { else: no } : {}),
              }
            break
          }
          case 'try': {
            const steps = list(child.children[0], depth + 1)
            const recovery = list(child.children[1], depth + 1, true)
            const cleanup = list(child.children[2], depth + 1, true)
            if (!recovery.length && !cleanup.length)
              problem(child.children[1], 'empty')
            step = {
              id,
              type: kind,
              steps,
              ...(recovery.length ? { catch: recovery } : {}),
              ...(cleanup.length ? { finally: cleanup } : {}),
            }
          }
        }
        if (!step) problem(child, 'invalid')
        else if (step.type === 'ui.confirm' || step.type === 'ui.notify') {
          if (!step.message.trim() || step.message.includes('{{'))
            problem(child, 'requiredMessage')
        } else if (step.type === 'action.call' && ctx.globals) {
          const idRef = step.action
          const choice = ctx.globals.find((item) => item.id === idRef)
          if (!choice || !acceptsActionCall(choice, step))
            problem(child, 'missingGlobal')
          else if (!validParameters(step, scopes.get(id), typed))
            problem(child, 'expression')
        } else if (isHostStep(step) && ctx.host) {
          const choice = hostChoice(step, ctx.host)
          if (!choice || !matchesHostInput(choice, step))
            problem(child, 'missingHost')
          else if (!validParameters(step, scopes.get(id), typed))
            problem(child, 'expression')
        } else if (processStep(step)) {
          const options = destinations(step, ctx)
          const page = step.type.startsWith('flow.')
          const destination = 'step' in step ? step.step : undefined
          if (
            options !== undefined &&
            (!options ||
              (page && !options.length) ||
              (destination !== undefined &&
                !options.some((item) => item.id === destination)))
          )
            problem(child, page ? 'missingPage' : 'missingStep')
          else if (!validParameters(step, scopes.get(id), typed))
            problem(child, 'expression')
        } else if (step.type === 'reaction.run') {
          const { field, reaction } = step
          if (
            !ctx.fields.some(
              (f) => f.path === field && f.reactions?.includes(reaction),
            )
          )
            problem(child, 'missingReaction')
        } else if (
          (step.type === 'rules.evaluate' || step.type === 'rules.apply') &&
          ctx.rules
        ) {
          const { rule } = step
          if (!ctx.rules.some((r) => r.id === rule))
            problem(child, 'missingRule')
        } else if (step.type === 'connector.run' && ctx.connectors) {
          const idRef = step.connector
          const connector = ctx.connectors.find((item) => item.id === idRef)
          if (
            !connector ||
            Object.keys(step.input ?? {}).some(
              (key) => !connector.parameters.includes(key),
            )
          )
            problem(child, 'missingConnector')
          else if (!validParameters(step, scopes.get(id), typed))
            problem(child, 'expression')
        } else if (!validParameters(step, scopes.get(id), typed))
          problem(child, 'expression')
        return step ? [step] : []
      })
    }
    const click = list(root, 1)
    if (!issues.length)
      try {
        return {
          status: 'valid',
          document: parseActionDocument({
            ...previous,
            events: { ...previous.events, click },
          }),
        }
      } catch {
        problem(root, 'limit')
      }
    return { status: 'draft', issues }
  },
}
export function find(row: Row, id: string): Row | undefined {
  if (row.id === id) return row
  for (const child of row.children) {
    const found = find(child, id)
    if (found) return found
  }
}
type Command = Extract<
  StructureCommand<Value>,
  { type: 'duplicate' | 'move' | 'remove' | 'reorder' | 'edit' }
>
export function createActionSession(input: ActionDocument, context: Context) {
  const doc = parseActionDocument(input)
  if (!doc.events.click) throw new TypeError('Expected click actions')
  const used = new Set<string>()
  function collect(steps: ActionStep[]) {
    for (const step of steps) {
      used.add(step.id)
      if ('steps' in step) collect(step.steps)
      if (step.type === 'condition') {
        collect(step.then)
        collect(step.else ?? [])
      }
      if (step.type === 'try') {
        collect(step.catch ?? [])
        collect(step.finally ?? [])
      }
    }
  }
  Object.values(doc.events).forEach(collect)
  let counter = 0
  function fresh() {
    let id: string
    do {
      id = 'step_' + ++counter
    } while (used.has(id))
    used.add(id)
    return id
  }
  const session = createStructureSession(adapter, doc, context)
  session.refresh()
  function insert(parent: Row, node: Seed, at = parent.children.length) {
    return session.dispatch({
      type: 'add',
      id: parent.id,
      node,
      slot: item(at, parent.value.kind === 'list' ? undefined : 'steps'),
      at,
    })
  }
  function copy(root: Row, source: Row) {
    const scopes = scopesFor(root)
    const ids = new Map<string, string>()
    function reserve(row: Row) {
      if (row.value.kind !== 'list') ids.set(row.value.id, fresh())
      row.children.forEach(reserve)
    }
    reserve(source)
    function clone(row: Row): Seed {
      const { value } = row
      if (value.kind !== 'list') rebind(value, ids, scopes.get(value.id))
      return {
        value:
          value.kind === 'list' ? value : { ...value, id: ids.get(value.id) },
        children: row.children.map((child) => {
          if (child.slot.kind === 'root') throw new Error('Invalid slot')
          return { ...clone(child), slot: child.slot }
        }),
      }
    }
    return clone(source)
  }
  const reject = { status: 'rejected', reason: 'invalid-target' } as const
  function dispatch(command: Command) {
    if (command.type !== 'duplicate') return session.dispatch(command)
    function parent(row: Row): Row | undefined {
      if (row.children.some((child) => child.id === command.id)) return row
      for (const child of row.children) {
        const found = parent(child)
        if (found) return found
      }
    }
    const root = session.draft
    const group = parent(root)
    const row = group?.children.find((child) => child.id === command.id)
    if (!row || row.slot.kind !== 'item') return reject
    return insert(group, copy(root, row), command.at ?? row.slot.index + 1)
  }
  function add(parentId: string, kind: Kind, globalId?: string) {
    const parent = find(session.draft, parentId)
    if (
      !parent ||
      !accepts(parent.value) ||
      !actionCatalog.available(kind, context)
    )
      return reject
    const id = fresh()
    const quick = actionCatalog.quickCommand(kind)
    if (quick)
      return insert(parent, {
        value: {
          id,
          kind: 'command',
          draft: { command: quick, event: 'click', field: '', value: '' },
        },
      })
    let node: Seed
    switch (kind) {
      case 'ui.confirm':
      case 'ui.notify':
        node = seed({ id, type: kind, message: '' }, context)
        break
      case 'action.call':
        node = seed(
          makeGlobalCall(
            id,
            globalId
              ? context.globals.find((a) => a.id === globalId)
              : context.globals.length === 1
                ? context.globals[0]
                : undefined,
          ),
          context,
        )
        break
      case 'host.emit':
      case 'host.call': {
        const choices = context.host?.filter((item) => item.type === kind)
        node = seed(
          makeHostStep(id, kind, choices.length === 1 ? choices[0] : undefined),
          context,
        )
        break
      }
      case 'workflow.approve':
      case 'workflow.return':
      case 'workflow.reject':
      case 'workflow.resubmit':
      case 'workflow.refresh':
      case 'flow.previous':
      case 'flow.goTo':
        node = seed(
          changeOperation({ id, type: 'workflow.submit' }, kind, context),
          context,
        )
        break
      case 'workflow':
        node = seed({ id, type: 'workflow.submit' }, context)
        break
      case 'navigation':
        node = seed({ id, type: 'flow.next' }, context)
        break
      case 'reaction': {
        const field = context.fields.find((f) => f.reactions?.length)
        node = seed(
          {
            id,
            type: 'reaction.run',
            field: field.path,
            reaction: field.reactions[0],
          },
          context,
        )
        break
      }
      case 'evaluateRule':
      case 'applyRule':
        node = seed(
          {
            id,
            type: kind === 'applyRule' ? 'rules.apply' : 'rules.evaluate',
            rule: context.rules.length === 1 ? context.rules[0].id : '',
          },
          context,
        )
        break
      case 'connector':
        node = seed(
          {
            id,
            type: 'connector.run',
            connector:
              context.connectors.length === 1 ? context.connectors[0].id : '',
          },
          context,
        )
        break
      case 'patch':
        node = seed({ id, type: 'form.patch', values: {} }, context)
        break
      case 'stop':
        node = seed({ id, type: 'stop' }, context)
        break
      case 'sequence':
      case 'parallel':
        node = { value: { id, kind } }
        break
      case 'condition':
        node = {
          value: { id, kind, test: { field: '', op: 'eq', value: '' } },
          children: [branch('then', [], context), branch('else', [], context)],
        }
        break
      case 'try':
        node = seed({ id, type: 'try', steps: [], catch: [] }, context)
        break
      default:
        return reject
    }
    return insert(parent, node)
  }
  return {
    get root() {
      return session.root
    },
    get draft() {
      return session.draft
    },
    get valid() {
      return session.valid
    },
    get document() {
      return session.document
    },
    dispatch,
    add,
    refresh: session.refresh,
  }
}
