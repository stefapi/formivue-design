// Check the output against the available city field. Enable the save button only when the draft passes. `validConnectorDraft(document, fields)` returns a boolean. It checks the draft locally without sending the HTTP request.
// Vérifiez la sortie par rapport au champ city disponible. Activez le bouton de sauvegarde uniquement si le brouillon est valide. `validConnectorDraft(document, fields)` renvoie un booléen. La vérification locale du brouillon ne déclenche aucune requête HTTP.
import { validConnectorDraft } from '@formivue-design/connector-builder'
import type { ConnectorDocument } from '@formivue/connectors'
const draft: ConnectorDocument = {
  version: '1.0',
  connectors: [
    {
      id: 'cityLookup',
      name: 'Destination',
      method: 'GET',
      url: '/api/city',
      parameters: [],
      output: { kind: 'value', field: 'city', path: 'result.city' },
    },
  ],
}
const canSave = validConnectorDraft(draft, [{ path: 'city', type: 'string' }])
console.log(canSave)
