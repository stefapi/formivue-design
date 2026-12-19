import {
  RequestExpectationEditor,
  readRequestExpectations,
  type RequestExpectationDraft,
  requestReport,
} from './RequestExpectationEditor'
import {
  RequestMockEditor,
  editRequestMocks,
  readRequestMocks,
  type RequestMockDraft,
} from './RequestMockEditor'
import { defineComponent, h, ref, onBeforeUnmount, type PropType } from 'vue'
import {
  validateRuleScenarios,
  awaitScenarioRequests,
  type RequestWaiter,
  MAX_SCENARIO_DELAY_MS,
  type RuleScenario,
  type ScenarioStep,
  type ScenarioInteraction,
  type ScenarioResult,
} from '@formivue/rules-inspector'

const DEFAULT_REQUEST_TIMEOUT = 5000
const labels = {
  simulate: [
    'Try with these responses',
    'Tester avec ces réponses',
    'Probar estas respuestas',
  ],
  mocks: ['Simulated responses', 'Réponses simulées', 'Respuestas simuladas'],
  settled: [
    'Results updated',
    'Résultats actualisés',
    'Resultados actualizados',
  ],
  requests: [
    'Wait for requests',
    'Attendre les requêtes',
    'Esperar solicitudes',
  ],
  waiting: [
    'Waiting for requests…',
    'Attente des requêtes…',
    'Esperando solicitudes…',
  ],
  timeout: ['Request timeout (ms)', 'Délai maximal (ms)', 'Tiempo máximo (ms)'],
  changed: [
    'The form changed while waiting. Try again.',
    'Le formulaire a changé pendant l’attente. Réessayez.',
    'El formulario cambió durante la espera. Inténtalo de nuevo.',
  ],
  focus: ['Focus', 'Prise de focus', 'Enfocar'],
  blur: ['Blur', 'Perte de focus', 'Quitar foco'],
  pause: ['Mark pause', 'Marquer une pause', 'Marcar pausa'],
  wait: ['Pause', 'Pause', 'Pausa'],
  delay: [
    'Delay before step (ms)',
    'Délai avant l’étape (ms)',
    'Espera antes del paso (ms)',
  ],
  stop: ['Stop replay', 'Arrêter le rejeu', 'Detener reproducción'],
  start: ['Record sequence', 'Enregistrer une séquence', 'Grabar secuencia'],
  finish: ['Stop recording', 'Terminer l’enregistrement', 'Detener grabación'],
  step: ['Step', 'Étape', 'Paso'],
  initial: ['Initial state', 'État initial', 'Estado inicial'],
  interaction: ['Interaction', 'Interaction', 'Interacción'],
  drop: ['Remove step', 'Supprimer l’étape', 'Eliminar paso'],
  skipped: ['Not executed', 'Non exécutée', 'Sin ejecutar'],
  recording: ['Recording', 'Enregistrement en cours', 'Grabando'],
  insert: ['Insert', 'Insérer', 'Insertar'],
  move: ['Move', 'Déplacer', 'Mover'],
  removeRow: ['Remove', 'Retirer', 'Quitar'],
  clear: ['Clear', 'Effacer', 'Vaciar'],
  enter: ['Enter', 'Saisir', 'Introducir'],
  title: ['Scenarios', 'Scénarios', 'Escenarios'],
  run: ['Replay all', 'Tout rejouer', 'Repetir todo'],
  capture: ['Capture scenario', 'Capturer un scénario', 'Capturar escenario'],
  edit: ['Edit scenario', 'Modifier le scénario', 'Editar escenario'],
  remove: ['Delete scenario', 'Supprimer le scénario', 'Eliminar escenario'],
  save: ['Save scenario', 'Enregistrer le scénario', 'Guardar escenario'],
  cancel: [
    'Discard changes',
    'Abandonner les modifications',
    'Descartar cambios',
  ],
  name: ['Scenario name', 'Nom du scénario', 'Nombre del escenario'],
  input: ['Input data', 'Données d’entrée', 'Datos de entrada'],
  expected: ['Expected results', 'Résultats attendus', 'Resultados esperados'],
  running: ['Replaying…', 'Rejeu en cours…', 'Ejecutando…'],
  passed: ['Passed', 'Réussi', 'Correcto'],
  failed: ['Failed', 'Échec', 'Fallo'],
  actual: ['Actual', 'Obtenu', 'Obtenido'],
  missing: ['Missing', 'Absent', 'Ausente'],
  hint: [
    'Keep only the fields to check. Apply saves this data in the project and its archives. Use fictitious data.',
    'Gardez seulement les champs à vérifier. Appliquer enregistre ces données dans le projet et ses archives. Utilisez des données fictives.',
    'Conserva solo los campos a comprobar. Aplicar guarda estos datos en el proyecto y sus archivos. Usa datos ficticios.',
  ],
}
export const ScenarioPanel = defineComponent({
  props: {
    scenarios: { type: Array as PropType<RuleScenario[]>, required: true },
    results: { type: Array as PropType<ScenarioResult[]>, required: true },
    capture: Function as PropType<() => Omit<RuleScenario, 'name'>>,
    recordedMocks: Function as PropType<() => RuleScenario['requestMocks']>,
    pendingCaptures: Number,
    waitForRequests: Function as PropType<RequestWaiter>,
    pause: Function as PropType<() => void>,
    listen: Function as PropType<
      (
        add: (step: ScenarioStep) => void,
        failed: (message: string) => void,
      ) => () => void
    >,
    running: Boolean,
    locale: String,
  },
  emits: ['change', 'replay', 'recording', 'stop', 'simulate'],
  setup(props, { emit }) {
    const t = (key: keyof typeof labels) =>
      labels[key][
        props.locale?.startsWith('fr')
          ? 1
          : props.locale?.startsWith('es')
            ? 2
            : 0
      ]
    const error = ref('')
    const draft = ref<{
      mocks: RequestMockDraft
      expectedRequests?: RequestExpectationDraft
      index: number
      name: string
      input: string
      expected: string
      waitForRequestsMs?: number
      steps: {
        waitForRequestsMs?: number
        interaction: string
        expected: string
        delayMs: string
      }[]
    }>()
    const recording = ref(false)
    const waiting = ref(false)
    const requestTimeout = ref(DEFAULT_REQUEST_TIMEOUT)
    const updated = ref(false)
    let controller: AbortController | undefined
    let dispose: (() => void) | undefined
    const formatStep = ({
      interaction,
      expected,
      delayMs,
      waitForRequestsMs,
    }: ScenarioStep) => ({
      waitForRequestsMs,
      delayMs: String(delayMs ?? 0),
      interaction: JSON.stringify(interaction),
      expected: JSON.stringify(expected, null, 2),
    })
    async function settle() {
      const data = draft.value
      const count = data.steps.length
      const target = count ? data.steps[count - 1] : data
      const timeout = requestTimeout.value
      updated.value = false
      controller = new AbortController()
      const { signal } = controller
      waiting.value = true
      error.value = ''
      try {
        const expected = await awaitScenarioRequests(
          props.waitForRequests,
          timeout,
          signal,
        )
        if (signal.aborted) return
        if (count !== data.steps.length) throw new Error(t('changed'))
        target.expected = JSON.stringify(expected, null, 2)
        target.waitForRequestsMs = timeout
        updated.value = true
      } catch (e) {
        if (!signal.aborted) error.value = String(e)
      } finally {
        if (!signal.aborted) waiting.value = false
      }
    }
    function finish() {
      updated.value = false
      controller?.abort()
      waiting.value = false
      dispose?.()
      dispose = undefined
      recording.value = false
      emit('recording', false)
    }
    onBeforeUnmount(finish)
    function start() {
      edit(-1)
      if (!draft.value) return
      function fail(message: string) {
        close()
        error.value = message
      }
      try {
        dispose = props.listen!((step) => {
          updated.value = false
          draft.value?.steps.push(formatStep(step))
        }, fail)
        recording.value = true
        emit('recording', true)
      } catch (e) {
        fail(String(e))
      }
    }
    function describe(op: ScenarioInteraction) {
      switch (op.action) {
        case 'wait':
          return t('wait')
        case 'focus':
        case 'blur':
          return t(op.action) + ' · ' + op.path
        case 'input':
          return t('enter') + ' · ' + op.path + ' = ' + JSON.stringify(op.value)
        case 'clear':
          return t('clear') + ' · ' + op.path
        case 'insert':
          return t('insert') + ' · ' + op.path + '.' + op.index
        case 'remove':
          return t('removeRow') + ' · ' + op.path + '.' + op.index
        case 'move':
          return t('move') + ' · ' + op.path + '.' + op.index + ' → ' + op.to
      }
    }
    function summary(text: string) {
      try {
        return describe(JSON.parse(text)) || t('interaction')
      } catch {
        return t('interaction')
      }
    }
    function edit(index: number) {
      try {
        const data = index < 0 ? props.capture!() : props.scenarios[index]
        draft.value = {
          index,
          mocks: editRequestMocks(data.requestMocks),
          expectedRequests: data.expectedRequests && {
            ordered: data.expectedRequests.ordered,
            calls: data.expectedRequests.calls.map((call) => ({ ...call })),
          },
          name: props.scenarios[index]?.name ?? '',
          input: JSON.stringify(data.input, null, 2),
          expected: JSON.stringify(data.expected, null, 2),
          waitForRequestsMs:
            data.waitForRequestsMs ??
            (index < 0 &&
            props.recordedMocks &&
            data.requestMocks?.length &&
            !props.pendingCaptures
              ? DEFAULT_REQUEST_TIMEOUT
              : undefined),
          steps: data.steps?.map(formatStep) ?? [],
        }
        error.value = ''
      } catch (e) {
        error.value = String(e)
      }
    }
    function close() {
      finish()
      draft.value = undefined
      error.value = ''
    }
    function save() {
      try {
        const { index, name, input, expected, steps } = draft.value!
        const next = props.scenarios.slice()
        next[index < 0 ? next.length : index] = {
          name: name.trim(),
          input: JSON.parse(input),
          ...(draft.value.mocks
            ? { requestMocks: readRequestMocks(draft.value.mocks) }
            : {}),
          ...(draft.value.expectedRequests
            ? {
                expectedRequests: readRequestExpectations(
                  draft.value.expectedRequests,
                  props.locale,
                ),
              }
            : {}),
          ...waitSetting(draft.value),
          expected: JSON.parse(expected),
          ...(steps.length
            ? {
                steps: steps.map((s) => ({
                  ...(s.delayMs === '0'
                    ? {}
                    : { delayMs: s.delayMs ? Number(s.delayMs) : NaN }),
                  ...waitSetting(s),
                  interaction: JSON.parse(s.interaction),
                  expected: JSON.parse(s.expected),
                })),
              }
            : {}),
        }
        validateRuleScenarios(next)
        emit('change', next)
        close()
      } catch (e) {
        error.value = String(e)
      }
    }
    function waitSetting(target: { waitForRequestsMs?: number }) {
      return target.waitForRequestsMs === undefined
        ? {}
        : { waitForRequestsMs: target.waitForRequestsMs }
    }
    function waitControl(
      target: { waitForRequestsMs?: number },
      label: string,
    ) {
      const enabled = target.waitForRequestsMs !== undefined
      return h('div', [
        h(
          'label',
          { style: { display: 'flex', alignItems: 'center', gap: '.4rem' } },
          [
            h('input', {
              type: 'checkbox',
              style: { width: 'auto' },
              'aria-label': label + ' · ' + t('requests'),
              checked: enabled,
              onChange: (e: Event) => {
                target.waitForRequestsMs = (e.target as HTMLInputElement)
                  .checked
                  ? DEFAULT_REQUEST_TIMEOUT
                  : undefined
              },
            }),
            t('requests'),
          ],
        ),
        enabled &&
          h('label', [
            t('timeout'),
            h('input', {
              type: 'number',
              min: 1,
              max: MAX_SCENARIO_DELAY_MS,
              step: 1,
              value: target.waitForRequestsMs,
              'aria-label': label + ' · ' + t('timeout'),
              onInput: (e: Event) => {
                target.waitForRequestsMs = Number(
                  (e.target as HTMLInputElement).value,
                )
              },
            }),
          ]),
      ])
    }
    function field(key: 'name' | 'input' | 'expected') {
      return h('label', [
        t(key),
        h(key === 'name' ? 'input' : 'textarea', {
          'aria-label': t(key),
          onVnodeMounted:
            key === 'name'
              ? ({ el }) => {
                  const input = el as HTMLInputElement
                  input.focus({ preventScroll: true })
                  input.scrollIntoView?.({ block: 'center' })
                }
              : undefined,
          rows: 6,
          value: draft.value![key],
          onInput: (e: Event) => {
            draft.value![key] = (e.target as HTMLInputElement).value
          },
        }),
      ])
    }
    const button = (
      key: keyof typeof labels,
      onClick: () => void,
      disabled = false,
    ) =>
      h(
        'button',
        {
          type: 'button',
          onClick,
          disabled,
          // Recording controls must not cause an incidental blur in the form.
          onMousedown:
            key === 'pause' || key === 'finish' || key === 'requests'
              ? (e: MouseEvent) => e.preventDefault()
              : undefined,
        },
        t(key),
      )
    return () =>
      h(
        'section',
        { class: 'fv-trace fv-scenarios', 'aria-label': t('title') },
        [
          h('header', [
            h('strong', t('title') + ' (' + props.scenarios.length + ')'),
            h(
              'span',
              { 'aria-live': 'polite' },
              props.running
                ? t('running')
                : props.results.length
                  ? t('passed') +
                    ' ' +
                    props.results.filter((r) => r.passed).length +
                    '/' +
                    props.results.length
                  : '',
            ),
            !recording.value &&
              props.capture &&
              button(
                'capture',
                () => edit(-1),
                !!draft.value || !!props.pendingCaptures,
              ),
            !recording.value &&
              props.capture &&
              props.listen &&
              button('start', start, !!draft.value),
            recording.value &&
              h(
                'strong',
                { 'aria-live': 'polite' },
                t('recording') + ' · ' + draft.value!.steps.length,
              ),
            recording.value &&
              props.pause &&
              button('pause', props.pause, waiting.value),
            recording.value &&
              props.waitForRequests &&
              h('label', [
                t('timeout'),
                h('input', {
                  type: 'number',
                  min: 1,
                  max: MAX_SCENARIO_DELAY_MS,
                  step: 1,
                  value: requestTimeout.value,
                  disabled: waiting.value,
                  'aria-label': t('timeout'),
                  style: { width: '8rem' },
                  onInput: (e: Event) => {
                    requestTimeout.value = Number(
                      (e.target as HTMLInputElement).value,
                    )
                  },
                }),
              ]),
            recording.value &&
              updated.value &&
              h('span', { role: 'status' }, t('settled')),
            recording.value &&
              props.waitForRequests &&
              button(
                waiting.value ? 'waiting' : 'requests',
                settle,
                waiting.value,
              ),
            recording.value &&
              button(
                'finish',
                () => {
                  if (props.recordedMocks)
                    draft.value!.mocks = editRequestMocks(props.recordedMocks())
                  finish()
                },
                !!props.pendingCaptures ||
                  waiting.value ||
                  (!draft.value!.steps.length &&
                    !draft.value!.waitForRequestsMs),
              ),
            recording.value && button('cancel', close),
            props.running
              ? button('stop', () => emit('stop'))
              : props.scenarios.length > 0 &&
                button('run', () => emit('replay')),
          ]),
          error.value && h('p', { role: 'alert' }, error.value),
          !recording.value &&
            draft.value &&
            h('div', { class: 'fv-scenario-editor' }, [
              field('name'),
              h('p', t('hint')),
              draft.value.steps.length > 0 && h('strong', t('initial')),
              field('input'),
              waitControl(draft.value, t('initial')),
              field('expected'),
              ...draft.value.steps.map((step, i) =>
                h('details', [
                  h(
                    'summary',
                    t('step') +
                      ' ' +
                      (i + 1) +
                      ' · ' +
                      step.delayMs +
                      ' ms · ' +
                      summary(step.interaction),
                  ),
                  h('label', [
                    t('delay'),
                    h('input', {
                      type: 'number',
                      min: 0,
                      max: MAX_SCENARIO_DELAY_MS,
                      step: 1,
                      value: step.delayMs,
                      'aria-label':
                        t('step') + ' ' + (i + 1) + ' · ' + t('delay'),
                      onInput: (e: Event) => {
                        step.delayMs = (e.target as HTMLInputElement).value
                      },
                    }),
                  ]),
                  waitControl(step, t('step') + ' ' + (i + 1)),
                  ...(['interaction', 'expected'] as const).map((key) =>
                    h('label', [
                      t(key),
                      h('textarea', {
                        rows: key === 'interaction' ? 2 : 6,
                        'aria-label':
                          t('step') + ' ' + (i + 1) + ' · ' + t(key),
                        value: step[key],
                        onInput: (e: Event) => {
                          step[key] = (e.target as HTMLTextAreaElement).value
                        },
                      }),
                    ]),
                  ),
                  button('drop', () => draft.value!.steps.splice(i, 1)),
                ]),
              ),
              h(RequestMockEditor, {
                locale: props.locale,
                modelValue: draft.value.mocks,
                'onUpdate:modelValue': (rows: RequestMockDraft) =>
                  (draft.value!.mocks = rows),
              }),
              h(RequestExpectationEditor, {
                locale: props.locale,
                mocks: draft.value.mocks,
                modelValue: draft.value.expectedRequests,
                'onUpdate:modelValue': (value: RequestExpectationDraft) => {
                  draft.value!.expectedRequests = value
                },
              }),
              button('save', save),
              button('cancel', close),
            ]),
          ...props.scenarios.map((scenario, index) => {
            const result = props.results.find((r) => r.name === scenario.name)
            return h('article', { key: scenario.name }, [
              h('header', [
                h('strong', scenario.name),
                result &&
                  h(
                    'span',
                    { 'data-status': result.passed ? 'matched' : 'failed' },
                    [
                      h(
                        'span',
                        { class: 'fv-trace-status' },
                        t(result.passed ? 'passed' : 'failed'),
                      ),
                    ],
                  ),
                scenario.requestMocks &&
                  h(
                    'span',
                    t('mocks') + ' (' + scenario.requestMocks.length + ')',
                  ),
                scenario.requestMocks &&
                  button(
                    'simulate',
                    () => emit('simulate', scenario),
                    !!draft.value,
                  ),
                button('edit', () => edit(index), !!draft.value),
                button(
                  'remove',
                  () =>
                    emit(
                      'change',
                      props.scenarios.filter((s) => s !== scenario),
                    ),
                  !!draft.value,
                ),
              ]),
              scenario.expectedRequests &&
                requestReport(props.locale, result?.requests),
              scenario.waitForRequestsMs &&
                h(
                  'p',
                  t('initial') +
                    ' · ' +
                    t('requests') +
                    ' · ' +
                    scenario.waitForRequestsMs +
                    ' ms',
                ),
              result?.error && h('p', { role: 'alert' }, result.error),
              ...(scenario.steps?.map(
                ({ interaction, delayMs, waitForRequestsMs }, i) => {
                  const status = result?.steps?.[i]
                  return h('p', { 'data-step': i + 1 }, [
                    t('step') +
                      ' ' +
                      (i + 1) +
                      ' · ' +
                      (delayMs ?? 0) +
                      ' ms · ' +
                      describe(interaction),
                    waitForRequestsMs &&
                      ' · ' + t('requests') + ' · ' + waitForRequestsMs + ' ms',
                    result &&
                      h(
                        'strong',
                        ' · ' +
                          t(
                            !status
                              ? 'skipped'
                              : status.passed
                                ? 'passed'
                                : 'failed',
                          ),
                      ),
                    status?.error && ' · ' + status.error,
                  ])
                },
              ) ?? []),
              ...(result?.differences.map((d) =>
                h('p', [
                  scenario.steps?.length
                    ? (d.step ? t('step') + ' ' + d.step : t('initial')) + ' · '
                    : '',
                  h('code', d.path + '.' + d.property),
                  ' · ' +
                    t('expected') +
                    ' ' +
                    JSON.stringify(d.expected) +
                    ' · ' +
                    t('actual') +
                    ' ' +
                    (JSON.stringify(d.actual) ?? t('missing')),
                ]),
              ) ?? []),
            ])
          }),
        ],
      )
  },
})
