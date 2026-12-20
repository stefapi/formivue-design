# Intégrer Zod, vee-validate et vue-i18n

Vous pouvez partager les règles Zod entre vee-validate et Formivue lors d’une migration progressive.

## Adapter une règle Zod avec `zodValidator`

Importez `zodValidator` depuis `@formivue/validator/zod`. Il accepte un schéma avec `safeParse` synchrone, y compris Zod Mini.

```ts
import { z } from 'zod'
import { createForm } from '@formivue/core'
import { zodValidator } from '@formivue/validator/zod'

const loyer = z.number().positive('Le loyer doit être positif')

const form = createForm()
const field = form.createField({
  name: 'loyer',
  validator: zodValidator(loyer),
})
```

L’adaptateur conserve le message de la première erreur et renvoie `null` en cas de succès.

### Partager un schéma avec vee-validate

```ts
// bail.schema.ts — fichier commun
export const bailSchema = z.object({
  loyer: z.number().positive('Le loyer doit être positif'),
  charges: z.number().min(0, 'Charges must be positive'),
})

// vee-validate 4 accepte une fonction de validation pour Zod 4
import { validate } from 'vee-validate'
await validate({ loyer: 850, charges: 40 }, (value) => {
  const result = bailSchema.safeParse(value)
  return result.success || result.error.issues[0].message
})

// Un sous-schéma par champ côté Formivue
form.createField({
  name: 'loyer',
  validator: zodValidator(bailSchema.shape.loyer),
})
```

Consultez le test `examples/vite-usage/src/m3-vee-validate-bridge.spec.ts`.

## Messages en français

`@formivue/validator` inclut la locale `fr`.

```ts
import { setValidateLanguage } from '@formivue/validator'

setValidateLanguage('fr')
// form.setValuesIn(...) → validate → « Ce champ est obligatoire »,
// « Ce champ doit être une adresse e-mail valide », etc.
```

Pour intégrer **vue-i18n**, choisissez le niveau de traduction.

1. Pour un champ, passez le message traduit dans `validator` ou `x-validator`.
2. Pour l’application, enregistrez les messages de validation par langue.

## Traiter les erreurs

Encadrez `await form.validate()` et `await form.submit()` avec `try/catch`. En cas d’échec de validation, la promesse est rejetée avec `form.errors`. `field.selfErrors` et `field.selfWarnings` contiennent les messages du champ. `field.errors` contient les objets de retour.

## Réactivité dans Vue

Utilisez `observer` de `@formivue/reactive-vue`. Le guide [Formivue et Vue](./reactive-vs-vue.md) explique quand le choisir.

## Choisir la langue du formulaire

Conservez les messages de l’application dans votre système de traduction. Transmettez la langue à la [session documentaire](./document-languages.md) pour traduire les titres de champs, les options et les colonnes. Réglez séparément la [langue du validateur](./validation.md). Un changement de langue ne nécessite pas de recréer le formulaire.
