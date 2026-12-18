import { defineComponent, h, type PropType } from 'vue'
import {
  SCENARIO_HTTP_METHODS,
  SCENARIO_EXHAUSTION_MODES,
  type ScenarioExhaustionMode,
  scenarioRouteKey,
  MAX_SCENARIO_DELAY_MS,
  validateRequestMocks,
  type ScenarioRequestMock,
} from '@formivue/rules-inspector'

type Row = {
  onExhaustion?: ScenarioExhaustionMode
  url: string
  method: ScenarioRequestMock['method']
  delayMs: number
  status: number
  kind: 'json' | 'text' | 'error'
  content: string
}
export type RequestMockDraft = Row[] | undefined
const baseURL = () =>
  typeof document === 'undefined'
    ? 'https://scenario.invalid/'
    : document.baseURI
function routeKey(row: Pick<Row, 'method' | 'url'>) {
  if (!row.url.trim()) return undefined
  try {
    return scenarioRouteKey(row.method, row.url.trim(), baseURL())
  } catch {
    return undefined
  }
}

export function editRequestMocks(
  mocks?: ScenarioRequestMock[],
): RequestMockDraft {
  if (!mocks) return undefined
  validateRequestMocks(mocks, baseURL())
  const modes = new Map<string, ScenarioExhaustionMode>()
  for (const mock of mocks) {
    if (mock.onExhaustion) modes.set(routeKey(mock), mock.onExhaustion)
  }
  return mocks.map((mock) => ({
    onExhaustion: modes.get(routeKey(mock)) ?? 'repeatLast',
    method: mock.method,
    url: mock.url,
    delayMs: mock.delayMs ?? 0,
    status: 'status' in mock ? mock.status : 200,
    kind: 'error' in mock ? 'error' : 'text' in mock ? 'text' : 'json',
    content:
      'error' in mock
        ? mock.error
        : 'text' in mock
          ? mock.text
          : (JSON.stringify(mock.body, null, 2) ?? ''),
  }))
}
const allowsBody = (row: Row) =>
  row.method !== 'HEAD' && ![204, 205, 304].includes(row.status)
export function readRequestMocks(rows: RequestMockDraft) {
  if (!rows) return undefined
  const mocks: ScenarioRequestMock[] = rows.map((row) => {
    const route = {
      ...(row.onExhaustion !== undefined
        ? { onExhaustion: row.onExhaustion }
        : {}),
      method: row.method,
      url: row.url.trim(),
      delayMs: row.delayMs,
    }
    if (row.kind === 'error') return { ...route, error: row.content }
    const http = { ...route, status: row.status }
    if (!allowsBody(row)) return http
    if (row.kind === 'text') return { ...http, text: row.content }
    return row.content.trim()
      ? { ...http, body: JSON.parse(row.content) }
      : http
  })
  validateRequestMocks(mocks, baseURL())
  // Keep the setting on every draft row so deleting or moving the first
  // response preserves it. Store non-default settings just once per route.
  const saved = new Set<string>()
  for (const mock of mocks) {
    if (!mock.onExhaustion) continue
    const key = routeKey(mock)
    if (mock.onExhaustion === 'repeatLast' || saved.has(key))
      delete mock.onExhaustion
    saved.add(key)
  }
  return mocks
}

const labels = {
  enable: ['Simulate responses', 'Simuler les réponses', 'Simular respuestas'],
  disable: [
    'Use real requests',
    'Utiliser les requêtes réelles',
    'Usar solicitudes reales',
  ],
  title: ['Simulated responses', 'Réponses simulées', 'Respuestas simuladas'],
  hint: [
    'The simulation covers fetch, window.fetch, XMLHttpRequest and Axios in reactions. Unmatched calls are blocked. Include the query in the URL.',
    'Les réactions peuvent utiliser fetch, window.fetch, XMLHttpRequest et Axios. Les appels sans correspondance sont bloqués. Incluez les paramètres dans l’URL.',
    'Las reacciones pueden usar fetch, window.fetch, XMLHttpRequest y Axios. Las llamadas sin coincidencia se bloquean. Incluye los parámetros en la URL.',
  ],
  sequence: [
    'Calls with the same method and URL use responses in order. Choose what happens next on the first response.',
    'Les appels de même méthode et URL utilisent les réponses dans l’ordre. Choisissez la suite sur la première réponse.',
    'Las llamadas con el mismo método y URL usan las respuestas en orden. Elige qué ocurre después en la primera respuesta.',
  ],
  exhaustion: [
    'After the last response',
    'Après la dernière réponse',
    'Después de la última respuesta',
  ],
  repeatLast: [
    'Repeat the last response',
    'Répéter la dernière réponse',
    'Repetir la última respuesta',
  ],
  restart: [
    'Restart the sequence',
    'Recommencer la séquence',
    'Reiniciar la secuencia',
  ],
  fail: ['Generate an error', 'Générer une erreur', 'Generar un error'],
  call: ['Call', 'Appel', 'Llamada'],
  next: ['Duplicate response', 'Dupliquer la réponse', 'Duplicar respuesta'],
  earlier: ['Move earlier', 'Avancer', 'Adelantar'],
  later: ['Move later', 'Reculer', 'Retrasar'],
  method: ['Method', 'Méthode', 'Método'],
  kind: ['Response type', 'Type de réponse', 'Tipo de respuesta'],
  status: ['HTTP status', 'Statut HTTP', 'Estado HTTP'],
  delay: ['Response delay (ms)', 'Délai de réponse (ms)', 'Demora (ms)'],
  json: ['JSON', 'JSON', 'JSON'],
  text: ['Text', 'Texte', 'Texto'],
  error: ['Network error', 'Erreur réseau', 'Error de red'],
  body: ['Response body', 'Corps de la réponse', 'Cuerpo de respuesta'],
  message: ['Error message', 'Message d’erreur', 'Mensaje de error'],
  add: ['Add response', 'Ajouter une réponse', 'Añadir respuesta'],
  remove: ['Remove response', 'Supprimer la réponse', 'Eliminar respuesta'],
}
export const RequestMockEditor = defineComponent({
  props: { modelValue: Array as PropType<Row[]>, locale: String },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const t = (key: keyof typeof labels) =>
      labels[key][
        props.locale?.startsWith('fr')
          ? 1
          : props.locale?.startsWith('es')
            ? 2
            : 0
      ]
    const update = (rows: RequestMockDraft) => emit('update:modelValue', rows)
    const button = (key: keyof typeof labels, onClick: () => void) =>
      h('button', { type: 'button', onClick }, t(key))
    const add = () =>
      update([
        ...(props.modelValue ?? []),
        {
          method: 'GET',
          url: '',
          delayMs: 0,
          status: 200,
          kind: 'json',
          content: '{}',
        },
      ])
    function editors(rows: Row[]) {
      const groups = new Map<string, number[]>()
      const positions = rows.map((row, i) => {
        const key = routeKey(row)
        if (!key) return { indices: [i], position: 0 }
        const indices = groups.get(key) ?? []
        groups.set(key, indices)
        return { indices, position: indices.push(i) - 1 }
      })
      return rows.map((row, i) => editor(row, i, positions[i]))
    }
    function editor(
      row: Row,
      i: number,
      { indices, position }: { indices: number[]; position: number },
    ) {
      function swap(other: number) {
        const rows = props.modelValue!.slice()
        rows[i] = rows[other]
        rows[other] = row
        update(rows)
      }
      function field(
        key: keyof Row,
        label: string,
        attrs: Record<string, unknown> = {},
        options?: readonly string[],
      ) {
        const tag = options
          ? 'select'
          : key === 'content'
            ? 'textarea'
            : 'input'
        return h('label', [
          label,
          h(
            tag,
            {
              ...attrs,
              'aria-label': label,
              value: row[key],
              [options ? 'onChange' : 'onInput']: (e: Event) => {
                const el = e.target as HTMLInputElement
                const value =
                  attrs.type === 'number' ? el.valueAsNumber : el.value
                const next = { ...row, [key]: value }
                if (key === 'method' || key === 'url') {
                  const destination = routeKey(next)
                  const existing =
                    destination &&
                    props.modelValue!.find(
                      (item, n) => n !== i && routeKey(item) === destination,
                    )
                  if (existing) next.onExhaustion = existing.onExhaustion
                }
                if (key === 'kind')
                  next.content =
                    value === 'error' ? 'Offline' : value === 'json' ? '{}' : ''
                update(
                  props.modelValue!.map((item, n) => (i === n ? next : item)),
                )
              },
            },
            options?.map((v) =>
              h(
                'option',
                { value: v },
                key === 'kind' ? t(v as Row['kind']) : v,
              ),
            ),
          ),
        ])
      }
      return h('fieldset', [
        h(
          'legend',
          t('title') +
            ' ' +
            (i + 1) +
            (indices.length > 1
              ? ' · ' + t('call') + ' ' + (position + 1) + '/' + indices.length
              : ''),
        ),
        field('method', t('method'), {}, SCENARIO_HTTP_METHODS),
        field('url', 'URL', { placeholder: '/api/options' }),
        position === 0 &&
          h('label', [
            t('exhaustion'),
            h(
              'select',
              {
                'aria-label': t('exhaustion'),
                value: row.onExhaustion ?? 'repeatLast',
                onChange: (event: Event) => {
                  const onExhaustion = (event.target as HTMLSelectElement)
                    .value as ScenarioExhaustionMode
                  const rows = props.modelValue!.slice()
                  for (const index of indices)
                    rows[index] = { ...rows[index], onExhaustion }
                  update(rows)
                },
              },
              SCENARIO_EXHAUSTION_MODES.map((mode) =>
                h(
                  'option',
                  { value: mode },
                  t(mode === 'error' ? 'fail' : mode),
                ),
              ),
            ),
          ]),
        field('kind', t('kind'), {}, ['json', 'text', 'error']),
        row.kind !== 'error' &&
          field('status', t('status'), { type: 'number', min: 200, max: 599 }),
        field('delayMs', t('delay'), {
          type: 'number',
          min: 0,
          max: MAX_SCENARIO_DELAY_MS,
        }),
        (row.kind === 'error' || allowsBody(row)) &&
          field('content', t(row.kind === 'error' ? 'message' : 'body'), {
            rows: 3,
          }),
        button('next', () => {
          const rows = props.modelValue!.slice()
          rows.splice(i + 1, 0, { ...row })
          update(rows)
        }),
        position > 0 && button('earlier', () => swap(indices[position - 1])),
        position + 1 < indices.length &&
          button('later', () => swap(indices[position + 1])),
        button('remove', () =>
          update(props.modelValue!.filter((_, n) => n !== i)),
        ),
      ])
    }
    return () =>
      h(
        'section',
        { class: 'fv-mocks', 'aria-label': t('title') },
        props.modelValue
          ? [
              h('p', t('hint')),
              h('p', t('sequence')),
              ...editors(props.modelValue),
              button('add', add),
              button('disable', () => update(undefined)),
            ]
          : [button('enable', add)],
      )
  },
})
