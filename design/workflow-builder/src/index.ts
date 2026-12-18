import type { WorkflowSimulationStore } from './SavedInstances'
export type { WorkflowSimulationStore } from './SavedInstances'
import { defineComponent, h, type PropType } from 'vue'
import {
  validateWorkflowDocument,
  workflowOperators,
  type ApprovalStep,
  type WorkflowCondition,
  type WorkflowDocument,
} from '@formivue/workflow'
import { Simulation } from './Simulation'
import { translate } from './labels'

export interface WorkflowField {
  path: string
  label?: string
  type?: 'number' | 'string' | 'boolean'
}
function newStep(steps: ApprovalStep[], locale?: string): ApprovalStep {
  let n = steps.length + 1
  while (steps.some((step) => step.id === 'step-' + n)) n++
  return {
    id: 'step-' + n,
    name: translate(locale)('step') + ' ' + n,
    role: 'manager',
  }
}
export function createWorkflowDocument(locale?: string): WorkflowDocument {
  return {
    version: '1.0',
    name: translate(locale)('title'),
    steps: [newStep([], locale)],
  }
}
export function validWorkflowDraft(
  doc: WorkflowDocument,
  fields: readonly WorkflowField[],
) {
  try {
    validateWorkflowDocument(doc)
  } catch {
    return false
  }
  return doc.steps.every(({ when }) => {
    if (!when) return true
    const field = fields.find((f) => f.path === when.field)
    return (
      !!field &&
      (when.operator === 'empty' ||
        typeof when.value === (field.type ?? 'string'))
    )
  })
}
export const WorkflowBuilder = defineComponent({
  props: {
    modelValue: { type: Object as PropType<WorkflowDocument>, required: true },
    fields: {
      type: Array as PropType<readonly WorkflowField[]>,
      default: () => [],
    },
    locale: String,
    simulationStore: Object as PropType<WorkflowSimulationStore>,
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => {
      const t = translate(props.locale)
      const doc = props.modelValue
      const steps = doc.steps
      const fields = props.fields.filter((f) => !f.path.includes('*'))
      const update = (patch: Partial<WorkflowDocument>) =>
        emit('update:modelValue', { ...doc, ...patch })
      const button = (label: string, onClick: () => void, disabled = false) =>
        h('button', { type: 'button', disabled, onClick }, label)
      const input = (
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
      const select = (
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
              onChange: (e: Event) =>
                set((e.target as HTMLSelectElement).value),
            },
            options.map(([id, text]) => h('option', { value: id }, text)),
          ),
        ])
      function edit(step: ApprovalStep, i: number) {
        function patch(change: Partial<ApprovalStep>) {
          const next = { ...step, ...change }
          if (!next.when) delete next.when
          update({ steps: steps.map((s) => (s === step ? next : s)) })
        }
        function move(delta: number) {
          const next = steps.slice()
          next.splice(i, 1)
          next.splice(i + delta, 0, step)
          update({ steps: next })
        }
        const when = step.when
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
        return h('li', { key: step.id }, [
          h('div', { class: 'fv-wf-row' }, [
            h('strong', String(i + 1)),
            input(t('step'), step.name, (name) => patch({ name })),
            input(t('role'), step.role, (role) => patch({ role })),
            button(t('up'), () => move(-1), i === 0),
            button(t('down'), () => move(1), i === steps.length - 1),
            button(
              t('remove'),
              () => update({ steps: steps.filter((s) => s !== step) }),
              steps.length === 1,
            ),
          ]),
          h('div', { class: 'fv-wf-row' }, [
            select(
              t('condition'),
              when?.field ?? '',
              [
                ['', t('always')],
                ...fields.map((f) => [
                  f.path,
                  f.label && f.label !== f.path
                    ? f.label + ' · ' + f.path
                    : f.path,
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
                (op) =>
                  condition(when.field, op as WorkflowCondition['operator']),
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
                          value:
                            type === 'number'
                              ? v === ''
                                ? NaN
                                : Number(v)
                              : v,
                        },
                      }),
                    type === 'number' ? 'number' : 'text',
                  )),
          ]),
        ])
      }
      const valid = validWorkflowDraft(doc, fields)
      return h('div', { class: 'fv-workflow' }, [
        input(t('name'), doc.name, (name) => update({ name })),
        h('ol', { class: 'fv-wf-steps' }, steps.map(edit)),
        button(t('add'), () =>
          update({ steps: [...steps, newStep(steps, props.locale)] }),
        ),
        valid
          ? h(Simulation, {
              document: doc,
              locale: props.locale,
              store: props.simulationStore,
            })
          : h('p', { role: 'alert' }, t('invalid')),
      ])
    }
  },
})
