# Formulaires multilingues

Une demande de déplacement enregistre la valeur `"train"` dans toutes les langues. Le voyageur voit **Train** en français et **Rail** en anglais. Le changement de langue conserve la destination, les erreurs de validation et les saisies en cours. L’application hôte choisit la langue de chaque formulaire indépendamment. L’interface du designer et les messages de validation gardent leurs propres réglages.

## Choisir une langue dans le playground

Dans les fichiers JSON du projet, ouvrez `ui.json`. Déclarez `i18n` à la racine comme dans l’exemple ci-dessous, appliquez les fichiers à l’aperçu, puis ouvrez **Prévisualisation**. Le sélecteur **Langue du formulaire** est aussi disponible dans **Modèle de données → Données d’essai**, où il utilise le brouillon de la variante sélectionnée.

Les langues suivent l’ordre de `i18n.locales`. De deux à quatre langues, chaque langue dispose d’un bouton. À partir de cinq, une liste déroulante prend le relais. Avec une seule langue ou sans configuration, le sélecteur reste masqué. Une traduction supplémentaire dans le modèle de données ne suffit pas à ajouter une langue au sélecteur.

L’aperçu démarre dans la langue par défaut. Changer de langue conserve la saisie et ne modifie ni `defaultLocale` ni la langue du designer. L’import d’une autre archive réinitialise le choix.

## Essayer la demande de déplacement

Copiez les quatre fichiers de `examples/multilingual` dans un même dossier d’une application Vue 3.5 avec Vite. Les composants standard Input et Select sont disponibles dans les profils Light, Standard, Business et Full.

```sh
npm install @formivue/core @formivue/vue @formivue/json-schema @formivue-design/formivue-runtime @formivue-design/formivue-transformer @formivue-design/data-model
```

Insérez `<TravelForm :locale="language" />` et modifiez la référence réactive `language` du parent. Remplacez Lyon par une autre ville avant de changer de langue. La nouvelle valeur doit rester dans le champ.

| Langue de l’hôte | Titre du champ | Description              | Option choisie |
| ---------------- | -------------- | ------------------------ | -------------- |
| Omise ou `fr`    | Ville          | Ville de destination     | Train          |
| `en-GB`          | Destination    | Destination town or city | Rail           |
| `en-US`          | Destination    | Destination city         | Rail           |
| `de`             | Ville          | Ville de destination     | Train          |

### data.json

Conservez les valeurs que l’application doit transmettre. Les chemins, les codes et les types restent identiques dans toutes les langues.

<<< @/../../../examples/multilingual/data.json

### data.schema.json

Définissez les titres et descriptions réutilisables dans le modèle. La résolution suit les références locales, les ressources enregistrées, les objets imbriqués et les éléments de tableau. Pour nommer les choix, associez une valeur typée `const` et un `title` traduit dans chaque branche de `oneOf`. Un simple `enum` contient les valeurs brutes.

<<< @/../../../examples/multilingual/data.schema.json

### ui.json

La définition UI personnalise le titre anglais et hérite de la description du modèle. La liste des langues actives `locales` doit inclure la langue par défaut et la langue de repli si elle est renseignée.

<<< @/../../../examples/multilingual/ui.json

### TravelForm.vue

Les imports Vite avec `?raw` fournissent les trois chaînes attendues par `parseFormDocuments`. La référence Vue actualise la session existante. Les nouveaux champs utilisent aussi le dernier schéma lors de leur montage.

<<< @/../../../examples/multilingual/TravelForm.vue

## Résoudre une traduction manquante

Pour chaque propriété, le moteur essaie la langue demandée ou celle par défaut, puis ses langues parentes. Il examine ensuite la langue de repli ou, à défaut, la langue par défaut et ses parents. Il ignore les langues inactives. À langue égale, la définition UI prime sur le modèle. Une traduction exacte du modèle prime donc sur une traduction UI moins précise. En dernier recours, le moteur utilise le texte source. Une chaîne vide explicite reste vide.

Dans cet exemple, `en-GB` fournit la description exacte et hérite du titre anglais de la UI. La langue `en-US` utilise les traductions de `en`. Une demande en allemand affiche les textes source français.

| Emplacement de `x-i18n`                | Clés admises dans chaque langue                                                                      |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Schéma de données                      | `title`, `description`                                                                               |
| Nœud UI                                | `field.title`, `field.description` sous forme d’objets imbriqués                                     |
| Propriétés du composant sur le nœud UI | `title`, `description`, `placeholder`, `label`, `aria-label`, `tooltip`, `help`, `text` dans `props` |
| Entrée de `options` ou `props.options` | `label`, y compris dans les `children` imbriqués                                                     |
| Colonne de `props.columns`             | `title`, y compris dans les `children` imbriqués                                                     |

Par exemple, placez `"x-i18n": { "en": { "label": "Rail" } }` directement sur un choix en conservant sa `value`. Un libellé explicite sans annotation reste fixe. Les propriétés liées aux données gardent leur liaison. Seuls les textes littéraux sont admis. Une traduction incorrecte produit une erreur avec un pointeur JSON, même en mode de confiance.

## Enregistrer et rouvrir

Sur une session créée par `createFormDocument`, appelez `session.setLocale('en-GB')` pour changer de langue et `session.setLocale()` pour revenir au réglage par défaut. La propriété `session.locale` indique la première langue active de la chaîne de résolution. Sans configuration ni langue demandée, le texte source s’affiche. Les projets monolingues existants ne nécessitent aucune modification.

- Récupérez les valeurs avec `session.exportData()` et les trois fichiers source avec `stringifyFormDocuments(session.exportDocuments())`. Le schéma compilé représente une seule langue.
- Avec `useDocumentProject`, appelez `exportArchive(tree.serialize())`, puis `readArchive` et `importArchive` pour restaurer un projet de version 1 avec ses brouillons et ses variantes. La langue choisie par l’hôte reste extérieure à l’archive.
- Lors de la synchronisation du canevas, conservez des identifiants de composants, valeurs d’options et clés de colonnes stables et uniques dans chaque groupe. Renommer une propriété de variante actualise sa liaison et conserve ses traductions. Un schéma de canevas combiné porte les réglages dans `form.i18n` et peut regrouper les textes du modèle et de la UI dans chaque langue.

Consultez aussi [les schémas JSON](./json-schema.md) et [les profils et extensions](./extensions.md).
