## Enregistrer les contrôles au bon endroit

`AdvancedMaterials` rassemble les composants d’exécution. Chaque sous-chemin de famille expose une table adaptée. Si vous utilisez `inputs` et `flow`, importez les deux tables sous des alias distincts et fusionnez-les avec les composants standard lors de la création de `SchemaField`. Vérifiez les collisions de noms avant la fusion.

`AddressProvidersKey` permet à l’application de fournir les services d’adresse. Gardez les fonctions et la configuration du transport dans l’hôte. Vérifiez d’abord la saisie manuelle puis la sélection d’une suggestion, en comparant l’objet enregistré avec le schéma attendu par le connecteur.

## Commandes et contenu riche

`ActionBar`, `ButtonGroup` et `DropdownButton` affichent les commandes configurées. Pour qu’un clic produise un effet, fournissez aussi le moteur d’actions et les gestionnaires nécessaires. Pour une saisie de texte riche modifiable, utilisez l’extension `@formivue-design/rich-text-runtime` et vérifiez quel composant est enregistré sous `RichText` après composition.
