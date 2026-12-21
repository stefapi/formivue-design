// Parse the button document before opening the action editor. An invalid definition throws before rendering. `parseActionDocument` takes an unknown input and returns a checked `ActionDocument`. Execution requires an action engine and handlers for the selected commands.
// Analysez le document du bouton avant d’ouvrir l’éditeur d’actions. Une définition invalide déclenche une exception avant le rendu. `parseActionDocument` accepte une entrée inconnue et renvoie un `ActionDocument` vérifié. L’exécution nécessite un moteur et des gestionnaires pour les commandes sélectionnées.
import { parseActionDocument } from '@formivue/actions'
import { ActionBuilder } from '@formivue-design/action-builder'
import { h } from 'vue'
const document = parseActionDocument({
  version: 1,
  events: { click: [{ id: 'check', type: 'form.validate' }] },
})
export const Editor = () => h(ActionBuilder, { document, fields: [] })
