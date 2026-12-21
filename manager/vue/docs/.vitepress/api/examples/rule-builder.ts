// Offer a single target to the editor. Keep the updated rule document in a Vue ref for later execution. Use `fields` for the available paths and `modelValue` for the current document. The `update:modelValue` event carries the replacement document.
// Proposez une cible à l’éditeur. Conservez le document de règles modifié dans une référence Vue pour l’exécuter ensuite. Passez les chemins disponibles dans `fields` et le document courant dans `modelValue`. L’événement `update:modelValue` fournit le document de remplacement.
import { h, shallowRef } from 'vue'
import { RuleBuilder } from '@formivue-design/rule-builder'
import type { RuleDocument } from '@formivue/rules'
const draft = shallowRef<RuleDocument>({ version: '1.0', rules: [] })
export const Editor = () =>
  h(RuleBuilder, {
    modelValue: draft.value,
    fields: [{ path: 'city', type: 'string' }],
    'onUpdate:modelValue': (doc: RuleDocument) => {
      draft.value = doc
    },
  })
