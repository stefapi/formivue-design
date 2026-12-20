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

interface GuideProps {
  workshopHref?: string
  onReport?: (language: string, state: string, id: string) => void
  connected?: boolean
  variants?: boolean
  actions?: boolean
  reactions?: boolean
  onNavigate?: (id: string) => void
}
function actionGuide(navigate: GuideProps['onNavigate']) {
  function path(id: string, title: Message, body: Message, link: Message) {
    return h('li', [
      h('strong', message(title)),
      message(body),
      h('div', [
        h(
          'button',
          { type: 'button', onClick: () => navigate?.('travel-' + id) },
          message(link),
        ),
      ]),
    ])
  }
  return h('section', { class: 'travel-action-guide' }, [
    h(
      'h3',
      message([
        'Explore button actions',
        'Explorer les actions des boutons',
        'Explorar las acciones de los botones',
      ]),
    ),
    h(
      'p',
      message([
        'In Preview, keep Lyon and €320. Use the buttons below the form. Reset the workflow between runs. Select a shortcut here to inspect a button in Properties.',
        'Dans l’aperçu, gardez Lyon et 320 €. Utilisez les boutons en bas du formulaire. Réinitialisez le circuit entre les essais. Ces raccourcis ouvrent les propriétés des boutons.',
        'En la vista previa, conserva Lyon y 320 €. Usa los botones al pie del formulario. Reinicia el circuito entre pruebas. Estos accesos abren las propiedades de los botones.',
      ]),
    ),
    h('ul', [
      path(
        'checkTrip',
        ['Approval', 'Accord', 'Aprobación'],
        [
          'Check the request, send it and approve as manager.',
          'Vérifiez la demande, soumettez-la puis validez comme responsable.',
          'Verifica la solicitud, envíala y aprueba como responsable.',
        ],
        ['Inspect check', 'Voir la vérification', 'Ver verificación'],
      ),
      path(
        'rejectTrip',
        ['Rejection', 'Refus', 'Rechazo'],
        [
          'Send the request. Cancel the rejection first, then confirm it.',
          'Soumettez la demande. Annulez d’abord le refus, puis confirmez-le.',
          'Envía la solicitud. Cancela el rechazo y luego confírmalo.',
        ],
        ['Inspect confirmation', 'Voir la confirmation', 'Ver confirmación'],
      ),
      path(
        'reviseTrip',
        ['Correction', 'Correction', 'Corrección'],
        [
          'Send, request a correction, explain the trip in Justification, then resubmit.',
          'Soumettez, demandez une correction, complétez la justification puis renvoyez la demande.',
          'Envía, pide una corrección, completa la justificación y vuelve a enviar.',
        ],
        ['Inspect resubmission', 'Voir le renvoi', 'Ver reenvío'],
      ),
    ]),
  ])
}
function examples(navigate: GuideProps['onNavigate']) {
  const choice = (id: string, label: Message) =>
    h(
      'button',
      { type: 'button', onClick: () => navigate?.('travel-' + id) },
      message(label),
    )
  return h('section', { class: 'travel-reactions' }, [
    h(
      'h3',
      message([
        'Explore reactions',
        'Explorer les réactions',
        'Explorar reacciones',
      ]),
    ),
    h(
      'p',
      message([
        'Select a field below to inspect its reactions in Properties. Try the changes in Preview.',
        'Sélectionnez un champ ci-dessous pour examiner ses réactions dans les propriétés. Testez-les dans l’aperçu.',
        'Elige un campo para ver sus reacciones en Propiedades. Prueba los cambios en Vista previa.',
      ]),
    ),
    h('ul', [
      h('li', [
        h(
          'strong',
          message([
            'Travel policy',
            'Conditions de voyage',
            'Política de viaje',
          ]),
        ),
        message([
          'Choose Madrid. The rule shows the contact and the reaction makes it required.',
          'Choisissez Madrid. La règle affiche le contact, la réaction le rend obligatoire.',
          'Elige Madrid. La regla muestra el contacto y la reacción lo hace obligatorio.',
        ]),
        h('div', [choice('contact', ['Contact', 'Contact', 'Contacto'])]),
      ]),
      h('li', [
        h(
          'strong',
          message([
            'Dependent lists',
            'Listes dépendantes',
            'Listas dependientes',
          ]),
        ),
        message([
          'Enable automatic loading for Local offices. Switch from Lyon to Madrid to refresh the list.',
          'Activez le suivi de Bureaux locaux. Passez de Lyon à Madrid pour actualiser la liste.',
          'Activa la carga automática de Oficinas locales. Cambia de Lyon a Madrid para actualizar la lista.',
        ]),
        h('div', [
          choice('city', ['Destination', 'Destination', 'Destino']),
          choice('office', ['Office', 'Bureau', 'Oficina']),
        ]),
      ]),
      h('li', [
        h(
          'strong',
          message([
            'Line calculations',
            'Calculs par ligne',
            'Cálculos por fila',
          ]),
        ),
        message([
          'Change hotel nights from 2 to 3. Expenses rise from €250 to €345. The requested budget stays separate.',
          'Passez de 2 à 3 nuits d’hôtel. Les frais passent de 250 € à 345 €. Le budget demandé reste indépendant.',
          'Cambia de 2 a 3 noches de hotel. Los gastos pasan de 250 € a 345 €. El presupuesto se mantiene aparte.',
        ]),
        h('div', [
          choice('subtotal', ['Subtotal', 'Sous-total', 'Subtotal']),
          choice('expenseTotal', ['Total', 'Total', 'Total']),
        ]),
      ]),
    ]),
  ])
}
export const BusinessDemoGuide = ({
  connected,
  variants,
  actions,
  reactions,
  onNavigate,
  workshopHref,
  onReport,
}: GuideProps) =>
  h('details', { class: 'travel-guide', open: !!onReport && !workshopHref }, [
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
    variants &&
      h('section', { class: 'travel-sources' }, [
        h(
          'h3',
          message([
            'Compare preview sources',
            'Comparer les sources de l’aperçu',
            'Comparar orígenes de la vista previa',
          ]),
        ),
        h(
          'p',
          message([
            'Use the top bar to switch trips. Choose Designer to return to Camille’s €320 trip to Lyon.',
            'Changez de mission dans la barre du haut. Choisissez Designer pour retrouver Camille à Lyon avec un budget de 320 €.',
            'Cambia de viaje en la barra superior. Elige Diseñador para volver al viaje de Camille a Lyon de 320 €.',
          ]),
        ),
        h('ol', [
          h('li', [
            h('strong', 'Madrid · 720 €'),
            message([
              'Nora needs a local contact and finance approval.',
              'Nora doit indiquer un contact local et obtenir le visa des finances.',
              'Nora necesita un contacto local y la aprobación de finanzas.',
            ]),
          ]),
          h('li', [
            h('strong', 'Madrid · 1 440 €'),
            message([
              'Draft · Six nights put the trip €240 over budget.',
              'Brouillon · Six nuits sur place portent le dépassement du plafond à 240 €.',
              'Borrador · Seis noches superan el límite en 240 €.',
            ]),
          ]),
          h('li', [
            h('strong', 'Paris · 380 €'),
            message([
              'Hugo travels by train. Only the manager needs to approve.',
              'Hugo prend le train. L’accord du responsable suffit.',
              'Hugo viaja en tren. Solo necesita la aprobación de su responsable.',
            ]),
          ]),
          h('li', [
            h('strong', 'Paris · 840 €'),
            message([
              'Draft · A rail strike forces a flight. Check the flight justification.',
              'Brouillon · Une grève impose un vol. Vérifiez le motif du vol.',
              'Borrador · Una huelga obliga a volar. Comprueba el motivo del vuelo.',
            ]),
          ]),
        ]),
      ]),
    workshopHref
      ? h(
          'a',
          { href: workshopHref, class: 'travel-workshop' },
          message([
            'Open the translation workshop in a separate project →',
            'Ouvrir l’atelier de traduction dans un projet séparé →',
            'Abrir el taller de traducción en otro proyecto →',
          ]),
        )
      : onReport && workshop(onReport),
    actions && actionGuide(onNavigate),
    reactions && examples(onNavigate),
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

function workshop(open: NonNullable<GuideProps['onReport']>) {
  const step = (
    title: Message,
    body: Message,
    language: string,
    state: string,
    id: string,
  ) =>
    h('li', [
      h('strong', message(title)),
      message(body),
      h('div', [
        h(
          'button',
          {
            type: 'button',
            onClick: () => open(language, state, 'travel-' + id),
          },
          message(['Inspect', 'Examiner', 'Examinar']) +
            ' · ' +
            language.toUpperCase() +
            ' · ' +
            message(title),
        ),
      ]),
    ])
  return h('section', { class: 'travel-translations' }, [
    h(
      'h3',
      message([
        'Translation workshop',
        'Atelier de traduction',
        'Taller de traducción',
      ]),
    ),
    h(
      'p',
      message([
        'Open a result to edit it. Check the language in Preview.',
        'Ouvrez un résultat pour le modifier. Vérifiez le rendu dans la langue choisie en aperçu.',
        'Abre un resultado para editarlo. Comprueba el idioma en la vista previa.',
      ]),
    ),
    h('ul', [
      step(
        ['Inheritance', 'Héritage', 'Herencia'],
        [
          'Follow the French traveller title to the data model.',
          'Retrouvez le titre Voyageur dans le modèle de données.',
          'Busca el título francés del viajero en el modelo de datos.',
        ],
        'fr',
        'inherited',
        'employee',
      ),
      step(
        ['Fallback', 'Repli', 'Respaldo'],
        [
          'Translate Train as Tren in Spanish. The value stays rail.',
          'Traduisez Train par Tren en espagnol. La valeur reste rail.',
          'Traduce Train como Tren. El valor sigue siendo rail.',
        ],
        'es',
        'fallback',
        'transport',
      ),
      step(
        ['Hidden hint', 'Indication masquée', 'Ayuda oculta'],
        [
          'Set the Spanish placeholder to Nombre completo and clear the name in Preview.',
          'Saisissez Nombre completo puis effacez le nom dans l’aperçu espagnol.',
          'Escribe Nombre completo y borra el nombre en la vista previa.',
        ],
        'es',
        'hidden',
        'employee',
      ),
      step(
        ['Bulk edit', 'Édition en masse', 'Edición masiva'],
        [
          'Export transport labels as CSV or preview a batch edit.',
          'Exportez les libellés de transport en CSV ou prévisualisez une modification groupée.',
          'Exporta las etiquetas de transporte en CSV o revisa los cambios en lote.',
        ],
        'es',
        '',
        'transport',
      ),
    ]),
  ])
}
