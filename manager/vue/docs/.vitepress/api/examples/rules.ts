// Apply a rule to a registered field. Evaluate once for a snapshot or use start and stop to track later changes. `form` supplies live fields and `rules` supplies a versioned definition. Read the updated field after `evaluate()`, which returns void.
// Appliquez une règle à un champ enregistré. Évaluez-la une fois ou utilisez start et stop pour suivre les changements. `form` fournit les champs actifs et `rules` la définition versionnée. Lisez le champ modifié après `evaluate()`, qui ne retourne aucune valeur.
import { createRuleEngine } from '@formivue/rules'
import { createForm } from '@formivue/core'
const form = createForm()
const city = form.createField({ name: 'city' })
const engine = createRuleEngine({
  form,
  rules: {
    version: '1.0',
    rules: [
      {
        id: 'trip',
        name: 'Destination',
        when: { always: true },
        then: [{ action: 'setRequired', target: 'city', value: true }],
      },
    ],
  },
})
engine.evaluate()
console.log(city.required)
