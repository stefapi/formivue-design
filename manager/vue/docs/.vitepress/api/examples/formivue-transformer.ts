// Split a canvas export and seed it with one value. Export the edited documents before releasing the session. `splitFormSchema` returns `ui`, `dataSchema` and `data`. `createFormDocument` turns these into a session exposing the form and compiled schema.
// Séparez un export de canevas et fournissez une valeur initiale. Exportez les documents modifiés avant de libérer la session. `splitFormSchema` renvoie `ui`, `dataSchema` et `data`. `createFormDocument` en fait une session donnant accès au formulaire et au schéma compilé.
import {
  splitFormSchema,
  createFormDocument,
} from '@formivue-design/formivue-transformer'
import type { ISchema } from '@formivue/json-schema'
const schema: ISchema = {
  type: 'object',
  properties: { city: { type: 'string', 'x-component': 'Input' } },
}
const session = createFormDocument(
  splitFormSchema({ schema }, { city: 'Lyon' }),
)
try {
  session.form.setValuesIn('city', 'Tours')
  console.log(session.exportDocuments().data)
} finally {
  session.dispose()
}
