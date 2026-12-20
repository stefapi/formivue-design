import { makeGlobalCall, isHostStep, hostChoice, makeHostStep } from './host'
import {
  processStep,
  processOperations,
  destinations,
  changeOperation,
} from './process'
import { ExpressionBuilder } from '@formivue-design/formivue-setters/expressions'
import type { Expression, ExpressionType } from '@formivue/shared/expressions'
import { TargetPicker, type Choice } from './TargetPicker'
import { ParameterEditor, initial } from './ParameterEditor'
import {
  scopesFor,
  sourcesFor,
  targetType,
  withResultSources,
} from './parameters'

import { h, type Ref } from 'vue'
import type {
  StructurePropertyContext,
  TreeResult,
} from '@formivue-design/structure-editor/vue'
import { VariablePicker } from '@formivue-design/structure-editor/variables'
import {
  ActionCatalog,
  actionCatalog,
  simpleActions as simple,
} from '@formivue-design/vue-settings-form'
import {
  hostActionId,
  renameActionStep,
  actionPolicies,
  notificationLevels,
  type ActionDocument,
  type ActionPolicy,
} from '@formivue/actions'
import {
  compile,
  accepts,
  find,
  scalar,
  operators,
  type Context,
  type Kind,
  type Value,
  type createActionSession,
} from './model'
import { language, translate } from './labels'

export function createInspector(
  context: Context,
  props: { inline: boolean; shared: boolean },
  state: {
    session: () => ReturnType<typeof createActionSession>
    sharedCall?: (
      action: import('@formivue/actions').GlobalAction,
    ) => import('vue').VNode
    invalid: Ref<boolean>
    rejected: Ref<boolean>
    selected: Ref<string>
    policy: Ref<ActionPolicy | undefined>
    current: () => ActionDocument
    replace: (doc: ActionDocument, renamed?: string) => void
    update: (result: TreeResult) => void
    add: (parent: string, kind: Kind) => void
  },
) {
  const { invalid, rejected, selected, policy, current, replace, update, add } =
    state
  return function inspector({
    node,
    field,
  }: Pick<StructurePropertyContext, 'node' | 'field'>) {
    const session = state.session()
    const draftRoot = session.draft
    const row = find(draftRoot, node.id)
    if (!row) return
    const v = row.value
    const t = translate(context.locale)
    function edit(value: Value) {
      update(session.dispatch({ type: 'edit', id: row.id, value }))
    }
    function targetPicker(
      key: string,
      label: string,
      current: string,
      choices: Choice[],
      change: (id: string) => void,
    ) {
      return h(TargetPicker, {
        ...field(key),
        key,
        control: key,
        label,
        current,
        choices,
        disabled: invalid.value,
        locale: context.locale,
        onChoose: change,
      })
    }
    function select(
      key: string,
      label: string,
      current: string,
      choices: [string, string, string?][],
      change: (v: string) => void,
    ) {
      return h('label', [
        label,
        h(
          'select',
          {
            ...field(key),
            'data-action-control': key,
            disabled: invalid.value,
            value: current,
            onChange: (ev: Event) =>
              change((ev.target as HTMLSelectElement).value),
          },
          choices.map(([value, text, reason]) =>
            h(
              'option',
              { key: value, value, disabled: !value || !!reason },
              reason ? text + ' — ' + reason : text,
            ),
          ),
        ),
      ])
    }
    function literal(
      type: string,
      current: string,
      change: (value: string) => void,
    ) {
      if (type === 'boolean')
        return select(
          'value',
          t('value'),
          current,
          [
            ['', '—'],
            ['true', t('yes')],
            ['false', t('no')],
          ],
          change,
        )
      return h('label', [
        t('value'),
        h('input', {
          ...field('value'),
          'data-action-control': 'value',
          type: type === 'string' ? 'text' : 'number',
          step: type === 'integer' ? 1 : 'any',
          value: current,
          onInput: (event: Event) =>
            change((event.target as HTMLInputElement).value),
        }),
      ])
    }
    const inputFields = context.fields.filter(scalar)
    const controls = []
    const sources = () =>
      v.kind === 'list'
        ? []
        : sourcesFor(
            scopesFor(draftRoot).get(v.id),
            withResultSources(draftRoot, context),
          )
    function lock(value: boolean) {
      invalid.value = value
    }
    function expression(
      value: Expression,
      type: ExpressionType,
      change: (expr: Expression) => void,
    ) {
      return h(ExpressionBuilder, {
        modelValue: value,
        locale: context.locale,
        expectedType: type,
        sources: sources(),
        onSourceInvalid: lock,
        'onUpdate:modelValue': change,
      })
    }
    function parameterEditor(key: string) {
      if (v.kind !== 'opaque') return
      return h(ParameterEditor, {
        key,
        step: v.step,
        context,
        sources: sources(),
        onInvalid: lock,
        onChange: (step) => edit({ ...v, step }),
      })
    }
    function dynamic(run: () => void) {
      return h(
        'button',
        { type: 'button', 'data-action-expression': '', onClick: run },
        t('dynamic'),
      )
    }
    if ((!props.inline || v.kind === 'stop') && v.kind !== 'list')
      controls.push(
        h('label', [
          t('id'),
          h('input', {
            'data-action-identifier': '',
            value: v.id,
            disabled: invalid.value || !session.valid,
            onChange: (event: Event) => {
              const input = event.target as HTMLInputElement
              if (input.value === v.id) return
              try {
                replace(
                  renameActionStep(current(), v.id, input.value),
                  input.value,
                )
              } catch {
                input.value = v.id
                rejected.value = true
              }
            },
          }),
        ]),
      )
    if (!props.shared && v.kind === 'list' && v.name === 'click') {
      controls.push(
        select(
          'policy',
          t('policy'),
          policy.value ?? 'drop',
          actionPolicies.map((p) => [
            p,
            t(p === 'parallel' ? 'concurrent' : p),
          ]),
          (p) => {
            policy.value = p as ActionPolicy
          },
        ),
      )
      if (context.connectors?.length)
        controls.push(h('small', t('writePolicy')))
    }
    if (accepts(v)) {
      if (v.kind === 'list' && ['else', 'finally'].includes(v.name))
        controls.push(h('small', t('optional')))
      controls.push(
        h('strong', t('add')),
        h(ActionCatalog, {
          context,
          locale: context.locale,
          onChoose: (kind: Kind) => add(row.id, kind),
        }),
      )
    }
    if (v.kind === 'command') {
      const { draft } = v
      const patch = (patch: Partial<simple.Draft>) =>
        edit({
          ...v,
          expression: patch.command ? undefined : v.expression,
          draft: { ...draft, ...patch },
        })
      const set = draft.command === 'field.setValue'
      const fields = set ? inputFields : context.fields
      const target = fields.find((f) => f.path === draft.field)
      controls.push(
        select(
          'command',
          t('command'),
          draft.command,
          actionCatalog.quickOptions(context, language(context.locale)),
          (command) => patch({ command: command as simple.Command }),
        ),
      )
      if (simple.requiresTarget(draft.command))
        controls.push(
          targetPicker(
            'field',
            t('field'),
            draft.field,
            [
              ['', t('select')],
              ...fields.map(({ path, label }): [string, string] => [
                path,
                label === path ? path : label + ' · ' + path,
              ]),
            ],
            (path) =>
              patch({
                field: path,
                value:
                  targetType(path, context) === targetType(draft.field, context)
                    ? draft.value
                    : '',
              }),
          ),
        )
      if (!set && target) {
        const step = simple.commandStep(v.id, draft, target)
        if (step?.type === 'field.setState') {
          controls.push(dynamic(() => edit({ id: v.id, kind: 'opaque', step })))
        }
      }
      if (set && target) {
        const type = targetType(target.path, context)
        controls.push(h('small', t('value') + ' · ' + t(type)))
        if (v.expression)
          controls.push(
            expression(v.expression, type, (expression) =>
              edit({ ...v, expression }),
            ),
            h(
              'button',
              {
                type: 'button',
                'data-action-fixed': '',
                disabled: invalid.value,
                onClick: () => {
                  const value =
                    v.expression.kind === 'literal'
                      ? String(v.expression.value)
                      : draft.value
                  edit({
                    ...v,
                    expression: undefined,
                    draft: { ...draft, value },
                  })
                },
              },
              t('fixedValue'),
            ),
          )
        else
          controls.push(
            literal(target.type, draft.value, (value) => patch({ value })),
            dynamic(() => {
              const value = simple.literalValue(target, draft.value)
              edit({
                ...v,
                expression:
                  value === undefined
                    ? initial(type)
                    : { kind: 'literal', value },
              })
            }),
          )
      }
    }
    if (v.kind === 'opaque' && v.step.type === 'field.setState') {
      const step = v.step
      controls.push(
        targetPicker(
          'field',
          t('field'),
          step.field,
          [
            ['', t('select')],
            ...context.fields.map((f): Choice => [
              f.path,
              f.label + ' · ' + f.path,
            ]),
          ],
          (field) => edit({ ...v, step: { ...step, field } }),
        ),
      )
    }
    if (
      v.kind === 'opaque' &&
      v.step.type === 'connector.run' &&
      context.connectors
    ) {
      const step = v.step
      const current = context.connectors.find(
        (item) => item.id === step.connector,
      )
      controls.push(
        targetPicker(
          'connector',
          t('connector'),
          step.connector,
          [
            ['', t('chooseConnector')],
            ...context.connectors.map((item): [string, string] => [
              item.id,
              item.method + ' · ' + item.name + ' → ' + item.field,
            ]),
          ],
          (connector) => {
            const names =
              context.connectors.find((item) => item.id === connector)
                ?.parameters ?? []
            const input = Object.fromEntries(
              Object.entries(step.input ?? {}).filter(([key]) =>
                names.includes(key),
              ),
            )
            edit({
              ...v,
              step: {
                id: v.id,
                type: 'connector.run',
                connector,
                ...(Object.keys(input).length ? { input } : {}),
              },
            })
          },
        ),
      )
      if (current)
        controls.push(
          h(
            'small',
            t('mapping') + ' · ' + current.field + ' (' + t(current.kind) + ')',
          ),
        )
    }
    if (
      v.kind === 'opaque' &&
      processStep(v.step) &&
      destinations(v.step, context) !== undefined
    ) {
      const step = v.step
      const options = destinations(step, context) ?? []
      const page = step.type.startsWith('flow.')
      const types = processOperations(step, context)
      const operations = types.map((type): [string, string, string?] => [
        type,
        t(type),
      ])
      if (!types.includes(step.type))
        operations.unshift([step.type, t(step.type), t('missingStep')])
      controls.push(
        select(
          'operation',
          t(page ? 'navigation' : 'workflow'),
          step.type,
          operations,
          (value) => {
            const type = types.find((type) => type === value)
            if (type) edit({ ...v, step: changeOperation(step, type, context) })
          },
        ),
      )
      if ('step' in step) {
        controls.push(
          targetPicker(
            'step',
            t(page ? 'page' : 'approvalStep'),
            step.step,
            [
              ['', t(page ? 'missingPage' : 'missingStep')],
              ...options.map((item): [string, string] => [
                item.id,
                item.name + ('role' in item ? ' · ' + item.role : ''),
              ]),
            ],
            (id) => edit({ ...v, step: { ...step, step: id } }),
          ),
        )
        if (!page)
          controls.push(
            h('small', t('decisionHint')),
            parameterEditor(step.type),
          )
      }
      if (page) controls.push(h('small', t('flowHint')))
    } else if (v.kind === 'opaque' && v.step.type === 'reaction.run') {
      const step = v.step
      const options = context.fields.filter((f) => f.reactions?.length)
      const current = options.find((f) => f.path === step.field)
      const reactions = current?.reactions ?? []
      controls.push(
        targetPicker(
          'field',
          t('field'),
          step.field,
          [
            ['', t('select')],
            ...options.map((f): [string, string] => [
              f.path,
              f.label + ' · ' + f.path,
            ]),
          ],
          (field) =>
            edit({
              ...v,
              step: {
                ...step,
                field,
                reaction: options
                  .find((f) => f.path === field)
                  .reactions.includes(step.reaction)
                  ? step.reaction
                  : '',
              },
            }),
        ),
        targetPicker(
          'reaction',
          t('reaction'),
          step.reaction,
          [
            ['', t('missingReaction')],
            ...reactions.map((id): [string, string] => [id, id]),
          ],
          (reaction) => edit({ ...v, step: { ...step, reaction } }),
        ),
      )
    } else if (
      v.kind === 'opaque' &&
      (v.step.type === 'rules.apply' || v.step.type === 'rules.evaluate') &&
      context.rules
    ) {
      const step = v.step
      controls.push(
        select(
          'operation',
          t('operation'),
          step.type,
          [
            ['rules.evaluate', t('evaluateRule')],
            ['rules.apply', t('applyRule')],
          ],
          (type) =>
            edit({
              ...v,
              step: {
                ...step,
                type: type === 'rules.apply' ? 'rules.apply' : 'rules.evaluate',
              },
            }),
        ),
        targetPicker(
          'rule',
          t('rule'),
          step.rule,
          [
            ['', t('missingRule')],
            ...context.rules.map((r): [string, string] => [
              r.id,
              r.name + ' · ' + r.id,
            ]),
          ],
          (rule) => edit({ ...v, step: { ...step, rule } }),
        ),
        h('small', t(step.type === 'rules.apply' ? 'commitRule' : 'dryRun')),
      )
    } else if (
      v.kind === 'opaque' &&
      (v.step.type === 'ui.confirm' || v.step.type === 'ui.notify')
    ) {
      const step = v.step
      const level =
        step.type === 'ui.notify' ? (step.level ?? 'info') : undefined
      if (step.type === 'ui.notify')
        controls.push(
          select(
            'level',
            t('level'),
            level,
            notificationLevels.map((value) => [value, t(value)]),
            (value) => {
              const level = notificationLevels.find((item) => item === value)
              if (level) edit({ ...v, step: { ...step, level } })
            },
          ),
        )
      controls.push(
        h('label', [
          t('message'),
          h('textarea', {
            ...field('message'),
            'data-action-control': 'message',
            value: step.message,
            rows: 3,
            required: true,
            placeholder: t(level ? 'noticeExample' : 'askExample'),
            onInput: (event: Event) =>
              edit({
                ...v,
                step: {
                  ...step,
                  message: (event.target as HTMLTextAreaElement).value,
                },
              }),
          }),
        ]),
        h('small', t(level ? 'notifyHint' : 'confirmHint')),
        step.message.trim() &&
          h(
            'section',
            {
              class: 'fv-action-sample',
              'data-action-sample': level ?? 'confirm',
            },
            [
              h('strong', t(level ?? 'ui.confirm')),
              h('p', step.message),
              !level &&
                h('div', [h('span', t('cancel')), h('span', t('confirm'))]),
            ],
          ),
      )
    } else if (
      v.kind === 'opaque' &&
      v.step.type === 'action.call' &&
      context.globals
    ) {
      const step = v.step
      const current = context.globals.find((a) => a.id === step.action)
      controls.push(
        targetPicker(
          'global',
          t('global') + ' · ' + t('callSettings'),
          step.action,
          [
            ['', t('chooseHost')],
            ...context.globals.map((a): [string, string] => [
              a.id,
              a.name + ' · ' + a.id,
            ]),
          ],
          (id) =>
            edit({
              ...v,
              step: makeGlobalCall(
                v.id,
                context.globals.find((a) => a.id === id),
                step,
              ),
            }),
        ),
        current && state.sharedCall
          ? state.sharedCall(current)
          : h('small', t('callSettings')),
      )
      if (current) controls.push(parameterEditor(current.id))
    } else if (v.kind === 'opaque' && isHostStep(v.step) && context.host) {
      const step = v.step
      const options = context.host.filter((item) => item.type === step.type)
      const choice = hostChoice(step, options)
      const notify = step.type === 'host.emit'
      controls.push(
        targetPicker(
          'host',
          t(notify ? 'hostEvent' : 'hostHandler'),
          hostActionId(step),
          [
            ['', t('chooseHost')],
            ...options.map((item): [string, string] => [
              item.id,
              item.name + ' · ' + item.id,
            ]),
          ],
          (id) =>
            edit({
              ...v,
              step: makeHostStep(
                v.id,
                step.type,
                options.find((item) => item.id === id),
                step,
              ),
            }),
        ),
        h('small', t(notify ? 'emitHint' : 'callHint')),
      )
      const outputs = Object.entries(choice?.outputs ?? {})
      if (outputs.length)
        controls.push(
          h(
            'small',
            t('returns') +
              ' · ' +
              outputs.map(([key, type]) => key + ' (' + type + ')').join(', '),
          ),
        )
      if (choice) controls.push(parameterEditor(choice.id))
    } else if (v.kind === 'opaque')
      controls.push(
        parameterEditor(
          v.step.type === 'connector.run' ? v.step.connector : v.id,
        ),
      )
    if (v.kind === 'condition' && 'raw' in v.test)
      controls.push(
        expression(v.test.raw, 'boolean', (raw) =>
          edit({ ...v, test: { raw } }),
        ),
      )
    if (v.kind === 'condition' && 'field' in v.test) {
      controls.push(
        dynamic(() =>
          edit({
            ...v,
            test: { raw: compile(v.test, context) ?? initial('boolean') },
          }),
        ),
      )
      const test = v.test
      const target = inputFields.find((f) => f.path === test.field)
      controls.push(
        h(VariablePicker, {
          ...field('field'),
          label: t('select'),
          locale: context.locale,
          sources: inputFields.map((f) => ({
            ...f,
            scope: 'field' as const,
          })),
          current: test.field
            ? { scope: 'field', path: test.field }
            : undefined,
          onSelect: ({ path }) =>
            edit({ ...v, test: { field: path, op: 'eq', value: '' } }),
        }),
      )
      if (target)
        controls.push(
          select(
            'comparison',
            t('compare'),
            test.op,
            operators(target.type).map((op) => [op, t(op)]),
            (op) => edit({ ...v, test: { ...test, op: op as typeof test.op } }),
          ),
          literal(target.type, test.value, (value) =>
            edit({ ...v, test: { ...test, value } }),
          ),
        )
    }
    if (!props.inline && (v.kind === 'condition' || v.kind === 'try')) {
      controls.push(
        ...row.children.map(
          ({ id, value }) =>
            value.kind === 'list' &&
            h(
              'button',
              {
                type: 'button',
                'data-action-branch': value.name,
                disabled: invalid.value,
                onClick: () => {
                  selected.value = id
                },
              },
              t(value.name) + ' →',
            ),
        ),
      )
    }
    return h(
      'div',
      {
        class: 'fv-actions-controls',
        key: node.id,
        'data-action-inspector': v.kind === 'opaque' ? v.step.type : v.kind,
      },
      controls,
    )
  }
}
