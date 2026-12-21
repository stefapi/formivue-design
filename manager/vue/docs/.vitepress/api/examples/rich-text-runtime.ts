// Register the Tiptap field under RichText alongside standard fields. The schema selects it through x-component. Pass `RichTextMaterials` in the components map. Use the resulting SchemaField under FormProvider with a schema containing `"x-component": "RichText"`.
// Enregistrez le champ Tiptap sous RichText avec les champs standard. Le schéma le sélectionne via x-component. Passez `RichTextMaterials` dans la table de composants. Utilisez le SchemaField retourné sous FormProvider avec un schéma contenant `"x-component": "RichText"`.
import { RichTextMaterials } from '@formivue-design/rich-text-runtime'
import { Materials } from '@formivue-design/formivue-runtime'
import { createSchemaField } from '@formivue/vue'
export const { SchemaField } = createSchemaField({
  components: { ...Materials, ...RichTextMaterials },
})
