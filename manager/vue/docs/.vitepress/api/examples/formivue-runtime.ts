// Render the standard input inside a provider. Import the runtime stylesheet once at the application entry point. `Materials` maps both component and decorator names. `SchemaField` takes the schema while `FormProvider` supplies the current values.
// Affichez le champ standard dans un fournisseur. Importez la feuille de style du runtime une fois au démarrage de l’application. `Materials` associe les noms des composants et des décorateurs. `SchemaField` reçoit le schéma et `FormProvider` fournit les valeurs courantes.
import { h } from 'vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
const { SchemaField } = createSchemaField({ components: Materials })
const form = createForm({ initialValues: { city: 'Lyon' } })
const schema = {
  type: 'object',
  properties: { city: { type: 'string', 'x-component': 'Input' } },
} as const
export const Preview = () =>
  h(FormProvider, { form }, { default: () => h(SchemaField, { schema }) })
