## Vérifier la forme de la valeur

`advancedDocumentContracts` fournit les contraintes de liaison au transformateur. Une matrice ou une adresse attend un objet. `RangeSlider` attend un tableau de nombres, `MultiDatePicker` un tableau de chaînes et `MediaUpload` un tableau d’objets. Un tableau d’identifiants de fichiers ne satisfait donc pas à lui seul le contrat du contrôle multimédia.

Le contrat peut dépendre des propriétés du contrôle. Par exemple, pour `ToggleGroup`, vérifiez si la sélection multiple est active avant de choisir entre valeur simple et tableau. Pour `AutoComplete`, les suggestions ne limitent pas automatiquement le texte à une énumération. Ajoutez une contrainte métier si vous exigez un code du catalogue.

## Distinguer une table de consultation d’une liste de champs

`DataTable` est un nœud de présentation qui lit des lignes. Si `rowKey` est renseigné, chaque ligne doit fournir une clé exploitable et unique. Testez les données avec deux lignes de même libellé et d’identifiants distincts. Après un renommage, contrôlez les colonnes imbriquées et la clé de ligne.
