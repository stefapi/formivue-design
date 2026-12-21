## Contenu d’un modèle

`projectTemplates` construit les projets de congés, de notes de frais et d’audit. Le rappel de traduction reçoit successivement dans un tableau les variantes anglaise, française et espagnole de chaque libellé. Sans rappel, les libellés sont en anglais. Conservez `id` pour la navigation et utilisez `title` et `description` pour l’affichage.

Chaque entrée fournit `schema`, `rules` et `ruleScenarios`. Le schéma porte les valeurs par défaut. Montez les champs du schéma puis donnez les règles à un moteur associé au même formulaire. Si seul le schéma est chargé, les contrôles apparaissent mais le caractère obligatoire lié au seuil ne sera pas recalculé.

## Tester les deux côtés du seuil

Les scénarios démarrent au seuil ou juste en dessous. Chacun modifie ensuite la valeur pour traverser le seuil dans l’autre sens. Comparez la propriété `required` de la cible avant et après cette saisie. Si vous adaptez le seuil du modèle, mettez aussi à jour les entrées et les étapes des scénarios.
