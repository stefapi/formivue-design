import { h, shallowRef } from 'vue'
import { Button, Dialog } from '@formivue-design/vue-ui'
import { LifeCycleTypes, type Form } from '@formivue/core'
import {
  registerFeedbackActions,
  type ActionExecution,
  type ActionRegistry,
  type ActionTarget,
  type FeedbackRequest,
  type NotificationLevel,
} from '@formivue/actions'
import {
  CircleCheckIcon,
  CircleAlertIcon,
  InfoIcon,
  TriangleAlertIcon,
  XIcon,
} from '@lucide/vue'

const words = {
  confirm: ['Confirm', 'Confirmer', 'Confirmar'],
  question: [
    'Confirmation required',
    'Confirmation requise',
    'Confirmación necesaria',
  ],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  close: ['Dismiss', 'Fermer', 'Cerrar'],
  info: ['Information', 'Information', 'Información'],
  success: ['Success', 'Succès', 'Éxito'],
  warning: ['Warning', 'Attention', 'Aviso'],
  error: ['Error', 'Erreur', 'Error'],
  running: ['In progress', 'En cours', 'En curso'],
  denied: [
    'The application has not authorized this action.',
    'L’application n’a pas autorisé cette action.',
    'La aplicación no ha autorizado esta acción.',
  ],
  unavailable: [
    'Action unavailable',
    'Action indisponible',
    'Acción no disponible',
  ],
  cancelled: ['Action cancelled.', 'Action annulée.', 'Acción cancelada.'],
  stale: [
    'The form changed. Review it before trying again.',
    'Le formulaire a changé. Vérifiez-le avant de réessayer.',
    'El formulario ha cambiado. Revísalo antes de reintentar.',
  ],
  submit: [
    'Submission failed. Check whether the request was received before sending again.',
    'Envoi en échec. Vérifiez si la demande a été reçue avant de la renvoyer.',
    'Error de envío. Comprueba si se recibió la solicitud antes de volver a enviarla.',
  ],
  failed: [
    'The action failed. Check the current state before retrying.',
    'Échec de l’action. Vérifiez son état avant de réessayer.',
    'La acción falló. Revisa su estado antes de reintentar.',
  ],
  validation: [
    'Check the highlighted fields.',
    'Corrigez les champs signalés.',
    'Revisa los campos marcados.',
  ],
  connector: [
    'Check the connection and data mapping.',
    'Vérifiez la connexion et le mappage des données.',
    'Comprueba la conexión y el mapeo de datos.',
  ],
  workflow: [
    'Check the status of the request and your permissions.',
    'Vérifiez le statut de la demande et vos droits.',
    'Comprueba el estado de la solicitud y tus permisos.',
  ],
  host: [
    'The application could not complete the request.',
    'L’application n’a pas pu traiter la demande.',
    'La aplicación no pudo procesar la solicitud.',
  ],
}
type Word = keyof typeof words
const styles = {
  info: [
    InfoIcon,
    'border-sky-500/40 bg-sky-500/10 text-sky-900 dark:text-sky-200',
  ],
  success: [
    CircleCheckIcon,
    'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200',
  ],
  warning: [
    TriangleAlertIcon,
    'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200',
  ],
  error: [
    CircleAlertIcon,
    'border-destructive/40 bg-destructive/10 text-destructive',
  ],
} as const
function reason(result: ActionExecution): Word {
  const outcome = result.results[result.stepId]
  const code = outcome?.status === 'failed' ? outcome.error.code : ''
  if (code === 'submit_failed') return 'submit'
  if (code === 'validation_failed') return 'validation'
  if (code.startsWith('connector_')) return 'connector'
  if (code.startsWith('workflow_')) return 'workflow'
  if (code.startsWith('host_')) return 'host'
  return 'failed'
}
type Question = {
  id: number
  request: FeedbackRequest
  answer: (value: boolean | 'stale') => void
}
type Notice = {
  id: number
  level: NotificationLevel
  message?: string
  reason?: Word
  target?: ActionTarget
}
export function useActionFeedback(locale: () => string) {
  const t = (key: Word) =>
    words[key][
      locale()?.startsWith('fr') ? 1 : locale()?.startsWith('es') ? 2 : 0
    ]
  const queue = shallowRef<Question[]>([])
  const notices = shallowRef<Notice[]>([])
  let serial = 0
  function publish(notice: Omit<Notice, 'id'>) {
    notices.value = [...notices.value.slice(-3), { id: ++serial, ...notice }]
  }
  function sameTarget(a: ActionTarget, b: ActionTarget) {
    return a.nodeId === b.nodeId && a.rowId === b.rowId && a.event === b.event
  }
  function clearResult(target: ActionTarget) {
    notices.value = notices.value.filter(
      (n) => !n.target || !sameTarget(n.target, target),
    )
  }
  function report(result: ActionExecution, target: ActionTarget) {
    if (result.status === 'failed')
      publish({ target, level: 'error', reason: reason(result) })
    if (result.status === 'stale')
      publish({ target, level: 'warning', reason: 'stale' })
    if (result.status === 'cancelled')
      publish({ target, level: 'info', reason: 'cancelled' })
  }
  function bind(registry: ActionRegistry, form: Form) {
    const dispose = registerFeedbackActions(registry, {
      confirm: registry.resolve('ui.confirm')
        ? undefined
        : (request) =>
            new Promise<boolean | 'stale'>((resolve) => {
              const id = ++serial
              const abort = () => answer(false)
              const subscription = form.subscribe(({ type }) => {
                if (
                  type === LifeCycleTypes.ON_FORM_VALUES_CHANGE ||
                  type === LifeCycleTypes.ON_FORM_GRAPH_CHANGE ||
                  type === LifeCycleTypes.ON_FORM_UNMOUNT
                )
                  answer('stale')
              })
              let settled = false
              function answer(value: boolean | 'stale') {
                if (settled) return
                settled = true
                request.signal.removeEventListener('abort', abort)
                form.unsubscribe(subscription)
                queue.value = queue.value.filter((item) => item.id !== id)
                resolve(value)
              }
              queue.value = [...queue.value, { id, request, answer }]
              if (request.signal.aborted) abort()
              else
                request.signal.addEventListener('abort', abort, { once: true })
            }),
      notify: registry.resolve('ui.notify')
        ? undefined
        : ({ message, level }) => publish({ message, level }),
    })
    return () => {
      dispose()
      for (const item of queue.value) item.answer(false)
      notices.value = []
    }
  }
  function render() {
    const item = queue.value[0]
    return [
      item &&
        h(
          Dialog,
          {
            key: item.id,
            open: true,
            closable: false,
            width: 420,
            title: t('question'),
            description: item.request.message,
            'data-action-confirm': '',
            class: 'break-words rounded-2xl p-6 shadow-xl',
            onCancel: () => item.answer(false),
          },
          {
            footer: () => [
              h(
                Button,
                {
                  'data-action-decline': '',
                  onClick: () => item.answer(false),
                },
                () => t('cancel'),
              ),
              h(
                Button,
                {
                  type: 'primary',
                  'data-action-accept': '',
                  onClick: () => item.answer(true),
                },
                () => t('confirm'),
              ),
            ],
          },
        ),
      ...notices.value.map((n) =>
        h(
          'div',
          {
            key: n.id,
            role: n.level === 'error' ? 'alert' : 'status',
            'aria-atomic': 'true',
            'data-action-notice': n.level,
            class: [
              'mt-3 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
              styles[n.level][1],
            ],
          },
          [
            h(styles[n.level][0], {
              'aria-hidden': true,
              class: 'mt-0.5 size-5 shrink-0',
            }),
            h('div', { class: 'min-w-0 flex-1' }, [
              h('strong', { class: 'block font-semibold' }, t(n.level)),
              h(
                'p',
                { class: 'whitespace-pre-wrap break-words' },
                n.reason ? t(n.reason) : n.message,
              ),
            ]),
            h(
              Button,
              {
                type: 'text',
                size: 'small',
                class: 'size-7 shrink-0',
                'aria-label': t('close'),
                'data-action-dismiss': '',
                onClick: () => {
                  notices.value = notices.value.filter((v) => v !== n)
                },
              },
              () => h(XIcon, { 'aria-hidden': true }),
            ),
          ],
        ),
      ),
    ]
  }
  function confirming(target: ActionTarget) {
    return queue.value.some(({ request }) => sameTarget(request, target))
  }
  return { t, bind, render, confirming, clearResult, report }
}
