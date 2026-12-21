// Pass the schema portion of a form document to the editor and keep the new constraints for the next compilation. `modelValue` holds the object schema. The `update:modelValue` event returns the edited definition. Use DataValuesEditor for the actual values.
// Transmettez le schéma de données à l’éditeur et conservez les nouvelles contraintes pour la prochaine compilation. `modelValue` contient le schéma objet. L’événement `update:modelValue` transmet la définition modifiée. Utilisez DataValuesEditor pour les valeurs elles-mêmes.
import { h, shallowRef } from 'vue'
import { DataSchemaEditor } from '@formivue-design/data-schema-editor'
import type { FormDocuments } from '@formivue-design/formivue-transformer'
type Model = FormDocuments['dataSchema']
const schema = shallowRef<Model>({
  type: 'object',
  properties: { city: { type: 'string' } },
})
export const Editor = () =>
  h(DataSchemaEditor, {
    modelValue: schema.value,
    'onUpdate:modelValue': (next: Model) => {
      schema.value = next
    },
  })
