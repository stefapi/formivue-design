// Use the design component on the canvas and the matching material in the renderer. Both registries use the Input key. The canvas registry contains designer components. `createSchemaField` consumes the runtime registry and returns the components used under FormProvider.
// Utilisez le composant de conception sur le canevas et son équivalent dans le rendu. Les deux registres utilisent la clé Input. Le registre du canevas contient les composants de conception. `createSchemaField` consomme le registre de rendu et renvoie les composants à utiliser sous FormProvider.
import { Input } from '@formivue-design/formivue-vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { createSchemaField } from '@formivue/vue'
export const canvas = { Input }
export const { SchemaField } = createSchemaField({
  components: { Input: Materials.Input, FormItem: Materials.FormItem },
})
