import type { ActionLibrary, ActionStep } from '@formivue/actions'
import { message, type Message } from '../../../shared/language'
import { travelText } from './travel-language'

export const financeThreshold = 500

// The same rules are applied before the standalone check and both submissions.
// The workflow host performs validation when it takes the submission snapshot.
export const travelLibrary = (): ActionLibrary => ({
  version: 1,
  actions: [
    {
      id: 'travel.policy',
      name: message([
        'Travel policy',
        'Conditions de voyage',
        'Política de viaje',
      ]),
      steps: [
        { id: 'budget', type: 'rules.apply', rule: 'budget' },
        { id: 'flight', type: 'rules.apply', rule: 'flight' },
      ],
    },
  ],
})
const policy: ActionStep = {
  id: 'policy',
  type: 'action.call',
  action: 'travel.policy',
}
function button(
  id: string,
  label: Message,
  icon: string,
  variant: string,
  ...click: ActionStep[]
) {
  return {
    type: 'void',
    'x-component': 'Button',
    'x-designable-id': 'travel-' + id,
    ...travelText(label, 'label'),
    'x-component-props': { label: message(label), icon, variant },
    'x-actions': { version: 1, events: { click } },
  }
}
function group(
  advanced: boolean,
  id: string,
  label: Message,
  properties: Record<string, object>,
) {
  return {
    type: 'void',
    'x-component': advanced ? 'ActionBar' : 'Card',
    'x-designable-id': 'travel-' + id,
    ...travelText(label, advanced ? 'label' : 'component'),
    'x-component-props': {
      [advanced ? 'label' : 'title']: message(label),
      class: 'travel-actions travel-' + id,
    },
    properties,
  }
}
export function travelActions(advanced: boolean) {
  return {
    requestActions: group(
      advanced,
      'requestActions',
      ['Traveller', 'Voyageur', 'Viajero'],
      {
        checkTrip: button(
          'checkTrip',
          ['Check request', 'Vérifier la demande', 'Verificar solicitud'],
          'ClipboardCheck',
          'default',
          policy,
          { id: 'validate', type: 'form.validate' },
          {
            id: 'route',
            type: 'condition',
            when: {
              kind: 'binary',
              op: 'gte',
              left: { kind: 'ref', scope: 'field', path: 'amount' },
              right: { kind: 'literal', value: financeThreshold },
            },
            then: [
              {
                id: 'finance',
                type: 'ui.notify',
                level: 'info',
                message: message([
                  'Manager and Finance review required.',
                  'Validation du responsable et de la finance requise.',
                  'Se requiere la aprobación del responsable y de finanzas.',
                ]),
              },
            ],
            else: [
              {
                id: 'manager',
                type: 'ui.notify',
                level: 'success',
                message: message([
                  'Ready for manager review.',
                  'Demande prête pour le responsable.',
                  'Solicitud lista para el responsable.',
                ]),
              },
            ],
          },
        ),
        sendTrip: button(
          'sendTrip',
          [
            'Send for approval',
            'Soumettre au responsable',
            'Enviar al responsable',
          ],
          'Send',
          'primary',
          policy,
          { id: 'send', type: 'workflow.submit' },
        ),
        reviseTrip: button(
          'reviseTrip',
          [
            'Resubmit correction',
            'Renvoyer la correction',
            'Reenviar corrección',
          ],
          'ArrowRight',
          'default',
          policy,
          { id: 'resend', type: 'workflow.resubmit' },
        ),
      },
    ),
    managerActions: group(
      advanced,
      'managerActions',
      ['Manager', 'Responsable', 'Responsable'],
      {
        returnTrip: button(
          'returnTrip',
          ['Request correction', 'Demander une correction', 'Pedir corrección'],
          'RotateCcw',
          'default',
          {
            id: 'revise',
            type: 'workflow.return',
            step: 'manager',
            comment: {
              kind: 'literal',
              value: message([
                'Please clarify the purpose of this trip.',
                'Merci de préciser l’objectif de la mission.',
                'Indica el motivo del viaje.',
              ]),
            },
          },
        ),
        rejectTrip: button(
          'rejectTrip',
          ['Reject request', 'Refuser la demande', 'Rechazar solicitud'],
          'none',
          'danger',
          {
            id: 'confirm',
            type: 'ui.confirm',
            message: message([
              'Reject this travel request? This ends the review.',
              'Refuser cette demande de déplacement et clôturer le circuit ?',
              '¿Rechazar esta solicitud y cerrar el circuito?',
            ]),
          },
          {
            id: 'decline',
            type: 'workflow.reject',
            step: 'manager',
            comment: {
              kind: 'literal',
              value: message([
                'Trip not authorized.',
                'Déplacement non autorisé.',
                'Viaje no autorizado.',
              ]),
            },
          },
        ),
        approveTrip: button(
          'approveTrip',
          [
            'Approve as manager',
            'Valider comme responsable',
            'Aprobar como responsable',
          ],
          'Check',
          'primary',
          { id: 'accept', type: 'workflow.approve', step: 'manager' },
        ),
      },
    ),
  }
}
