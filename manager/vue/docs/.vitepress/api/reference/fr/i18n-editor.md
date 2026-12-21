## Modifier une traduction locale

`createTranslationDraft` reçoit une cible et des options de langue. La cible désigne le type de propriétaire, le nœud et la propriété qui porte le texte. Pour traduire uniquement le titre d’une colonne, sélectionnez cette colonne. Modifier le titre du champ parent affecterait un autre texte.

`setText` affecte un texte à une langue. Avec `setMode`, `inherit` rétablit la recherche par repli, `override` impose une traduction et `hide` masque le texte. Copier la valeur de repli dans une traduction explicite empêche de profiter de ses changements ultérieurs. Consultez `issues.value` puis `canApply.value` avant de valider.

## Réintégrer la modification

`QuickTranslationEditor` transmet le propriétaire mis à jour avec `apply`. Remplacez le propriétaire visé dans le document et conservez les propriétés voisines. `TranslationOriginView` aide à expliquer pourquoi un texte est affiché alors que la case locale est vide. En cas d’annulation, gardez le document précédent.
