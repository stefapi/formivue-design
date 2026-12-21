// Validate a value read from the form. Await the result before displaying the error list for the empty city. `validate(value, rules, options)` resolves to an object with optional `error`, `warning` and `success` message arrays.
// Validez une valeur lue dans le formulaire. Attendez le résultat avant d’afficher les erreurs pour la ville vide. `validate(value, rules, options)` renvoie une promesse dont le résultat contient les tableaux de messages facultatifs `error`, `warning` et `success`.
import { validate } from '@formivue/validator'
import { createForm } from '@formivue/core'
const form = createForm({ initialValues: { city: '' } })
const result = await validate(form.values.city, { required: true })
console.log(result.error)
