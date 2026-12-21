# Quelles bibliothèques utiliser ?

Pour afficher un export du canevas, créez un formulaire avec `@formivue/core`, enregistrez les `Materials` de `@formivue-design/formivue-runtime` dans `createSchemaField` de `@formivue/vue`, puis passez le schéma à `SchemaField`. Voir [l’exemple Vue](./json-schema.md#render-a-designer-export).

Pour [trois fichiers JSON séparés](./documents.md), ajoutez le transformateur avant le rendu. Pour modifier la présentation visuellement, intégrez le designer à l’application d’édition. Chaque ligne décrit un usage, y compris pour les paquets généralement installés comme dépendances.

## Moteur et intégration Vue

| Paquet                                            | Utilisation                                                                                                   |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`@formivue/core`](./api/core.md)                 | Créer et valider le formulaire partagé par les champs avec `createForm`.                                      |
| [`@formivue/vue`](./api/vue.md)                   | Fournir le formulaire via `FormProvider` et monter les champs avec les [composants Vue](./vue-components.md). |
| [`@formivue/json-schema`](./api/json-schema.md)   | Convertir un schéma en propriétés de champ avec `Schema` et gérer les données avec `createDataDocument`.      |
| [`@formivue/validator`](./api/validator.md)       | Fournir les [formats et règles de validation](./validation.md) aux champs.                                    |
| [`@formivue/reactive`](./api/reactive.md)         | Suivre les lectures d’état observable avec `autorun` et regrouper les écritures avec `batch`.                 |
| [`@formivue/reactive-vue`](./api/reactive-vue.md) | Envelopper un composant Vue dans `observer` pour actualiser le rendu quand un champ observable change.        |
| [`@formivue/path`](./api/path.md)                 | Sélectionner les adresses de champs avec `Path` dans les requêtes.                                            |
| [`@formivue/shared`](./api/shared.md)             | Réutiliser les fonctions de copie et de fusion du moteur.                                                     |
| [`@formivue/grid`](./api/grid.md)                 | Calculer les [colonnes de la grille](./utilities.md) selon la largeur disponible.                             |

## Automatisation

| Paquet                                                  | Utilisation                                                                                                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@formivue/flow`](./api/flow.md)                       | Appeler `createFormFlow(form, options)` pour valider et parcourir les étapes d’un formulaire.                                                   |
| [`@formivue/rules`](./api/rules.md)                     | Évaluer les conditions et modifier les champs cibles avec `createRuleEngine`.                                                                   |
| [`@formivue/rules-inspector`](./api/rules-inspector.md) | Collecter les traces des règles en mémoire avec `createRuleInspector` pour le débogage.                                                         |
| [`@formivue/connectors`](./api/connectors.md)           | Construire la requête avec `connectorRequest`, l’envoyer via le transport de l’application et convertir la réponse avec `mapConnectorResponse`. |
| [`@formivue/workflow`](./api/workflow.md)               | Instancier un circuit d’approbation avec `createWorkflow` et reprendre une sauvegarde avec `restoreWorkflow`.                                   |
| [`@formivue/actions`](./api/actions.md)                 | Exécuter les [séquences des boutons](./actions.md) avec les services fournis par l’application.                                                 |

## Designer et stockage

| Paquet                                                                   | Utilisation                                                                                                  |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| [`@formivue-design/core`](./api/design-core.md)                          | Gérer l’arbre du canevas, la sélection et les opérations d’édition.                                          |
| [`@formivue-design/vue`](./api/design-vue.md)                            | Relier les panneaux et widgets au moteur du designer.                                                        |
| [`@formivue-design/shared`](./api/design-shared.md)                      | Mutualiser la gestion des événements et du défilement entre outils du designer.                              |
| [`@formivue-design/vue-ui`](./api/vue-ui.md)                             | Composer des panneaux avec les contrôles Vue autonomes `Button` et `Input`.                                  |
| [`@formivue-design/vue-sandbox`](./api/vue-sandbox.md)                   | Fournir un contexte de rendu avec `Sandbox` et le lire via `useSandboxScope`.                                |
| [`@formivue-design/vue-settings-form`](./api/vue-settings-form.md)       | Afficher les réglages du nœud sélectionné avec `SettingsForm`.                                               |
| [`@formivue-design/formivue-setters`](./api/formivue-setters.md)         | Fournir au panneau de réglages des éditeurs spécialisés par propriété.                                       |
| [`@formivue-design/code-editor`](./api/code-editor.md)                   | Installer `codeEditor` pour éditer le code avec Monaco.                                                      |
| [`@formivue-design/formivue-transformer`](./api/formivue-transformer.md) | Convertir l’arbre avec `transformToSchema` ou `transformToFormDocuments` et compiler les documents pour Vue. |
| [`@formivue-design/data-model`](./api/data-model.md)                     | Gérer les variantes avec `useDocumentProject` et sauvegarder le projet avec `stringifyDocumentProject`.      |
| [`@formivue-design/structure-editor`](./api/structure-editor.md)         | Relier un adaptateur de document à [l’éditeur arborescent](./structure-editor.md).                           |
| [`@formivue-design/data-schema-editor`](./api/data-schema-editor.md)     | Modifier les contraintes avec `DataSchemaEditor` et les exemples avec `DataValuesEditor`.                    |
| [`@formivue-design/i18n-editor`](./api/i18n-editor.md)                   | Modifier les [textes traduits](./document-languages.md) avec `QuickTranslationEditor`.                       |
| [`@formivue-design/templates`](./api/templates.md)                       | Générer des exemples de projets avec `projectTemplates()`.                                                   |
| [`@formivue-design/template-library`](./api/template-library.md)         | Présenter une galerie de projets avec `TemplateLibrary`.                                                     |

## Éditeurs métier

| Paquet                                                             | Utilisation                                                                              |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [`@formivue-design/action-builder`](./api/action-builder.md)       | Composer les séquences imbriquées des boutons avec `ActionBuilder`.                      |
| [`@formivue-design/rule-builder`](./api/rule-builder.md)           | Éditer conditions et actions du moteur de règles avec `RuleBuilder`.                     |
| [`@formivue-design/rule-debugger`](./api/rule-debugger.md)         | Examiner les évaluations avec `RuleDebugger` et tester les entrées dans `ScenarioPanel`. |
| [`@formivue-design/connector-builder`](./api/connector-builder.md) | Configurer les appels REST avec `ConnectorBuilder` et les tester avec `ConnectorTest`.   |
| [`@formivue-design/workflow-builder`](./api/workflow-builder.md)   | Modifier les graphes d’approbation et simuler les décisions avec `WorkflowSimulation`.   |

## Composants et contrats des documents

| Paquet                                                                           | Utilisation                                                                            |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [`@formivue-design/formivue-vue`](./api/formivue-vue.md)                         | Ajouter les composants standard et leurs réglages au canevas.                          |
| [`@formivue-design/formivue-runtime`](./api/formivue-runtime.md)                 | Enregistrer `Materials` pour le rendu Vue standard.                                    |
| [`@formivue-design/shadcn-advanced-designer`](./api/shadcn-advanced-designer.md) | Ajouter les contrôles avancés à la palette.                                            |
| [`@formivue-design/shadcn-advanced-runtime`](./api/shadcn-advanced-runtime.md)   | Afficher les contrôles avancés comme `ActionBar` et `Combobox`.                        |
| [`@formivue-design/data-schema-advanced`](./api/data-schema-advanced.md)         | Étendre le transformateur avec `advancedDocumentContracts` pour les contrôles avancés. |
| [`@formivue-design/charts-designer`](./api/charts-designer.md)                   | Configurer les séries des graphiques sur le canevas.                                   |
| [`@formivue-design/charts-runtime`](./api/charts-runtime.md)                     | Enregistrer `ChartMaterials` pour afficher les graphiques dans Vue.                    |
| [`@formivue-design/data-schema-charts`](./api/data-schema-charts.md)             | Fournir `chartDocumentContracts` pour vérifier les liaisons des graphiques.            |
| [`@formivue-design/rich-text-designer`](./api/rich-text-designer.md)             | Ajouter le champ de texte riche et ses réglages à la palette.                          |
| [`@formivue-design/rich-text-runtime`](./api/rich-text-runtime.md)               | Enregistrer `RichTextMaterials` pour éditer le champ avec Tiptap.                      |

Pour un graphique, le designer fournit la palette, le contrat vérifie la source de données et le runtime résout le nom du composant. Conservez les mêmes [extensions](./extensions.md) à l’export et au rendu.
