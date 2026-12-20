# Schéma JSON — `@formivue/json-schema`

`SchemaField` rend un formulaire décrit dans un document JSON. Vous pouvez stocker ce document, le versionner ou le générer sur le serveur.

## Structure du schéma

```ts
const schema = {
  type: 'object',
  properties: {
    email: {
      type: 'string',
      title: 'Email',
      required: true,
      'x-decorator': 'FormItem',
      'x-component': 'FInput',
      'x-component-props': { type: 'email' },
    },
  },
}
```

Utilisez les propriétés standard (`title`, `description`, `default`, `type`, `enum`, `required`, `properties`, `items`, `patternProperties`, `additionalProperties`, `maxItems`, `minLength`) et les extensions `x-`.

| Clé                                                                                      | Rôle                                                       |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `x-component` / `x-component-props`                                                      | Composant et propriétés                                    |
| `x-decorator` / `x-decorator-props`                                                      | Conteneur et propriétés                                    |
| `x-pattern` / `x-display`                                                                | `'editable'…` / `'none'…`                                  |
| `x-validator`                                                                            | Règles de validation                                       |
| `x-actions`                                                                              | [Séquences déclenchées par les boutons](./actions.md)      |
| `x-i18n`                                                                                 | [Libellés et propriétés traduits](./document-languages.md) |
| `x-declarative-reactions`                                                                | [Réactions des composants](./reactions.md)                 |
| `x-reactions`                                                                            | Expressions réactives                                      |
| `x-value` / `x-index`                                                                    | Valeur initiale et ordre de rendu                          |
| `x-content` / `x-data`                                                                   | Enfants et données libres                                  |
| `x-visible` / `x-hidden` / `x-disabled` / `x-editable` / `x-read-only` / `x-read-pretty` | Raccourcis d’état                                          |
| `x-compile-omitted`                                                                      | Clés exclues de la compilation                             |

## Afficher un export du designer {#render-a-designer-export}

Le designer exporte `{ form, schema }`. Passez `Materials` de `@formivue-design/formivue-runtime` à `createSchemaField` et les propriétés de `form` à `Materials.FormLayout`. Cet exemple utilise un fichier vérifié et intégré à l’application.

```vue
<script setup lang="ts">
import { createForm } from '@formivue/core'
import { createSchemaField, FormProvider } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import rawExport from './form.json'

const form = createForm()
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })
const layout = rawExport.form as InstanceType<typeof FormLayout>['$props']
</script>

<template>
  <FormProvider :form="form">
    <FormLayout v-bind="layout">
      <SchemaField :schema="rawExport.schema" />
    </FormLayout>
  </FormProvider>
</template>
```

Importez les sources Tailwind 4 du registre et fournissez les variables de thème de votre application.

```css
@import 'tailwindcss';
@import '@formivue-design/formivue-runtime/styles.css';
```

Testez le rendu avec `pnpm demo:playground` dans la section consacrée au designer.

| Composant                                 | Réglages du schéma                                                                                                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FormLayout`, `Space`, `Card`, `FormGrid` | `form.layout` et `x-component-props.layout` orientent les libellés. `style` contrôle les dimensions et marges. La grille utilise `rowGap` et `columnGap`.                                        |
| `FormTab`                                 | `activeKey` sélectionne un onglet. Si la clé manque, le premier onglet disponible s’ouvre.                                                                                                       |
| `FormCollapse`                            | `defaultOpenKeys` liste les panneaux ouverts. Utilisez `[]` pour tout fermer et `accordion: true` pour limiter l’ouverture à un panneau.                                                         |
| `Cascader`, `TreeSelect`                  | Les options de `enum` peuvent contenir des `children` à chaque niveau.                                                                                                                           |
| `Slider`                                  | Combinez `default` avec `min`, `max` et `step`. `showValue: false` masque la valeur.                                                                                                             |
| `Text`                                    | Définissez `content`. Le format `text` par défaut conserve les sauts de ligne. `html` applique un filtrage du balisage.                                                                          |
| `ArrayCards`, `ArrayTable`                | `items` décrit une ligne. `Addition` accepte `title`, `defaultValue` et `method` (`push` ou `unshift`). Conservez les commandes et colonnes. La poignée permet le tri au clavier ou à la souris. |

La clé d’un onglet ou panneau correspond à son nom dans `properties` ou à sa clé explicite `x-component-props.key`. Le designer enregistre les réactions visuelles dans `x-declarative-reactions` et garde le code de confiance dans `x-reactions`.

## Importer des documents {#import-documents}

Le guide [Formulaires multilingues](./document-languages.md) contient les trois fichiers d’exemple et le composant Vue pour changer de langue.

Pour des fichiers externes, utilisez `@formivue-design/formivue-transformer`. Passez `ui.json`, `data.schema.json` et `data.json` à `parseFormDocuments` puis créez la session avec `createFormDocument`. Reliez `form`, `formProps`, `schema` et `scope` à `FormProvider`, `FormLayout` et `SchemaField`. Appelez `dispose()` à la fermeture.

Par défaut, l’import et la compilation acceptent les liaisons déclaratives, refusent les métadonnées exécutables et filtrent les attributs des composants. Pour un export combiné, `transformToTreeNode({ form, schema })` applique ces restrictions à l’entrée du canevas. Réservez `{ trusted: true }` aux contenus explicitement approuvés par l’application.

`SchemaField` rend directement le schéma fourni. Faites passer les fichiers externes par les fonctions d’import restreint avant le rendu.

### Conserver les actions et les langues

Dans `ui.json`, la bibliothèque partagée se trouve dans `ui.form["x-action-library"]` et chaque bouton porte ses séquences dans `field["x-actions"]`. L’hôte fournit les gestionnaires. Pour les formulaires importés, utilisez `FormActionProvider` en mode restreint et autorisez explicitement les étapes vérifiées, y compris les actions partagées. L’autorisation du JavaScript ne donne aucun droit sur les actions. Voir [l’intégration des boutons](./actions.md).

Conservez `ui.i18n` et les annotations `x-i18n` d’origine. Le format combiné du canevas place les réglages de langue dans `form.i18n`. Exportez les [documents sources](./document-languages.md) pour conserver toutes les langues.

## Expressions

Pour les schémas de confiance, les expressions entre doubles accolades (`&#123;&#123; ... &#125;&#125;`) utilisent le contexte de `createSchemaField` ou de `ExpressionScope`.

::: v-pre

```json
"fulfill": {
  "state": {
    "value": "{{ $deps[0] > 0 ? Math.round(($deps[1] / $deps[0]) * 1000) / 10 : 0 }}"
  }
}
```

:::

Remplacez le compilateur avec `Schema.registerCompiler(fn)`. Pour compiler directement, utilisez `Schema.compile(expression, scope)` ou `Schema.shallowCompile`.

## Dépendances avec `x-reactions`

Une réaction peut être un objet, une liste ou une fonction.

- `dependencies` indique les chemins exposés dans `$deps`.
- `target` désigne le champ cible, par défaut le champ courant.
- `when` conditionne la réaction par un booléen ou une expression.
- `effects` sélectionne les événements déclencheurs (`SchemaEffectTypes[]`).
- `fulfill` applique un changement d’état, remplace le schéma, définit un message ou appelle une fonction (`state`, `schema`, `message`, `runner`).

::: v-pre

```ts
const schema = {
  properties: {
    rate: {
      type: 'number',
      'x-pattern': 'readPretty',
      'x-reactions': {
        dependencies: ['income', 'rent'],
        fulfill: {
          state: {
            value:
              '{{ $deps[0] > 0 ? Math.round(($deps[1] / $deps[0]) * 100) : 0 }}',
          },
        },
      },
    },
    guarantorNeeded: {
      type: 'boolean',
      'x-reactions': {
        dependencies: ['rate'],
        fulfill: { state: { visible: '{{ $deps[0] > 33 }}' } },
      },
    },
  },
}
```

:::

## API de la classe `Schema`

Méthodes statiques — `Schema.getOrderProperties`, `Schema.compile`,
`Schema.shallowCompile`, `Schema.isSchemaInstance`, `Schema.registerCompiler`,
`Schema.registerPatches`, `Schema.registerVoidComponents`,
`Schema.registerTypeDefaultComponents`, `Schema.registerPolyfills`,
`Schema.enablePolyfills`, `Schema.silent`.

Instance: `addProperty` / `removeProperty` / `setProperties`,
`addPatternProperty` / `removePatternProperty` / `setPatternProperties`,
`setAdditionalProperties`, `setItems` / `setAdditionalItems`,
`findDefinitions(ref)`, `mapProperties`, `mapPatternProperties`,
`reduceProperties`, `reducePatternProperties`, `compile(scope?)`,
`fromJSON`, `toJSON`, **`toFieldProps()`** convertit le nœud en propriétés de champ pour `@formivue/core`.
