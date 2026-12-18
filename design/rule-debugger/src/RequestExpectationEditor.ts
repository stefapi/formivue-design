import {
  manualKey,
  duplicateKeysEditor,
  duplicateKeyError,
} from './DuplicateKeysEditor'
import { RequestDuplicateComparison } from './RequestDuplicateComparison'
import { RequestRowDifferences } from './RequestRowDifferences'
import { defineComponent, h, ref, watch, type PropType, type VNode } from 'vue'
import {
  SCENARIO_HTTP_METHODS,
  requestArrayPaths,
  requestArrayAt,
  validRequestArrayKey,
  validDuplicateKeys,
  requestArrayKeyFields,
  type ScenarioArrayOverride,
  type ScenarioArrayDifference,
  type ScenarioIdentityField,
  remapRequestArrayOverrides,
  reorderRequestArrayOverrides,
  type ScenarioRequestExpectations,
  type ScenarioExpectedCall,
  validateRequestExpectations,
  type ScenarioRequestResult,
} from '@formivue/rules-inspector'
import type { RequestMockDraft } from './RequestMockEditor'

const labels = {
  enable: [
    'Verify HTTP calls',
    'Vérifier les appels HTTP',
    'Verificar llamadas HTTP',
  ],
  disable: [
    'Disable HTTP checks',
    'Désactiver les vérifications HTTP',
    'Desactivar comprobaciones HTTP',
  ],
  title: [
    'Expected HTTP calls',
    'Appels HTTP attendus',
    'Llamadas HTTP esperadas',
  ],
  hint: [
    'List every expected call across the scenario. An empty list requires no calls.',
    'Listez tous les appels attendus pendant le scénario. Une liste vide exige qu’aucun appel ne soit effectué.',
    'Indica todas las llamadas esperadas en el escenario. Una lista vacía exige que no haya llamadas.',
  ],
  details: [
    'Request details',
    'Détails de la requête',
    'Detalles de la solicitud',
  ],
  query: [
    'Query parameters',
    'Paramètres de requête',
    'Parámetros de consulta',
  ],
  headers: [
    'Request headers',
    'En-têtes de requête',
    'Encabezados de solicitud',
  ],
  body: ['Request body', 'Corps de la requête', 'Cuerpo de la solicitud'],
  comparison: [
    'Body comparison',
    'Comparaison du corps',
    'Comparación del cuerpo',
  ],
  exact: ['Exact match', 'Correspondance exacte', 'Coincidencia exacta'],
  partial: [
    'Only specified JSON fields',
    'Champs JSON indiqués uniquement',
    'Solo campos JSON indicados',
  ],
  ignoreArrayOrder: [
    'Ignore array order',
    'Ignorer l’ordre des éléments des tableaux',
    'Ignorar el orden de los elementos',
  ],
  allowExtraArrayItems: [
    'Allow extra array items',
    'Accepter des éléments supplémentaires',
    'Permitir elementos adicionales',
  ],
  rows: [
    'Edit array elements',
    'Modifier les éléments du tableau',
    'Editar elementos de la lista',
  ],
  duplicateRow: [
    'Duplicate element',
    'Dupliquer l’élément',
    'Duplicar elemento',
  ],
  deleteRow: ['Remove element', 'Supprimer l’élément', 'Eliminar elemento'],
  upRow: ['Move element up', 'Monter l’élément', 'Subir elemento'],
  downRow: ['Move element down', 'Descendre l’élément', 'Bajar elemento'],
  rowHint: [
    'Use these controls for identical elements. Copies start with default settings.',
    'Pour les éléments identiques, utilisez ces commandes. Les copies reprennent les réglages par défaut.',
    'Usa estos controles para elementos idénticos. Las copias usan los ajustes predeterminados.',
  ],
  identityKey: [
    'Identification key',
    'Clé d’identification',
    'Clave de identificación',
  ],
  auto: ['Automatic', 'Automatique', 'Automática'],
  addKey: [
    'Add key field',
    'Ajouter un champ à la clé',
    'Añadir campo a la clave',
  ],
  removeKey: ['Remove field', 'Retirer le champ', 'Quitar campo'],
  identityHint: [
    'Choose direct or nested text or numeric fields. Their combination must be unique within the array.',
    'Choisissez des champs textuels ou numériques, directs ou imbriqués. Leur combinaison doit être unique dans ce tableau.',
    'Elige campos de texto o numéricos, directos o anidados. Su combinación debe ser única en la lista.',
  ],
  matchByKey: [
    'Match received items by key',
    'Associer les éléments reçus par clé',
    'Asociar los elementos recibidos por clave',
  ],
  missingKey: [
    'Missing or invalid key',
    'Clé absente ou invalide',
    'Clave ausente o inválida',
  ],
  showItem: ['Show item', 'Afficher le contenu', 'Mostrar contenido'],
  hideItem: ['Hide item', 'Masquer le contenu', 'Ocultar contenido'],
  arrayIssues: [
    'Item differences',
    'Écarts entre éléments',
    'Diferencias entre elementos',
  ],
  issue: ['Issue', 'Anomalie', 'Problema'],
  received: ['Received', 'Reçu', 'Recibido'],
  sameContent: ['Content matches', 'Contenu conforme', 'Contenido conforme'],
  duplicateKey: ['Duplicate key', 'Clé en double', 'Clave duplicada'],
  missingRow: [
    'Expected item missing',
    'Élément attendu absent',
    'Falta un elemento esperado',
  ],
  extraRow: [
    'Unexpected item',
    'Élément supplémentaire',
    'Elemento inesperado',
  ],
  wrongOrder: [
    'Unexpected item order',
    'Ordre des éléments incorrect',
    'Orden de elementos incorrecto',
  ],
  rowContent: [
    'Item content differs',
    'Contenu de l’élément différent',
    'Contenido del elemento diferente',
  ],
  invalidKey: [
    'A key is incomplete or repeated. Add a field, change the key or correct the JSON.',
    'Une clé est incomplète ou répétée. Ajoutez un champ, changez la clé ou corrigez le JSON.',
    'Una clave está incompleta o repetida. Añade un campo, cambia la clave o corrige el JSON.',
  ],
  perArray: ['Settings per array', 'Réglages par tableau', 'Ajustes por lista'],
  root: ['Root array', 'Tableau racine', 'Lista raíz'],
  inherit: ['Default', 'Par défaut', 'Por defecto'],
  yes: ['Yes', 'Oui', 'Sí'],
  no: ['No', 'Non', 'No'],
  detailHint: [
    'Optional JSON. Check only listed parameters and headers. Each array inherits the call defaults unless overridden. Quote plain text. Use fictitious values because expectations are saved.',
    'JSON facultatif. Seuls les paramètres et en-têtes indiqués sont vérifiés. Chaque tableau reprend les réglages de l’appel sauf indication contraire. Mettez le texte entre guillemets. Utilisez des valeurs fictives car les attentes sont enregistrées.',
    'JSON opcional. Se comprueban los parámetros y encabezados indicados. Cada lista hereda los ajustes de la llamada salvo que se indiquen otros. Entrecomilla el texto. Usa datos ficticios porque las expectativas se guardan.',
  ],
  invalid: ['Invalid JSON', 'JSON invalide', 'JSON no válido'],
  mismatch: ['Mismatch', 'Écart', 'Diferencia'],
  ordered: [
    'Exact counts and order',
    'Nombre et ordre exacts',
    'Cantidad y orden exactos',
  ],
  counts: [
    'Exact counts, any order',
    'Nombre exact, ordre libre',
    'Cantidad exacta, cualquier orden',
  ],
  mode: ['HTTP verification', 'Vérification HTTP', 'Verificación HTTP'],
  add: [
    'Add expected call',
    'Ajouter un appel attendu',
    'Añadir llamada esperada',
  ],
  remove: [
    'Remove expected call',
    'Supprimer cet appel',
    'Eliminar llamada esperada',
  ],
  method: ['Expected method', 'Méthode attendue', 'Método esperado'],
  count: ['Call count', 'Nombre d’appels', 'Número de llamadas'],
  url: ['Expected URL', 'URL attendue', 'URL esperada'],
  up: ['Move call earlier', 'Avancer cet appel', 'Adelantar llamada'],
  down: ['Move call later', 'Reculer cet appel', 'Retrasar llamada'],
  position: ['HTTP call', 'Appel HTTP', 'Llamada HTTP'],
  expected: ['Expected', 'Attendu', 'Esperado'],
  actual: ['Actual', 'Obtenu', 'Obtenido'],
  none: ['No call', 'Aucun appel', 'Sin llamada'],
}
const translate = (locale?: string) => (key: keyof typeof labels) =>
  labels[key][locale?.startsWith('fr') ? 1 : locale?.startsWith('es') ? 2 : 0]

const arrayOptions = ['ignoreArrayOrder', 'allowExtraArrayItems'] as const
const detailKeys = ['query', 'headers', 'body'] as const
type DraftCall = ScenarioExpectedCall & {
  edits?: Partial<Record<(typeof detailKeys)[number], string>>
}
export type RequestExpectationDraft = { ordered: boolean; calls: DraftCall[] }

// Strings in existing archives are literal property names, including dots.
function fieldLabel(field: ScenarioIdentityField): string {
  return (typeof field === 'string' ? [field] : field.path)
    .map((key, i) =>
      /[.[\]\\"]/.test(key)
        ? '[' + JSON.stringify(key) + ']'
        : (i ? '.' : '') + key,
    )
    .join('')
}

export function readRequestExpectations(
  draft: RequestExpectationDraft,
  locale?: string,
): ScenarioRequestExpectations {
  const t = translate(locale)
  const calls = draft.calls.map(({ edits, ...call }, index) => {
    call.url = call.url.trim()
    for (const key of detailKeys) {
      const text = edits?.[key]
      if (text === undefined) continue
      if (!text.trim()) delete call[key]
      else
        try {
          call[key] = JSON.parse(text)
        } catch {
          throw new Error(
            [t('position') + ' ' + (index + 1), t(key), t('invalid')].join(
              ' · ',
            ),
          )
        }
    }
    if (!('body' in call) || call.bodyMatch === 'exact') delete call.bodyMatch
    for (const option of arrayOptions)
      if (!('body' in call) || !call[option]) delete call[option]
    if (call.arrayOverrides && edits?.body !== undefined) {
      call.arrayOverrides = remapRequestArrayOverrides(
        draft.calls[index].body,
        call.body,
        call.arrayOverrides,
      )
    }
    if (!call.arrayOverrides || !Object.keys(call.arrayOverrides).length)
      delete call.arrayOverrides
    for (const [path, options] of Object.entries(call.arrayOverrides ?? {})) {
      if (options.duplicateKeys && !validDuplicateKeys(options.duplicateKeys))
        throw new Error(
          [
            t('position') + ' ' + (index + 1),
            path || t('root'),
            duplicateKeyError(locale),
          ].join(' · '),
        )
      if (
        options.identityKey !== undefined &&
        !validRequestArrayKey(
          requestArrayAt(call.body, path),
          options.identityKey,
        )
      ) {
        throw new Error(
          [
            t('position') + ' ' + (index + 1),
            path || t('root'),
            (Array.isArray(options.identityKey)
              ? options.identityKey
              : [options.identityKey]
            )
              .map(fieldLabel)
              .join(' + '),
            t('invalidKey'),
          ].join(' · '),
        )
      }
    }
    return call
  })
  const value = { ordered: draft.ordered, calls }
  validateRequestExpectations(value)
  return value
}

// Keep the last configured body as the baseline across intermediate edits,
// including invalid JSON and a cut followed by a paste.
function draftBody(call: DraftCall) {
  if (call.edits?.body === undefined)
    return { body: call.body, overrides: call.arrayOverrides ?? {} }
  let body: unknown
  try {
    body = JSON.parse(call.edits.body)
  } catch {
    return { body: undefined, overrides: {} }
  }
  return {
    body,
    overrides: call.arrayOverrides
      ? remapRequestArrayOverrides(call.body, body, call.arrayOverrides)
      : {},
  }
}

export const RequestExpectationEditor = defineComponent({
  props: {
    locale: String,
    modelValue: Object as PropType<RequestExpectationDraft>,
    mocks: Array as PropType<RequestMockDraft>,
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const update = (value?: RequestExpectationDraft) =>
      emit('update:modelValue', value)
    return () => {
      const t = translate(props.locale)
      const button = (key: keyof typeof labels, onClick: () => void) =>
        h('button', { type: 'button', onClick }, t(key))
      const value = props.modelValue
      if (!value)
        return button('enable', () =>
          update({
            ordered: true,
            calls: (props.mocks ?? []).map(({ method, url }) => ({
              method,
              url: url.trim(),
              count: 1,
            })),
          }),
        )
      const { calls, ordered } = value
      const change = (next: typeof calls) => update({ ordered, calls: next })
      function move(i: number, j: number) {
        const next = calls.slice()
        next.splice(j, 0, ...next.splice(i, 1))
        change(next)
      }
      return h('section', { class: 'fv-mocks', 'aria-label': t('title') }, [
        h('strong', t('title')),
        h('p', t('hint')),
        h(
          'select',
          {
            'aria-label': t('mode'),
            value: ordered ? 'ordered' : 'counts',
            onChange: (e: Event) =>
              update({
                calls,
                ordered: (e.target as HTMLSelectElement).value === 'ordered',
              }),
          },
          ['ordered', 'counts'].map((mode: 'ordered' | 'counts') =>
            h('option', { value: mode }, t(mode)),
          ),
        ),
        ...calls.map((call, i) => {
          const set = (patch: Partial<typeof call>) =>
            change(
              calls.map((item, n) => (i === n ? { ...item, ...patch } : item)),
            )
          const { body, overrides: currentOverrides } = draftBody(call)
          const paths = requestArrayPaths(body)
          // Paths are enumerated depth first. Only parents of other arrays
          // need controls for distinguishing identical occurrences.
          const parents = new Set(
            paths.filter((path, index) =>
              paths[index + 1]?.startsWith(path + '/'),
            ),
          )
          function rowControls(path: string) {
            if (!parents.has(path)) return null
            const items = requestArrayAt(body, path)
            function editRow(
              index: number,
              action: 'upRow' | 'downRow' | 'deleteRow' | 'duplicateRow',
            ) {
              const copy = JSON.parse(JSON.stringify(body))
              const rows = requestArrayAt(copy, path)
              const indices: (number | null)[] = rows.map((_, i) => i)
              if (action === 'duplicateRow') {
                rows.splice(index + 1, 0, rows[index])
                indices.splice(index + 1, 0, null)
              } else {
                const [item] = rows.splice(index, 1)
                indices.splice(index, 1)
                if (action !== 'deleteRow') {
                  const to = index + (action === 'upRow' ? -1 : 1)
                  rows.splice(to, 0, item)
                  indices.splice(to, 0, index)
                }
              }
              set({
                body: copy,
                edits: { ...call.edits, body: JSON.stringify(copy, null, 2) },
                arrayOverrides: reorderRequestArrayOverrides(
                  currentOverrides,
                  path,
                  indices,
                ),
              })
            }
            return h('details', { style: { flexBasis: '100%' } }, [
              h('summary', t('rows')),
              h('p', t('rowHint')),
              ...items.map((_, i) =>
                h('div', [
                  h('code', path + '/' + i),
                  i > 0 && button('upRow', () => editRow(i, 'upRow')),
                  i + 1 < items.length &&
                    button('downRow', () => editRow(i, 'downRow')),
                  button('duplicateRow', () => editRow(i, 'duplicateRow')),
                  button('deleteRow', () => editRow(i, 'deleteRow')),
                ]),
              ),
            ])
          }
          function arrayControls(path: string) {
            const name = path || t('root')
            const items = requestArrayAt(body, path)
            const selected = currentOverrides[path]?.identityKey
            const invalid =
              selected !== undefined && !validRequestArrayKey(items, selected)
            const fields = Array.isArray(selected)
              ? selected
              : selected
                ? [selected]
                : []
            const selectedNames = new Set(fields.map(fieldLabel))
            const available = requestArrayKeyFields(items, true).filter(
              (key) => !selectedNames.has(fieldLabel(key)),
            )
            function keyControl(index: number) {
              const primary = index === 0
              const adding = !primary && index === fields.length
              const label = adding
                ? t('addKey')
                : t('identityKey') + (primary ? '' : ' ' + (index + 1))
              const current = fields[index]
              const keys = current ? [current, ...available] : available
              return h('label', { key: index }, [
                label,
                h(
                  'select',
                  {
                    'aria-label': name + ' · ' + label,
                    'aria-invalid': invalid && !adding,
                    value: current ? fieldLabel(current) : '',
                    onChange: (event: Event) => {
                      const value = (event.target as HTMLSelectElement).value
                      const next = fields.slice()
                      if (value)
                        next[index] = keys.find(
                          (field) => fieldLabel(field) === value,
                        )!
                      else if (primary) next.length = 0
                      else next.splice(index, 1)
                      changeLocal(
                        'identityKey',
                        next.length > 1 ? next : next[0],
                      )
                    },
                  },
                  [
                    h(
                      'option',
                      { value: '' },
                      primary ? t('auto') : adding ? '—' : t('removeKey'),
                    ),
                    ...keys
                      .map(fieldLabel)
                      .map((key) => h('option', { value: key }, key)),
                  ],
                ),
              ])
            }
            function changeLocal(
              option: keyof ScenarioArrayOverride,
              value: ScenarioArrayOverride[keyof ScenarioArrayOverride],
            ) {
              const overrides = { ...currentOverrides }
              const local = { ...overrides[path] }
              if (value === undefined) delete local[option]
              else Object.assign(local, { [option]: value })
              if (local.identityKey === undefined) {
                delete local.matchByKey
                delete local.duplicateKeys
              }
              if (Object.keys(local).length) overrides[path] = local
              else delete overrides[path]
              set({
                body,
                arrayOverrides: Object.keys(overrides).length
                  ? overrides
                  : undefined,
              })
            }
            return h('fieldset', { key: path }, [
              h('legend', name),
              items.length
                ? keyControl(0)
                : manualKey(props.locale, selected, (key) =>
                    changeLocal('identityKey', key),
                  ),
              ...(items.length
                ? fields.slice(1).map((_, i) => keyControl(i + 1))
                : []),
              items.length > 0 &&
                fields.length > 0 &&
                available.length > 0 &&
                keyControl(fields.length),
              invalid && h('p', { role: 'alert' }, t('invalidKey')),
              selected &&
                h(
                  'label',
                  {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    },
                  },
                  [
                    h('input', {
                      type: 'checkbox',
                      style: { width: 'auto' },
                      'aria-label': name + ' · ' + t('matchByKey'),
                      checked: currentOverrides[path].matchByKey !== false,
                      onChange: (event: Event) =>
                        changeLocal(
                          'matchByKey',
                          (event.target as HTMLInputElement).checked
                            ? undefined
                            : false,
                        ),
                    }),
                    t('matchByKey'),
                  ],
                ),
              ...arrayOptions.map((option) => {
                const current = currentOverrides[path]?.[option]
                const fallback = t(call[option] ? 'yes' : 'no')
                return h('label', [
                  t(option),
                  h(
                    'select',
                    {
                      'aria-label': name + ' · ' + t(option),
                      value:
                        current === undefined ? 'inherit' : String(current),
                      onChange: (event: Event) => {
                        const value = (event.target as HTMLSelectElement).value
                        changeLocal(
                          option,
                          value === 'inherit' ? undefined : value === 'true',
                        )
                      },
                    },
                    [
                      h(
                        'option',
                        { value: 'inherit' },
                        t('inherit') + ' (' + fallback + ')',
                      ),
                      h('option', { value: 'true' }, t('yes')),
                      h('option', { value: 'false' }, t('no')),
                    ],
                  ),
                ])
              }),
              selected !== undefined &&
                currentOverrides[path]?.matchByKey !== false &&
                duplicateKeysEditor(
                  props.locale,
                  currentOverrides[path]?.duplicateKeys,
                  (keys) => changeLocal('duplicateKeys', keys),
                ),
              rowControls(path),
            ])
          }
          return h('fieldset', [
            h('legend', t('position') + ' ' + (i + 1)),
            h('label', [
              t('method'),
              h(
                'select',
                {
                  'aria-label': t('method'),
                  value: call.method,
                  onChange: (e: Event) =>
                    set({
                      method: (e.target as HTMLSelectElement)
                        .value as typeof call.method,
                    }),
                },
                SCENARIO_HTTP_METHODS.map((m) => h('option', { value: m }, m)),
              ),
            ]),
            h('label', [
              t('url'),
              h('input', {
                'aria-label': t('url'),
                placeholder: '/api',
                value: call.url,
                onInput: (e: Event) =>
                  set({ url: (e.target as HTMLInputElement).value }),
              }),
            ]),
            h('label', [
              t('count'),
              h('input', {
                'aria-label': t('count'),
                type: 'number',
                min: 0,
                step: 1,
                value: call.count,
                onInput: (e: Event) =>
                  set({ count: (e.target as HTMLInputElement).valueAsNumber }),
              }),
            ]),
            h('details', { style: { flexBasis: '100%' } }, [
              h('summary', t('details')),
              h('p', t('detailHint')),
              h('label', [
                t('comparison'),
                h(
                  'select',
                  {
                    'aria-label': t('comparison'),
                    value: call.bodyMatch ?? 'exact',
                    onChange: (event: Event) =>
                      set({
                        bodyMatch:
                          (event.target as HTMLSelectElement).value ===
                          'partial'
                            ? 'partial'
                            : 'exact',
                      }),
                  },
                  [
                    h('option', { value: 'exact' }, t('exact')),
                    h('option', { value: 'partial' }, t('partial')),
                  ],
                ),
              ]),
              ...arrayOptions.map((option) =>
                h(
                  'label',
                  {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    },
                  },
                  [
                    h('input', {
                      type: 'checkbox',
                      style: { width: 'auto' },
                      'aria-label': t(option),
                      checked: !!call[option],
                      onChange: (event: Event) =>
                        set({
                          [option]: (event.target as HTMLInputElement).checked,
                        }),
                    }),
                    t(option),
                  ],
                ),
              ),
              ...detailKeys.map((key) =>
                h('label', [
                  t(key),
                  h('textarea', {
                    rows: 2,
                    'aria-label': t(key),
                    placeholder: {
                      query: '{"tag":["a","b"]}',
                      headers: '{"X-Region":"FR"}',
                      body: '{"id":42}',
                    }[key],
                    value:
                      call.edits?.[key] ??
                      JSON.stringify(call[key], null, 2) ??
                      '',
                    onInput: (e: Event) =>
                      set({
                        edits: {
                          ...call.edits,
                          [key]: (e.target as HTMLTextAreaElement).value,
                        },
                      }),
                  }),
                ]),
              ),
              paths.length > 0 &&
                h('details', [
                  h('summary', t('perArray') + ' (' + paths.length + ')'),
                  h('p', t('identityHint')),
                  ...paths.map(arrayControls),
                ]),
            ]),
            ordered && i > 0 && button('up', () => move(i, i - 1)),
            ordered &&
              i + 1 < calls.length &&
              button('down', () => move(i, i + 1)),
            button('remove', () => change(calls.filter((_, n) => n !== i))),
          ])
        }),
        button('add', () =>
          change([...calls, { method: 'GET', url: '', count: 1 }]),
        ),
        button('disable', () => update()),
      ])
    }
  },
})

type ArrayIssue = ScenarioArrayDifference['issues'][number]

const RequestItemPreview = defineComponent({
  props: {
    path: { type: String, required: true },
    preview: Function as PropType<ArrayIssue['preview']>,
    occurrence: Number,
    t: {
      type: Function as PropType<ReturnType<typeof translate>>,
      required: true,
    },
  },
  setup(props) {
    const visible = ref(false)
    watch(
      () => props.preview,
      () => {
        visible.value = false
      },
    )
    return () => {
      const path = h('code', props.path)
      if (!props.preview) return path
      const label =
        props.t(visible.value ? 'hideItem' : 'showItem') + ' ' + props.path
      const data = visible.value ? props.preview() : undefined
      const content =
        props.occurrence === undefined
          ? data?.expected
          : data?.actual[props.occurrence]
      return h('span', { class: 'fv-request-item' }, [
        h(
          'button',
          {
            type: 'button',
            title: label,
            'aria-label': label,
            'aria-expanded': visible.value,
            onClick: () => {
              visible.value = !visible.value
            },
          },
          path,
        ),
        content !== undefined &&
          h('code', { class: 'fv-request-content' }, content),
      ])
    }
  },
})

function arrayReport(
  { expectedPath, actualPath, issues }: ScenarioArrayDifference,
  locale?: string,
): VNode {
  const t = translate(locale)
  return h(
    'details',
    { class: 'fv-request-row fv-request-array', key: 'array:' + expectedPath },
    [
      h('summary', [
        t('arrayIssues') + ' (' + issues.length + ') · ',
        h('code', expectedPath || t('root')),
        expectedPath !== actualPath && [
          ' → ',
          h('code', actualPath || t('root')),
        ],
      ]),
      h('table', [
        h(
          'thead',
          h(
            'tr',
            (['issue', 'expected', 'received'] as const).map((key) =>
              h('th', { scope: 'col' }, t(key)),
            ),
          ),
        ),
        h(
          'tbody',
          issues.map(({ kind, expectedIndex, actualIndices, preview }) =>
            h('tr', [
              h('th', { scope: 'row' }, t(kind)),
              h(
                'td',
                expectedIndex === undefined
                  ? '—'
                  : h(RequestItemPreview, {
                      path: expectedPath + '/' + expectedIndex,
                      preview,
                      t,
                    }),
              ),
              h(
                'td',
                actualIndices.length
                  ? actualIndices.flatMap((index, occurrence) => [
                      occurrence ? ', ' : '',
                      h(RequestItemPreview, {
                        path: actualPath + '/' + index,
                        preview,
                        occurrence,
                        t,
                      }),
                    ])
                  : '—',
              ),
            ]),
          ),
        ),
      ]),
      ...issues.map(
        (issue) =>
          issue.compareOccurrences &&
          h(RequestDuplicateComparison, {
            key: 'peers:' + issue.actualIndices[0],
            issue,
            path: actualPath,
            locale,
          }),
      ),
      ...issues.flatMap(
        ({ comparisons }) =>
          comparisons?.map((comparison) => {
            const { expectedPath, actualPath, matched, rows, arrays } =
              comparison
            const title = [
              t('expected') + ' ',
              h('code', expectedPath),
              ' → ' + t('received') + ' ',
              h('code', actualPath),
              ' · ' + t(matched ? 'sameContent' : 'rowContent'),
            ]
            const attrs = { key: actualPath, class: 'fv-duplicate-comparison' }
            if (matched) return h('p', attrs, title)
            return h('details', attrs, [
              h('summary', title),
              ...rows.map((row) =>
                h(RequestRowDifferences, {
                  key: row.actualPath,
                  row,
                  locale,
                  inline: row.actualPath === actualPath,
                }),
              ),
              ...arrays.map((array) => arrayReport(array, locale)),
            ])
          }) ?? [],
      ),
    ],
  )
}

export function requestReport(
  locale: string | undefined,
  result?: ScenarioRequestResult,
) {
  const t = translate(locale)
  if (!result) return h('span', t('title'))
  const pair = (expected?: number | string, actual?: number | string) =>
    t('expected') +
    ' ' +
    (expected ?? t('none')) +
    ' · ' +
    t('actual') +
    ' ' +
    (actual ?? t('none'))
  const mismatch = result.firstMismatch
  return h('div', { 'data-status': result.passed ? 'matched' : 'failed' }, [
    h('strong', t('title') + ' · ' + pair(result.expected, result.actual)),
    ...result.differences.map((row) =>
      h('p', [h('code', row.route), ' · ' + pair(row.expected, row.actual)]),
    ),
    ...(result.detailMismatches ?? []).map(({ position, fields }) =>
      h('div', [
        h('p', [
          t('position') + ' ' + position + ' · ' + t('mismatch') + ' · ',
          fields
            .map(({ kind, name, identityIssue }) =>
              identityIssue
                ? [t(kind), name || t('root'), t(identityIssue)].join(' · ')
                : t(kind) + (name ? ' (' + name + ')' : ''),
            )
            .join(', '),
        ]),
        ...fields.flatMap(
          (field) =>
            field.arrays?.map((array) => arrayReport(array, locale)) ?? [],
        ),
        ...fields.flatMap(
          (field) =>
            field.rows?.map((row) =>
              h(RequestRowDifferences, { key: row.expectedPath, row, locale }),
            ) ?? [],
        ),
      ]),
    ),
    mismatch &&
      h(
        'p',
        t('position') +
          ' ' +
          mismatch.position +
          ' · ' +
          pair(mismatch.expected, mismatch.actual),
      ),
  ])
}
