import { travelText, travelTitle } from './travel-language'
import type { ISchema } from '@formivue/vue'
import type { Expression } from '@formivue/shared/expressions'
import type { ReactionEntry } from '@formivue/json-schema'
import type { RestConnector } from '@formivue/connectors'
import { message, type Message } from '../../../shared/language'

const location = 'trip.tripGrid.tripColumn1.'
const literal = (value: string | boolean) =>
  ({ kind: 'literal', value }) as const
const reactions = (...entries: ReactionEntry[]) => ({
  'x-declarative-reactions': { version: 1 as const, entries },
})
const money = (value: Expression): Expression => ({
  kind: 'round',
  mode: 'halfUp',
  decimals: 2,
  value,
})
const computedAmount = (value: Expression) => ({
  readOnly: true,
  ...reactions({
    reaction: {
      dependencies: [],
      fulfill: [{ property: 'value', value: money(value) }],
    },
  }),
})

export const clearOffice = () =>
  reactions({
    effects: ['onFieldValueChange'],
    target: { kind: 'ref', scope: 'field', path: location + 'office' },
    reaction: {
      dependencies: [],
      fulfill: [{ property: 'value', value: literal('') }],
    },
  })
export const madridContact = () =>
  reactions({
    reaction: {
      dependencies: [
        {
          name: 'destination',
          source: { kind: 'ref', scope: 'field', path: location + 'city' },
        },
      ],
      when: {
        kind: 'binary',
        op: 'eq',
        left: { kind: 'ref', scope: 'dependency', path: 'destination' },
        right: literal('madrid'),
      },
      fulfill: [{ property: 'required', value: literal(true) }],
      otherwise: [{ property: 'required', value: literal(false) }],
    },
  })
export const officeOptions = () =>
  reactions({
    request: { connector: 'offices', mode: 'auto', debounceMs: 200 },
    reaction: { dependencies: [], fulfill: [] },
  })
export function officesConnector(): RestConnector {
  return {
    id: 'offices',
    name: message(['Local offices', 'Bureaux locaux', 'Oficinas locales']),
    method: 'GET',
    url: '/__formivue_demo__/offices',
    parameters: [{ name: 'city', field: 'city' }],
    output: {
      kind: 'options',
      field: 'office',
      path: 'offices',
      label: 'name',
      value: 'id',
    },
  }
}

export function expenseFields(): Record<string, ISchema> {
  const column = (
    key: string,
    label: Message,
    props: ISchema = {},
  ): ISchema => {
    const title = message(label)
    return {
      type: 'void',
      'x-component': 'ArrayTable.Column',
      ...travelTitle(label),
      properties: {
        [key]: {
          type: 'number',
          'x-component': 'NumberPicker',
          'x-designable-id': 'travel-' + key,
          ...travelText(label, 'aria-label'),
          'x-component-props': {
            'aria-label': title,
            ...(key === 'unitPrice' && { step: 0.01 }),
          },
          ...props,
        },
      },
    }
  }
  const addition: Message = [
    'Add expense',
    'Ajouter une dépense',
    'Añadir gasto',
  ]
  const total: Message = [
    'Estimated expenses (€)',
    'Frais estimés (€)',
    'Gastos estimados (€)',
  ]
  const action = (component: string, title: Message): ISchema => ({
    type: 'void',
    'x-component': 'ArrayTable.' + component,
    ...travelText(title, 'aria-label'),
    'x-component-props': { 'aria-label': message(title) },
  })
  return {
    expenses: {
      type: 'array',
      'x-component': 'ArrayTable',
      'x-designable-id': 'travel-expenses',
      default: [
        {
          expense: message(['Hotel', 'Hôtel', 'Hotel']),
          quantity: 2,
          unitPrice: 95,
        },
        {
          expense: message(['Meals', 'Repas', 'Comidas']),
          quantity: 3,
          unitPrice: 20,
        },
      ],
      items: {
        type: 'object',
        properties: {
          expenseColumn: column('expense', ['Expense', 'Poste', 'Concepto'], {
            type: 'string',
            'x-component': 'Input',
          }),
          quantityColumn: column(
            'quantity',
            ['Quantity', 'Quantité', 'Cantidad'],
            { minimum: 1, required: true },
          ),
          unitColumn: column(
            'unitPrice',
            ['Unit price (€)', 'Prix unitaire (€)', 'Precio unitario (€)'],
            { minimum: 0, required: true },
          ),
          subtotalColumn: column(
            'subtotal',
            ['Subtotal (€)', 'Sous-total (€)', 'Subtotal (€)'],
            computedAmount({
              kind: 'binary',
              op: 'multiply',
              left: { kind: 'ref', scope: 'row', path: 'quantity' },
              right: { kind: 'ref', scope: 'row', path: 'unitPrice' },
            }),
          ),
          actions: {
            type: 'void',
            'x-component': 'ArrayTable.Column',
            ...travelTitle(['Actions', 'Actions', 'Acciones']),
            properties: {
              up: action('MoveUp', [
                'Move up',
                'Monter la ligne',
                'Subir fila',
              ]),
              down: action('MoveDown', [
                'Move down',
                'Descendre la ligne',
                'Bajar fila',
              ]),
              remove: action('Remove', [
                'Remove expense',
                'Supprimer la dépense',
                'Eliminar gasto',
              ]),
            },
          },
        },
      },
      properties: {
        add: {
          type: 'void',
          ...travelText(addition, 'component'),
          'x-component': 'ArrayTable.Addition',
          'x-component-props': {
            title: message(addition),
            defaultValue: { expense: '', quantity: 1, unitPrice: 0 },
          },
        },
      },
    },
    expenseTotal: {
      type: 'number',
      'x-designable-id': 'travel-expenseTotal',
      'x-component': 'NumberPicker',
      'x-decorator': 'FormItem',
      title: message(total),
      ...travelText(total),
      ...computedAmount({
        kind: 'aggregate',
        op: 'sum',
        source: { kind: 'ref', scope: 'field', path: 'expenses.*.subtotal' },
      }),
    },
  }
}
