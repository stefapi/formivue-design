# Fichiers JSON et champs

Choisissez le format selon ce que vous souhaitez conserver. Enregistrez `formivue.project.json` pour reprendre l’édition, exportez `formivue-schema.json` pour le seul canevas ou utilisez les trois fichiers suivants pour faire varier les données indépendamment de la présentation.

## Un formulaire en trois fichiers

### ui.json

```json
{
  "version": 1,
  "form": { "layout": "vertical" },
  "nodes": [
    {
      "id": "contact-1",
      "key": "city",
      "kind": "field",
      "bind": "/city",
      "component": "Input",
      "field": { "x-decorator": "FormItem" },
      "props": { "placeholder": "Paris" }
    }
  ]
}
```

### data.schema.json

```json
{
  "type": "object",
  "properties": {
    "city": { "type": "string", "title": "Destination", "minLength": 2 }
  },
  "required": ["city"],
  "additionalProperties": false
}
```

### data.json

```json
{ "city": "Lyon" }
```

Le champ affiche Lyon. Modifiez `data.json` pour préremplir une autre ville ou `props.placeholder` pour changer l’indication affichée à vide. Supprimer `city` enfreint `required`, tandis que `"L"` enfreint `minLength`. Les clés supplémentaires sont refusées car `additionalProperties` vaut false.

### Vue + Vite

Les imports bruts de Vite fournissent les trois chaînes attendues par `parseFormDocuments`. La session gère le formulaire actif. Pour sauvegarder les modifications, lisez `session.exportDocuments().data` avant le démontage. Incluez les [styles du runtime](./json-schema.md#render-a-designer-export).

```vue
<script setup lang="ts">
import { onUnmounted } from 'vue'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import {
  createFormDocument,
  parseFormDocuments,
} from '@formivue-design/formivue-transformer'
import ui from './ui.json?raw'
import dataSchema from './data.schema.json?raw'
import data from './data.json?raw'

const session = createFormDocument(parseFormDocuments({ ui, dataSchema, data }))
const { FormLayout } = Materials
const { SchemaField } = createSchemaField({ components: Materials })
onUnmounted(() => session.dispose())
</script>

<template>
  <FormProvider :form="session.form">
    <FormLayout v-bind="session.formProps">
      <SchemaField :schema="session.schema" :scope="session.scope" />
    </FormLayout>
  </FormProvider>
</template>
```

## Référence des nœuds d’interface

`version` doit être le nombre `1`. Le tableau obligatoire `nodes` fixe l’ordre d’affichage. Les options `form` règlent la mise en page. Le bloc facultatif `i18n` précise `locales`, `defaultLocale` et éventuellement `fallbackLocale`. Voir les [traductions](./document-languages.md).

| Champ                        | Utilisation                                                                                                                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `key`, `kind`          | Obligatoires. Identifiant stable du nœud, clé locale et rôle (`field`, `object`, `array` ou `void`).                                                                                                                                                |
| `component`, `props`         | Nom dans le registre et réglages statiques du composant.                                                                                                                                                                                            |
| `field`, `options`, `x-i18n` | Métadonnées du champ (titre, décorateur, réactions), objets de choix et textes traduits.                                                                                                                                                            |
| `bind`                       | Cible d’écriture exprimée par un pointeur JSON relatif à l’objet courant. Obligatoire sauf sur un conteneur `void` et sur le nœud `item` lui-même, où il faut l’omettre.                                                                            |
| `children`, `item`, `rowKey` | Nœuds imbriqués, modèle du nœud répété et nom de la propriété stable de chaque ligne (chaîne ou nombre).                                                                                                                                            |
| `bindings`                   | Associer une propriété du composant à une source `path` depuis la racine ou préciser `scope: "parent"`. `columnPaths` associe des colonnes à des pointeurs dans la ligne. `types` liste les types JSON attendus pour les propriétés personnalisées. |

Pour `{"stops":[{"id":7,"city":"Lyon"}]}`, déclarez `stops` comme tableau avec des `items` de type objet dans le schéma de données. Liez le nœud tableau à `/stops`, donnez à `rowKey` la valeur `id`, puis créez un `item` objet avec un enfant lié à `/city`. Le premier écrit dans `/stops/0/city`. Gardez des identifiants uniques lors des insertions ou déplacements.

## Canevas et projet

- **formivue-schema.json** — `transformToSchema(tree)` produit la mise en page `form` et le schéma de rendu `schema`. Le même champ figure dans `schema.properties.city` avec `x-component: "Input"` et `x-component-props`. Conservez `x-designable-id` pour l’identité et `x-index` pour l’ordre. Utilisez `transformToTreeNode` pour rouvrir le canevas ou `splitFormSchema` pour séparer les documents. Voir les [clés du schéma](./json-schema.md).
- **formivue.project.json** — `format: "formivue.designer-project"`, `version: 1`, `canvas` (arbre avec `componentName`, `id`, `props`, `children`) et `state`. Utilisez `parseDocumentProject` et `stringifyDocumentProject` de `@formivue-design/data-model`.

| `state`                                          | Signification                                                                                                                                                                                                                             |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `version`, `selected`, `drafts`                  | Version 1, modèle sélectionné et brouillons par modèle. Chaque brouillon contient les textes dans `files`, les changements de chemins dans `renames` et éventuellement `uiOverrides`.                                                     |
| `project`                                        | Projet facultatif avec les documents de référence `base`, les `variants` et éventuellement le dernier schéma généré `canvasDataSchema`. Chaque variante conserve `name`, `dataSchema`, `data`, `renames` et éventuellement `uiOverrides`. |
| `applied`, `pendingReconciliation`, `extensions` | Documents appliqués, changements en attente (`proposed`, `choices`, éventuellement `stale`) et état des extensions. Ces trois blocs sont facultatifs.                                                                                     |

## Fichiers métier

### rules.json

```json
{
  "version": "1.0",
  "rules": [
    {
      "id": "destination",
      "name": "Destination",
      "when": { "always": true },
      "then": [{ "action": "setRequired", "target": "city", "value": true }]
    }
  ]
}
```

`when` accepte aussi une comparaison (`field`, `operator`, `value`) ou des groupes `all` et `any`. Si la condition est vraie, `then` s’exécute, sinon c’est le bloc facultatif `else`. Utilisez `enabled: false` pour désactiver la règle, `priority` pour l’ordonner ou `mode: "manual"` pour une exécution explicite. Les règles utilisent les noms du canevas comme `city`, sans le préfixe du pointeur `/city`.

- **ruleBindings.json** — `[["contact-1","city"]]` relie un identifiant du canevas à un chemin de règle. Modifiez le deuxième élément pour rediriger les références.
- **ruleScenarios.json** — Tableau de tests avec un `name` unique, les données initiales `input` et les assertions `expected`. Appliquez le fichier dans le [designer](./designer.md) pour relancer les tests.

### connectors.json

```json
{
  "version": "1.0",
  "connectors": [
    {
      "id": "lookup",
      "name": "Destination",
      "method": "GET",
      "url": "/api/destination",
      "parameters": [],
      "output": { "kind": "value", "path": "result.city", "field": "city" }
    }
  ]
}
```

Pour une réponse `{"result":{"city":"Tours"}}`, la cible est `city` et la valeur extraite est Tours. Chaque paramètre associe `name` à une constante `value` ou à un champ source `field`. Pour `output.kind: "options"`, indiquez les clés `label` et `value` de chaque résultat. Voir les [en-têtes, secrets et corps POST](./business.md).

### workflow.json

```json
{
  "version": "1.0",
  "name": "Destination",
  "steps": [{ "id": "review", "name": "Review", "role": "manager" }]
}
```

La version `"1.0"` parcourt les étapes d’approbation dans l’ordre, avec un filtre facultatif `when`. La version `"2.0"` ajoute des `transitions` avec origine `from` (null à la soumission), événement `on`, destination `to`, condition facultative `when` et limite de passages `limit`. Les étapes automatiques utilisent `kind` (`rule` ou `connector`) et `ref` à la place du rôle.

Pour soumettre depuis un bouton, configurez [`x-actions`](./actions.md) avec la version numérique `version: 1` et un tableau `events.click` contenant `{"id":"send","type":"workflow.submit"}`. L’application doit fournir le circuit et l’acteur. Respectez les [restrictions d’import](./json-schema.md#import-documents) avant de charger des fichiers externes.
