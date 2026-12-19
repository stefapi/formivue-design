import { h } from 'vue'
import { message, type Message } from '../../../shared/language'
import { businessIcon } from './businessButton'
import './travel.css'

function hint(
  icon: Parameters<typeof businessIcon>[0],
  title: Message,
  body: Message,
) {
  return h('li', [
    h('strong', [businessIcon(icon), message(title)]),
    message(body),
  ])
}

export const BusinessDemoGuide = () =>
  h('details', { class: 'travel-guide' }, [
    h('summary', [
      businessIcon('workflow'),
      h(
        'strong',
        message([
          'Travel request',
          'Demande de déplacement',
          'Solicitud de viaje',
        ]),
      ),
      h('span', message(['Test guide', 'Guide de test', 'Guía de prueba'])),
    ]),
    h('ol', [
      hint(
        'rules',
        ['1 · Preview', '1 · Aperçu', '1 · Vista previa'],
        [
          'Choose Paris and Flight to require a reason. Switch to Train and adjust the advance rate.',
          'Choisissez Paris et Avion pour rendre le motif obligatoire. Revenez au train et ajustez le taux d’avance.',
          'Elige París y Avión para exigir un motivo. Vuelve al tren y ajusta el anticipo.',
        ],
      ),
      hint(
        'connectors',
        ['2 · Travel quote', '2 · Devis de voyage', '2 · Presupuesto de viaje'],
        [
          'Choose Madrid and run Travel quote. Justify the €720 budget and start the workflow.',
          'Choisissez Madrid et exécutez le devis. Justifiez les 720 € et lancez le circuit.',
          'Elige Madrid y ejecuta el presupuesto. Justifica los 720 € e inicia el circuito.',
        ],
      ),
      hint(
        'workflow',
        ['3 · Finance', '3 · Finance', '3 · Finanzas'],
        [
          'Approve as manager. Return for changes, enter €1,500 and resubmit. Approve twice to trigger the policy check and director review.',
          'Approuvez, puis renvoyez pour correction. Soumettez 1 500 € et approuvez deux fois pour passer en Direction.',
          'Aprueba y pide cambios. Sube a 1500 € y reenvía. Dos aprobaciones activan el control del límite y la revisión de Dirección.',
        ],
      ),
      hint(
        'simulate',
        ['4 · Simulator', '4 · Simulateur', '4 · Simulador'],
        [
          'Replay all four scenarios. Open Workflow and select a node to inspect its conditions.',
          'Rejouez les quatre scénarios. Ouvrez le circuit et sélectionnez un nœud pour voir ses conditions.',
          'Reproduce los cuatro escenarios. Abre el circuito y selecciona un nodo para ver sus condiciones.',
        ],
      ),
    ]),
  ])
