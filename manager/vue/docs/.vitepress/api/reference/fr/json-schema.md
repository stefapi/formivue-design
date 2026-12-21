## Du schéma au modèle de champ

`Schema` transforme les propriétés imbriquées en nœuds navigables. Utilisez `schema.addProperty` pour ajouter un champ nommé et `schema.setItems` pour définir le modèle des éléments d’une liste. `schema.mapProperties` parcourt les enfants dans l’ordre de rendu. Son rappel reçoit le schéma enfant, la clé puis l’indice. Utilisez la clé pour retrouver la donnée même après un changement d’ordre.

`schema.toFieldProps` prépare la configuration du modèle pour le moteur. `schema.toJSON` produit une représentation à stocker. Avec `false`, la sérialisation omet les sous-schémas, ce qui convient à la copie d’un seul nœud. Gardez la récursion pour enregistrer le formulaire complet. Les valeurs saisies se sauvegardent séparément.

## Brouillon, données valides et conflits

`createDataDocument` distingue le brouillon de `form.values` et les données publiables. `dataDocument.exportData` tente de publier le brouillon et renvoie une copie. En présence d’erreurs ou de conflits, cette copie peut encore contenir la dernière version valide. Avant de confirmer une sauvegarde, vérifiez `issues` et `conflicts` après l’export.

`dataDocument.replaceData` accepte une révision strictement plus récente. `dataDocument.applyPatch` exige en plus que `baseRevision` corresponde à la révision courante. Si le client est en révision 7 et reçoit un correctif basé sur 6, rechargez une version cohérente au lieu de renuméroter le correctif. L’opération s’applique à la référence distante.

`dataDocument.resolveConflicts` s’applique à l’ensemble des conflits. Avec `true`, la session conserve le brouillon et tente de le republier. Avec `false`, elle restaure la référence. Présentez les deux versions avant ce choix. Appelez `dataDocument.dispose` lorsque la session est abandonnée pour supprimer son abonnement et démonter le formulaire.

`jsonPointer` encode des segments en pointeur JSON. Ainsi une clé littérale `a/b` devient `/a~1b`. `pointerSegments` réalise l’opération inverse et `valueAt` lit les segments décodés. Construisez les chemins de correctif avec ces fonctions pour préserver les clés qui contiennent une barre oblique.
