import { SavedInstances, type WorkflowSimulationStore } from './SavedInstances'
import { defineComponent, h, ref, shallowRef, watch, type PropType } from 'vue'
import {
  createWorkflow,
  type WorkflowDocument,
  type WorkflowDecision,
  type WorkflowState,
} from '@formivue/workflow'
import { translate } from './labels'

// The parent validates field paths before mounting the simulator.
function sample(doc: WorkflowDocument) {
  const values = Object.create(null)
  for (const { when } of doc.steps) {
    if (!when) continue
    const parts = when.field.split('.')
    const last = parts.pop()!
    let target = values
    for (const part of parts) {
      if (!target[part] || typeof target[part] !== 'object')
        target[part] = Object.create(null)
      target = target[part]
    }
    target[last] = when.value
  }
  return JSON.stringify(values, null, 2)
}

export const Simulation = defineComponent({
  props: {
    document: { type: Object as PropType<WorkflowDocument>, required: true },
    locale: String,
    store: Object as PropType<WorkflowSimulationStore>,
  },
  setup(props) {
    let instance: ReturnType<typeof createWorkflow>
    const state = shallowRef<WorkflowState>()
    const session = ref(0)
    let customInput = false
    const input = ref(sample(props.document)),
      comment = ref(''),
      error = ref(false)
    function reset() {
      session.value++
      state.value = undefined
      comment.value = ''
      error.value = false
    }
    watch(
      () => props.document,
      () => {
        reset()
        if (!customInput) input.value = sample(props.document)
      },
      { deep: true },
    )
    return () => {
      const t = translate(props.locale)
      const current = state.value?.current
      const route = state.value?.route
      const skipped = route
        ? props.document.steps.filter((step) => !route.includes(step.id))
        : []
      const editable = !state.value || state.value.status === 'returned'
      const button = (label: string, onClick: () => void) =>
        h('button', { type: 'button', onClick }, label)
      function submit() {
        try {
          const values = JSON.parse(input.value)
          if (!values || typeof values !== 'object' || Array.isArray(values))
            throw new Error()
          if (!state.value) instance = createWorkflow(props.document)
          state.value = instance.submit(
            state.value?.history[0]?.actor ?? 'requester',
            values,
          )
          error.value = false
        } catch {
          error.value = true
        }
      }
      function decide(action: WorkflowDecision) {
        state.value = instance.decide(
          current.id,
          action,
          { id: current.role, roles: [current.role] },
          comment.value,
        )
        comment.value = ''
      }
      return h('section', { class: 'fv-wf-simulation' }, [
        h('h3', t('test')),
        editable &&
          h('label', [
            t('input'),
            h('textarea', {
              rows: 3,
              value: input.value,
              onInput: (e: Event) => {
                customInput = true
                input.value = (e.target as HTMLTextAreaElement).value
              },
            }),
          ]),
        error.value && h('p', { role: 'alert' }, t('error')),
        state.value &&
          h('p', { role: 'status' }, [
            t(state.value.status),
            current && h('strong', ' · ' + current.name + ' · ' + current.role),
          ]),
        route &&
          h('div', [
            h('strong', t('route')),
            h(
              'p',
              props.document.steps
                .filter((step) => route.includes(step.id))
                .map((step) => step.name)
                .join(' → '),
            ),
            skipped.length > 0 &&
              h(
                'p',
                t('skipped') +
                  ' · ' +
                  skipped.map((step) => step.name).join(', '),
              ),
          ]),
        current &&
          h('label', [
            t('comment'),
            h('input', {
              value: comment.value,
              onInput: (e: Event) => {
                comment.value = (e.target as HTMLInputElement).value
              },
            }),
          ]),
        h('div', { class: 'fv-wf-row' }, [
          editable && button(t('submit'), submit),
          current &&
            (['approve', 'return', 'reject'] as const).map((action) =>
              button(t(action), () => decide(action)),
            ),
          state.value && button(t('reset'), reset),
        ]),
        state.value &&
          h(
            'ol',
            { 'aria-label': t('history') },
            state.value.history.map((event) =>
              h('li', [
                event.action === 'submit'
                  ? t('requester')
                  : props.document.steps.find(
                      (step) => step.id === event.stepId,
                    )?.name +
                    ' · ' +
                    event.actor,
                ' · ' + t(event.action),
                event.comment && ' — ' + event.comment,
              ]),
            ),
          ),
        props.store &&
          h(SavedInstances, {
            key: session.value,
            store: props.store,
            locale: props.locale,
            document: props.document,
            capture: () => ({
              snapshot: (state.value
                ? instance
                : createWorkflow(props.document)
              ).snapshot(),
              input: input.value,
              comment: comment.value,
            }),
            resume: (restored, values, note) => {
              instance = restored
              state.value =
                restored.state.status === 'draft' ? undefined : restored.state
              input.value = values
              customInput = true
              comment.value = note
              error.value = false
            },
          }),
      ])
    }
  },
})
