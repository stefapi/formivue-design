import { createForm } from '@formivue/core'
import { createRuleEngine } from '@formivue/rules'

const form = createForm()
const customer = form.createField({ name: 'customer' })
const siret = form.createField({ name: 'siret' })
const engine = createRuleEngine({
  form,
  rules: {
    version: '1.0',
    rules: [
      {
        id: 'registration',
        name: 'Company registration',
        when: { field: 'customer', operator: 'eq', value: 'company' },
        then: [
          { action: 'setVisible', target: 'siret', value: true },
          { action: 'setRequired', target: 'siret', value: true },
        ],
        else: [
          { action: 'setVisible', target: 'siret', value: false },
          { action: 'setRequired', target: 'siret', value: false },
        ],
      },
    ],
  },
})
engine.start()
for (const value of ['individual', 'company', 'individual']) {
  customer.value = value
  console.info(value, { visible: siret.visible, required: siret.required })
}
engine.stop()
