import { defineComponent, h, ref, watch, useId, type PropType } from 'vue'
import type { ConnectorInspection } from '@formivue/connectors'
import { translate } from './headers'

export const Inspector = defineComponent({
  props: {
    report: { type: Object as PropType<ConnectorInspection>, required: true },
    locale: String,
  },
  setup(props, { slots }) {
    const id = useId()
    const active = ref(props.report.durationMs === undefined ? 0 : 2)
    watch(
      () => props.report,
      (report) => {
        active.value = report.durationMs === undefined ? 0 : 2
      },
    )
    return () => {
      const t = translate(props.locale)
      const { request, status, data, durationMs, error } = props.report
      const names = [
        t('Request', 'Requête', 'Solicitud'),
        t('Body', 'Corps', 'Cuerpo'),
        t('Response', 'Réponse', 'Respuesta'),
      ]
      const preview = (text: string) =>
        h(
          'pre',
          { tabindex: 0 },
          text.length > 32000
            ? text.slice(0, 32000) +
                '\n… ' +
                t('Preview truncated', 'Aperçu tronqué', 'Vista truncada')
            : text,
        )
      function httpHint() {
        if (error !== 'http') return
        if (status === 401 || status === 403)
          return t(
            'Check the session credentials and access rights.',
            'Vérifiez les identifiants de session et les droits d’accès.',
            'Comprueba las credenciales y los permisos.',
          )
        if (status === 404 || status === 405)
          return t(
            'Check the URL and method.',
            'Vérifiez l’URL et la méthode HTTP.',
            'Comprueba la URL y el método.',
          )
        if (status === 429)
          return t(
            'Rate limit reached. Wait before retrying.',
            'Limite de requêtes atteinte. Patientez avant de réessayer.',
            'Límite de solicitudes alcanzado. Espera antes de volver a intentarlo.',
          )
        if (status !== undefined && status >= 500)
          return t(
            'Server error. Check whether the request was processed before retrying.',
            'Erreur serveur. Vérifiez si la requête a été traitée avant de la renvoyer.',
            'Error del servidor. Comprueba si se procesó la solicitud antes de reenviarla.',
          )
        return t(
          'Check the parameters, headers and body.',
          'Vérifiez les paramètres, les en-têtes et le corps.',
          'Comprueba los parámetros, las cabeceras y el cuerpo.',
        )
      }
      function panel() {
        if (active.value === 0)
          return [
            h('div', { class: 'fv-rest-url' }, [
              h('b', request.method),
              h('code', request.url),
            ]),
            h(
              'dl',
              Object.entries(request.headers).flatMap(([key, value]) => [
                h('dt', key),
                h('dd', value),
              ]),
            ),
          ]
        if (active.value === 1)
          return request.body === undefined
            ? h(
                'small',
                t(
                  'GET has no body.',
                  'Une requête GET n’a pas de corps.',
                  'GET no tiene cuerpo.',
                ),
              )
            : preview(request.body)
        if (data !== undefined)
          return [
            preview(JSON.stringify(data, null, 2)),
            !error && slots.default?.(),
          ]
        return h(
          'small',
          durationMs === undefined
            ? t(
                'Run a test to see the response.',
                'Lancez un test pour voir la réponse.',
                'Ejecuta una prueba para ver la respuesta.',
              )
            : t(
                'No JSON response.',
                'Aucune réponse JSON.',
                'Sin respuesta JSON.',
              ),
        )
      }
      return h('div', { class: 'fv-rest-inspector' }, [
        h(
          'div',
          { class: 'fv-rest-summary', 'data-error': !!error, role: 'status' },
          [
            h(
              'strong',
              durationMs === undefined
                ? t(
                    'Offline preview',
                    'Aperçu hors réseau',
                    'Vista sin conexión',
                  )
                : status === undefined
                  ? t('No response', 'Sans réponse', 'Sin respuesta')
                  : 'HTTP ' + status,
            ),
            durationMs !== undefined && h('span', durationMs + ' ms'),
            httpHint(),
            !error && data !== undefined && slots.mapping?.(),
          ],
        ),
        h(
          'div',
          {
            role: 'tablist',
            'aria-label': t('HTTP details', 'Détails HTTP', 'Detalles HTTP'),
          },
          names.map((name, i) =>
            h(
              'button',
              {
                id: id + '-' + i,
                type: 'button',
                role: 'tab',
                'aria-controls': id + '-panel',
                'aria-selected': active.value === i,
                tabindex: active.value === i ? 0 : -1,
                onClick: () => (active.value = i),
                onKeydown: (event: KeyboardEvent) => {
                  const target = {
                    ArrowLeft: (i + 2) % 3,
                    ArrowRight: (i + 1) % 3,
                    Home: 0,
                    End: 2,
                  }[event.key]
                  if (target === undefined) return
                  event.preventDefault()
                  active.value = target
                  const button = event.currentTarget as HTMLButtonElement
                  button.parentElement
                    ?.querySelectorAll('button')
                    [target].focus()
                },
              },
              name,
            ),
          ),
        ),
        h(
          'div',
          {
            role: 'tabpanel',
            tabindex: 0,
            id: id + '-panel',
            'aria-labelledby': id + '-' + active.value,
          },
          panel(),
        ),
      ])
    }
  },
})
