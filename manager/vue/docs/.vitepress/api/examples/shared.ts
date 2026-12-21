// Clone the nested values before editing a draft. The original form keeps Lyon. `clone` accepts a value and returns a copy. Its declaration uses `any`, so type the draft before exposing it to callers.
// Copiez les valeurs imbriquées avant de modifier le brouillon. Le formulaire d’origine conserve Lyon. `clone` reçoit une valeur et en renvoie une copie. Sa déclaration utilise `any`. Typez le brouillon avant de le transmettre à d’autres fonctions.
import { clone } from '@formivue/shared'
import { createForm } from '@formivue/core'
const form = createForm({ initialValues: { contact: { city: 'Lyon' } } })
const draft = clone(form.values)
draft.contact.city = 'Tours'
console.log(form.values.contact.city)
