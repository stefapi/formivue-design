# @formivue/core — le moteur de formulaires

Le moteur gère les champs, les valeurs, la validation et le cycle de vie du formulaire. Il fonctionne aussi sans Vue.

```ts
import { createForm } from '@formivue/core'

const form = createForm({ values: { email: '' } })
```

## `createForm(options?: IFormProps<T>)`

| Option                                              | Type                   | Description                                              |
| --------------------------------------------------- | ---------------------- | -------------------------------------------------------- |
| `values`                                            | `object`               | Valeurs courantes                                        |
| `initialValues`                                     | `object`               | Valeurs de référence lors de la réinitialisation         |
| `pattern`                                           | `FormPatternTypes`     | `'editable' \| 'readOnly' \| 'disabled' \| 'readPretty'` |
| `display`                                           | `FormDisplayTypes`     | `'none' \| 'hidden' \| 'visible'`                        |
| `editable` / `readOnly` / `disabled` / `readPretty` | `boolean`              | Raccourcis de saisie                                     |
| `hidden` / `visible`                                | `boolean`              | Raccourcis d’affichage                                   |
| `effects`                                           | `(form: Form) => void` | Enregistrer les [effets](./effects.md)                   |
| `validateFirst`                                     | `boolean`              | Arrêter au premier message                               |
| `validatePattern`                                   | `FormPatternTypes[]`   | Modes de saisie à valider                                |
| `validateDisplay`                                   | `FormDisplayTypes[]`   | Modes d’affichage à valider                              |
| `designable`                                        | `boolean`              | Autoriser la modification du graphe                      |

## API du formulaire

**État observable** `valid`, `invalid`, `errors`, `warnings`,
`successes`, `modified`, `initialized`, `submitting`, `loading`,
`validating`, `values`, `initialValues`, `pattern`, `display`, `props`,
`state`.

**Création de champs** — `createField`, `createArrayField`, `createObjectField` et `createVoidField` prennent `{ name, basePath?, ...fieldProps }` et renvoient le modèle du champ.

### Charger une fiche et appliquer une correction partielle

Une fiche contient une adresse et deux lignes de commande. Pour changer la ville, choisissez la portée de l’écriture selon les données que la réponse du serveur contient réellement.

```ts
import { createForm } from '@formivue/core'

const order = createForm({
  initialValues: {
    address: { city: 'Paris', zip: '75001' },
    lines: [{ price: 10 }, { price: 20 }],
  },
})

order.setValues({ address: { city: 'Lyon' } })
console.log(order.getValuesIn('address.zip')) // 75001
order.setValuesIn('address.zip', '69001')
order.setValues({ lines: [{ price: 30 }] })
console.log(order.values.lines.length) // 1
```

`setValues` fusionne par défaut les objets imbriqués. Un tableau reçu remplace toutes les lignes. Pour changer un seul prix sans perdre la seconde ligne, écrivez `setValuesIn('lines.0.price', 30)`. Utilisez `shallowMerge` pour remplacer les branches fournies et `overwrite` lorsque la réponse est une fiche complète. `setInitialValues` change la référence utilisée par les prochaines réinitialisations.

### Rechercher un modèle et écouter ses changements

Une donnée peut exister avant la création de son champ. `getValuesIn` interroge les données, tandis que `query` examine les champs enregistrés. Pour un groupe visuel, `address` inclut le groupe et `path` suit la structure des données.

```ts
const city = order.createField({ name: 'city', basePath: 'address' })
const matches = order.query('address.*')
console.log(matches.take()?.address.toString())
console.log(matches.map((field) => field.path.toString()))

const subscription = order.subscribe(({ type }) => console.log(type))
try {
  await city.onInput('Tours')
} finally {
  order.unsubscribe(subscription)
}
```

`take()` renvoie un champ ou `undefined`. Appelez `map` sur la requête pour obtenir un tableau, puis utilisez les méthodes du tableau. Créez une nouvelle requête après une modification de la structure. L’identifiant numérique de l’abonnement permet de retirer uniquement cet écouteur.

### Valider une zone ou soumettre le formulaire

Appelez `await order.validate('address.*')` pour vérifier une étape. Pour le dernier bouton, `submit` inclut déjà la validation. Le rappel ne s’exécute que si elle réussit. Les erreurs des champs et l’échec du service appelé doivent être présentés différemment.

```ts
async function save(send: (values: typeof order.values) => Promise<void>) {
  try {
    await order.submit(send)
  } catch (reason) {
    if (!order.errors.length) throw reason
    return order.errors.map(({ address, messages }) => ({ address, messages }))
  }
}
```

Utilisez `reset('address.*')` pour annuler les modifications d’adresse. Avec `preserveValues: true`, le moteur efface l’état de saisie et les messages en gardant les données. `forceClear: true` demande une valeur vide adaptée au champ. Ajoutez `validate: true` pour recalculer immédiatement les messages. Pour effacer seulement des erreurs sans modifier le statut de saisie, utilisez `clearErrors` avec le motif voulu.

[Consulter les méthodes du formulaire et les stratégies d’écriture](./api/core.md#class-form)

## API des champs

**État observable** `value`, `initialValue`, `required`, `title`,
`description`, `display`, `pattern`, `disabled`, `readOnly`, `readPretty`,
`editable`, `hidden`, `visible`, `modified`, `loading`, `validating`,
`valid`, `invalid`, `errors` (raw feedback objects), `selfErrors`
(messages textuels, idem pour `Warnings`/`Successes`), `validator`,
`dataSource`, `component`, `componentProps`, `decorator`,
`decoratorProps`, `address`, `path`, `index`, `indexes`, `parent`,
`form`, `feedbacks`.

### Relier un contrôle et traiter une liste

`setValue` écrit une valeur calculée. Utilisez `onInput` pour une saisie afin de déclencher les effets et la validation associés. `setRequired` change le caractère obligatoire. `setValidatorRule` modifie une règle nommée et `setValidator` remplace la définition du validateur. Pour désactiver la saisie sans masquer le champ, utilisez `setPattern('disabled')`.

```ts
const rows = order.createArrayField({ name: 'lines' })
await rows.push({ price: 45 })
await rows.move(1, 0)
console.log(order.getValuesIn('lines.0.price')) // 45
await rows.remove(1)
```

`push` ajoute à la fin, `unshift` au début et `insert` à l’indice choisi. `pop` et `shift` retirent les extrémités. Passez par les méthodes du modèle pour que les champs suivent leurs lignes. Après un déplacement, relisez la ligne à son nouvel indice avant de modifier un prix.

`move(from, to)` déplace une ligne entre deux indices à partir de zéro. Aux extrémités, `moveUp` et `moveDown` passent à l’autre bout de la liste.

**`ObjectField`** ajoute `addProperty(key, value)` et `removeProperty(key)`.

**`VoidField`** représente un élément de mise en page sans valeur, comme un titre ou un groupe.

**Réactions** — chaque champ accepte `reactions: ((field) => void)[]`. Le moteur réexécute les fonctions quand une valeur observable lue change.

## Modifier le résultat d’une recherche

`form.query('rows').take()` peut renvoyer `undefined` si le champ n’est pas encore créé. Passez le résultat à `isArrayField` avant d’appeler `move`. Un tableau présent dans `form.values` ne suffit pas à garantir que le modèle existe. Pour lire uniquement les données, utilisez `form.getValuesIn('rows')`.

Voir les [méthodes des modèles](./api/core.md).

## Distinguer état du formulaire et fichiers du projet

L’instance du formulaire contient les valeurs courantes et l’état des champs. Le [projet du designer](./designer.md) conserve aussi l’arbre éditable, les brouillons et les définitions métier. Les valeurs seules ne permettent pas de recréer le projet. Dans un aperçu intégré, [choisissez quand conserver ou remplacer la session](./preview.md) et libérez-la au démontage.
