import {
  ReactionReplay,
  replayFields,
} from '@formivue-design/formivue-setters/reaction-editor'
import '@formivue-design/formivue-setters/reaction-editor.css'
import { ruleWriters } from '../service/reaction-writers'
import { SuggestionSourcesKey } from '../service/suggestions'
import { connectorInputPaths } from '@formivue/connectors'
import { businessButton, businessIcon } from './businessButton'
import { scalarFields } from '../service/scalar-fields'
import { getArrayFooters } from '@formivue-design/formivue-vue'
import {
  defineComponent,
  inject,
  onBeforeUnmount,
  nextTick,
  watch,
  h,
  ref,
  shallowRef,
  type Component,
  type PropType,
} from 'vue'
import { RuleWorkspace } from './RuleWorkspace'
import type { RuleField } from '@formivue-design/rule-builder'
import '@formivue-design/rule-builder/styles.css'
import type { RuleScenario, ScenarioResult } from '@formivue/rules-inspector'
import { simulationSession, replayScenarios } from '../service/rule-simulation'
import {
  RuleDebugger,
  ScenarioPanel,
  RequestMockEditor,
  readRequestMocks,
  editRequestMocks,
  type SimulationHttpAdapter,
  type RequestMockDraft,
} from '@formivue-design/rule-debugger'
import '@formivue-design/rule-debugger/styles.css'
import '../simulator.css'
import {
  validateRuleDocument,
  type RuleDocument,
  type RuleTrace,
} from '@formivue/rules'
import { transformToSchema } from '@formivue-design/formivue-transformer'
import type { TreeNode } from '@formivue-design/core'
import type { ISchema } from '@formivue/vue'
import { exampleLanguage, message } from '../../../shared/language'
import { PreviewWidget } from './PreviewWidget'

export function ruleFields(schema: ISchema): RuleField[] {
  const footers = new Map<string, NonNullable<RuleField['footer']>[]>()
  for (const { field, ...definition } of getArrayFooters(schema)) {
    const list = footers.get(field) ?? []
    list.push(definition)
    footers.set(field, list)
  }
  return scalarFields(schema).map((field) => {
    const list = footers.get(field.path)
    if (!list) return field
    const footer = list.find((entry) => !entry.footerId)
    return {
      ...field,
      ...(footer ? { footer } : {}),
      ...(list.some((entry) => entry.footerId) ? { footers: list } : {}),
    }
  })
}

export const RulesWidget = defineComponent({
  props: {
    editorPath: Function as PropType<(path: string) => string>,
    toCanvas: Function as PropType<(doc: RuleDocument) => RuleDocument>,
    scenarios: Array as PropType<RuleScenario[]>,
    modelValue: Object as PropType<RuleDocument>,
    getTree: { type: Function as PropType<() => TreeNode>, required: true },
    httpAdapters: Array as PropType<readonly SimulationHttpAdapter[]>,
    materials: Object as PropType<Record<string, Component>>,
    trusted: Boolean,
  },
  emits: {
    'update:modelValue': (doc: RuleDocument, cases: RuleScenario[]) =>
      doc.version === '1.0' && Array.isArray(cases),
  },
  setup(props, { emit }) {
    const modal = ref<HTMLDialogElement>()
    const tree = shallowRef<TreeNode>()
    const selectedRule = ref<string>()
    const fields = shallowRef<RuleField[]>([])
    const rules = shallowRef<RuleDocument>({ version: '1.0', rules: [] })
    const recordHttp = ref(false)
    const mockDraft = ref<RequestMockDraft>()
    const simulationKey = ref(0)
    const simulationRules = shallowRef<RuleDocument>()
    const sources = inject(SuggestionSourcesKey, undefined)
    const offline = shallowRef<ReturnType<typeof replayFields>>([])
    const scenarioIndex = ref(-1)
    const mode = ref<'edit' | 'json' | 'preview' | 'reactions'>('edit')
    const json = ref('')
    const error = ref('')
    const title = () => message(['Rules', 'Règles', 'Reglas'])
    const dialogTitle = () =>
      mode.value === 'preview'
        ? message(['Simulator', 'Simulateur', 'Simulador'])
        : title()
    const scenarios = shallowRef<RuleScenario[]>([])
    const results = shallowRef<ScenarioResult[]>([])
    const running = ref(false)
    const recording = ref(false)
    const replayError = ref('')
    let simulation = simulationSession()
    let controller: AbortController
    let timer: ReturnType<typeof setTimeout>
    function stop() {
      controller?.abort()
      clearTimeout(timer)
      running.value = false
    }
    onBeforeUnmount(stop)
    function replay(delay = 0) {
      stop()
      results.value = []
      replayError.value = ''
      if (!scenarios.value.length) return
      running.value = true
      controller = new AbortController()
      const { signal } = controller
      const canvas = tree.value ?? props.getTree()
      const cases = scenarios.value
      const source =
        mode.value === 'json' ? json.value : JSON.stringify(rules.value)
      timer = setTimeout(async () => {
        try {
          const doc: unknown = JSON.parse(source)
          validateRuleDocument(doc)
          const next = await replayScenarios(
            cases,
            {
              tree: canvas,
              rules: props.toCanvas?.(doc) ?? doc,
              trusted: props.trusted,
              httpAdapters: props.httpAdapters,
              materials: props.materials,
            },
            signal,
          )
          if (!signal.aborted) results.value = next
        } catch (e) {
          if (!signal.aborted) replayError.value = String(e)
        } finally {
          if (!signal.aborted) running.value = false
        }
      }, delay)
    }
    function restore() {
      rules.value = props.modelValue ?? { version: '1.0', rules: [] }
      scenarios.value = props.scenarios ?? []
      mode.value = 'edit'
      replay()
    }
    watch([() => props.modelValue, () => props.scenarios], () => {
      if (!tree.value) restore()
    })
    let applied = false
    function open() {
      applied = false
      selectedRule.value = undefined
      recordHttp.value = false
      mockDraft.value = undefined
      tree.value = props.getTree()
      offline.value = replayFields(
        tree.value,
        sources?.()?.connectors.map((c) => ({
          id: c.id,
          output: c.output,
          inputs: connectorInputPaths(c),
        })),
      )
      fields.value = ruleFields(transformToSchema(tree.value).schema).map(
        (field) => ({
          ...field,
          path: props.editorPath?.(field.path) ?? field.path,
          ...(field.footers && props.editorPath
            ? {
                footers: field.footers.map((f) =>
                  f.groupBy
                    ? { ...f, groupBy: props.editorPath!(f.groupBy) }
                    : f,
                ),
              }
            : {}),
          ...(field.footer?.groupBy && props.editorPath
            ? {
                footer: {
                  ...field.footer,
                  groupBy: props.editorPath(field.footer.groupBy),
                },
              }
            : {}),
        }),
      )
      restore()
      error.value = ''
      modal.value.showModal()
    }
    function change(
      next: typeof mode.value | 'apply',
      scenario?: RuleScenario,
    ) {
      try {
        if (mode.value === 'json') {
          const input: unknown = JSON.parse(json.value)
          validateRuleDocument(input)
          rules.value = input
        }
        if (next === 'json') json.value = JSON.stringify(rules.value, null, 2)
        validateRuleDocument(rules.value)
        if (next === 'reactions') {
          stop()
          scenarioIndex.value = -1
          simulationRules.value = props.toCanvas?.(rules.value) ?? rules.value
        }
        if (next === 'preview') {
          if (scenario)
            mockDraft.value = editRequestMocks(scenario.requestMocks)
          simulation = simulationSession(
            scenario?.input,
            readRequestMocks(mockDraft.value),
            props.httpAdapters,
            props.trusted && recordHttp.value && !scenario && !mockDraft.value,
          )
          simulationKey.value++
          simulationRules.value = props.toCanvas?.(rules.value) ?? rules.value
        }
        if (next === 'apply') {
          replay()
          applied = true
          emit('update:modelValue', rules.value, scenarios.value)
          modal.value.close()
        } else mode.value = next
        error.value = ''
      } catch (e) {
        error.value = String(e)
      }
    }
    function jumpTo(selector: string) {
      const target = modal.value?.querySelector<HTMLElement>(selector)
      if (!target) return
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      if (selector === '.fv-simulation' && modal.value)
        modal.value.scrollTop = 0
      else target.scrollIntoView?.({ block: 'start' })
    }
    function simulationNav() {
      const passed = results.value.filter((result) => result.passed).length
      const label = message(['Scenarios', 'Scénarios', 'Escenarios'])
      const status = running.value
        ? '…'
        : results.value.length
          ? passed + '/' + results.value.length
          : scenarios.value.length
      return h(
        'nav',
        { class: 'simulation-nav', 'aria-label': dialogTitle() },
        [
          button(message(['Form', 'Formulaire', 'Formulario']), () =>
            jumpTo('.fv-simulation'),
          ),
          button(message(['Evaluations', 'Évaluations', 'Evaluaciones']), () =>
            jumpTo('.fv-rule-debugger > .fv-trace'),
          ),
          h(
            'button',
            { type: 'button', onClick: () => jumpTo('.fv-scenarios') },
            [
              label,
              h(
                'span',
                { 'data-failed': passed < results.value.length },
                String(status),
              ),
            ],
          ),
        ],
      )
    }
    function download() {
      try {
        const input: unknown = JSON.parse(json.value)
        validateRuleDocument(input)
        const link = document.createElement('a')
        link.href = URL.createObjectURL(
          new Blob([json.value], { type: 'application/json' }),
        )
        link.download = 'rules.json'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 1000)
        error.value = ''
      } catch (e) {
        error.value = String(e)
      }
    }
    const button = (label: string, onClick: () => void, active = false) =>
      h(
        'button',
        {
          type: 'button',
          class:
            'rounded border border-input px-2 py-1 text-xs disabled:opacity-50',
          disabled: active,
          onClick,
        },
        label,
      )
    return () =>
      h('div', { class: 'flex flex-wrap items-center gap-1' }, [
        businessButton(
          'rules',
          title(),
          open,
          props.modelValue?.rules.length ?? 0,
        ),
        businessButton(
          'simulate',
          message(['Simulator', 'Simulateur', 'Simulador']),
          () => {
            open()
            change('preview')
          },
        ),
        !tree.value &&
        (running.value || results.value.length || replayError.value)
          ? h(
              'span',
              { 'aria-live': 'polite', class: 'text-xs' },
              running.value
                ? '…'
                : replayError.value ||
                    '✓ ' +
                      results.value.filter((r) => r.passed).length +
                      '/' +
                      results.value.length,
            )
          : null,
        h(
          'dialog',
          {
            ref: modal,
            'aria-label': dialogTitle(),
            class: 'business-dialog rules-dialog',
            'data-mode': mode.value,
            onClose: () => {
              tree.value = undefined
              simulation = simulationSession()
              if (!applied) restore()
            },
          },
          [
            h('header', { class: 'business-heading' }, [
              h('h2', [
                businessIcon(mode.value === 'preview' ? 'simulate' : 'rules'),
                dialogTitle(),
              ]),
              h('div', { class: 'rule-modes', 'data-mode': mode.value }, [
                button(
                  message(['Edit', 'Modifier', 'Editar']),
                  () => change('edit'),
                  recording.value || mode.value === 'edit',
                ),
                button(
                  'rules.json',
                  () => change('json'),
                  recording.value || mode.value === 'json',
                ),
                offline.value.length > 0 &&
                  button(
                    message(['Reactions', 'Réactions', 'Reacciones']),
                    () => change('reactions'),
                    recording.value || mode.value === 'reactions',
                  ),
                button(
                  message(['Test', 'Tester', 'Probar']),
                  () => change('preview'),
                  mode.value === 'preview',
                ),
              ]),
              button(message(['Cancel', 'Annuler', 'Cancelar']), () =>
                modal.value.close(),
              ),
              button(
                message(['Apply', 'Appliquer', 'Aplicar']),
                () => change('apply'),
                recording.value,
              ),
            ]),
            mode.value === 'reactions'
              ? h('section', [
                  scenarios.value.length > 0 &&
                    h(
                      'select',
                      {
                        'aria-label': message([
                          'Scenario',
                          'Scénario',
                          'Escenario',
                        ]),
                        value: scenarioIndex.value,
                        onChange: (e: Event) =>
                          (scenarioIndex.value = Number(
                            (e.target as HTMLSelectElement).value,
                          )),
                      },
                      [
                        h(
                          'option',
                          { value: -1 },
                          message([
                            'Test data',
                            'Données de test',
                            'Datos de prueba',
                          ]),
                        ),
                        ...scenarios.value.map((scenario, i) =>
                          h('option', { value: i }, scenario.name),
                        ),
                      ],
                    ),
                  h(ReactionReplay, {
                    key: scenarioIndex.value,
                    locale: exampleLanguage.value,
                    fields: offline.value,
                    writers: ruleWriters(simulationRules.value),
                    initial: scenarios.value[scenarioIndex.value]?.input,
                  }),
                ])
              : mode.value === 'preview'
                ? simulationNav()
                : h(
                    'p',
                    { class: 'my-3 text-xs' },
                    message([
                      'Apply to update the preview and save rules with the project. Test uses a separate form.',
                      'Appliquez les règles pour actualiser l’aperçu et les enregistrer dans le projet. Le test utilise un formulaire séparé.',
                      'Aplica las reglas para actualizar la vista previa y guardarlas en el proyecto. La prueba usa otro formulario.',
                    ]),
                  ),
            tree.value &&
              mode.value === 'edit' &&
              props.trusted &&
              !mockDraft.value &&
              h('label', [
                h('input', {
                  type: 'checkbox',
                  checked: recordHttp.value,
                  'aria-label': message([
                    'Record HTTP requests',
                    'Enregistrer les requêtes HTTP',
                    'Grabar solicitudes HTTP',
                  ]),
                  onChange: (event: Event) => {
                    recordHttp.value = (
                      event.target as HTMLInputElement
                    ).checked
                  },
                }),
                message([
                  'Record HTTP requests during Test. Real requests will be sent. Review URLs and responses for sensitive data before saving.',
                  'Enregistrer les requêtes HTTP pendant le test. Des requêtes réelles seront envoyées. Retirez les données sensibles des URL et des réponses avant l’enregistrement.',
                  'Grabar solicitudes HTTP durante la prueba. Se enviarán solicitudes reales. Elimina los datos sensibles de las URL y respuestas antes de guardar.',
                ]),
              ]),
            tree.value &&
              mode.value === 'preview' &&
              simulation.httpStats &&
              h(
                'p',
                { role: 'status' },
                [
                  message([
                    'HTTP recording',
                    'Enregistrement HTTP',
                    'Grabación HTTP',
                  ]),
                  message(['Routes', 'Routes', 'Rutas']) +
                    ' ' +
                    simulation.httpStats.routes,
                  simulation.httpStats.pending +
                    ' ' +
                    message(['pending', 'en attente', 'pendientes']),
                  message(['Responses', 'Réponses', 'Respuestas']) +
                    ' ' +
                    simulation.httpStats.responses,
                  simulation.httpStats.skipped +
                    ' ' +
                    message(['skipped', 'ignorées', 'omitidas']),
                ].join(' · '),
              ),
            tree.value &&
              mode.value === 'edit' &&
              props.trusted &&
              h(RequestMockEditor, {
                locale: exampleLanguage.value,
                modelValue: mockDraft.value,
                'onUpdate:modelValue': (rows: RequestMockDraft) => {
                  recordHttp.value = false
                  mockDraft.value = rows
                },
              }),
            tree.value &&
              mode.value === 'preview' &&
              mockDraft.value &&
              h(
                'strong',
                message([
                  'Simulated responses',
                  'Réponses simulées',
                  'Respuestas simuladas',
                ]) +
                  ' (' +
                  mockDraft.value.length +
                  ')',
              ),
            error.value && h('p', { role: 'alert' }, error.value),
            replayError.value && h('p', { role: 'alert' }, replayError.value),
            tree.value &&
              mode.value === 'edit' &&
              h(RuleWorkspace, {
                fields: fields.value,
                modelValue: rules.value,
                selected: selectedRule.value,
                onSelect: (id: string | undefined) => {
                  selectedRule.value = id
                },
                'onUpdate:modelValue': (doc: RuleDocument) => {
                  rules.value = doc
                  replay(300)
                },
              }),
            tree.value &&
              mode.value === 'preview' &&
              h(
                RuleDebugger,
                {
                  locale: exampleLanguage.value,
                  recording: recording.value,
                  key: simulationKey.value,
                  traceTools: true,
                },
                {
                  default: ({
                    onTrace,
                  }: {
                    onTrace: (trace: RuleTrace) => void
                  }) => [
                    h('header', { class: 'simulation-heading' }, [
                      h(
                        'h3',
                        message([
                          'Test form',
                          'Formulaire de test',
                          'Formulario de prueba',
                        ]),
                      ),
                      recording.value &&
                        h(
                          'button',
                          {
                            type: 'button',
                            onClick: () => jumpTo('.fv-scenarios'),
                          },
                          message([
                            'Recording · View controls',
                            'Enregistrement · Voir les commandes',
                            'Grabando · Ver controles',
                          ]),
                        ),
                    ]),
                    h(PreviewWidget, {
                      studioPreview: true,
                      tree: tree.value,
                      trusted: props.trusted,
                      materials: props.materials,
                      rules: simulationRules.value,
                      trace: onTrace,
                      simulation,
                    }),
                  ],
                },
              ),
            tree.value &&
              (mode.value === 'preview' || scenarios.value.length > 0) &&
              h(ScenarioPanel, {
                locale: exampleLanguage.value,
                scenarios: scenarios.value,
                results: results.value,
                running: running.value,
                waitForRequests:
                  mode.value === 'preview'
                    ? simulation.waitForRequests
                    : undefined,
                recordedMocks:
                  mode.value === 'preview' && simulation.httpStats
                    ? simulation.recordedMocks
                    : undefined,
                pendingCaptures:
                  mode.value === 'preview' ? simulation.httpStats?.pending : 0,
                pause: mode.value === 'preview' ? simulation.pause : undefined,
                onStop: stop,
                listen:
                  mode.value === 'preview' ? simulation.listen : undefined,
                onRecording: (value: boolean) => {
                  recording.value = value
                  if (value) nextTick(() => jumpTo('.fv-simulation'))
                },
                capture:
                  mode.value === 'preview' ? simulation.capture : undefined,
                onChange: (next: RuleScenario[]) => {
                  scenarios.value = next
                  replay()
                },
                onReplay: () => replay(),
                onSimulate: (scenario: RuleScenario) => {
                  change('preview', scenario)
                  if (!error.value) nextTick(() => jumpTo('.fv-simulation'))
                },
              }),
            tree.value &&
              mode.value === 'json' &&
              h('div', { class: 'rules-source' }, [
                h('div', { class: 'mb-2 flex flex-wrap items-center gap-2' }, [
                  button(
                    message(['Download', 'Télécharger', 'Descargar']),
                    download,
                  ),
                  h('input', {
                    type: 'file',
                    accept: 'application/json,.json',
                    'aria-label': message([
                      'Load JSON',
                      'Charger du JSON',
                      'Cargar JSON',
                    ]),
                    onChange: async (e: Event) => {
                      const el = e.target as HTMLInputElement
                      const file = el.files?.[0]
                      if (!file) return
                      try {
                        json.value = await file.text()
                        replay()
                        error.value = ''
                      } catch (e) {
                        error.value = String(e)
                      }
                      el.value = ''
                    },
                  }),
                ]),
                h('textarea', {
                  'aria-label': 'rules.json',
                  class: 'w-full rounded border p-3 font-mono text-sm',
                  rows: 18,
                  value: json.value,
                  onInput: (e: Event) => {
                    json.value = (e.target as HTMLTextAreaElement).value
                    replay(300)
                  },
                }),
              ]),
          ],
        ),
      ])
  },
})
