# Validation — `@formivue/validator`

Combinez des formats, des objets et des fonctions dans une règle ou une liste de règles. Attendez la fin de la validation avec `await`.

```ts
field.setValidator([
  { required: true, message: 'Champ obligatoire' },
  { maximum: 2000, message: 'Montant supérieur à 2000' },
  async (value) => (value > 0 ? null : 'La valeur doit être positive'),
])
```

Une fonction peut renvoyer `null` en cas de succès, une chaîne pour un message, `false` pour le message par défaut ou un objet `IValidateResult`.

## Interpréter le résultat

```ts
import { validate } from '@formivue/validator'

const result = await validate('', [{ required: true }, { min: 2 }], {
  validateFirst: true,
})
console.log(result.error?.length) // 1
```

Les règles sont attendues dans l’ordre. Le premier message arrête la boucle avec `validateFirst`, y compris un avertissement. Placez les contrôles bloquants avant les avertissements lorsque cette option est active. Une erreur de règle apparaît dans `result.error`. En revanche, `form.validate()` rejette la promesse si les champs sont invalides. Voir [le contrat du validateur](./api/validator.md).

## Tester un validateur dans le designer

Sélectionnez un champ, ouvrez **Validation** et modifiez ses règles. Pour un texte obligatoire, ajoutez une longueur minimale et essayez une valeur vide, une chaîne trop courte puis une saisie valide dans [l’aperçu](./preview.md). Après application, retrouvez la règle dans `x-validator`. L’astérisque relève de la présentation. Vérifiez le message d’erreur et le comportement à la soumission.

Utilisez une [réaction](./reactions.md) pour une obligation conditionnelle comme le contact à Madrid. Une [séquence au clic](./actions.md) peut lancer la validation avant l’envoi. Configurez les messages de validation séparément des [libellés traduits](./document-languages.md).

## Règles intégrées

`format`, `required`, `max`, `min`, `exclusiveMaximum`,
`exclusiveMinimum`, `len`, `pattern`, `validator` (async), `whitespace`,
`enum`, `const`, `multipleOf`, `uniqueItems`, `maxProperties`,
`minProperties` — with aliases `maximum→max`, `minimum→min`,
`maxItems→max`, `minItems→min`, `maxLength→max`, `minLength→min`.

## Formats intégrés

`url`, `email`, `ipv6`, `ipv4`, `number`, `integer`, `qq`, `phone`,
`idcard`, `money`, `zh`, `date`, `zip`.

## Langues et messages

Le validateur fournit les locales `en`, `en-US`, `fr` et `es`.

```ts
import {
  setValidateLanguage,
  registerValidateLocale,
} from '@formivue/validator'

setValidateLanguage('fr')
// → « Ce champ est obligatoire », « Ce champ doit être une adresse e-mail valide »…

registerValidateLocale({ fr: { required: 'Valeur obligatoire' } })
```

Les messages interpolent les paramètres entre doubles accolades, par exemple `&#123;&#123;max&#125;&#125;`.

## Registre personnalisé

```ts
import {
  registerValidateRules,
  registerValidateFormats,
  getValidateRules,
  getValidateFormats,
  getLocaleByPath,
} from '@formivue/validator'

registerValidateRules({
  async positive(value, rule) {
    return value > 0
      ? null
      : ((rule as any).message ?? 'La valeur doit être positive')
  },
})
registerValidateFormats({ internalCode: /^[0-9]{9}$/ })
```

`validate(value, validator, options)` renvoie `{ error, success, warning }`. Les fonctions `parseValidator*` analysent les règles.

## Intégrer Zod avec `zodValidator`

Importez l’adaptateur depuis `@formivue/validator/zod` pour réutiliser une règle Zod dans un champ.

```ts
import { z } from 'zod'
import { createForm } from '@formivue/core'
import { zodValidator } from '@formivue/validator/zod'

export const bailSchema = z.object({
  rent: z.number().positive('Le loyer doit être positif'),
  charges: z.number().min(0, 'Charges must be positive'),
})

// un sous-schéma par champ côté Formivue
const form = createForm()
const field = form.createField({
  name: 'rent',
  validator: zodValidator(bailSchema.shape.rent),
})
```

L’adaptateur appelle `safeParse` de façon synchrone, y compris avec Zod Mini. Il renvoie une promesse contenant `null` ou la première erreur avec son message d’origine. Utilisez une règle asynchrone personnalisée pour les vérifications distantes.

Les tests `zod-bridge.spec.ts` et `m3-vee-validate-bridge.spec.ts` sont dans `examples/vite-usage/src`.

## Traiter les erreurs

Encadrez `await form.validate()` et `await form.submit()` avec `try/catch`. En cas d’échec de validation, la promesse est rejetée avec `form.errors`. `field.selfErrors` et `field.selfWarnings` contiennent les messages du champ. `field.errors` contient les objets de retour.
