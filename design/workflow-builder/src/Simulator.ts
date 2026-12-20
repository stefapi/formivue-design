import { SavedInstances, type WorkflowSimulationStore } from './SavedInstances'
import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
  type PropType,
} from 'vue'
import {
  createWorkflow,
  registerWorkflowActions,
  type WorkflowActionBinding,
  type WorkflowDocument,
  type WorkflowExecutor,
  type WorkflowDecision,
  type WorkflowState,
} from '@formivue/workflow'
import { translate } from './labels'

// The parent validates field paths before mounting the simulator.
function sample(doc: WorkflowDocument) {
  const values = Object.create(null)
  for (const { when } of doc.version === '2.0' ? doc.transitions : doc.steps) {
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
    restoreValues: Function as PropType<
      (values: Record<string, unknown>) => void
    >,
    initialValues: Object as PropType<Record<string, unknown>>,
    execute: Function as PropType<WorkflowExecutor>,
    readValues: Function as PropType<() => object | Promise<object>>,
    store: Object as PropType<WorkflowSimulationStore>,
  },
  emits: ['snapshot', 'publication', 'actions'],
  setup(props, { emit }) {
    let instance: ReturnType<typeof createWorkflow>
    const state = shallowRef<WorkflowState>()
    // Keep host-only data separate from the localized display and history.
    watch(
      state,
      () => emit('publication', state.value ? instance.publication : undefined),
      { flush: 'sync', immediate: true },
    )
    // Publish a localized view without exposing submitted values or mutable state.
    watch(
      [state, () => props.locale],
      () => {
        const t = translate(props.locale)
        const status = state.value?.status ?? 'draft'
        const events = (state.value?.history ?? []).map((event) => {
          const step = props.document.steps.find(
            (item) => item.id === event.stepId,
          )
          return {
            title: [step?.name, t(event.action)].filter(Boolean).join(' · '),
            description: [
              event.action === 'submit' ? t('requester') : event.actor,
              event.comment,
            ]
              .filter(Boolean)
              .join(' — '),
            status: (
              {
                submit: 'info',
                approve: 'success',
                reject: 'rejected',
                return: 'warning',
                success: 'success',
                failure: 'error',
              } as const
            )[event.action],
          }
        })
        emit('snapshot', {
          title: t(status),
          status: (
            {
              draft: 'info',
              automatic: 'pending',
              pending: 'pending',
              approved: 'success',
              returned: 'warning',
              rejected: 'rejected',
              failed: 'error',
            } as const
          )[status],
          events,
        })
      },
      { immediate: true },
    )
    const session = ref(0)
    const saves = ref<{ autosave(): void }>()
    const busy = ref(false)
    let controller: AbortController
    onBeforeUnmount(() => {
      session.value++
      controller?.abort()
      emit('publication', undefined)
      emit('actions', undefined)
    })
    const initialInput = () =>
      props.initialValues
        ? JSON.stringify(props.initialValues, null, 2)
        : sample(props.document)
    let customInput = false
    const input = ref(initialInput()),
      comment = ref(''),
      error = ref(false)
    function reset() {
      controller?.abort()
      session.value++
      busy.value = false
      instance = undefined
      state.value = undefined
      comment.value = ''
      error.value = false
    }
    watch(
      () => props.document,
      () => {
        reset()
        if (!customInput) input.value = initialInput()
      },
      { deep: true },
    )
    async function runSteps(signal?: AbortSignal) {
      if (!state.value?.current?.kind || !props.execute) return
      const revision = session.value
      const active = (controller = new AbortController())
      const abort = () => active.abort()
      if (signal?.aborted) abort()
      else signal?.addEventListener('abort', abort, { once: true })
      error.value = false
      busy.value = true
      try {
        await instance.runAutomatic(JSON.parse(input.value), props.execute, {
          signal: controller.signal,
          onStep(next, values) {
            state.value = next
            input.value = JSON.stringify(values, null, 2)
            saves.value?.autosave()
          },
        })
      } catch {
        if (revision === session.value && !signal?.aborted) error.value = true
        if (signal) throw new Error('Automatic step interrupted')
      } finally {
        signal?.removeEventListener('abort', abort)
        if (revision === session.value && !signal) busy.value = false
      }
    }
    // Both the simulator controls and form buttons operate on this exact instance.
    // These identities belong to the simulation only. Production hosts supply authenticated actors.
    const bind: WorkflowActionBinding = (registry) =>
      registerWorkflowActions(registry, {
        instance: () => (instance ??= createWorkflow(props.document)),
        isBusy: () => busy.value,
        busy: (value) => {
          busy.value = value
        },
        actor: () => {
          const role = state.value?.current?.role
          return role
            ? { id: role, roles: [role] }
            : { id: state.value?.history[0]?.actor ?? 'requester', roles: [] }
        },
        readValues: async () =>
          props.readValues ? props.readValues() : JSON.parse(input.value),
        refresh: () => {
          state.value =
            instance.state.status === 'draft' ? undefined : instance.state
        },
        changed: async (next, ctx, values) => {
          if (values) input.value = JSON.stringify(values, null, 2)
          comment.value = ''
          error.value = false
          state.value = next
          if (next.history.length > 1) saves.value?.autosave()
          if (next.status === 'automatic') {
            if (!props.execute) throw new Error('Missing workflow executor')
            await runSteps(ctx.signal)
          }
        },
      })
    onMounted(() => emit('actions', bind))
    return () => {
      const t = translate(props.locale)
      const current = state.value?.current
      const route = state.value?.route
      const skipped =
        route && props.document.version === '1.0'
          ? props.document.steps.filter((step) => !route.includes(step.id))
          : []
      const editable = !state.value || state.value.status === 'returned'
      const button = (label: string, onClick: () => void, decision?: string) =>
        h(
          'button',
          {
            type: 'button',
            disabled: busy.value,
            onClick,
            'data-decision': decision,
          },
          label,
        )
      async function submit() {
        if (busy.value) return
        const revision = session.value
        busy.value = true
        try {
          const source = props.readValues
            ? JSON.stringify(await props.readValues(), null, 2)
            : input.value
          if (revision !== session.value) return
          const values = JSON.parse(source)
          if (!values || typeof values !== 'object' || Array.isArray(values))
            throw new Error()
          const resubmitting = state.value?.status === 'returned'
          if (!state.value) instance = createWorkflow(props.document)
          state.value = instance.submit(
            state.value?.history[0]?.actor ?? 'requester',
            values,
          )
          input.value = source
          error.value = false
          if (resubmitting) saves.value?.autosave()
          if (state.value.status === 'automatic') await runSteps()
        } catch {
          if (revision === session.value) error.value = true
        } finally {
          if (revision === session.value) busy.value = false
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
        saves.value?.autosave()
        void runSteps()
      }
      return h('section', { class: 'fv-wf-simulation' }, [
        h('h3', props.readValues ? props.document.name : t('test')),
        (props.readValues ||
          state.value?.history.some((event) => event.matches)) &&
          state.value &&
          h('details', [
            h('summary', t('submitted')),
            h(
              'pre',
              { style: { overflow: 'auto', maxHeight: '14rem' } },
              input.value,
            ),
          ]),
        !props.readValues &&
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
        error.value &&
          h(
            'p',
            { role: 'alert' },
            t(props.readValues ? 'invalidForm' : 'error'),
          ),
        state.value &&
          h('p', { role: 'status', 'data-status': state.value.status }, [
            t(state.value.status),
            current &&
              h(
                'strong',
                ' · ' +
                  current.name +
                  ' · ' +
                  (current.kind ? t(current.kind) : current.role),
              ),
          ]),
        route &&
          h('div', { class: 'fv-wf-route' }, [
            h('strong', t('route')),
            h(
              'p',
              route
                .map(
                  (id) =>
                    props.document.steps.find((step) => step.id === id).name,
                )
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
          !current.kind &&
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
          editable &&
            h(
              'button',
              { type: 'button', disabled: busy.value, onClick: submit },
              t(
                !props.readValues
                  ? 'submit'
                  : state.value
                    ? 'resubmit'
                    : 'launch',
              ),
            ),
          current?.kind &&
            !busy.value &&
            (props.execute
              ? button(
                  t(state.value.status === 'failed' ? 'retry' : 'continueStep'),
                  () => runSteps(),
                )
              : h('p', { role: 'alert' }, t('missingResource'))),
          current &&
            !current.kind &&
            (['approve', 'return', 'reject'] as const).map((action) =>
              button(t(action), () => decide(action), action),
            ),
          state.value && button(t('reset'), reset),
        ]),
        state.value &&
          h(
            'ol',
            { 'aria-label': t('history') },
            state.value.history.map((event) =>
              h('li', { 'data-event': event.action }, [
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
          (!props.readValues || props.restoreValues || state.value) &&
          h('fieldset', { disabled: busy.value }, [
            h(SavedInstances, {
              key: session.value,
              ref: saves,
              store: props.store,
              resumeOnly: !!props.readValues && !state.value,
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
                if (props.restoreValues) {
                  const input = JSON.parse(values)
                  if (
                    !input ||
                    typeof input !== 'object' ||
                    Array.isArray(input)
                  )
                    throw new Error('Invalid saved form values')
                  props.restoreValues(input)
                }
                instance = restored
                state.value =
                  restored.state.status === 'draft' ? undefined : restored.state
                input.value = values
                customInput = true
                comment.value = note
                error.value = false
              },
            }),
          ]),
      ])
    }
  },
})
