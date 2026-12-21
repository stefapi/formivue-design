## Distinguer contrainte et valeur

`DataSchemaEditor` reçoit le schéma dans `modelValue`. Enregistrez l’objet transmis par `update:modelValue` dans le brouillon de définition. Pour rendre `city` obligatoire dans un objet, ajoutez son nom à `required` sur le parent. Pour imposer une longueur minimale, placez `minLength` sur la propriété elle-même.

`DataValuesEditor` modifie les valeurs d’exemple. Après un changement de type, vérifiez les données existantes. Une chaîne `"12"` reste une chaîne même si le schéma attend maintenant un nombre. Corrigez la donnée puis recompilez les liaisons du formulaire avant d’enregistrer la variante.

## Maintenir les références

`dataSchemaSessionAdapter` permet une édition structurée avec brouillon. Fournissez les ressources des schémas référencés et les dépendances connues de l’interface. Pour un renommage, vérifiez les champs dépendants avant de supprimer l’ancien chemin. `jsonValueAdapter` convient à l’édition de valeurs JSON ordinaires.
