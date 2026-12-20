import type { ITreeNode } from '@formivue-design/core'
import { localeTags, messageFor, type Language } from '../../../shared/language'
import illustration from './canvas-welcome.svg'
import { chartSample } from './palette-chart-sample'
import { layoutSample } from './palette-layout-sample'

export type Translate = (en: string, fr: string, es: string) => string
type Props = Record<string, unknown>
const choices = (labels: string[]) =>
  labels.map((label) => ({ label, value: label }))

// Only change the serialized sample. Insertion uses the original resource.
export function paletteSample(
  key: string,
  nodes: ITreeNode[],
  language: Language,
) {
  const t: Translate = (...labels) => messageFor(language, labels)
  const locale = localeTags[language]
  const [original, ...rest] = nodes
  const props = { ...original.props }
  const settings = { ...props['x-component-props'] }
  props['x-component-props'] = settings
  const field = { ...original, props }
  const initialValues: Props = {}
  const configure = (options: Props) => Object.assign(settings, options)
  const show = (title: string, value?: unknown, options?: Props) => {
    props.title = title
    if (value !== undefined) props.default = value
    if (options) configure(options)
  }
  const choose = (title: string, labels: string[], multiple = false) => {
    props.enum = choices(labels)
    show(title, multiple ? [labels[0], labels[2]] : labels[0])
  }
  const traveller = t('Traveller', 'Voyageur', 'Viajero')
  const destination = t('Destination', 'Destination', 'Destino')
  const transport = t('Transport', 'Transport', 'Transporte')
  const hotel = t('Accommodation', 'Hébergement', 'Alojamiento')
  const meals = t('Meals', 'Repas', 'Comidas')
  const rail = t('Train', 'Train', 'Tren')
  const travel = t(
    'Business trip to Lyon',
    'Déplacement à Lyon',
    'Viaje de trabajo a Lyon',
  )
  const team = ['Camille Martin', 'Luis Vega', 'Anna Rossi', 'Jo Kim']
  const cities = [
    'Lyon',
    'Paris',
    'Bordeaux',
    'Madrid',
    t('Barcelona', 'Barcelone', 'Barcelona'),
    t('Valencia', 'Valence', 'Valencia'),
  ]
  const date = '2027-10-12'
  const end = '2027-10-14'
  const approved = t('Approved', 'Approuvé', 'Aprobado')
  const pending = t('Under review', 'En cours de validation', 'En revisión')
  const finance = t('Finance', 'Finances', 'Finanzas')
  const amount = t('Amount', 'Montant', 'Importe')
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
    }).format(n)
  const submittedOn = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(Date.UTC(2027, 9, 4))
  const submit = t('Request submitted', 'Demande envoyée', 'Solicitud enviada')
  const approval = t(
    'Manager approval',
    'Accord du responsable',
    'Aprobación del responsable',
  )
  const receipt = t('Train ticket', 'Billet de train', 'Billete de tren')
  switch (key) {
    case 'Input':
      show(t('Full name', 'Nom complet', 'Nombre completo'), team[0])
      break
    case 'Input.TextArea':
      show(
        t('Purpose of the trip', 'Objet du déplacement', 'Motivo del viaje'),
        t(
          'Lead a two-day design workshop with the Lyon team and review the prototype with our client.',
          'Animer deux jours d’ateliers avec l’équipe de Lyon et présenter le prototype à notre client.',
          'Dirigir dos días de talleres con el equipo de Lyon y presentar el prototipo al cliente.',
        ),
      )
      break
    case 'Password':
      show(
        t(
          'Travel account password',
          'Mot de passe du compte voyages',
          'Contraseña de la cuenta de viajes',
        ),
        'Demo-Only-27',
        { autocomplete: 'new-password' },
      )
      break
    case 'NumberPicker':
      show(
        t('Estimated expenses', 'Frais prévisionnels', 'Gastos previstos'),
        487.5,
        { format: 'currency', currency: 'EUR', locale, precision: 2, min: 0 },
      )
      break
    case 'Rate':
      show(t('Hotel rating', 'Note de l’hôtel', 'Valoración del hotel'), 4)
      break
    case 'Slider':
      show(
        t('Advance payment (%)', 'Avance sur frais (%)', 'Anticipo (%)'),
        60,
        { min: 0, max: 100, step: 5 },
      )
      break
    case 'Select':
      choose(
        t(
          'Main mode of transport',
          'Transport principal',
          'Transporte principal',
        ),
        [
          rail,
          t('Plane', 'Avion', 'Avión'),
          t('Rental car', 'Voiture de location', 'Coche de alquiler'),
        ],
      )
      break
    case 'TreeTransfer':
    case 'TreeSelect':
    case 'Cascader': {
      const france = t('France', 'France', 'Francia')
      const spain = t('Spain', 'Espagne', 'España')
      props.enum = [
        {
          label: france,
          value: 'fr',
          children: [
            {
              label: 'Auvergne-Rhône-Alpes',
              value: 'ara',
              children: choices(['Lyon', 'Grenoble']),
            },
            {
              label: 'Île-de-France',
              value: 'idf',
              children: choices(['Paris', 'Versailles']),
            },
          ],
        },
        { label: spain, value: 'es', children: choices(cities.slice(3)) },
      ]
      if (key === 'Cascader') show(destination, ['fr', 'ara', 'Lyon'])
      else
        show(
          t(
            'Participating offices',
            'Bureaux participants',
            'Oficinas participantes',
          ),
          ['Lyon', 'Madrid'],
          key === 'TreeSelect' ? { multiple: true } : undefined,
        )
      break
    }
    case 'Transfer':
    case 'TableTransfer': {
      const departments = [
        t('Sales', 'Ventes', 'Ventas'),
        finance,
        'Marketing',
        t('Operations', 'Opérations', 'Operaciones'),
      ]
      props.enum = team.map((label, i) => ({
        label,
        value: label,
        service: departments[i],
      }))
      show(
        t(
          'Workshop participants',
          'Participants à l’atelier',
          'Participantes del taller',
        ),
        [team[0]],
        key === 'Transfer'
          ? {
              titles: [
                t('Team', 'Équipe', 'Equipo'),
                t('Invited', 'Invités', 'Invitados'),
              ],
            }
          : {
              columns: [
                { key: 'label', title: t('Name', 'Nom', 'Nombre') },
                {
                  key: 'service',
                  title: t('Department', 'Service', 'Departamento'),
                },
              ],
            },
      )
      break
    }
    case 'Checkbox.Group':
      choose(
        t(
          'Expenses to reimburse',
          'Frais à rembourser',
          'Gastos reembolsables',
        ),
        [transport, meals, hotel],
        true,
      )
      break
    case 'Radio.Group':
      choose(
        t(
          'Ticket flexibility',
          'Conditions du billet',
          'Condiciones del billete',
        ),
        [
          t('Flexible', 'Flexible', 'Flexible'),
          t('Non-refundable', 'Non remboursable', 'No reembolsable'),
        ],
      )
      break
    case 'DatePicker':
      show(t('Departure date', 'Date de départ', 'Fecha de salida'), date)
      break
    case 'DatePicker.RangePicker':
      show(t('Hotel stay', 'Séjour à l’hôtel', 'Estancia en el hotel'), [
        date,
        end,
      ])
      break
    case 'TimePicker':
      show(t('Train departure', 'Départ du train', 'Salida del tren'), '08:45')
      break
    case 'TimePicker.RangePicker':
      show(t('Workshop hours', 'Horaires de l’atelier', 'Horario del taller'), [
        '09:30',
        '16:00',
      ])
      break
    case 'Upload':
    case 'Upload.Dragger':
      show(
        t('Receipts', 'Justificatifs', 'Justificantes'),
        [
          {
            uid: 'ticket',
            name: receipt + ' · Paris–Lyon.pdf',
            status: 'done',
            size: 182400,
            type: 'application/pdf',
          },
        ],
        {
          multiple: true,
          textContent:
            key === 'Upload'
              ? t(
                  'Add a receipt',
                  'Ajouter un justificatif',
                  'Añadir justificante',
                )
              : t(
                  'Drop receipts here or click to browse',
                  'Déposez vos justificatifs ici ou cliquez pour les choisir',
                  'Arrastra los justificantes aquí o haz clic para seleccionarlos',
                ),
        },
      )
      break
    case 'Switch':
      show(
        t(
          'Send a reminder the day before',
          'Envoyer un rappel la veille',
          'Enviar un recordatorio el día anterior',
        ),
        true,
      )
      break
    case 'Combobox':
      choose(destination, cities)
      break
    case 'ToggleGroup':
      choose(t('Travel class', 'Classe de voyage', 'Clase de viaje'), [
        'Standard',
        'Premium',
        t('Business', 'Affaires', 'Ejecutiva'),
      ])
      break
    case 'MultiDatePicker':
      show(t('Days on site', 'Jours sur site', 'Días presenciales'), [
        date,
        '2027-10-13',
        end,
      ])
      break
    case 'ColorPicker':
      show(
        t(
          'Team calendar colour',
          'Couleur du calendrier d’équipe',
          'Color del calendario del equipo',
        ),
        '#5742CDCC',
      )
      break
    case 'Matrix':
      show(
        t('Trip feedback', 'Bilan du déplacement', 'Evaluación del viaje'),
        { train: 'good', hotel: 'fair', food: 'good' },
        {
          rows: [
            { id: 'train', label: transport },
            { id: 'hotel', label: hotel },
            { id: 'food', label: meals },
          ],
          columns: [
            { id: 'poor', label: t('Poor', 'Insuffisant', 'Malo') },
            { id: 'fair', label: t('Fair', 'Correct', 'Aceptable') },
            { id: 'good', label: t('Excellent', 'Excellent', 'Excelente') },
          ],
        },
      )
      break
    case 'MatrixTable':
      show(
        t('Daily expenses (€)', 'Frais journaliers (€)', 'Gastos diarios (€)'),
        {
          out: { place: 'Paris', amount: 86, date },
          stay: { place: 'Lyon', amount: 240, date: end },
        },
        {
          rows: [
            { id: 'out', label: rail },
            { id: 'stay', label: hotel },
          ],
          columns: [
            { id: 'place', label: t('City', 'Ville', 'Ciudad'), type: 'text' },
            { id: 'amount', label: amount, type: 'number', min: 0 },
            { id: 'date', label: t('Date', 'Date', 'Fecha'), type: 'date' },
          ],
        },
      )
      break
    case 'Signature':
      show(
        t('Traveller signature', 'Signature du voyageur', 'Firma del viajero'),
      )
      props.description = t(
        'Draw or type your name to confirm the expense report.',
        'Dessinez votre signature ou saisissez votre nom pour confirmer la note de frais.',
        'Dibuja tu firma o escribe tu nombre para confirmar los gastos.',
      )
      break
    case 'RichText':
      show(
        t('Workshop agenda', 'Programme de l’atelier', 'Programa del taller'),
        '<p><strong>' +
          travel +
          '</strong></p><ul><li>09:30 · ' +
          t(
            'Customer interviews',
            'Entretiens clients',
            'Entrevistas con clientes',
          ) +
          '</li><li>14:00 · ' +
          t(
            'Prototype review',
            'Revue du prototype',
            'Revisión del prototipo',
          ) +
          '</li></ul>',
        { showCount: true },
      )
      break
    case 'MediaUpload':
      show(
        t(
          'Workshop materials',
          'Supports de l’atelier',
          'Materiales del taller',
        ),
        [
          {
            uid: 'visual',
            name:
              t(
                'Workshop cover',
                'Couverture de l’atelier',
                'Portada del taller',
              ) + '.svg',
            type: 'image/svg+xml',
            url: illustration,
            status: 'done',
          },
        ],
      )
      break
    case 'Address':
      show(
        t('Meeting venue', 'Lieu du rendez-vous', 'Lugar de reunión'),
        {
          street: '17 rue du Docteur Bouchut',
          line2: t('Room 204', 'Salle 204', 'Sala 204'),
          city: 'Lyon',
          region: 'Auvergne-Rhône-Alpes',
          postalCode: '69003',
          country: t('France', 'France', 'Francia'),
          latitude: 45.76,
          longitude: 4.85,
        },
        { autocomplete: false },
      )
      break
    case 'AutoComplete':
      show(
        t('Arrival station', 'Gare d’arrivée', 'Estación de llegada'),
        'Lyon',
      )
      props.enum = choices([
        'Lyon Part-Dieu',
        'Lyon Perrache',
        'Paris Gare de Lyon',
        'Paris Montparnasse',
      ])
      break
    case 'Mentions':
      show(
        t('Message to the team', 'Message à l’équipe', 'Mensaje al equipo'),
        t(
          '@luis, can you check the budget for #LYO-27?',
          '@luis, peux-tu vérifier le budget de #LYO-27 ?',
          '@luis, ¿puedes revisar el presupuesto de #LYO-27?',
        ),
      )
      props.enum = [
        { label: team[0], value: 'camille', prefix: '@' },
        { label: team[1], value: 'luis', prefix: '@' },
        { label: 'LYO-27', value: 'LYO-27', prefix: '#' },
      ]
      break
    case 'RangeSlider':
      show(t('Nightly rate', 'Tarif par nuit', 'Tarifa por noche'), [90, 160], {
        min: 50,
        max: 250,
        step: 5,
        unit: '€',
        marks: [50, 100, 150, 200, 250],
      })
      break
    case 'TagsInput':
      show(
        t(
          'Project keywords',
          'Mots-clés du projet',
          'Palabras clave del proyecto',
        ),
        ['Lyon', 'UX', t('Workshop', 'Atelier', 'Taller')],
      )
      break
    case 'InputOTP':
      show(
        t(
          'Booking verification code',
          'Code de vérification de la réservation',
          'Código de verificación de la reserva',
        ),
        '4827',
      )
      break
    case 'Descriptions':
      Object.assign(initialValues, {
        [traveller]: team[0],
        [destination]: 'Lyon',
        [transport]: rail,
        [amount]: money(487.5),
      })
      configure({ title: travel, fields: Object.keys(initialValues) })
      break
    case 'DataTable':
      configure({
        label: travel,
        columns: [
          { key: 'name', title: traveller },
          { key: 'city', title: destination },
          { key: 'state', title: t('Status', 'Statut', 'Estado') },
        ],
        rows: team.map((name, i) => ({
          id: i + 1,
          name,
          city: cities[i],
          state: i % 2 ? pending : approved,
        })),
        pageSize: 3,
        multiSort: true,
      })
      break
    case 'Calendar':
      configure({
        initialDate: date,
        locale,
        events: [
          { date, title: rail + ' · 08:45', status: 'event' },
          {
            date,
            title: t('Kick-off', 'Réunion de lancement', 'Reunión inicial'),
            status: 'busy',
          },
          {
            date: '2027-10-13',
            title: t('Workshop', 'Atelier', 'Taller'),
            status: 'event',
          },
          {
            date: end,
            title: t('Free afternoon', 'Après-midi libre', 'Tarde libre'),
            status: 'available',
          },
        ],
      })
      break
    case 'Avatar':
      configure({ alt: team[0], fallback: 'CM', size: 64 })
      break
    case 'HoverCard':
      configure({
        triggerText: t(
          'View fare conditions',
          'Voir les conditions du tarif',
          'Ver condiciones de la tarifa',
        ),
        title: 'Paris → Lyon · ' + money(86),
        message: t(
          'Free changes up to 24 hours before departure.',
          'Échange gratuit jusqu’à 24 heures avant le départ.',
          'Cambios gratuitos hasta 24 horas antes de la salida.',
        ),
      })
      break
    case 'Result':
      configure({
        title: t(
          'Booking confirmed',
          'Réservation confirmée',
          'Reserva confirmada',
        ),
        description:
          t(
            'Your ticket for Lyon has been sent by email.',
            'Votre billet pour Lyon a été envoyé par e-mail.',
            'Tu billete a Lyon se ha enviado por correo.',
          ) + ' · LYO-27',
      })
      break
    case 'Statistic':
      configure({
        title: t(
          'Travel expenses this quarter',
          'Frais de déplacement du trimestre',
          'Gastos de viaje del trimestre',
        ),
        amount: 18420.75,
        locale,
        format: 'currency',
        currency: 'EUR',
      })
      break
    case 'Progress':
      configure({
        title: t(
          'Confirmed participants',
          'Participants confirmés',
          'Participantes confirmados',
        ),
        current: 18,
        goal: 24,
      })
      break
    case 'QRCode':
      configure({
        title: t(
          'Workshop pass',
          'Badge d’accès à l’atelier',
          'Pase del taller',
        ),
        content: 'LYO-27-ATELIER-204',
        showText: true,
      })
      break
    case 'Badge':
      configure({ text: approved })
      break
    case 'Timeline':
      configure({
        title: travel,
        workflow: false,
        events: [
          {
            title: submit,
            date: submittedOn + ' · 09:15',
            description: team[0],
            status: 'info',
          },
          {
            title: approval,
            date: submittedOn + ' · 11:30',
            description: team[1],
            status: 'success',
          },
          {
            title: finance,
            description: pending + ' · ' + money(487.5),
            status: 'pending',
          },
        ],
      })
      break
    case 'Tour':
      configure({
        startText: t(
          'Explore trip approvals',
          'Découvrir le circuit de validation',
          'Explorar las aprobaciones',
        ),
        steps: [
          {
            title: travel,
            description: t(
              'Enter your travel dates and estimated expenses.',
              'Indiquez les dates et le montant prévisionnel des frais.',
              'Indica las fechas y los gastos previstos.',
            ),
          },
          {
            title: approval,
            description: t(
              'Your manager checks the dates and budget.',
              'Votre responsable vérifie les dates et le budget.',
              'Tu responsable revisa las fechas y el presupuesto.',
            ),
          },
          {
            title: finance,
            description: t(
              'Attach receipts after your trip to get reimbursed.',
              'Au retour, joignez vos justificatifs pour obtenir le remboursement.',
              'Adjunta los justificantes al volver para recibir el reembolso.',
            ),
          },
        ],
      })
      break
    default:
      if (!layoutSample(key, field, t, locale))
        configure(chartSample(key, t, locale))
  }
  return { children: [field, ...rest], initialValues }
}
