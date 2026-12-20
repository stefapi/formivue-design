import { installTravelVariants } from './travel-variants'
import {
  financeThreshold,
  travelActions,
  travelLibrary,
} from './travel-actions'
import {
  clearOffice,
  madridContact,
  officeOptions,
  officesConnector,
  expenseFields,
} from './travel-reactions'
import type { Engine } from '@formivue-design/core'
import type { DocumentProject } from '@formivue-design/data-model'
import { transformToTreeNode } from '@formivue-design/formivue-transformer'
import type { ConnectorDocument } from '@formivue/connectors'
import type { RuleDocument } from '@formivue/rules'
import type { RuleScenario } from '@formivue/rules-inspector'
import type { WorkflowDocument } from '@formivue/workflow'
import { message, type Message } from '../../../shared/language'

import {
  travelText,
  travelOption,
  travelLanguageSettings,
} from './travel-language'
import { policy } from '../../public/travel-policy.json'
import { cities } from '../../public/formivue-cities.json'

const destinations = () =>
  cities.map(({ id, name }) => ({ value: id, label: name }))

// Older travel canvases depended on manually running the connector.
export function restoreDemoDestinations(engine: Engine) {
  const city = engine.getCurrentTree().find((node) => node.id === 'travel-city')
  if (
    city?.props?.['x-component'] === 'Select' &&
    city.props.enum === undefined &&
    city.props['x-component-props']?.options === undefined
  ) {
    city.setProps({ enum: destinations() })
  }
}

export const businessProfile = 'business-demo-v8'

function field(
  id: string,
  title: Message,
  component = 'Input',
  value?: string | number,
  placeholder?: Message,
) {
  return {
    type: component === 'NumberPicker' ? 'number' : 'string',
    title: message(title),
    ...travelText(title, 'model', placeholder),
    'x-designable-id': 'travel-' + id,
    'x-component': component,
    'x-decorator': 'FormItem',
    ...(value === undefined ? {} : { default: value }),
  }
}

// Compose ordinary project documents so the demo uses the same editors,
// archive validators and preview bindings as a user-created project.
export function installBusinessDemo(
  engine: Engine,
  model: DocumentProject,
  indicators = false,
  posts: ConnectorDocument['connectors'] = [],
  reactions = false,
  translations = false,
  actions = false,
  advancedActions = false,
  variants?: 'data' | 'layouts',
) {
  const rail = travelOption('rail', ['Train', 'Train', 'Tren'])
  if (translations) delete rail['x-i18n'].es
  const employee = field(
    'employee',
    ['Traveller', 'Voyageur', 'Viajero'],
    'Input',
    'Camille Martin',
  )
  if (translations) {
    const hints = [
      'Name on ID',
      'Nom sur la pièce d’identité',
      'Nombre del documento',
    ] as const
    Object.assign(employee, {
      'x-component-props': { placeholder: message(hints) },
    })
    Object.assign(employee['x-i18n'].en, { props: { placeholder: hints[0] } })
    Object.assign(employee['x-i18n'].fr, { props: { placeholder: hints[1] } })
    Object.assign(employee['x-i18n'].es, { props: { placeholder: '' } })
  }
  const initialBudget = 320
  const initialRate = 50
  const share: Message = [
    'Advance share',
    'Part versée en avance',
    'Porcentaje anticipado',
  ]
  const amount = ['Budget (€)', 'Budget (€)', 'Presupuesto (€)'] as const
  const advance = ['Cash advance (€)', 'Avance (€)', 'Anticipo (€)'] as const
  const limit = ['Policy limit (€)', 'Plafond (€)', 'Límite (€)'] as const
  const difference = [
    'Budget − limit (€)',
    'Budget − plafond (€)',
    'Presupuesto − límite (€)',
  ] as const
  const number = (id: string, title: Message, value?: number) =>
    field(id, title, 'NumberPicker', value)
  const indicator = (sourcePath: string, title: Message) => ({
    type: 'void',
    ...travelText(title, 'component'),
    'x-component': 'Statistic',
    'x-component-props': {
      title: message(title),
      sourcePath,
      format: 'currency',
      currency: 'EUR',
      locale: message(['en-GB', 'fr-FR', 'es-ES']),
    },
  })
  const card = (
    id: string,
    title: Message,
    columns: Record<string, object>[],
  ) => ({
    type: 'void',
    'x-designable-id': 'travel-' + id,
    ...travelText(title, 'component'),
    'x-component': 'Card',
    'x-component-props': {
      title: message(title),
      class: 'travel-card travel-' + id,
    },
    properties: {
      [id + 'Grid']: {
        type: 'void',
        'x-component': 'FormGrid',
        'x-component-props': {
          minWidth: 180,
          maxColumns: columns.length,
          columnGap: 16,
          rowGap: 10,
        },
        properties: Object.fromEntries(
          columns.map((properties, i) => [
            id + 'Column' + i,
            {
              type: 'void',
              'x-component': 'FormGrid.GridColumn',
              properties,
            },
          ]),
        ),
      },
    },
  })
  const result = (id: string, title: Message) => ({
    ...field(id, title),
    readOnly: true,
  })
  engine.setCurrentTree(
    transformToTreeNode({
      form: {
        i18n: travelLanguageSettings(),
        ...(actions && { 'x-action-library': travelLibrary() }),
      },
      schema: {
        type: 'object',
        properties: {
          trip: card(
            'trip',
            ['01 · Trip details', '01 · Mission', '01 · Misión'],
            [
              {
                employee: {
                  ...employee,
                  required: true,
                  minLength: 3,
                  maxLength: 80,
                },
              },
              {
                city: {
                  ...field(
                    'city',
                    ['Destination', 'Destination', 'Destino'],
                    'Select',
                    'lyon',
                  ),
                  required: true,
                  enum: destinations(),
                  ...(reactions && clearOffice()),
                },
                ...(reactions && {
                  office: {
                    ...field(
                      'office',
                      ['Local office', 'Bureau local', 'Oficina local'],
                      'Select',
                    ),
                    ...officeOptions(),
                  },
                }),
                contact: {
                  ...(reactions && madridContact()),
                  ...field('contact', [
                    'Contact in Madrid',
                    'Contact à Madrid',
                    'Contacto en Madrid',
                  ]),
                  minLength: 2,
                },
              },
              {
                transport: {
                  ...field(
                    'transport',
                    ['Transport', 'Transport', 'Transporte'],
                    'Select',
                    'rail',
                  ),
                  required: true,
                  enum: [
                    rail,
                    travelOption('air', ['Flight', 'Avion', 'Avión']),
                  ],
                },
                flightReason: {
                  ...field('flightReason', [
                    'Why fly?',
                    'Motif du vol',
                    'Motivo del vuelo',
                  ]),
                  minLength: 5,
                },
              },
            ],
          ),
          budgetDetails: card(
            'budgetDetails',
            [
              '02 · Budget & advance',
              '02 · Budget et avance',
              '02 · Presupuesto y anticipo',
            ],
            [
              {
                amount: {
                  ...number('amount', amount, initialBudget),
                  required: true,
                  minimum: 1,
                  maximum: 10000,
                },
                reason: {
                  ...field(
                    'reason',
                    ['Justification', 'Justification', 'Justificación'],
                    'Input.TextArea',
                    undefined,
                    [
                      'Explain the purpose of this trip',
                      'Précisez l’objectif de la mission',
                      'Indica el motivo del viaje',
                    ],
                  ),
                  minLength: 5,
                  maxLength: 500,
                },
              },
              {
                rate: {
                  ...field(
                    'rate',
                    ['Advance (%)', 'Taux d’avance (%)', 'Anticipo (%)'],
                    'Slider',
                    initialRate,
                  ),
                  type: 'number',
                  minimum: 0,
                  maximum: 100,
                  'x-component-props': { min: 0, max: 100, step: 10 },
                },
                advance: {
                  ...number(
                    'advance',
                    advance,
                    (initialBudget * initialRate) / 100,
                  ),
                  readOnly: true,
                },
              },
              {
                limit: {
                  ...number('limit', limit, policy.limit),
                  readOnly: true,
                },
                difference: {
                  ...number(
                    'difference',
                    difference,
                    initialBudget - policy.limit,
                  ),
                  readOnly: true,
                },
              },
            ],
          ),
          ...(indicators
            ? {
                summary: card(
                  'summary',
                  [
                    '03 · Live estimate',
                    '03 · Estimation en direct',
                    '03 · Estimación en directo',
                  ],
                  [
                    { cash: indicator('advance', advance) },
                    { balance: indicator('difference', difference) },
                    {
                      usage: {
                        type: 'void',
                        ...travelText(share, 'component'),
                        'x-component': 'Progress',
                        'x-component-props': {
                          title: message(share),
                          sourcePath: 'advance',
                          goalPath: 'amount',
                          showValues: true,
                        },
                      },
                    },
                  ],
                ),
              }
            : {}),
          ...(reactions && {
            costs: card(
              'costs',
              [
                'Expense breakdown · per line',
                'Détail des frais · par ligne',
                'Desglose de gastos · por línea',
              ],
              [expenseFields()],
            ),
          }),
          ...(posts.length
            ? {
                documents: card(
                  'documents',
                  [
                    'Services & receipts',
                    'Services et justificatifs',
                    'Servicios y justificantes',
                  ],
                  [
                    {
                      services: {
                        ...field(
                          'services',
                          ['Services', 'Services', 'Servicios'],
                          'Checkbox.Group',
                        ),
                        type: 'array',
                        default: ['hotel', 'metro'],
                        enum: [
                          travelOption('hotel', ['Hotel', 'Hôtel', 'Hotel']),
                          travelOption('metro', ['Metro', 'Métro', 'Metro']),
                          travelOption('taxi', ['Taxi', 'Taxi', 'Taxi']),
                        ],
                      },
                    },
                    {
                      receipts: {
                        ...field(
                          'receipts',
                          ['Receipts', 'Justificatifs', 'Justificantes'],
                          'Upload',
                        ),
                        type: 'array',
                        'x-component-props': { multiple: true },
                      },
                    },
                    {
                      proofReference: result('proofReference', [
                        'Deposit receipt',
                        'Accusé de dépôt',
                        'Acuse de recibo',
                      ]),
                    },
                  ],
                ),
                tracking: card(
                  'tracking',
                  [
                    'Booking & accounting · €500+',
                    'Réservation et comptabilité · dès 500 €',
                    'Reserva y contabilidad · desde 500 €',
                  ],
                  [
                    {
                      reservation: result('reservation', [
                        'Reservation',
                        'Réservation',
                        'Reserva',
                      ]),
                      ticketNumber: result('ticketNumber', [
                        'Ticket',
                        'Billet',
                        'Billete',
                      ]),
                    },
                    {
                      ledgerEntry: result('ledgerEntry', [
                        'Accounting entry',
                        'Écriture comptable',
                        'Asiento contable',
                      ]),
                      notification: {
                        ...result('notification', [
                          'Message to traveller',
                          'Message au voyageur',
                          'Mensaje al viajero',
                        ]),
                        'x-component': 'Input.TextArea',
                      },
                    },
                  ],
                ),
              }
            : {}),
          ...(actions && travelActions(advancedActions)),
        },
      },
    }),
  )
  const threshold = {
    field: 'amount',
    operator: 'gte',
    value: financeThreshold,
  } as const
  const flight = {
    all: [
      { field: 'transport', operator: 'eq', value: 'air' },
      { field: 'city', operator: 'neq', value: 'madrid' },
    ],
  }
  const rules: RuleDocument = {
    version: '1.0',
    rules: [
      {
        id: 'budget',
        name: message([
          'Justify expenses from €500',
          'Justifier les frais dès 500 €',
          'Justificar gastos desde 500 €',
        ]),
        when: { ...threshold },
        then: [{ action: 'setRequired', target: 'reason', value: true }],
        else: [{ action: 'setRequired', target: 'reason', value: false }],
      },
      {
        id: 'madrid',
        name: message([
          'Madrid contact',
          'Contact à Madrid',
          'Contacto en Madrid',
        ]),
        when: { field: 'city', operator: 'eq', value: 'madrid' },
        then: [{ action: 'setVisible', target: 'contact', value: true }],
        else: [{ action: 'setVisible', target: 'contact', value: false }],
      },
      {
        id: 'flight',
        name: message([
          'Justify domestic flights',
          'Justifier les vols intérieurs',
          'Justificar vuelos nacionales',
        ]),
        when: flight,
        then: [
          { action: 'setVisible', target: 'flightReason', value: true },
          { action: 'setRequired', target: 'flightReason', value: true },
        ],
        else: [
          { action: 'setVisible', target: 'flightReason', value: false },
          { action: 'setRequired', target: 'flightReason', value: false },
        ],
      },
      {
        id: 'advance',
        name: message([
          'Calculate the advance',
          'Calculer l’avance',
          'Calcular el anticipo',
        ]),
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'advance',
            value: {
              formula: 'divide',
              rounding: { decimals: 2 },
              left: {
                formula: 'multiply',
                left: { field: 'amount' },
                right: { field: 'rate' },
              },
              right: 100,
            },
          },
        ],
      },
      {
        id: 'variance',
        name: message([
          'Compare budget to policy',
          'Comparer le budget au plafond',
          'Comparar presupuesto y límite',
        ]),
        when: { always: true },
        then: [
          {
            action: 'setValue',
            target: 'difference',
            value: {
              formula: 'subtract',
              left: { field: 'amount' },
              right: { field: 'limit' },
            },
          },
        ],
      },
    ],
  }
  const ruleScenarios: RuleScenario[] = [
    {
      name: message([
        'Cross the €500 threshold',
        'Franchir le seuil de 500 €',
        'Cruzar el umbral de 500 €',
      ]),
      input: { amount: 320, city: 'lyon' },
      expected: { reason: { required: false }, contact: { visible: false } },
      steps: [500, 499].map((value) => ({
        interaction: { action: 'input', path: 'amount', value },
        expected: { reason: { required: value === 500 } },
      })),
    },
    {
      name: message(['Madrid trip', 'Déplacement à Madrid', 'Viaje a Madrid']),
      input: {
        city: 'madrid',
        amount: 720,
        ...(reactions && {
          expenses: [
            { quantity: 2, unitPrice: 95 },
            { quantity: 3, unitPrice: 20 },
          ],
        }),
      },
      expected: { reason: { required: true }, contact: { visible: true } },
    },
    {
      name: message(['Domestic flight', 'Vol intérieur', 'Vuelo nacional']),
      input: {
        city: 'paris',
        transport: 'air',
        amount: 320,
        rate: 50,
        limit: 1200,
      },
      expected: {
        flightReason: { visible: true, required: true },
        advance: { value: 160 },
      },
      steps: [
        {
          interaction: { action: 'input', path: 'transport', value: 'rail' },
          expected: { flightReason: { visible: false, required: false } },
        },
      ],
    },
    {
      name: message([
        'Above the limit',
        'Dépassement du plafond',
        'Superar el límite',
      ]),
      input: { city: 'lyon', amount: 1500, rate: 50, limit: 1200 },
      expected: {
        advance: { value: 750 },
        difference: { value: 300 },
        reason: { required: true },
      },
    },
  ]
  const connectors: ConnectorDocument = {
    version: '1.0',
    connectors: [
      {
        id: 'cities',
        name: message(['Destinations', 'Destinations', 'Destinos']),
        method: 'GET',
        url: '/formivue-cities.json',
        parameters: [],
        output: {
          kind: 'options',
          field: 'city',
          path: 'cities',
          label: 'name',
          value: 'id',
        },
      },
      {
        id: 'quote',
        name: message([
          'Travel quote',
          'Devis de voyage',
          'Presupuesto de viaje',
        ]),
        method: 'GET',
        url: '/travel-quote.json',
        parameters: [
          { name: 'destination', field: 'city' },
          { name: 'transport', field: 'transport' },
        ],
        output: { kind: 'value', field: 'amount', path: 'quote.amount' },
      },
      {
        id: 'policy',
        name: message([
          'Travel policy',
          'Barème de voyage',
          'Política de viaje',
        ]),
        method: 'GET',
        url: '/travel-policy.json',
        parameters: [],
        output: { kind: 'value', field: 'limit', path: 'policy.limit' },
      },
      ...(reactions ? [officesConnector()] : []),
      ...posts,
    ],
  }
  const workflow: WorkflowDocument = {
    version: '2.0',
    name: message([
      'Travel request',
      'Demande de déplacement',
      'Solicitud de viaje',
    ]),
    steps: [
      {
        id: 'manager',
        name: message(['Manager', 'Responsable', 'Responsable']),
        role: 'manager',
      },
      {
        id: 'finance',
        name: message(['Finance', 'Finance', 'Finanzas']),
        role: 'finance',
      },
      {
        id: 'policy',
        kind: 'connector',
        ref: 'policy',
        name: message([
          'Check policy',
          'Charger le barème',
          'Consultar límite',
        ]),
      },
      {
        id: 'variance',
        kind: 'rule',
        ref: 'variance',
        name: message([
          'Calculate variance',
          'Calculer l’écart',
          'Calcular diferencia',
        ]),
      },
      {
        id: 'director',
        role: 'director',
        name: message(['Director', 'Direction', 'Dirección']),
      },
    ],
    transitions: [
      { from: null, on: 'submit', to: 'manager' },
      { from: 'manager', on: 'approve', to: 'finance', when: threshold },
      {
        from: 'finance',
        on: 'approve',
        to: 'policy',
        when: { field: 'amount', operator: 'gte', value: 1000 },
      },
      { from: 'policy', on: 'success', to: 'variance' },
      { from: 'policy', on: 'failure', to: 'director' },
      {
        from: 'variance',
        on: 'success',
        to: 'director',
        when: { field: 'difference', operator: 'gt', value: 0 },
      },
      { from: 'variance', on: 'failure', to: 'director' },
    ],
  }
  if (posts.length) {
    const chain = posts.filter((item) => item.id !== 'proof')
    for (const { id, name } of chain)
      workflow.steps.push({ id, name, kind: 'connector', ref: id })
    workflow.steps.push({
      id: 'support',
      role: 'support',
      name: message([
        'Travel desk',
        'Assistance voyages',
        'Asistencia de viajes',
      ]),
    })
    workflow.transitions.push(
      {
        from: 'finance',
        on: 'approve',
        to: 'booking',
        when: { field: 'amount', operator: 'lt', value: 1000 },
      },
      { from: 'variance', on: 'success', to: 'booking' },
      { from: 'director', on: 'approve', to: 'booking' },
    )
    chain.forEach(({ id }, index) => {
      const next = chain[index + 1]
      if (next)
        workflow.transitions.push({ from: id, on: 'success', to: next.id })
      workflow.transitions.push({ from: id, on: 'failure', to: 'support' })
    })
  }
  model.generate(engine.getCurrentTree())
  if (variants) installTravelVariants(model, variants === 'layouts')
  model.setExtensions({ rules, ruleScenarios, connectors, workflow })
}
