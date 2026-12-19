import {
  playgroundTransport,
  isPlaygroundPost,
} from '../service/structure-demo'
import { ConnectorTest } from '@formivue-design/connector-builder'
import { ConnectorSecretsKey } from '../service/connector-secrets'
import {
  createConnectorSecrets,
  connectorInputPaths,
} from '@formivue/connectors'
import { inject, defineComponent, h, ref, watch, type PropType } from 'vue'
import type { Form } from '@formivue/core'
import type {
  ConnectorDocument,
  ConnectorTransport,
  RestConnector,
} from '@formivue/connectors'
import { exampleLanguage, message } from '../../../shared/language'
import { formConnectors } from '../service/form-connectors'

export const ConnectorActions = defineComponent({
  props: {
    form: { type: Object as PropType<Form>, required: true },
    document: { type: Object as PropType<ConnectorDocument>, required: true },
    transport: Function as PropType<ConnectorTransport>,
  },
  setup(props) {
    const secrets =
      inject(ConnectorSecretsKey, undefined) ?? createConnectorSecrets()
    let session: ReturnType<typeof formConnectors>
    type Status = 'loading' | 'done' | 'failed' | 'stale'
    const statuses = ref(new Map<string, Status>())
    watch(
      [() => props.form, () => props.document, () => props.transport],
      (_, __, cleanup) => {
        session = formConnectors(
          props.form,
          props.transport ?? playgroundTransport,
          secrets.resolve,
        )
        statuses.value.clear()
        cleanup(session.dispose)
      },
      { immediate: true },
    )
    async function run(item: RestConnector) {
      const current = session
      statuses.value.set(item.id, 'loading')
      try {
        const applied = await current.run(item)
        if (current === session)
          statuses.value.set(item.id, applied ? 'done' : 'stale')
      } catch {
        if (current === session) statuses.value.set(item.id, 'failed')
      }
    }
    return () => {
      const labels = {
        loading: message(['Loading…', 'Chargement…', 'Cargando…']),
        failed: message([
          'Request failed. Check the fields, URL and response mapping.',
          'Échec de la requête. Vérifiez les champs, l’URL et la réponse.',
          'Error de solicitud. Comprueba los campos, la URL y la respuesta.',
        ]),
        stale: message([
          'Response ignored',
          'Réponse ignorée',
          'Respuesta ignorada',
        ]),
        done: message(['Updated', 'Mis à jour', 'Actualizado']),
      }
      return h(
        'section',
        { class: 'mb-3 grid gap-2 text-sm' },
        props.document.connectors.map((item) => {
          const status = statuses.value.get(item.id)
          const sources = connectorInputPaths(item)
          if (sources.some((key) => key.startsWith('$'))) return null
          return h(
            'div',
            { key: item.id, class: 'flex flex-wrap items-center gap-2' },
            [
              h(
                'button',
                {
                  type: 'button',
                  class: 'rounded border border-input px-2 py-1',
                  disabled: status === 'loading',
                  onClick: () => run(item),
                },
                message(['Run', 'Exécuter', 'Ejecutar']) + ' · ' + item.name,
              ),
              h(
                'code',
                item.method +
                  ' ' +
                  item.url +
                  (sources.length ? ' (' + sources.join(', ') + ')' : '') +
                  ' → ' +
                  item.output.field,
              ),
              h(ConnectorTest, {
                key: item.id,
                connector: item,
                secrets,
                transport: props.transport ?? playgroundTransport,
                simulated: !props.transport && isPlaygroundPost(item),
                locale: exampleLanguage.value,
                read: (path: string) => props.form.getValuesIn(path),
              }),
              status &&
                h(
                  'span',
                  { role: status === 'failed' ? 'alert' : 'status' },
                  labels[status],
                ),
            ],
          )
        }),
      )
    }
  },
})
