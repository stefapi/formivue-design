import { automaticControls } from './automaticControls'
import type { WorkflowSimulationStore } from './SavedInstances'
export type { WorkflowSimulationStore } from './SavedInstances'
import { defineComponent, h, type PropType } from 'vue'
import {
  validateWorkflowDocument,
  toWorkflowGraph,
  type ApprovalStep,
  type WorkflowExecutor,
  type SequentialWorkflow,
  type WorkflowDocument,
} from '@formivue/workflow/document'
import type { WorkflowField, WorkflowResources } from './fields'
export type { WorkflowField, WorkflowResources } from './fields'
import { button, input, conditionControl } from './controls'
import type { GraphEditor } from './GraphEditor'
import type { Simulation } from './Simulator'
import { translate } from './labels'

function newStep(steps: ApprovalStep[], locale?: string): ApprovalStep {
  let n = steps.length + 1
  while (steps.some((step) => step.id === 'step-' + n)) n++
  return {
    id: 'step-' + n,
    name: translate(locale)('step') + ' ' + n,
    role: 'manager',
  }
}
export function createWorkflowDocument(locale?: string): SequentialWorkflow {
  return {
    version: '1.0',
    name: translate(locale)('title'),
    steps: [newStep([], locale)],
  }
}
export function validWorkflowDraft(
  doc: WorkflowDocument,
  fields: readonly WorkflowField[],
  resources?: WorkflowResources,
) {
  try {
    validateWorkflowDocument(doc)
  } catch {
    return false
  }
  if (
    doc.version === '2.0' &&
    resources &&
    doc.steps.some(
      (step) =>
        step.kind && !resources[step.kind].some((item) => item.id === step.ref),
    )
  )
    return false
  const conditions = doc.version === '2.0' ? doc.transitions : doc.steps
  return conditions.every(({ when }) => {
    if (!when) return true
    const field = fields.find((f) => f.path === when.field)
    return (
      !!field &&
      (when.operator === 'empty' ||
        typeof when.value === (field.type ?? 'string'))
    )
  })
}
export function createWorkflowBuilder({
  graph,
  simulation,
}: {
  graph?: typeof GraphEditor
  simulation?: typeof Simulation
} = {}) {
  return defineComponent({
    props: {
      modelValue: {
        type: Object as PropType<WorkflowDocument>,
        required: true,
      },
      fields: {
        type: Array as PropType<readonly WorkflowField[]>,
        default: () => [],
      },
      locale: String,
      resources: Object as PropType<WorkflowResources>,
      initialValues: Object as PropType<Record<string, unknown>>,
      execute: Function as PropType<WorkflowExecutor>,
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
            conditionControl(step.when, fields, t, patch),
          ])
        }
        const valid = validWorkflowDraft(doc, fields, props.resources)
        return h('div', { class: 'fv-workflow' }, [
          h('div', { class: 'fv-wf-row' }, [
            input(t('name'), doc.name, (name) => update({ name })),
            graph &&
              doc.version === '1.0' &&
              button(
                t('graph'),
                () => emit('update:modelValue', toWorkflowGraph(doc)),
                !valid,
              ),
          ]),
          doc.version === '2.0'
            ? graph
              ? h(graph, {
                  doc,
                  resources: props.resources,
                  fields,
                  locale: props.locale,
                  onUpdate: (next) => emit('update:modelValue', next),
                })
              : h('p', { role: 'alert' }, t('graphRequired'))
            : [
                graph &&
                  props.resources &&
                  h(
                    'div',
                    { class: 'fv-wf-row' },
                    automaticControls(
                      doc,
                      null,
                      props.resources,
                      t,
                      (next) => emit('update:modelValue', next),
                      !valid,
                    ),
                  ),
                h('ol', { class: 'fv-wf-steps' }, steps.map(edit)),
                h('div', { class: 'fv-wf-row' }, [
                  button(t('add'), () =>
                    update({
                      steps: [...steps, newStep(doc.steps, props.locale)],
                    }),
                  ),
                ]),
              ],
          valid
            ? simulation &&
              h(simulation, {
                document: doc,
                initialValues: props.initialValues,
                execute: props.execute,
                locale: props.locale,
                store: props.simulationStore,
              })
            : h(
                'p',
                { role: 'alert' },
                t(doc.version === '2.0' ? 'invalidGraph' : 'invalid'),
              ),
        ])
      }
    },
  })
}
export const WorkflowEditor = createWorkflowBuilder()
