// Edit an order, validate its destination and move a row. The amount follows the row to its new address.
// Modifier une commande, valider sa destination et déplacer une ligne. Le montant suit la ligne à sa nouvelle adresse.
import { createForm, onFieldValueChange } from '@formivue/core'

const form = createForm({
  initialValues: { city: 'Paris', rows: [{ amount: 10 }, { amount: 25 }] },
})
const field = form.createField({ name: 'city' })
field.setRequired(true)
field.setValue('Lyon')
form.setFieldState('city', { title: 'Destination' })
console.log(form.getFieldState('city'), form.query('city').take())
await form.validate('city')
const rows = form.createArrayField({ name: 'rows' })
await rows.move(1, 0)
console.log(form.getValuesIn('rows.0.amount')) // 25
await rows.push({ amount: 40 })
await rows.remove(1)
const contact = form.createObjectField({ name: 'contact' })
await contact.addProperty('email', 'alice@example.org')
if (contact.existProperty('email')) await contact.removeProperty('email')
form.addEffects('trip', () => {
  onFieldValueChange('city', (city) => console.log(city.value))
})
form.setValuesIn('city', 'Tours')
form.removeEffects('trip')
await form.submit(async (values) => JSON.stringify(values))
await form.reset('city')
