import type { Engine } from '@formivue-design/core'
import type { DocumentProject } from '@formivue-design/data-model'
import { transformToTreeNode } from '@formivue-design/formivue-transformer'
import type { ConnectorDocument } from '@formivue/connectors'
import type { RuleDocument } from '@formivue/rules'
import type { RuleScenario } from '@formivue/rules-inspector'
import type { WorkflowDocument } from '@formivue/workflow'
import { message, type Message } from '../../../shared/language'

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

export const businessProfile = 'business-demo'

function field(
  id: string,
  title: Message,
  component = 'Input',
  value?: string | number,
) {
  return {
    type: component === 'NumberPicker' ? 'number' : 'string',
    title: message(title),
    'x-designable-id': 'travel-' + id,
    'x-component': component,
    'x-decorator': 'FormItem',
    ...(value === undefined ? {} : { default: value }),
  }
}

// Compose ordinary project documents so the demo uses the same editors,
// archive validators and preview bindings as a user-created project.
export function installBusinessDemo(engine: Engine, model: DocumentProject) {
  engine.setCurrentTree(
    transformToTreeNode({
      schema: {
        type: 'object',
        properties: {
          employee: field(
            'employee',
            ['Traveller', 'Voyageur', 'Viajero'],
            'Input',
            'Camille Martin',
          ),
          city: {
            ...field(
              'city',
              ['Destination', 'Destination', 'Destino'],
              'Select',
            ),
            enum: destinations(),
          },
          amount: field(
            'amount',
            ['Budget (€)', 'Budget (€)', 'Presupuesto (€)'],
            'NumberPicker',
            320,
          ),
          reason: field('reason', [
            'Justification',
            'Justification',
            'Justificación',
          ]),
          contact: field('contact', [
            'Contact in Madrid',
            'Contact à Madrid',
            'Contacto en Madrid',
          ]),
        },
      },
    }),
  )
  const threshold = { field: 'amount', operator: 'gte', value: 500 } as const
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
      input: { city: 'madrid', amount: 720 },
      expected: { reason: { required: true }, contact: { visible: true } },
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
        parameters: [],
        output: { kind: 'value', field: 'amount', path: 'quote.amount' },
      },
    ],
  }
  const workflow: WorkflowDocument = {
    version: '1.0',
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
        when: { ...threshold },
      },
    ],
  }
  model.generate(engine.getCurrentTree())
  model.setExtensions({ rules, ruleScenarios, connectors, workflow })
}
