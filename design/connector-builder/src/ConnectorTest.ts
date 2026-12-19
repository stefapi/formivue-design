import {
  defineComponent,
  h,
  ref,
  shallowRef,
  watch,
  onBeforeUnmount,
  type PropType,
} from 'vue'
import {
  inspectConnector,
  previewConnectorRequest,
  type ConnectorInspection,
  connectorInputPaths,
  mapConnectorResponse,
  type RestConnector,
  type ConnectorOutput,
  type ConnectorTransport,
  type ConnectorSecrets,
} from '@formivue/connectors'
import { Inspector } from './Inspector'
import { responsePaths } from './paths'
import { secretInput, translate } from './headers'
import type { ConnectorField } from './index'

class InvalidSample extends Error {}

export const ConnectorTest = defineComponent({
  props: {
    samples: Object as PropType<Readonly<Record<string, string>>>,
    simulated: Boolean,
    connector: { type: Object as PropType<RestConnector>, required: true },
    transport: {
      type: Function as PropType<ConnectorTransport>,
    },
    secrets: { type: Object as PropType<ConnectorSecrets>, required: true },
    locale: String,
    secretRevision: Number,
    read: Function as PropType<(field: string) => unknown>,
    fields: Array as PropType<readonly ConnectorField[]>,
    onMap: Function as PropType<(output: ConnectorOutput) => void>,
  },
  setup(props) {
    const files = new Map<string, File[]>()
    const inputs = ref(new Map<string, string>())
    const result = shallowRef<ConnectorInspection>()
    const error = ref('')
    const busy = ref(false)
    let pending: AbortController | undefined
    function reset() {
      pending?.abort()
      pending = undefined
      busy.value = false
      error.value = ''
      result.value = undefined
    }
    onBeforeUnmount(reset)
    watch(() => props.secretRevision, reset)
    watch(
      () => {
        const { id, url, method, parameters, headers, body } = props.connector
        return JSON.stringify([id, url, method, parameters, headers, body])
      },
      () => {
        reset()
        files.clear()
        fileVersion.value++
      },
    )
    const fileVersion = ref(0)
    function sample(path: string) {
      return (
        inputs.value.get(path) ??
        (props.samples &&
        Object.prototype.hasOwnProperty.call(props.samples, path)
          ? props.samples[path]
          : undefined)
      )
    }
    function read(path: string) {
      if (props.read) return props.read(path)
      if (files.has(path)) return files.get(path)
      const raw = sample(path) ?? ''
      const type = props.fields?.find((f) => f.path === path)?.type
      if (type === 'object' || type === 'array') {
        if (!raw.trim()) return undefined
        let data: unknown
        try {
          data = JSON.parse(raw)
        } catch {
          throw new InvalidSample()
        }
        if (
          type === 'array'
            ? Array.isArray(data)
            : data && typeof data === 'object' && !Array.isArray(data)
        )
          return data
        throw new InvalidSample()
      }
      if (type === 'number') return raw.trim() ? Number(raw) : undefined
      if (type === 'boolean') return raw === 'true'
      return raw
    }
    async function run(offline = false) {
      reset()
      const controller = (pending = new AbortController())
      busy.value = true
      const t = translate(props.locale)
      const item = props.connector
      try {
        if (
          !item.body &&
          !props.read &&
          connectorInputPaths(item).some(
            (path) => read(path) === undefined || Number.isNaN(read(path)),
          )
        ) {
          error.value = t(
            'Check the test values.',
            'Vérifiez les valeurs de test.',
            'Comprueba los valores de prueba.',
          )
          return
        }
        const report: ConnectorInspection =
          offline || !props.transport
            ? {
                request: previewConnectorRequest(
                  item,
                  read,
                  props.secrets.resolve,
                ),
              }
            : await inspectConnector(
                item,
                read,
                props.transport,
                controller.signal,
                props.secrets.resolve,
              )
        if (controller.signal.aborted) return
        result.value = report
        switch (report.error) {
          case 'network':
            error.value = t(
              'Check the network and CORS.',
              'Vérifiez le réseau et les autorisations CORS.',
              'Comprueba la red y CORS.',
            )
            break
          case 'json':
            error.value = t(
              'Invalid JSON response',
              'Réponse JSON invalide',
              'Respuesta JSON no válida',
            )
            break
          case 'http':
            error.value = 'HTTP ' + report.status
            break
          case 'secrets':
            error.value = t(
              'Enter the session secrets.',
              'Saisissez les secrets de session.',
              'Introduce los secretos de sesión.',
            )
            break
        }
      } catch (e) {
        if (!controller.signal.aborted)
          error.value =
            e instanceof Error && e.message === 'Missing multipart file'
              ? t(
                  'Select local files before testing.',
                  'Sélectionnez des fichiers locaux avant le test.',
                  'Selecciona archivos locales antes de probar.',
                )
              : e instanceof InvalidSample
                ? t(
                    'Check the JSON test values.',
                    'Vérifiez les données JSON de test.',
                    'Comprueba los datos JSON de prueba.',
                  )
                : item.body &&
                    e instanceof Error &&
                    /body (field|comparison|operands|calculation|expansion)/i.test(
                      e.message,
                    )
                  ? t(
                      'Check list data, row paths and numeric operands. Division by zero is not allowed.',
                      'Vérifiez les listes, les chemins de ligne et les nombres. La division par zéro est interdite.',
                      'Comprueba las listas, las rutas de fila y los números. No se permite dividir por cero.',
                    )
                  : t(
                      'Check the URL, headers and field values.',
                      'Vérifiez l’URL, les en-têtes et les valeurs des champs.',
                      'Comprueba la URL, las cabeceras y los valores.',
                    )
      } finally {
        if (pending === controller) {
          busy.value = false
          pending = undefined
        }
      }
    }
    return () => {
      const t = translate(props.locale)
      const item = props.connector
      const out = item.output
      const paths = connectorInputPaths(item)
      const response = result.value
      function suggestions(data: unknown) {
        const { arrays, scalars } = responsePaths(data)
        const choose = (
          title: string,
          keys: string[],
          current: string | undefined,
          set: (path: string) => void,
        ) =>
          keys.length > 0 &&
          h('label', [
            title,
            h(
              'select',
              {
                value:
                  current !== undefined && keys.includes(current)
                    ? String(keys.indexOf(current))
                    : '',
                onChange: (e: Event) => {
                  const el = e.target as HTMLSelectElement
                  if (el.value) set(keys[Number(el.value)])
                },
              },
              [
                h('option', { value: '', disabled: true }, '—'),
                ...keys.map((key, i) =>
                  h('option', { value: String(i) }, key || '$'),
                ),
              ],
            ),
          ])
        const columns = (path: string) =>
          responsePaths(arrays.get(path)?.[0]).scalars.filter(Boolean)
        return h('div', { class: 'fv-rest-suggestions' }, [
          choose(
            t('Use a value', 'Utiliser une valeur', 'Usar un valor'),
            scalars,
            out.kind === 'value' ? out.path : undefined,
            (path) => props.onMap?.({ kind: 'value', field: out.field, path }),
          ),
          choose(
            t('Use a list', 'Utiliser une liste', 'Usar una lista'),
            [...arrays.keys()],
            out.kind === 'options' ? out.path : undefined,
            (path) => {
              const keys = columns(path)
              const field =
                props.fields?.find((f) => f.path === out.field)?.options ===
                false
                  ? ''
                  : out.field
              const id = keys.find((k) => /^(id|value|key|code)$/i.test(k))
              const label =
                keys.find((k) => /^(name|label|title)$/i.test(k)) ??
                keys.find((k) => k !== id) ??
                keys[0] ??
                'label'
              props.onMap?.({
                kind: 'options',
                field,
                path,
                label,
                value:
                  id ?? keys.find((k) => k !== label) ?? keys[0] ?? 'value',
              })
            },
          ),
          out.kind === 'options' &&
            choose(
              t('Label', 'Libellé', 'Etiqueta'),
              columns(out.path),
              out.label,
              (label) => props.onMap?.({ ...out, label }),
            ),
          out.kind === 'options' &&
            choose(
              t('Value', 'Valeur', 'Valor'),
              columns(out.path),
              out.value,
              (value) => props.onMap?.({ ...out, value }),
            ),
        ])
      }
      function mapping(data: unknown) {
        try {
          const mapped = mapConnectorResponse(item, data)
          return mapped.kind === 'options'
            ? mapped.options.length + ' ' + t('choices', 'choix', 'opciones')
            : t('Scalar value found', 'Valeur trouvée', 'Valor encontrado')
        } catch {
          return t(
            'Check the output mapping',
            'Vérifiez la liaison de la réponse',
            'Verifica la asignación',
          )
        }
      }
      return h('section', { class: 'fv-rest-test' }, [
        props.read &&
          item.headers?.map(
            (h) =>
              'secret' in h &&
              secretInput(item, h, props.secrets, props.locale, reset),
          ),
        !props.read &&
          paths.length > 0 &&
          h(
            'div',
            { class: 'fv-rest-samples' },
            paths.map((path) => {
              const type = props.fields?.find((f) => f.path === path)?.type
              if (
                item.body?.kind === 'multipart' &&
                item.body.parts.some(
                  (p) => p.kind === 'file' && p.path === path,
                )
              )
                return h(
                  'label',
                  { key: 'file-' + fileVersion.value + '-' + path },
                  [
                    t('Test files', 'Fichiers de test', 'Archivos de prueba') +
                      ' · ' +
                      path,
                    h('input', {
                      type: 'file',
                      multiple: true,
                      onChange: (e: Event) => {
                        reset()
                        files.set(
                          path,
                          Array.from(
                            (e.target as HTMLInputElement).files ?? [],
                          ),
                        )
                      },
                    }),
                  ],
                )
              const attrs = {
                value: sample(path) ?? (type === 'boolean' ? 'false' : ''),
                onInput: (e: Event) => {
                  reset()
                  inputs.value.set(path, (e.target as HTMLInputElement).value)
                },
              }
              return h('label', { key: path }, [
                t('Test', 'Test', 'Prueba') + ' · ' + path,
                type === 'boolean'
                  ? h(
                      'select',
                      attrs,
                      ['false', 'true'].map((v) =>
                        h('option', { value: v }, v),
                      ),
                    )
                  : h('input', {
                      ...attrs,
                      placeholder:
                        type === 'array'
                          ? '[ … ]'
                          : type === 'object'
                            ? '{ … }'
                            : undefined,
                      type: type === 'number' ? 'number' : 'text',
                    }),
              ])
            }),
          ),
        h('div', { class: 'fv-rest-testbar' }, [
          props.transport &&
            h(
              'button',
              { type: 'button', onClick: () => (busy.value ? reset() : run()) },
              busy.value
                ? t('Cancel test', 'Annuler le test', 'Cancelar prueba')
                : t('Test', 'Tester', 'Probar'),
            ),
          h(
            'button',
            {
              type: 'button',
              disabled: busy.value,
              onClick: () => run(true),
              class: 'fv-rest-preview',
            },
            t('Preview', 'Aperçu', 'Vista previa'),
          ),
          h(
            'small',
            props.simulated
              ? t(
                  'Local simulation. No network request.',
                  'Simulation locale sans envoi réseau.',
                  'Simulación local sin envío de red.',
                )
              : props.transport
                ? t(
                    'Preview is offline. Test sends a real request.',
                    'Aperçu hors réseau. Tester envoie une requête réelle.',
                    'Vista sin conexión. Probar envía una solicitud real.',
                  )
                : t(
                    'No network request',
                    'Sans envoi réseau',
                    'Sin envío de red',
                  ),
          ),
          (response || error.value) &&
            h(
              'button',
              { type: 'button', onClick: reset },
              t('Clear', 'Effacer', 'Borrar'),
            ),
        ]),
        props.transport &&
          !props.simulated &&
          item.method === 'POST' &&
          h(
            'small',
            t(
              'A POST may change server data.',
              'Un POST peut modifier les données du serveur.',
              'Un POST puede modificar los datos del servidor.',
            ),
          ),
        error.value && h('p', { role: 'alert' }, error.value),
        response?.request.missingSecrets.length
          ? h(
              'small',
              t('Missing secrets', 'Secrets manquants', 'Secretos ausentes') +
                ' · ' +
                response.request.missingSecrets.join(', '),
            )
          : null,
        response &&
          h(
            Inspector,
            { report: response, locale: props.locale },
            {
              mapping: () => mapping(response.data),
              default: () => props.onMap && suggestions(response.data),
            },
          ),
      ])
    }
  },
})
