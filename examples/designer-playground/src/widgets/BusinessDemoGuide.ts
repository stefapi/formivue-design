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

export const BusinessDemoGuide = ({ connected }: { connected?: boolean }) =>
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
          'Choose Madrid, enter a contact and run Travel quote. Justify the €720 budget and start the workflow.',
          'Choisissez Madrid, renseignez le contact et lancez le devis. Justifiez les 720 € et lancez le circuit.',
          'Elige Madrid, añade un contacto y ejecuta el presupuesto. Justifica los 720 € e inicia el circuito.',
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
      ...(connected
        ? [
            hint(
              'connectors',
              ['5 · Test a POST', '5 · Tester un POST', '5 · Probar un POST'],
              [
                'In Connectors, select Reserve trip. Preview the JSON, test it and inspect booking.reference. Try €999 for HTTP 409.',
                'Dans Connecteurs, ouvrez Réserver la mission. Prévisualisez le JSON, testez et inspectez booking.reference. Essayez 999 € pour obtenir HTTP 409.',
                'En Conectores, elige Reservar viaje. Revisa el JSON, prueba y busca booking.reference. Con 999 € obtendrás HTTP 409.',
              ],
            ),
            hint(
              'workflow',
              [
                '6 · Issue tickets',
                '6 · Émettre le billet',
                '6 · Emitir billete',
              ],
              [
                'Approve €720 twice. Booking feeds the XML ticket, accounting and message. At €999 the travel desk takes over.',
                'Approuvez deux fois les 720 €. La réservation alimente le billet XML, la comptabilité et le message. À 999 €, l’assistance prend le relais.',
                'Aprueba dos veces los 720 €. La reserva alimenta el billete XML, la contabilidad y el aviso. Con 999 € interviene asistencia.',
              ],
            ),
            hint(
              'connectors',
              ['7 · Receipts', '7 · Justificatifs', '7 · Justificantes'],
              [
                'Attach a file in Preview and run Submit receipts. Inspect the masked Bearer and API key. The file stays local.',
                'Dans l’aperçu, joignez un fichier et lancez Déposer les justificatifs. Inspectez le jeton Bearer et la clé API masqués. Le fichier reste local.',
                'Adjunta un archivo en la vista previa y ejecuta Enviar justificantes. El token y la clave están ocultos. El archivo queda en local.',
              ],
            ),
            hint(
              'workflow',
              ['8 · Resume', '8 · Reprendre', '8 · Reanudar'],
              [
                'Save at Finance, reload Preview and resume the instance. The first approval is preserved.',
                'Enregistrez à l’étape Finance, rechargez l’aperçu et reprenez le dossier. Le premier accord est conservé.',
                'Guarda en Finanzas, recarga la vista previa y reanuda el expediente. Se conserva la primera aprobación.',
              ],
            ),
          ]
        : []),
    ]),
  ])
