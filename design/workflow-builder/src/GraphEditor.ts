import { automaticControls } from './automaticControls'
import { defineComponent, h, ref, watch, type PropType } from 'vue'
import {
  validateWorkflowDocument,
  type WorkflowGraph,
  type WorkflowTransition,
} from '@formivue/workflow/document'
import type { WorkflowField, WorkflowResources } from './fields'
import { translate } from './labels'
import { input, button, select, conditionControl } from './controls'
import { diagram } from './Diagram'

export const GraphEditor = defineComponent({
  props: {
    doc: { type: Object as PropType<WorkflowGraph>, required: true },
    resources: Object as PropType<WorkflowResources>,
    fields: {
      type: Array as PropType<readonly WorkflowField[]>,
      required: true,
    },
    locale: String,
  },
  emits: ['update'],
  setup(props, { emit }) {
    const source = ref<string | null>(props.doc.steps[0]?.id ?? null)
    const linking = ref(false)
    const json = ref('')
    const failed = ref(false)
    watch(
      () => props.doc,
      (doc) => {
        json.value = JSON.stringify(doc, null, 2)
        failed.value = false
        if (!doc.steps.some((step) => step.id === source.value))
          source.value = null
      },
      { immediate: true },
    )
    return () => {
      const t = translate(props.locale)
      const doc = props.doc
      const { steps, transitions } = doc
      const from = source.value
      const current = steps.find((step) => step.id === from)
      const outgoing = transitions.filter((edge) => edge.from === from)
      const update = (patch: Partial<WorkflowGraph>) =>
        emit('update', { ...doc, ...patch })
      function patchNode(patch: {
        name?: string
        role?: string
        ref?: string
      }) {
        update({
          steps: steps.map((s) =>
            s !== current
              ? s
              : s.kind
                ? { ...s, name: patch.name ?? s.name, ref: patch.ref ?? s.ref }
                : {
                    id: s.id,
                    name: patch.name ?? s.name,
                    role: patch.role ?? s.role,
                  },
          ),
        })
      }
      function connect(to: string, next = steps) {
        const edge: WorkflowTransition = {
          from,
          to,
          on: from === null ? 'submit' : current.kind ? 'success' : 'approve',
        }
        if (
          from !== null &&
          next.findIndex((s) => s.id === to) <= next.indexOf(current)
        )
          edge.limit = 1
        const fallback = transitions.findIndex(
          (e) => e.from === from && e.on === edge.on && !e.when && !e.limit,
        )
        const edges = transitions.slice()
        if (fallback >= 0) {
          // Make the new choice editable without hiding the existing fallback.
          if (props.fields.length) {
            const field = props.fields[0]
            edge.when = {
              field: field.path,
              operator: 'eq',
              value:
                field.type === 'number'
                  ? 0
                  : field.type === 'boolean'
                    ? true
                    : '',
            }
          }
          edges.splice(fallback, 0, edge)
        } else edges.push(edge)
        update({ steps: next, transitions: edges })
        linking.value = false
      }
      function add() {
        let n = steps.length + 1
        while (steps.some((s) => s.id === 'step-' + n)) n++
        const step = {
          id: 'step-' + n,
          name: t('step') + ' ' + n,
          role: 'manager',
        }
        connect(step.id, [...steps, step])
      }
      function edit(edge: WorkflowTransition, index: number) {
        function patch(change: Partial<WorkflowTransition>) {
          const next = { ...edge, ...change }
          if (!next.when) delete next.when
          if (next.limit === undefined) delete next.limit
          update({
            transitions: transitions.map((e) => (e === edge ? next : e)),
          })
        }
        function move(delta: number) {
          const next = transitions.slice()
          const a = next.indexOf(edge),
            b = next.indexOf(outgoing[index + delta])
          next[a] = next[b]
          next[b] = edge
          update({ transitions: next })
        }
        return h('fieldset', { class: 'fv-wf-link' }, [
          h(
            'legend',
            '#' +
              (transitions.indexOf(edge) + 1) +
              ' · ' +
              t(edge.on) +
              ' → ' +
              steps.find((s) => s.id === edge.to)?.name,
          ),
          h('div', { class: 'fv-wf-row' }, [
            from !== null &&
              select(
                t('event'),
                edge.on,
                (current.kind
                  ? (['success', 'failure'] as const)
                  : (['approve', 'reject', 'return'] as const)
                ).map((key) => [key, t(key)]),
                (on) => patch({ on: on as WorkflowTransition['on'] }),
              ),
            select(
              t('target'),
              edge.to,
              steps.map((s) => [s.id, s.name]),
              (to) => patch({ to }),
            ),
          ]),
          conditionControl(edge.when, props.fields, t, patch),
          from !== null &&
            input(
              t('limit'),
              String(edge.limit ?? ''),
              (value) =>
                patch({ limit: value === '' ? undefined : Number(value) }),
              'number',
            ),
          h('div', { class: 'fv-wf-row' }, [
            button(t('up'), () => move(-1), index === 0),
            button(t('down'), () => move(1), index === outgoing.length - 1),
            button(t('remove'), () =>
              update({ transitions: transitions.filter((e) => e !== edge) }),
            ),
          ]),
        ])
      }
      return h('div', { class: 'fv-wf-editor' }, [
        h('div', { class: 'fv-wf-row' }, [
          button(t('add'), add),
          ...automaticControls(
            doc,
            from,
            props.resources,
            t,
            (next, selected) => {
              update(next)
              source.value = selected
              linking.value = false
            },
          ),
          button(t(linking.value ? 'cancelLink' : 'link'), () => {
            linking.value = !linking.value
          }),
          linking.value && h('strong', t('choose')),
        ]),
        h('div', { class: 'fv-wf-graph' }, [
          diagram(
            doc,
            from,
            linking.value,
            (id) => {
              if (linking.value) connect(id)
              else source.value = id
            },
            t,
          ),
          h('div', { class: 'fv-wf-inspector' }, [
            current
              ? h('div', { class: 'fv-wf-row' }, [
                  input(
                    t(current.kind ? 'stepName' : 'step'),
                    current.name,
                    (name) => patchNode({ name }),
                  ),
                  current.kind
                    ? select(
                        t(current.kind),
                        current.ref,
                        [
                          ...(props.resources?.[current.kind] ?? []).map(
                            (item) => [item.id, item.name],
                          ),
                          ...(!props.resources?.[current.kind].some(
                            (item) => item.id === current.ref,
                          )
                            ? [[current.ref, current.ref]]
                            : []),
                        ],
                        (ref) => {
                          const items = props.resources?.[current.kind] ?? []
                          const previous = items.find(
                            (item) => item.id === current.ref,
                          )
                          const resource = items.find((item) => item.id === ref)
                          patchNode({
                            ref,
                            name:
                              current.name === previous?.name
                                ? resource?.name
                                : current.name,
                          })
                        },
                      )
                    : input(t('role'), current.role, (role) =>
                        patchNode({ role }),
                      ),
                  button(
                    t('remove'),
                    () => {
                      update({
                        steps: steps.filter((s) => s !== current),
                        transitions: transitions.filter(
                          (e) => e.from !== from && e.to !== from,
                        ),
                      })
                      source.value = null
                    },
                    steps.length === 1,
                  ),
                ])
              : h('strong', t('start')),
            h('strong', t('branches')),
            current?.kind &&
              props.resources &&
              !props.resources[current.kind].some(
                (item) => item.id === current.ref,
              ) &&
              h('p', { role: 'alert' }, t('missingResource')),
            h('p', t(current?.kind ? 'autoHelp' : 'graphHelp')),
            ...outgoing.map(edit),
          ]),
        ]),
        h('details', [
          h('summary', 'workflow.json'),
          h('textarea', {
            'aria-label': 'workflow.json',
            rows: 12,
            value: json.value,
            onInput: (event: Event) => {
              json.value = (event.target as HTMLTextAreaElement).value
            },
          }),
          button(t('applyJson'), () => {
            try {
              const next: unknown = JSON.parse(json.value)
              validateWorkflowDocument(next)
              emit('update', next)
            } catch {
              failed.value = true
            }
          }),
          failed.value && h('p', { role: 'alert' }, t('badJson')),
        ]),
      ])
    }
  },
})
