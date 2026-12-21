// Validate the JSON received from the editor before creating an approval instance. The role identifies who may review the request. `submit(actor, values)` takes the requester ID and form data. It returns the new state, here `pending`. Persist `snapshot()` to resume with `restoreWorkflow`.
// Validez le JSON reçu de l’éditeur avant de créer le circuit. Le rôle indique qui peut examiner la demande. `submit(actor, values)` reçoit l’identifiant du demandeur et les données du formulaire. Il renvoie le nouvel état, ici `pending`. Conservez `snapshot()` pour reprendre avec `restoreWorkflow`.
import { createForm } from '@formivue/core'
import { createWorkflow, validateWorkflowDocument } from '@formivue/workflow'
export function openWorkflow(input: unknown) {
  validateWorkflowDocument(input)
  return createWorkflow(input)
}
const workflow = openWorkflow({
  version: '1.0',
  name: 'Travel',
  steps: [{ id: 'review', name: 'Review', role: 'manager' }],
})
const form = createForm({ initialValues: { city: 'Lyon' } })
const state = workflow.submit('alice', form.values)
console.log(state.status)
