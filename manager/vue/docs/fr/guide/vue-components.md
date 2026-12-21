# Composants et fonctions de `@formivue/vue`

`@formivue/vue` relie les modèles de `@formivue/core` à vos composants Vue 3. Vous choisissez la bibliothèque graphique.

```bash
$ npm install --save @formivue/core @formivue/vue
```

## `<FormProvider>` / `<FormConsumer>`

`FormProvider` fournit le formulaire par injection. `FormConsumer` le rend accessible dans un emplacement à portée limitée.

::: v-pre

```vue
<script setup>
import { createForm, FormProvider, FormConsumer } from '@formivue/vue'
const form = createForm({ initialValues: { city: 'Lyon' } })
</script>
<template>
  <FormProvider :form="form">
    <FormConsumer #default="{ form }">{{ form.values }}</FormConsumer>
  </FormProvider>
</template>
```

:::

La fabrique publique `createForm` de `@formivue/vue` applique `markRaw`. Créez l’instance dans `setup` pour que les rendus suivants retrouvent les mêmes champs. Dans un enfant, `useForm()` renvoie une référence dont `.value` est le modèle. Le slot de `FormConsumer` reçoit déjà le modèle déballé.

Quand un écran temporaire partage un formulaire avec une autre étape, décidez qui gère sa durée de vie. Par défaut, le fournisseur appelle le démontage du modèle en quittant l’écran. Avec `retain`, l’hôte doit organiser la libération finale. Voir [le contexte et les adaptateurs Vue](./api/vue.md).

## Composants de champ

| Composant       | Modèle        | Rôle                                           |
| --------------- | ------------- | ---------------------------------------------- |
| `<Field>`       | `Field`       | Valeur simple                                  |
| `<ArrayField>`  | `ArrayField`  | Liste de lignes à déplacer, ajouter ou retirer |
| `<ObjectField>` | `ObjectField` | Objet imbriqué avec des propriétés dynamiques  |
| `<VoidField>`   | `VoidField`   | Mise en page sans valeur                       |

```vue
<Field
  name="email"
  title="Email"
  required
  :validator="zodValidator(schema.shape.email)"
  :decorator="[FormItem]"
  :component="[FInput, { type: 'email' }]"
/>
```

`decorator` enveloppe le contrôle avec son libellé et ses erreurs. `component` désigne le contrôle et ses propriétés. Utilisez par exemple `[Input, { placeholder: 'Nom' }]`.

`ArrayField` fournit son modèle dans un emplacement à portée limitée.

```vue
<ArrayField name="echeances" v-slot="{ field }">
  <li v-for="(_, i) in field.value" :key="i">
    <Field :name="`${i}.montant`" :component="[FInput]" />
    <button @click="field.moveUp(i)">↑</button>
  </li>
</ArrayField>
```

## `<SchemaField>` — `createSchemaField`

Pour le rendu dynamique, consultez le [guide des schémas JSON](./json-schema.md).

```ts
import { createSchemaField } from '@formivue/vue'

const { SchemaField } = createSchemaField({
  components: { FormItem, FInput, FSelect },
  scope: { euro },
})
```

`SchemaField` accepte `schema`, `scope`, `components`, `name`, `basePath`, `onlyRenderProperties`, `onlyRenderSelf`, `mapProperties` et `filterProperties`. La fabrique fournit aussi `SchemaStringField` et `SchemaObjectField`.

## Afficher un export interactif du designer

Conservez l’instance du formulaire pour [changer de langue](./document-languages.md). Liez le schéma courant de la session pour actualiser les libellés des composants déjà montés. Un [changement de source de l’aperçu](./preview.md) peut remplacer cette session.

Pour un bouton avec `x-actions`, placez `FormActionProvider` de `@formivue-design/formivue-runtime` dans `FormProvider` autour des champs affichés. L’application hôte fournit le registre et les autorisations d’exécution. Voir [l’intégration Vue complète](./actions.md).

## `<RecursionField>` / `<ExpressionScope>`

`RecursionField` rend un sous-arbre du schéma et permet de filtrer ou transformer ses propriétés. `ExpressionScope` enrichit le contexte des expressions pour ses descendants.

## Fonctions de composition

| Fonction                  | Retour                     | Rôle                                        |
| ------------------------- | -------------------------- | ------------------------------------------- |
| `useForm()`               | `Ref<Form>`                | Formulaire fourni par `FormProvider`        |
| `useField<T>()`           | `Ref<T>`                   | Champ du contrôle ou du conteneur           |
| `useFieldSchema()`        | `Ref<Schema>`              | Nœud courant du schéma                      |
| `useParentForm()`         | `Ref<Form \| ObjectField>` | Objet ou formulaire parent                  |
| `useFormEffects(effects)` | `void`                     | Enregistrer des effets libérés au démontage |

```ts
import { useField } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'

const CustomInput = observer(
  defineComponent({
    setup() {
      const fieldRef = useField<Field>()
      return () => h('input', { value: fieldRef.value.value })
    },
  }),
)
```

## Adaptateurs de composants

Reliez un contrôle Vue au contrat du champ.

```ts
import { connect, mapProps, mapReadPretty } from '@formivue/vue'

export const Input = connect(
  FInput,
  mapProps('value', 'disabled', 'readOnly'), // état du champ vers les propriétés
  mapReadPretty(ReadPrettyInput), // rendu de consultation pour readPretty
)
```

`mapProps` transmet l’état du champ aux propriétés du composant avec un traitement spécifique de `value`. `mapReadPretty` choisit le rendu de consultation.

Consultez [Réactivité de Formivue et de Vue](./reactive-vs-vue.md) pour `observer` et `useObserver`.
