import {
  playgroundTransport,
  isPlaygroundPost,
} from '../service/structure-demo'
import { ConnectorTest } from '@formivue-design/connector-builder'
import { ConnectorSecretsKey } from '../service/connector-secrets'
import {
  createConnectorSecrets,
  connectorReactionSource,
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
import {
  createReactionSources,
  type ReactionSourceState,
} from '@formivue/json-schema'
import { formConnectors } from '../service/form-connectors'

export const ConnectorActions = defineComponent({
  props: {
    form: { type: Object as PropType<Form>, required: true },
    document: { type: Object as PropType<ConnectorDocument>, required: true },
    shared: Object as PropType<ReturnType<typeof formConnectors>>,
    transport: Function as PropType<ConnectorTransport>,
  },
  setup(props) {
    const secrets =
      inject(ConnectorSecretsKey, undefined) ?? createConnectorSecrets()
    let session: ReturnType<typeof formConnectors>
    let remote: ReturnType<typeof createReactionSources>
    const states = ref(new Map<string, ReactionSourceState>())
    const pending = new Map<string, AbortController>()
    type Status = 'cancelled' | 'loading' | 'done' | 'failed' | 'stale'
    const statuses = ref(new Map<string, Status>())
    watch(
      [
        () => props.form,
        () => props.document,
        () => JSON.stringify(props.document),
        () => props.transport,
        () => props.shared,
      ],
      (_, __, cleanup) => {
        const shared = props.shared
        session =
          shared ??
          formConnectors(
            props.form,
            props.transport ?? playgroundTransport,
            secrets.resolve,
          )
        statuses.value.clear()
        states.value.clear()
        const sources = props.document.connectors.map((item) =>
          connectorReactionSource(
            item,
            props.transport ?? playgroundTransport,
            secrets.resolve,
          ),
        )
        remote = createReactionSources(props.form, sources, (id, state) => {
          if (state) states.value.set(id, state)
          else states.value.delete(id)
        })
        cleanup(() => {
          for (const controller of pending.values()) controller.abort()
          pending.clear()
          remote.dispose()
          if (!shared) session.dispose()
        })
      },
      { immediate: true },
    )
    async function run(item: RestConnector) {
      const controller = new AbortController()
      pending.set(item.id, controller)
      statuses.value.set(item.id, 'loading')
      try {
        const applied = await session.run(item, controller.signal)
        if (pending.get(item.id) === controller)
          statuses.value.set(
            item.id,
            controller.signal.aborted
              ? 'cancelled'
              : applied
                ? 'done'
                : 'stale',
          )
      } catch {
        if (pending.get(item.id) === controller)
          statuses.value.set(item.id, 'failed')
      } finally {
        if (pending.get(item.id) === controller) pending.delete(item.id)
      }
    }
    return () => {
      const labels = {
        idle: message(['Ready', 'Prêt', 'Listo']),
        waiting: message(['Waiting…', 'En attente…', 'En espera…']),
        blocked: message([
          'Condition not met',
          'Condition non remplie',
          'Condición no cumplida',
        ]),
        cancelled: message(['Cancelled', 'Annulé', 'Cancelado']),
        unavailable: message([
          'Incompatible connector',
          'Connecteur incompatible',
          'Conector incompatible',
        ]),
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
      const cards = props.document.connectors
        .map((item) => {
          const state = states.value.get(item.id)
          const status = state?.status ?? statuses.value.get(item.id)
          const auto = state?.mode === 'auto'
          const cancel = state
            ? state.enabled || status === 'loading' || status === 'waiting'
            : status === 'loading'
          const sources = connectorInputPaths(item)
          if (!state && sources.some((key) => key.startsWith('$'))) return null
          return h(
            'div',
            { key: item.id, class: 'flex flex-wrap items-center gap-2' },
            [
              h(
                'button',
                {
                  type: 'button',
                  class: 'rounded border border-input px-2 py-1',
                  disabled:
                    status === 'unavailable' || (!auto && status === 'blocked'),
                  onClick: () =>
                    state
                      ? cancel
                        ? remote.cancel(item.id)
                        : remote.run(item.id)
                      : cancel
                        ? pending.get(item.id)?.abort()
                        : run(item),
                },
                (cancel
                  ? message(['Cancel', 'Annuler', 'Cancelar'])
                  : auto
                    ? message([
                        'Enable automatic loading',
                        'Activer le suivi',
                        'Activar la carga automática',
                      ])
                    : message(['Run', 'Exécuter', 'Ejecutar'])) +
                  ' · ' +
                  item.name,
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
              !sources.some((key) => key.startsWith('$')) &&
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
        })
        .filter(Boolean)
      if (!cards.length) return null
      const failed =
        [...states.value.values()].some((state) => state.status === 'failed') ||
        [...statuses.value.values()].includes('failed')
      return h('details', { class: 'preview-sources' }, [
        h('summary', [
          message(['Connectors', 'Connecteurs', 'Conectores']),
          h('b', String(cards.length)),
          failed && h('span', { role: 'alert' }, labels.failed),
        ]),
        h('section', { class: 'grid gap-2 text-sm' }, cards),
      ])
    }
  },
})
