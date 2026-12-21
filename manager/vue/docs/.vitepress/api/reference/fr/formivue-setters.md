## Choisir un éditeur de propriété

`DataSourceSetter` reçoit les choix dans `value` et transmet la nouvelle liste à `onChange`. Gardez une valeur stable pour chaque option et modifiez le libellé pour la présentation. Renommer la valeur peut rendre les réponses déjà enregistrées introuvables. Pour une liste traduite, conservez aussi les métadonnées des options.

`ValidatorSetter` modifie la définition du validateur. Pour vérifier le résultat, exportez le champ, provoquez une erreur avec une valeur invalide puis saisissez une valeur correcte. La disparition du message confirme que le déclencheur et le retour du validateur sont bien reliés au contrôle.

## Modifier une réaction existante

`ReactionsSetter` reçoit la définition existante. Utilisez `inspectReactionCompatibility` avant une conversion vers l’éditeur visuel. Si une construction n’y est pas représentable, gardez sa version source. Avec `createReactionSession`, distinguez un brouillon encore incomplet de la dernière séquence valide et testez la branche opposée avant d’appliquer.
