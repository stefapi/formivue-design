import type { ActionType } from '@formivue/actions'
import { commands } from './model'
import { actionLabels as labels } from './labels'
const titles = {
  ...commands,
  ...labels,
  'form.patch': labels.patch,
  'field.setState': [
    'Update field state',
    'Modifier l’état du champ',
    'Modificar el estado del campo',
  ],
  'connector.run': labels.connector,
  'connector.cancel': [
    'Cancel request',
    'Annuler la requête',
    'Cancelar solicitud',
  ],
  'connector.refresh': [
    'Refresh data',
    'Actualiser les données',
    'Actualizar datos',
  ],
  'reaction.run': labels.reaction,
  'rules.apply': labels.applyRule,
  'rules.evaluate': labels.evaluateRule,
  'action.call': labels.global,
} as const
export const stepTitles: Record<ActionType, readonly string[]> = titles
