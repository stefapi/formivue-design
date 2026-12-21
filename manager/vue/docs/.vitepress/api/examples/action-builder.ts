// Open the editor with a reset command. An empty field list is sufficient for a form-wide operation. `apply` supplies the edited action document and optionally a shared library. Handle `cancel` to close the editor without saving.
// Ouvrez l’éditeur avec une commande de réinitialisation. Une liste de champs vide suffit pour cette opération globale. `apply` transmet le document d’actions modifié et éventuellement une bibliothèque partagée. Traitez `cancel` pour fermer sans enregistrer.
import { h } from 'vue'
import { ActionBuilder } from '@formivue-design/action-builder'
import type { ActionDocument } from '@formivue/actions'
const document: ActionDocument = {
  version: 1,
  events: { click: [{ id: 'clear', type: 'form.reset' }] },
}
export const ResetEditor = () =>
  h(ActionBuilder, {
    document,
    fields: [],
    locale: 'fr',
    onApply: (next: ActionDocument) => console.log(next.events),
  })
