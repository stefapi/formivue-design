import type { DocumentProject } from '@formivue-design/data-model'
import { createFormDocumentVariant } from '@formivue-design/formivue-transformer'
import { message, type Message } from '../../../shared/language'

const hotel: Message = ['Hotel', 'Hôtel', 'Hotel']
const rail: Message = [
  'Return train',
  'Train aller-retour',
  'Tren de ida y vuelta',
]
const meals: Message = ['Meals', 'Repas', 'Comidas']
const line = (label: Message, quantity: number, unitPrice: number) => ({
  expense: message(label),
  quantity,
  unitPrice,
})

function budget(rate: number, ...expenses: ReturnType<typeof line>[]) {
  const amount = expenses.reduce(
    (sum, row) => sum + row.quantity * row.unitPrice,
    0,
  )
  return {
    expenses,
    amount,
    rate,
    advance: (amount * rate) / 100,
    expenseTotal: amount,
  }
}

// Use ordinary project variants and editable data.json drafts. Nothing is
// applied to the live preview, and the base remains selected in the editor.
export function installTravelVariants(model: DocumentProject) {
  const project = model.project.value!
  const madrid = {
    employee: 'Nora Benali',
    city: 'madrid',
    contact: 'Lucía Herrera',
    reason: message([
      'Launch workshop with the Madrid team',
      'Atelier de lancement avec l’équipe de Madrid',
      'Taller de lanzamiento con el equipo de Madrid',
    ]),
    ...budget(50, line(rail, 1, 300), line(hotel, 2, 150), line(meals, 4, 30)),
  }
  const paris = {
    employee: 'Hugo Perrin',
    city: 'paris',
    reason: message([
      'Client site audit',
      'Audit sur le site du client',
      'Auditoría en la sede del cliente',
    ]),
    ...budget(30, line(rail, 1, 180), line(hotel, 1, 140), line(meals, 2, 30)),
  }
  const trips = [
    {
      name: 'Madrid',
      initial: madrid,
      revision: {
        reason: message([
          'Extended launch and on-site training',
          'Prolongation pour former les équipes sur place',
          'Ampliación para formar al equipo local',
        ]),
        ...budget(
          60,
          line(rail, 1, 300),
          line(hotel, 6, 150),
          line(meals, 8, 30),
        ),
      },
    },
    {
      name: 'Paris',
      initial: paris,
      revision: {
        transport: 'air',
        services: ['hotel', 'taxi'],
        flightReason: message([
          'Rail strike during the audit',
          'Grève des trains pendant l’audit',
          'Huelga ferroviaria durante la auditoría',
        ]),
        ...budget(
          50,
          line(
            ['Return flight', 'Vol aller-retour', 'Vuelo de ida y vuelta'],
            1,
            540,
          ),
          line(hotel, 1, 140),
          line(meals, 2, 30),
          line(['Taxi', 'Taxi', 'Taxi'], 2, 50),
        ),
      },
    },
  ]
  const next = trips.reduce(
    (current, trip) => createFormDocumentVariant(current, trip.name),
    project,
  )
  const data = (trip: (typeof trips)[number], draft = false) => {
    const values = {
      ...project.base.data,
      ...trip.initial,
      ...(draft && trip.revision),
    }
    return {
      ...values,
      difference: values.amount - Number(project.base.data.limit),
    }
  }
  model.install({
    ...next,
    variants: next.variants.map((variant, i) => ({
      ...variant,
      data: data(trips[i]),
    })),
  })
  for (const trip of trips) {
    model.choose(trip.name)
    model.edit({
      ...model.files.value!,
      data: JSON.stringify(data(trip, true), null, 2),
    })
  }
  model.choose('')
}
