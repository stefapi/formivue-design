// Map a sample HTTP response without making a network request. Only the scalar branch writes to the form. `output.path` selects the response value and `output.field` identifies the destination. For a choice list, use the `options` branch to populate the field’s data source.
// Convertissez une réponse HTTP simulée sans requête réseau. Seule la branche scalaire écrit dans le formulaire. `output.path` sélectionne la valeur de réponse et `output.field` identifie la destination. Pour une liste de choix, utilisez la branche `options` pour alimenter la source du champ.
import { mapConnectorResponse, type RestConnector } from '@formivue/connectors'
import { createForm } from '@formivue/core'
const form = createForm()
const source: RestConnector = {
  id: 'lookup',
  name: 'Destination',
  method: 'GET',
  url: '/api/city',
  parameters: [],
  output: { kind: 'value', field: 'city', path: 'result.city' },
}
const mapped = mapConnectorResponse(source, { result: { city: 'Tours' } })
if (mapped.kind === 'value') form.setValuesIn(source.output.field, mapped.value)
