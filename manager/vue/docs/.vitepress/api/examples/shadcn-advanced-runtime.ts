// Combine two runtime families so the same form can use advanced inputs and step navigation. Each subpath exports its own `AdvancedMaterials` map. Import aliases keep the two families distinct until the renderer is created.
// Combinez deux familles de rendu pour associer les saisies avancées à la navigation par étapes. Chaque sous-chemin exporte sa propre table `AdvancedMaterials`. Les alias d’import distinguent les deux familles jusqu’à la création du rendu.
import { AdvancedMaterials as inputs } from '@formivue-design/shadcn-advanced-runtime/inputs'
import { AdvancedMaterials as flow } from '@formivue-design/shadcn-advanced-runtime/flow'
import { Materials } from '@formivue-design/formivue-runtime'
import { createSchemaField } from '@formivue/vue'
export const { SchemaField } = createSchemaField({
  components: { ...Materials, ...inputs, ...flow },
})
