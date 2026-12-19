import { defineComponent, h, type PropType } from 'vue'
import {
  validateConnectorDocument,
  type ConnectorDocument,
  type RestConnector,
  type ConnectorOutput,
  type ConnectorParameter,
} from '@formivue/connectors'

export interface ConnectorField {
  path: string
  label?: string
  options?: boolean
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
  return doc.connectors.every(
    ({ output, parameters }) =>
      known.has(output.field) &&
      (output.kind === 'value' || known.get(output.field)?.options !== false) &&
      parameters.every((p) => !('field' in p) || known.has(p.field)),
  )
}

const labels = {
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
    'Use an HTTPS URL or a path starting with /. GET sends query parameters and POST sends JSON. Fixed values are stored in the project. Do not enter secrets.',
    'Utilisez une URL HTTPS ou un chemin commençant par /. GET envoie les paramètres dans l’URL, POST dans le corps JSON. Les valeurs fixes sont enregistrées dans le projet. Ne saisissez aucun secret.',
    'Usa HTTPS o una ruta que empiece por /. GET envía parámetros en la URL y POST en el cuerpo JSON. Los valores fijos se guardan en el proyecto. No incluyas secretos.',
  ],
  invalid: [
    'Check the URL, fields, parameter names and JSON paths.',
    'Vérifiez l’URL, les champs, les noms de paramètres et les chemins JSON.',
    'Comprueba la URL, los campos, los parámetros y las rutas JSON.',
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
    activeConnectorId: String,
  },
  emits: ['update:modelValue'],
  setup(props, { emit, slots }) {
    return () => {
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
      const fields = (options = false) => [
        ['', '—'],
        ...props.fields
          .filter((f) => !options || f.options !== false)
          .map((f) => [
            f.path,
            f.label && f.label !== f.path ? f.label + ' · ' + f.path : f.path,
          ]),
      ]
      function edit(item: RestConnector) {
        const { output, parameters } = item
        const patch = (change: Partial<RestConnector>) =>
          update(
            doc.connectors.map((c) => (c === item ? { ...c, ...change } : c)),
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
              ? select('field', p.field, fields(), (field) =>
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
                  patch({ method: method as RestConnector['method'] }),
              ),
              button(t('remove'), () =>
                update(doc.connectors.filter((c) => c !== item)),
              ),
            ]),
            input('endpoint', item.url, (url) => patch({ url }), '/api/items'),
          ]),
          h('section', { class: 'fv-rest-parameters' }, [
            h('h3', [t('parameters'), h('span', parameters.length)]),
            ...parameters.map(param),
            button(t('params'), () =>
              patch({ parameters: [...parameters, { name: '', value: '' }] }),
            ),
          ]),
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
              select(
                'target',
                output.field,
                fields(output.kind === 'options'),
                (field) => bind({ field }),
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
