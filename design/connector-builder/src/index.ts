import {
  VariablePicker,
  type VariableSource,
} from '@formivue-design/structure-editor/variables'
import { formatError } from './formatEditor'
import type { LoadMonaco } from './BodyCode'
import { createBodyEditor } from './bodyEditor'
import { headerEditor } from './headers'
import { ConnectorTest } from './ConnectorTest'
import { defineComponent, h, reactive, type PropType } from 'vue'
import {
  validateConnectorDocument,
  connectorInputPaths,
  connectorListPaths,
  createConnectorSecrets,
  type ConnectorTransport,
  type ConnectorSecrets,
  type ConnectorDocument,
  type RestConnector,
  type ConnectorOutput,
  type ConnectorParameter,
} from '@formivue/connectors'

export { ConnectorTest }

export interface ConnectorField {
  path: string
  label?: string
  /** Hide sources that cannot precede these requests. */
  unavailableFor?: readonly string[]
  rowPaths?: readonly string[]
  options?: boolean
  type?: 'string' | 'boolean' | 'number' | 'object' | 'array' | 'file'
}

function scalarField(f: ConnectorField) {
  return f.type !== 'file' && f.type !== 'object' && f.type !== 'array'
}

export function validConnectorDraft(
  doc: ConnectorDocument,
  fields: readonly ConnectorField[],
) {
  try {
    validateConnectorDocument(doc)
  } catch {
    return false
  }
  const known = new Map(fields.map((field) => [field.path, field]))
  return doc.connectors.every((item) => {
    const field = known.get(item.output.field)
    return (
      !!field &&
      scalarField(field) &&
      (item.output.kind === 'value' || field.options !== false) &&
      (!item.body ||
        item.body.kind === 'json' ||
        !formatError(item.body, fields)) &&
      (!item.body ||
        connectorListPaths(item.body).every(
          (p) => !known.get(p)?.type || known.get(p)?.type === 'array',
        )) &&
      connectorInputPaths(item).every((path) => {
        const source = known.get(path)
        return (
          !!source &&
          !source.unavailableFor?.includes(item.id) &&
          (!!item.body || scalarField(source))
        )
      })
    )
  })
}

const labels = {
  body: ['JSON body', 'Corps JSON', 'Cuerpo JSON'],
  request: ['Request', 'Requête', 'Solicitud'],
  parameters: ['Parameters', 'Paramètres', 'Parámetros'],
  response: [
    'Response mapping',
    'Liaison de la réponse',
    'Asignación de la respuesta',
  ],
  add: ['Add connector', 'Ajouter un connecteur', 'Añadir conector'],
  remove: ['Remove', 'Supprimer', 'Eliminar'],
  name: ['Name', 'Nom', 'Nombre'],
  method: ['Method', 'Méthode', 'Método'],
  endpoint: ['URL', 'URL', 'URL'],
  params: ['Add parameter', 'Ajouter un paramètre', 'Añadir parámetro'],
  key: ['Parameter', 'Paramètre', 'Parámetro'],
  from: ['Source', 'Source', 'Origen'],
  field: ['Form field', 'Champ du formulaire', 'Campo del formulario'],
  fixed: ['Fixed value', 'Valeur fixe', 'Valor fijo'],
  target: ['Target field', 'Champ cible', 'Campo de destino'],
  result: ['Output', 'Résultat', 'Resultado'],
  value: ['Field value', 'Valeur du champ', 'Valor del campo'],
  options: ['Choices', 'Liste de choix', 'Opciones'],
  path: [
    'JSON path (blank for root)',
    'Chemin JSON (vide pour la racine)',
    'Ruta JSON (vacía para la raíz)',
  ],
  label: ['Label path', 'Chemin du libellé', 'Ruta de etiqueta'],
  id: ['Value path', 'Chemin de la valeur', 'Ruta del valor'],
  hint: [
    'Use an HTTPS URL or a path starting with /. GET sends query parameters and POST sends JSON. Fixed values are stored in the project. Use session secrets for authentication.',
    'Utilisez une URL HTTPS ou un chemin commençant par /. GET envoie les paramètres dans l’URL, POST dans le corps JSON. Les valeurs fixes sont enregistrées dans le projet. Utilisez les secrets de session pour l’authentification.',
    'Usa HTTPS o una ruta que empiece por /. GET envía parámetros en la URL y POST en el cuerpo JSON. Los valores fijos se guardan en el proyecto. Usa secretos de sesión para autenticarte.',
  ],
  invalid: [
    'Check the URL, headers, fields, parameter names and JSON paths.',
    'Vérifiez l’URL, les en-têtes, les champs, les noms de paramètres et les chemins JSON.',
    'Comprueba la URL, las cabeceras, los campos, los parámetros y las rutas JSON.',
  ],
}

export const ConnectorBuilder = defineComponent({
  props: {
    modelValue: { type: Object as PropType<ConnectorDocument>, required: true },
    fields: {
      type: Array as PropType<readonly ConnectorField[]>,
      required: true,
    },
    locale: String,
    loadMonaco: Function as PropType<LoadMonaco>,
    activeConnectorId: String,
    transport: Function as PropType<ConnectorTransport>,
    samples: Object as PropType<Readonly<Record<string, string>>>,
    isSimulated: Function as PropType<(item: RestConnector) => boolean>,
    secrets: {
      type: Object as PropType<ConnectorSecrets>,
      default: createConnectorSecrets,
    },
  },
  emits: ['update:modelValue', 'bodyValidity'],
  setup(props, { emit, slots }) {
    const revisions = reactive(new Map<string, number>())
    const bodies = createBodyEditor((id, valid) =>
      emit('bodyValidity', id, valid),
    )
    return () => {
      bodies.prune(props.modelValue.connectors)
      const doc = props.modelValue
      const t = (key: keyof typeof labels) =>
        labels[key][
          props.locale?.startsWith('fr')
            ? 1
            : props.locale?.startsWith('es')
              ? 2
              : 0
        ]
      const update = (connectors: RestConnector[]) =>
        emit('update:modelValue', { ...doc, connectors })
      const button = (label: string, onClick: () => void) =>
        h('button', { type: 'button', onClick }, label)
      const input = (
        key: keyof typeof labels,
        value: string,
        set: (next: string) => void,
        placeholder = '',
      ) =>
        h('label', [
          t(key),
          h('input', {
            value,
            placeholder,
            onInput: (e: Event) => set((e.target as HTMLInputElement).value),
          }),
        ])
      const select = (
        key: keyof typeof labels,
        value: string,
        choices: string[][],
        set: (next: string) => void,
      ) =>
        h('label', [
          t(key),
          h(
            'select',
            {
              value,
              onChange: (e: Event) =>
                set((e.target as HTMLSelectElement).value),
            },
            choices.map(([id, text]) => h('option', { value: id }, text)),
          ),
        ])
      function edit(item: RestConnector) {
        const available = props.fields.filter(
          (f) => !f.unavailableFor?.includes(item.id),
        )
        const variable = (
          key: 'field' | 'target',
          value: string,
          set: (path: string) => void,
          options = false,
        ) => {
          const label = t(key)
          return h('div', { class: 'fv-rest-variable' }, [
            label,
            h(VariablePicker, {
              label,
              locale: props.locale,
              current: value ? { scope: 'field', path: value } : undefined,
              sources: available
                .filter(
                  (f) =>
                    !f.path.startsWith('$') &&
                    scalarField(f) &&
                    (!options || f.options !== false),
                )
                .map(({ path, label, type }) => ({
                  scope: 'field' as const,
                  path,
                  label,
                  type,
                })),
              onSelect: ({ path }: VariableSource) => set(path),
            }),
          ])
        }
        const { output, parameters } = item
        const patch = (change: Partial<RestConnector>) =>
          update(
            doc.connectors.map((c) => (c === item ? { ...c, ...change } : c)),
          )
        const body = bodies.editor(
          item,
          available,
          props.locale,
          patch,
          props.loadMonaco,
        )
        const bind = (change: Partial<ConnectorOutput>) =>
          patch({ output: { ...output, ...change } as ConnectorOutput })
        function param(p: ConnectorParameter, i: number) {
          const set = (next: ConnectorParameter) =>
            patch({
              parameters: parameters.map((v, j) => (j === i ? next : v)),
            })
          return h('div', { class: 'fv-rest-row fv-rest-param' }, [
            input('key', p.name, (name) => set({ ...p, name })),
            select(
              'from',
              'field' in p ? 'field' : 'fixed',
              [
                ['fixed', t('fixed')],
                ['field', t('field')],
              ],
              (mode) =>
                set(
                  mode === 'field'
                    ? { name: p.name, field: '' }
                    : { name: p.name, value: '' },
                ),
            ),
            'field' in p
              ? variable('field', p.field, (field) =>
                  set({ name: p.name, field }),
                )
              : input('fixed', p.value, (value) =>
                  set({ name: p.name, value }),
                ),
            button(t('remove'), () =>
              patch({ parameters: parameters.filter((_, j) => j !== i) }),
            ),
          ])
        }
        return h('fieldset', { key: item.id }, [
          h('legend', item.name || item.id),
          h('section', { class: 'fv-rest-request' }, [
            h('h3', [
              t('request'),
              h('span', { 'data-method': item.method }, item.method),
            ]),
            h('div', { class: 'fv-rest-row' }, [
              input('name', item.name, (name) => patch({ name })),
              select(
                'method',
                item.method,
                [
                  ['GET', 'GET'],
                  ['POST', 'POST'],
                ],
                (method) =>
                  method === 'GET'
                    ? body.parameters('GET')
                    : patch({ method: 'POST' }),
              ),
              button(t('remove'), () =>
                update(doc.connectors.filter((c) => c !== item)),
              ),
            ]),
            input('endpoint', item.url, (url) => patch({ url }), '/api/items'),
          ]),
          headerEditor(
            item,
            props.secrets,
            props.locale,
            (headers) => patch({ headers }),
            () => revisions.set(item.id, (revisions.get(item.id) ?? 0) + 1),
          ),
          h('section', { class: 'fv-rest-parameters' }, [
            h('div', { class: 'fv-body-heading' }, [
              h('h3', [
                item.body
                  ? item.body.kind === 'json'
                    ? t('body')
                    : props.locale?.startsWith('fr')
                      ? 'Corps de la requête'
                      : props.locale?.startsWith('es')
                        ? 'Cuerpo de la solicitud'
                        : 'Request body'
                  : t('parameters'),
                !item.body && h('span', parameters.length),
              ]),
              item.method === 'POST' && body.modes,
            ]),
            body.tree ?? [
              ...parameters.map(param),
              button(t('params'), () =>
                patch({ parameters: [...parameters, { name: '', value: '' }] }),
              ),
            ],
          ]),
          !body.invalid &&
            h(ConnectorTest, {
              secretRevision: revisions.get(item.id),
              connector: item,
              locale: props.locale,
              secrets: props.secrets,
              fields: props.fields,
              transport: props.transport,
              samples: props.samples,
              simulated: props.isSimulated?.(item),
              onMap: (output: ConnectorOutput) => patch({ output }),
            }),
          h('section', { class: 'fv-rest-response' }, [
            h('h3', [
              t('response'),
              output.field &&
                h('code', { class: 'fv-rest-binding' }, [
                  output.path || '$',
                  ' → ',
                  output.field,
                ]),
            ]),
            h('div', { class: 'fv-rest-row' }, [
              select(
                'result',
                output.kind,
                [
                  ['value', t('value')],
                  ['options', t('options')],
                ],
                (kind) => {
                  const field =
                    kind === 'options' &&
                    props.fields.find((f) => f.path === output.field)
                      ?.options === false
                      ? ''
                      : output.field
                  patch({
                    output:
                      kind === 'value'
                        ? { kind, field, path: output.path }
                        : {
                            kind: 'options',
                            field,
                            path: output.path,
                            label: 'label',
                            value: 'value',
                          },
                  })
                },
              ),
              variable(
                'target',
                output.field,
                (field) => bind({ field }),
                output.kind === 'options',
              ),
              input(
                'path',
                output.path,
                (path) => bind({ path }),
                'data.items',
              ),
            ]),
            output.kind === 'options' &&
              h('div', { class: 'fv-rest-row' }, [
                input(
                  'label',
                  output.label,
                  (label) => bind({ label }),
                  'name',
                ),
                input('id', output.value, (value) => bind({ value }), 'id'),
              ]),
          ]),
          !validConnectorDraft(
            { version: '1.0', connectors: [item] },
            props.fields,
          ) && h('p', { role: 'alert' }, t('invalid')),
        ])
      }
      function addFrom(preset?: Omit<RestConnector, 'id'>) {
        let n = 1
        while (doc.connectors.some((c) => c.id === 'rest-' + n)) n++
        update([
          ...doc.connectors,
          {
            name: 'API ' + n,
            url: '',
            method: 'GET',
            parameters: [],
            output: { kind: 'value', field: '', path: '' },
            ...preset,
            id: 'rest-' + n,
          },
        ])
      }
      const add = () => addFrom()
      const selected = doc.connectors.find(
        (item) => item.id === props.activeConnectorId,
      )
      return h('section', { class: 'fv-rest-editor' }, [
        slots.navigation?.({ add, addFrom }),
        h('p', t('hint')),
        ...(selected ? [selected] : doc.connectors).map(edit),
        !slots.navigation && button(t('add'), add),
      ])
    }
  },
})
export {
  connectorBodyAdapter,
  formDataAdapter,
  formDataSessionAdapter,
} from './structure'

export { connectorBodySessionAdapter } from './bodySession'
