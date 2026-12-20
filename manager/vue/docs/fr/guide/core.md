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
| `validateFirst`                                     | `boolean`              | Arrêter à la première erreur                             |
| `validatePattern`                                   | `FormPatternTypes[]`   | Modes de saisie à valider                                |
| `validateDisplay`                                   | `FormDisplayTypes[]`   | Modes d’affichage à valider                              |
| `formivue-design`                                   | `boolean`              | Autoriser la modification du graphe                      |

## API du formulaire

**État observable** `valid`, `invalid`, `errors`, `warnings`,
`successes`, `modified`, `initialized`, `submitting`, `loading`,
`validating`, `values`, `initialValues`, `pattern`, `display`, `props`,
`state`.

**Création de champs** — `createField`, `createArrayField`, `createObjectField` et `createVoidField` prennent `{ name, basePath?, ...fieldProps }` et renvoient le modèle du champ.

**Valeurs**

```ts
form.setValues(values, strategy?)      // stratégie
form.setValuesIn(path, value)
form.getValuesIn(path)
form.deleteValuesIn(path)
form.existValuesIn(path)
form.setInitialValues(values, strategy?)
form.setInitialValuesIn(path, value)   // variantes get/delete/exist
```

**Saisie, affichage et cycle de vie**

```ts
form.setPattern('readPretty') // tout le formulaire
form.setDisplay('hidden')
form.setLoading(bool) / setSubmitting(bool) / setValidating(bool)
form.addEffects(id, effects) / removeEffects(id) / setEffects(effects)
form.clearErrors((pattern = '*')) / clearWarnings() / clearSuccesses()
```

**Validation, envoi et réinitialisation**

```ts
try {
  await form.validate(pattern = '*')
  await form.submit((values) => api.post(values))
} catch (errors) {
  // Échec de validation ou d’envoi avec form.errors
}
await form.reset('*', { forceClear?: boolean; validate?: boolean })
```

**Graphe et requêtes**

```ts
form.query('users.0.*')           // → Query
  .take()                         // premier champ correspondant
  .map((field) => field.value)
  .filter(...)
  .get('title')                   // lire une propriété de l’état
  .getIn('componentProps.suffix')
form.getFormGraph() / setFormGraph(graph) / clearFormGraph()
form.getState() / setState(state) // instantanés sérialisables
form.notify(type, payload?)       // déclencher un événement
form.subscribe(fn) / form.unsubscribe(fn)
```

## API des champs

**État observable** `value`, `initialValue`, `required`, `title`,
`description`, `display`, `pattern`, `disabled`, `readOnly`, `readPretty`,
`editable`, `hidden`, `visible`, `modified`, `loading`, `validating`,
`valid`, `invalid`, `errors` (raw feedback objects), `selfErrors`
(messages textuels, idem pour `Warnings`/`Successes`), `validator`,
`dataSource`, `component`, `componentProps`, `decorator`,
`decoratorProps`, `address`, `path`, `index`, `indexes`, `parent`,
`form`, `feedbacks`.

**Méthodes**

```ts
field.setValue(value) / setInitialValue(value)
field.onInput(value) / onFocus() / onBlur()
field.setRequired(bool) / setValidator(rules) / setValidatorRule(name, rule)
field.setDataSource(source)
field.validate(triggerType?)
field.reset({ forceClear, validate })
field.queryFeedbacks(search)
field.setState(state) / getState()
field.setTitle(...) / setDescription(...) / setDisplay(...) / setPattern(...)
field.setComponent(...) / setComponentProps(...)
field.setDecorator(...) / setDecoratorProps(...)
field.setData(...) / setContent(...)
```

**Méthodes de `ArrayField`**

```ts
field.push(value) / pop() / shift() / unshift(value)
field.remove(index) / insert(index, value)
field.move(from, to) / moveUp(index) / moveDown(index)
```

`move(from, to)` déplace une ligne entre deux indices à partir de zéro. Aux extrémités, `moveUp` et `moveDown` passent à l’autre bout de la liste. `shift()` retire la première ligne.

**`ObjectField`** ajoute `addProperty(key, value)` et `removeProperty(key)`.

**`VoidField`** représente un élément de mise en page sans valeur, comme un titre ou un groupe.

**Réactions** — chaque champ accepte `reactions: ((field) => void)[]`. Le moteur réexécute les fonctions quand une valeur observable lue change.

## Gardes de type et utilitaires

`isField`, `isArrayField`, `isObjectField`, `isVoidField`, `isDataField`, `isForm`, `isQuery` et `isGeneralField` ont des équivalents `*State` pour les instantanés. `createEffectHook` crée un effet personnalisé, `createEffectContext` partage un contexte typé et `useEffectForm()` retrouve le formulaire courant.

## Distinguer état du formulaire et fichiers du projet

L’instance du formulaire contient les valeurs courantes et l’état des champs. Le [projet du designer](./designer.md) conserve aussi l’arbre éditable, les brouillons et les définitions métier. Les valeurs seules ne permettent pas de recréer le projet. Dans un aperçu intégré, [choisissez quand conserver ou remplacer la session](./preview.md) et libérez-la au démontage.
