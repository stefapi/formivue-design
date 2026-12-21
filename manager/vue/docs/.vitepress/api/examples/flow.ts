// Validate the address before moving to the summary. A failed next call leaves the current step unchanged. `steps` must have unique identifiers. `fields` selects the paths to validate. `next()` resolves to a boolean and `current` gives the active identifier.
// Validez l’adresse avant de passer au récapitulatif. Si next échoue, l’étape courante reste inchangée. `steps` exige des identifiants uniques. `fields` sélectionne les chemins à valider. `next()` se résout en booléen et `current` donne l’identifiant actif.
import { createFormFlow } from '@formivue/flow'
import { createForm } from '@formivue/core'
const form = createForm()
form.createField({ name: 'city', required: true, value: 'Lyon' })
const flow = createFormFlow(form, {
  steps: [{ id: 'address', fields: ['city'] }, { id: 'summary' }],
})
if (await flow.next()) console.log(flow.current)
