// Move to the review step, return to the first step, then finish the form.
// Passer au récapitulatif, revenir à la première étape puis terminer le formulaire.
import { createForm } from '@formivue/core'
import { createFormFlow } from '@formivue/flow'
const form = createForm({ initialValues: { city: 'Paris' } })
const flow = createFormFlow(form, {
  steps: [{ id: 'address' }, { id: 'summary' }],
})
await flow.goTo('summary')
if (flow.canGoBack) flow.back()
if (await flow.next()) await flow.finish((values) => console.log(values.city))
