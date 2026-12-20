import { stepTools, type StepEdit } from './stepTools'
import { h, type VNode } from 'vue'
import type { ActionDocument, ActionEvent, ActionStep } from '@formivue/actions'
import { actionLabels as labels } from './labels'
import { commands, identify, type RuleChoice } from './model'
import type { ISettingFormProps } from '../../types'
import { stepTitles } from './titles'

const events = {
  click: labels.click,
  blur: ['On loss of focus', 'À la perte du focus', 'Al perder el foco'],
  change: ['On change', 'À la modification', 'Al cambiar'],
  select: ['On selection', 'À la sélection', 'Al seleccionar'],
  submit: ['On submit', 'À la soumission', 'Al enviar'],
  reset: ['On reset', 'À la réinitialisation', 'Al restablecer'],
} satisfies Record<ActionEvent, readonly string[]>

function name(id: string, choices?: readonly RuleChoice[] | null) {
  const label = choices?.find((item) => item?.id === id)?.name
  return typeof label === 'string' && label ? label : id
}

// Never expose request inputs, field values or free-form messages in the panel.
function detail(
  step: ActionStep,
  settings: ISettingFormProps | null,
  globals: readonly RuleChoice[],
) {
  if ('action' in step) return name(step.action, globals)
  if ('rule' in step) return name(step.rule, settings?.actionRules)
  if ('connector' in step)
    return name(step.connector, settings?.actionConnectors)
  if ('step' in step)
    return step.type === 'flow.goTo'
      ? step.step
      : name(step.step, settings?.actionWorkflow)
  if ('field' in step)
    return step.type === 'reaction.run'
      ? step.field + ' · ' + step.reaction
      : step.field
  if ('handler' in step) return step.handler
  if ('event' in step) return step.event
  if (step.type === 'condition' && step.when.kind === 'binary') {
    const { left, right, op } = step.when
    const symbols = { gte: '≥', gt: '>', lte: '≤', lt: '<', eq: '=', neq: '≠' }
    if (
      left.kind === 'ref' &&
      left.scope === 'field' &&
      right.kind === 'literal' &&
      typeof right.value === 'number' &&
      op in symbols
    )
      return (
        left.path +
        ' ' +
        symbols[op as keyof typeof symbols] +
        ' ' +
        right.value
      )
  }
}

export function overview(
  doc: ActionDocument,
  language: number,
  settings: ISettingFormProps | null,
  globals: readonly RuleChoice[],
  onEdit?: (edit: StepEdit) => void,
) {
  function list(steps: ActionStep[], depth = 0, editable = false): VNode {
    return h(
      'ol',
      { class: 'grid min-w-0 gap-2' },
      steps.map((step, index) => {
        const command = identify(step)
        const title = (command ? commands[command] : stepTitles[step.type])[
          language
        ]
        const target = detail(step, settings, globals)
        const branches: VNode[] = []
        function branch(
          key: 'then' | 'else' | 'steps' | 'catch' | 'finally',
          children?: ActionStep[],
        ) {
          if (children?.length || (editable && onEdit))
            branches.push(
              h('div', { class: 'mt-1 border-s-2 ps-2' }, [
                editable && onEdit
                  ? h(
                      'button',
                      {
                        type: 'button',
                        'data-open-branch': key,
                        'aria-label': labels[key][language] + ' · ' + step.id,
                        class: 'font-medium text-primary',
                        onClick: () =>
                          onEdit({
                            operation: 'edit',
                            index,
                            branch: { owner: step.id, name: key },
                          }),
                      },
                      labels[key][language] +
                        ' · ' +
                        (children?.length ?? 0) +
                        ' →',
                    )
                  : h(
                      'strong',
                      { class: 'text-muted-foreground' },
                      labels[key][language],
                    ),
                children?.length ? list(children, depth + 1, editable) : null,
              ]),
            )
        }
        if (step.type === 'condition') {
          branch('then', step.then)
          branch('else', step.else)
        } else if ('steps' in step) {
          branch('steps', step.steps)
          if (step.type === 'try') {
            branch('catch', step.catch)
            branch('finally', step.finally)
          }
        }
        const content = [
          h('span', { class: 'font-medium' }, title),
          target && h('span', { class: 'block text-muted-foreground' }, target),
        ]
        return h(
          'li',
          {
            key: step.id,
            'data-action-step': step.id,
            class: 'flex flex-wrap min-w-0 items-start gap-2',
          },
          [
            h(
              'span',
              {
                'aria-hidden': 'true',
                class:
                  'rounded-md bg-primary/10 px-1.5 font-semibold text-primary',
              },
              index + 1,
            ),
            branches.length
              ? h('details', { open: depth === 0, class: 'min-w-0 flex-1' }, [
                  h('summary', { class: 'cursor-pointer' }, content),
                  ...branches,
                ])
              : h('div', { class: 'min-w-0 flex-1' }, content),
            depth === 0 &&
              editable &&
              onEdit &&
              stepTools(index, steps.length, language, onEdit),
          ],
        )
      }),
    )
  }
  return h(
    'div',
    {
      'data-action-overview': '',
      class: 'grid min-w-0 gap-2 text-xs break-words',
    },
    (Object.keys(doc.events) as ActionEvent[]).map((event) => {
      const steps = doc.events[event]!
      return h(
        'section',
        {
          key: event,
          'data-action-event': event,
          class: 'grid min-w-0 gap-2 rounded-lg border p-3',
        },
        [
          h(
            'div',
            { class: 'flex items-center justify-between font-semibold' },
            [
              events[event][language],
              h('span', { class: 'rounded-full bg-muted px-2' }, steps.length),
            ],
          ),
          list(steps, 0, event === 'click'),
        ],
      )
    }),
  )
}
