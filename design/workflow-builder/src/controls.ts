import { h } from 'vue'
import {
  workflowOperators,
  type WorkflowCondition,
} from '@formivue/workflow/document'
import type { WorkflowField } from './fields'
import type { translate } from './labels'
export const button = (label: string, onClick: () => void, disabled = false) =>
  h('button', { type: 'button', disabled, onClick }, label)
export const input = (
  label: string,
  value: string,
  set: (next: string) => void,
  type = 'text',
) =>
  h('label', [
    label,
    h('input', {
      type,
      value,
      step: type === 'number' ? 'any' : undefined,
      onInput: (e: Event) => set((e.target as HTMLInputElement).value),
    }),
  ])
export const select = (
  label: string,
  value: string,
  options: string[][],
  set: (next: string) => void,
) =>
  h('label', [
    label,
    h(
      'select',
      {
        value,
        onChange: (e: Event) => set((e.target as HTMLSelectElement).value),
      },
      options.map(([id, text]) => h('option', { value: id }, text)),
    ),
  ])

export function conditionControl(
  when: WorkflowCondition | undefined,
  fields: readonly WorkflowField[],
  t: ReturnType<typeof translate>,
  patch: (change: { when?: WorkflowCondition }) => void,
) {
  const field = fields.find((f) => f.path === when?.field)
  const type = field?.type ?? 'string'
  function condition(
    path: string,
    operator: WorkflowCondition['operator'] = 'eq',
  ) {
    const kind = fields.find((f) => f.path === path)?.type
    patch({
      when: path
        ? {
            field: path,
            operator,
            value:
              operator === 'empty'
                ? null
                : kind === 'number'
                  ? 0
                  : kind === 'boolean'
                    ? true
                    : '',
          }
        : undefined,
    })
  }
  const allowed = workflowOperators.filter(
    (op) =>
      ['eq', 'neq', 'empty'].includes(op) ||
      (type === 'number'
        ? op !== 'contains'
        : type === 'string' && op === 'contains'),
  )
  return h('div', { class: 'fv-wf-row' }, [
    select(
      t('condition'),
      when?.field ?? '',
      [
        ['', t('always')],
        ...fields.map((f) => [
          f.path,
          f.label && f.label !== f.path ? f.label + ' · ' + f.path : f.path,
        ]),
        ...(!field && when ? [[when.field, when.field]] : []),
      ],
      (path) => condition(path),
    ),
    when &&
      select(
        t('operator'),
        when.operator,
        allowed.map((op) => [op, t(op)]),
        (op) => condition(when.field, op as WorkflowCondition['operator']),
      ),
    when &&
      when.operator !== 'empty' &&
      (type === 'boolean'
        ? select(
            t('value'),
            String(when.value),
            [
              ['true', t('yes')],
              ['false', t('no')],
            ],
            (v) => patch({ when: { ...when, value: v === 'true' } }),
          )
        : input(
            t('value'),
            String(when.value),
            (v) =>
              patch({
                when: {
                  ...when,
                  value: type === 'number' ? (v === '' ? NaN : Number(v)) : v,
                },
              }),
            type === 'number' ? 'number' : 'text',
          )),
  ])
}
