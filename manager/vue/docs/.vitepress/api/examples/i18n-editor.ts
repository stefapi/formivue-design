// Translate a schema title without changing the source language. Apply only when the draft is valid. `target` identifies the owner and property. `setText` edits one locale and `apply()` returns the updated owner.
// Traduisez un titre du schéma sans modifier la langue source. Appliquez uniquement un brouillon valide. `target` identifie l’objet et la propriété. `setText` modifie une langue et `apply()` renvoie l’objet mis à jour.
import { createTranslationDraft } from '@formivue-design/i18n-editor'
import type { TranslationTarget } from '@formivue-design/formivue-transformer'
const target = {
  kind: 'model',
  property: 'title',
  node: { type: 'string', title: 'Ville' },
} satisfies TranslationTarget
const draft = createTranslationDraft(target, {
  i18n: { defaultLocale: 'fr', locales: ['fr', 'en'] },
})
draft.setText('en', 'City')
if (draft.canApply.value) console.log(draft.apply())
