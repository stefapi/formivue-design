// Observe the form until the returned disposer runs. A batch groups the two writes into one update. `autorun` executes immediately and tracks the properties read by its callback. Calling the returned function removes those subscriptions.
// Observez le formulaire jusqu’à l’appel de la fonction de désabonnement. Le lot regroupe les deux écritures en une mise à jour. `autorun` s’exécute immédiatement et suit les propriétés lues dans son rappel. La fonction renvoyée supprime ces abonnements.
import { autorun, batch } from '@formivue/reactive'
import { createForm } from '@formivue/core'
const form = createForm({ initialValues: { city: 'Lyon', country: 'FR' } })
const stop = autorun(() => {
  console.log(form.values.city, form.values.country)
})
batch(() => {
  form.setValuesIn('city', 'Bruxelles')
  form.setValuesIn('country', 'BE')
})
stop()
