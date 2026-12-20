import {
  useId,
  defineComponent,
  h,
  ref,
  shallowRef,
  watch,
  type PropType,
} from 'vue'
import {
  createActionScenario,
  simulateActions,
  type ActionSimulation,
  type ActionDocument,
  type ActionEvent,
  type GlobalAction,
} from '@formivue/actions'
import { parseStructureJson } from '@formivue-design/structure-editor'
import { language } from './labels'

const labels = {
  success: ['Success', 'Succès', 'Éxito'],
  failed: ['Failed', 'Échec', 'Fallo'],
  skipped: ['Skipped', 'Ignorée', 'Omitida'],
  cancelled: ['Cancelled', 'Annulée', 'Cancelada'],
  stale: ['Stale', 'Obsolète', 'Obsoleta'],
  then: ['Then', 'Alors', 'Entonces'],
  else: ['Else', 'Sinon', 'Si no'],
  catch: ['Recovery', 'Récupération', 'Recuperación'],
  finally: ['Finally', 'Enfin', 'Finalmente'],
  invalid_document: [
    'Invalid actions or expansion limit reached.',
    'Actions invalides ou limite d’étapes dépassée.',
    'Acciones inválidas o límite superado.',
  ],
  invalid_scenario: [
    'Check the scenario and response statuses.',
    'Vérifiez le scénario et les statuts des réponses.',
    'Revisa el escenario y los estados.',
  ],
  missing_capability: [
    'Check the global action ID.',
    'Vérifiez l’identifiant de l’action globale.',
    'Revisa la acción global.',
  ],
  missing_response: [
    'Add a response for this path.',
    'Ajoutez une réponse pour ce chemin dans responses.',
    'Añade una respuesta para esta ruta.',
  ],
  mock_failed: [
    'The simulated response failed.',
    'La réponse fictive indique un échec.',
    'La respuesta simulada indica un fallo.',
  ],
  invalid_state: [
    'Check field types and properties.',
    'Vérifiez les types et les propriétés des champs.',
    'Revisa los tipos y propiedades.',
  ],
  evaluation_failed: [
    'Check input values and previous results.',
    'Vérifiez les valeurs d’entrée et les résultats précédents.',
    'Revisa las entradas y los resultados anteriores.',
  ],
  concurrent_write: [
    'Parallel writes to the same property.',
    'Écritures parallèles sur la même propriété.',
    'Escrituras paralelas en la misma propiedad.',
  ],
  effect_limit: [
    'Effect list truncated.',
    'Liste des effets tronquée.',
    'Lista de efectos truncada.',
  ],
}
export const ActionSimulationPanel = defineComponent({
  emits: {
    scenario: (event: ActionEvent, text: string) =>
      !!event && typeof text === 'string',
  },
  props: {
    scenarios: {
      type: Map as PropType<ReadonlyMap<ActionEvent, string>>,
      required: true,
    },
    clickOnly: Boolean,
    document: { type: Object as PropType<ActionDocument>, required: true },
    globals: Array as PropType<readonly GlobalAction[]>,
    fields: { type: Array as PropType<readonly string[]>, required: true },
    locale: { type: String, required: true },
  },
  setup(props, { emit }) {
    const hintId = useId(),
      errorId = useId()
    const event = ref<ActionEvent>('click')
    const report = shallowRef<ActionSimulation>()
    const source = ref('')
    const invalid = ref(false)
    const busy = ref(false)
    const reveal = ref(false)
    let revision = 0
    const t = (en: string, fr: string, es: string) =>
      [en, fr, es][language(props.locale)]
    const translate = (key: string) =>
      labels[key as keyof typeof labels]?.[language(props.locale)] ?? key
    const options = () => ({
      event: event.value,
      library: { version: 1 as const, actions: [...(props.globals ?? [])] },
      visible: reveal.value ? props.fields : [],
    })
    function clear() {
      revision++
      busy.value = false
      report.value = undefined
      invalid.value = false
    }
    function reset() {
      clear()
      try {
        source.value =
          props.scenarios.get(event.value) ??
          JSON.stringify(
            createActionScenario(props.document, options()),
            null,
            2,
          )
      } catch {
        invalid.value = true
        source.value = '{}'
      }
    }
    watch(event, reset, { immediate: true, flush: 'sync' })
    watch(
      () => JSON.stringify([props.document, props.globals, props.fields]),
      clear,
    )
    watch([source, reveal], clear, { flush: 'sync' })
    async function run(replay = false) {
      const id = ++revision
      busy.value = true
      invalid.value = false
      try {
        const response =
          replay && report.value
            ? await report.value.replay()
            : await simulateActions(
                props.document,
                parseStructureJson(source.value, {
                  locale: props.locale,
                  maxDepth: 64,
                  maxNodes: 10000,
                }) as Parameters<typeof simulateActions>[1],
                options(),
              )
        if (id === revision) report.value = response
      } catch {
        if (id === revision) {
          report.value = undefined
          invalid.value = true
        }
      } finally {
        if (id === revision) busy.value = false
      }
    }
    return () => {
      const result = report.value
      const events = props.clickOnly
        ? ['click']
        : Object.keys(props.document.events)
      const steps = result?.trace.filter((item) => item.phase === 'start') ?? []
      return h('section', { class: 'fv-action-simulation' }, [
        h(
          'p',
          t(
            'Offline simulation. Use only fictitious data. No request or form submission is sent.',
            'Simulation hors réseau. Utilisez des données fictives. Aucune requête ni soumission ne sera envoyée.',
            'Simulación sin conexión. Usa datos ficticios. No se envían solicitudes ni formularios.',
          ),
        ),
        h('div', { class: 'fv-action-lab' }, [
          h('div', [
            h('label', [
              t('Event', 'Événement', 'Evento'),
              h(
                'select',
                {
                  value: event.value,
                  onChange: (e: Event) =>
                    (event.value = (e.target as HTMLSelectElement)
                      .value as ActionEvent),
                },
                events.map((name) => h('option', { value: name }, name)),
              ),
            ]),
            h('label', [
              t('Scenario · JSON', 'Scénario · JSON', 'Escenario · JSON'),
              h('textarea', {
                'data-action-scenario': '',
                value: source.value,
                spellcheck: false,
                'aria-invalid': invalid.value,
                'aria-describedby': invalid.value
                  ? hintId + ' ' + errorId
                  : hintId,
                onInput: (e: Event) => {
                  source.value = (e.target as HTMLTextAreaElement).value
                  emit('scenario', event.value, source.value)
                },
              }),
            ]),
            h(
              'small',
              { id: hintId },
              t(
                'Use values for fields and responses for simulated steps. Set status to success, failed (with error.code) or cancelled.',
                'Renseignez les champs dans values et les réponses fictives dans responses. Utilisez le statut success, failed (avec error.code) ou cancelled.',
                'Usa values para los campos y responses para los pasos. Usa success, failed (con error.code) o cancelled.',
              ),
            ),
            h('label', [
              h('input', {
                type: 'checkbox',
                checked: reveal.value,
                onChange: () => (reveal.value = !reveal.value),
              }),
              t(
                'Show numeric and boolean field changes',
                'Afficher les nombres et booléens des champs',
                'Mostrar números y booleanos de los campos',
              ),
            ]),
            h('div', { class: 'fv-actions-modes' }, [
              h(
                'button',
                {
                  type: 'button',
                  'data-action-run': '',
                  disabled: busy.value,
                  onClick: () => run(),
                },
                t('Simulate', 'Simuler', 'Simular'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  'data-action-replay': '',
                  disabled: busy.value || !result,
                  onClick: () => run(true),
                },
                t(
                  'Replay offline',
                  'Rejouer hors réseau',
                  'Repetir sin conexión',
                ),
              ),
            ]),
            invalid.value &&
              h(
                'p',
                { id: errorId, role: 'alert' },
                translate('invalid_scenario'),
              ),
          ]),
          h('div', { 'aria-busy': busy.value }, [
            h(
              'strong',
              { role: 'status', 'aria-atomic': 'true' },
              result
                ? translate(result.status) +
                    ' · ' +
                    steps.length +
                    ' ' +
                    t('steps', 'étapes', 'pasos')
                : t(
                    'Run the scenario to inspect the trace.',
                    'Lancez le scénario pour inspecter la trace.',
                    'Ejecuta el escenario para ver la traza.',
                  ),
            ),
            ...(result?.diagnostics.map((d) =>
              h('p', { class: 'fv-action-issue' }, [
                d.path && h('code', d.path + ' · '),
                translate(d.code),
              ]),
            ) ?? []),
            h(
              'ol',
              {
                'aria-label': t(
                  'Execution trace',
                  'Trace d’exécution',
                  'Traza de ejecución',
                ),
                tabindex: steps.length ? 0 : undefined,
              },
              steps.map((step) => {
                const end = result.trace.find(
                  (e) => e.phase === 'finish' && e.path === step.path,
                )
                const status = end?.phase === 'finish' ? end.status : ''
                return h('li', { 'data-status': status }, [
                  h('code', step.path),
                  h(
                    'strong',
                    step.type +
                      (step.target ? ' → ' + step.target : '') +
                      ' · ' +
                      translate(status),
                  ),
                  ...result.trace.flatMap((e) =>
                    e.path === step.path && e.phase === 'branch'
                      ? [h('span', translate(e.branch))]
                      : [],
                  ),
                  ...result.effects
                    .filter((e) => e.path === step.path)
                    .map((e) =>
                      h(
                        'code',
                        e.field +
                          (e.property === 'value' ? '' : '.' + e.property) +
                          ' · ' +
                          (e.before ?? '—') +
                          (e.changed ? ' → ' : ' = ') +
                          (e.after ?? '—'),
                      ),
                    ),
                ])
              }),
            ),
          ]),
        ]),
      ])
    }
  },
})
