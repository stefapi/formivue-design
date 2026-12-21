// Read the field title from a schema and use the same schema with the Vue registry. The constructor wraps nested properties as `Schema` objects. Mount Fields under `FormProvider`. A component key must exist in the registry supplied to `createSchemaField`.
// Lisez le titre du champ dans le schéma et transmettez ce même schéma au registre Vue. Le constructeur transforme les propriétés imbriquées en objets `Schema`. Montez Fields sous `FormProvider`. La clé du composant doit exister dans le registre fourni à `createSchemaField`.
import { Schema } from '@formivue/json-schema'
import { createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { h } from 'vue'
const schema = new Schema({
  type: 'object',
  properties: {
    city: { type: 'string', title: 'Destination', 'x-component': 'Input' },
  },
})
console.log(schema.properties?.city.title)
const { SchemaField } = createSchemaField({ components: Materials })
export const Fields = () => h(SchemaField, { schema })
