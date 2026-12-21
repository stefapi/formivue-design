// Validate the definition and keep the destination required while the trip is international. Stop the subscription when leaving the editor.
// Valider la définition puis exiger une destination pour un déplacement international. Arrêter l’abonnement à la fermeture de l’éditeur.
import { createForm } from '@formivue/core'
import {
  createRuleRegistry,
  validateRuleDocument,
  createRuleEngine,
  ruleScope,
  canReadRulePath,
} from '@formivue/rules'
const rules: unknown = {
  version: '1.0',
  rules: [
    {
      id: 'trip',
      name: 'Destination',
      when: { field: 'country', operator: 'neq', value: 'FR' },
      then: [{ action: 'setRequired', target: 'city', value: true }],
      else: [{ action: 'setRequired', target: 'city', value: false }],
    },
  ],
}
validateRuleDocument(rules, createRuleRegistry())
const form = createForm()
const country = form.createField({ name: 'country', value: 'FR' })
const city = form.createField({ name: 'city' })
const engine = createRuleEngine({ form, rules })
engine.start()
country.setValue('BE')
console.log(city.required)
engine.stop()
const scope = ruleScope('rows.*.price')
console.log(canReadRulePath(scope, 'rows.*.quantity'))
