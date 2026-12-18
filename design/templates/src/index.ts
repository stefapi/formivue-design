import type { RuleDocument } from '@formivue/rules'
import type { RuleScenario } from '@formivue/rules-inspector'

type Label = readonly [english: string, french: string, spanish: string]
type Translate = (label: Label) => string
const employee: Label = ['Employee', 'Salarié', 'Empleado']
const date: Label = ['Date', 'Date', 'Fecha']

export function projectTemplates(t: Translate = (label) => label[0]) {
  const catalog: {
    id: string
    title: string
    description: string
    fields: [string, string, string | number, 'DatePicker'?][]
    field: string
    target: string
    threshold: number
  }[] = [
    {
      id: 'leave',
      title: t([
        'Leave request',
        'Demande de congés',
        'Solicitud de vacaciones',
      ]),
      description: t([
        'Name a substitute for absences of 5 days or more.',
        'Indiquez un remplaçant à partir de 5 jours d’absence.',
        'Indica un sustituto a partir de 5 días de ausencia.',
      ]),
      fields: [
        ['employee', t(employee), 'Camille Martin'],
        [
          'start',
          t(['First day', 'Premier jour', 'Primer día']),
          '2027-05-10',
          'DatePicker',
        ],
        ['days', t(['Working days', 'Jours ouvrés', 'Días laborables']), 3],
        [
          'substitute',
          t(['Substitute', 'Remplaçant', 'Sustituto']),
          'Alex Garcia',
        ],
      ],
      field: 'days',
      target: 'substitute',
      threshold: 5,
    },
    {
      id: 'expenses',
      title: t(['Expense report', 'Note de frais', 'Informe de gastos']),
      description: t([
        'Explain expenses of €100 or more.',
        'Justifiez les dépenses à partir de 100 €.',
        'Justifica los gastos a partir de 100 €.',
      ]),
      fields: [
        ['employee', t(employee), 'Sam Rivera'],
        ['date', t(date), '2026-11-18', 'DatePicker'],
        [
          'purpose',
          t(['Purpose', 'Objet', 'Concepto']),
          t(['Train to Lyon', 'Train pour Lyon', 'Tren a Lyon']),
        ],
        ['amount', t(['Amount (€)', 'Montant (€)', 'Importe (€)']), 128],
        [
          'reason',
          t(['Justification', 'Justification', 'Justificación']),
          t(['Customer visit', 'Visite client', 'Visita a un cliente']),
        ],
      ],
      field: 'amount',
      target: 'reason',
      threshold: 100,
    },
    {
      id: 'audit',
      title: t(['Quality audit', 'Audit qualité', 'Auditoría de calidad']),
      description: t([
        'Specify a corrective action for any nonconformity.',
        'Précisez une action corrective dès la première non-conformité.',
        'Indica una acción correctiva ante cualquier no conformidad.',
      ]),
      fields: [
        ['site', t(['Site', 'Site', 'Centro']), 'Atelier 04'],
        ['inspector', t(['Auditor', 'Auditeur', 'Auditor']), 'Lou Chen'],
        ['date', t(date), '2026-12-01', 'DatePicker'],
        [
          'defects',
          t(['Nonconformities', 'Non-conformités', 'No conformidades']),
          1,
        ],
        [
          'actionPlan',
          t(['Corrective action', 'Action corrective', 'Acción correctiva']),
          t([
            'Replace labels',
            'Remplacer les étiquettes',
            'Sustituir las etiquetas',
          ]),
        ],
      ],
      field: 'defects',
      target: 'actionPlan',
      threshold: 1,
    },
  ]
  return catalog.map(
    ({ id, title, description, fields, field, target, threshold }) => {
      const properties: Record<string, Record<string, unknown>> = {}
      const input: Record<string, string | number> = {}
      for (const [key, label, value, component] of fields) {
        input[key] = value
        properties[key] = {
          type: typeof value,
          title: label,
          default: value,
          'x-designable-id': id + '-' + key,
          'x-component':
            component ?? (typeof value === 'number' ? 'NumberPicker' : 'Input'),
          'x-decorator': 'FormItem',
        }
      }
      const rules: RuleDocument = {
        version: '1.0',
        rules: [
          {
            id: id + '-required',
            name: description,
            when: { field, operator: 'gte', value: threshold },
            then: [{ action: 'setRequired', target, value: true }],
            else: [{ action: 'setRequired', target, value: false }],
          },
        ],
      }
      const expected = (required: boolean) => ({ [target]: { required } })
      const ruleScenarios: RuleScenario[] = [false, true].map((required) => ({
        name: required
          ? t(['At the threshold', 'Au seuil', 'En el umbral'])
          : t([
              'Below the threshold',
              'Sous le seuil',
              'Por debajo del umbral',
            ]),
        input: { ...input, [field]: required ? threshold : threshold - 1 },
        expected: expected(required),
        steps: [
          {
            interaction: {
              action: 'input',
              path: field,
              value: required ? threshold - 1 : threshold,
            },
            expected: expected(!required),
          },
        ],
      }))
      return {
        version: 1 as const,
        id,
        title,
        description,
        schema: { type: 'object' as const, properties },
        rules,
        ruleScenarios,
      }
    },
  )
}
export type ProjectTemplate = ReturnType<typeof projectTemplates>[number]
