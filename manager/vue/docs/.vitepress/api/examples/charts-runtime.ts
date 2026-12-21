// Add charts to the standard registry so one schema can display both inputs and a bar chart. The `components` map resolves `x-component` names such as BarChart. Configure chart bindings with the chart contracts when compiling separate documents.
// Complétez le registre standard pour afficher des champs et un graphique à barres dans le même schéma. La table `components` résout les noms de `x-component` comme BarChart. Utilisez les contrats de graphiques pour compiler les liaisons des documents séparés.
import { ChartMaterials } from '@formivue-design/charts-runtime'
import { Materials } from '@formivue-design/formivue-runtime'
import { createSchemaField } from '@formivue/vue'
export const { SchemaField } = createSchemaField({
  components: { ...Materials, ...ChartMaterials },
})
