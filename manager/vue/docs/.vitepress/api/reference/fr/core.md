## Créer le modèle et retrouver ses champs

`createForm` conserve deux jeux de valeurs. Utilisez `initialValues` pour les données chargées à l’ouverture et `values` pour une saisie déjà en cours. Par exemple, pour reprendre une commande modifiée hors ligne, gardez la version du serveur comme référence et placez les modifications locales dans les valeurs courantes. Une réinitialisation peut alors retrouver la version du serveur.

`form.createField` combine `basePath` et `name` pour calculer une adresse. À adresse identique, le formulaire réutilise normalement le champ existant. Pour modifier son libellé après création, appelez `field.setTitle`. Un deuxième appel à la fabrique avec un autre titre risque de vous rendre le premier modèle inchangé.

`form.query` sélectionne les adresses enregistrées au moment de la requête. `query.take` lit le premier résultat, `query.map` produit un tableau et `query.forEach` applique un traitement à chacun. Relancez la requête après une insertion. Pour lire une donnée avant le montage de son contrôle, utilisez `form.getValuesIn`.

## Écrire sans perdre les autres valeurs

`form.setValues` accepte un objet. Avec `merge` par défaut ou `deepMerge`, modifier seulement `address.city` garde `address.zip`. Un tableau fourni remplace le tableau précédent en entier. Avec `shallowMerge`, un nouvel objet `address` remplace toute l’adresse. Avec `overwrite`, les clés absentes du nouvel objet disparaissent à la racine. `form.setInitialValues` applique les mêmes stratégies à la référence.

`field.setValue` convient pour une écriture du programme. Dans un contrôle personnalisé, attendez `field.onInput` pour enregistrer la saisie, marquer le champ et ses parents comme modifiés, avertir les abonnés et exécuter les validateurs de saisie. Branchez aussi `field.onFocus` et `field.onBlur` si le formulaire suit les visites ou valide à la sortie du champ.

`form.createVoidField` ajoute un niveau à l’adresse du contrôle sans ajouter de propriété au JSON. Pour un champ `city` placé dans une carte `panel`, cherchez le contrôle à `panel.city` et lisez la valeur à `city`. Avec `form.createObjectField`, le groupe fait partie du chemin de données.

## Validation, soumission et retour en arrière

`form.validate` contrôle par défaut les champs visibles et éditables. Un champ peut définir `validatePattern` et `validateDisplay` pour remplacer les filtres du formulaire. Un champ obligatoire ignoré peut donc simplement être en lecture seule. La propriété `valid` reflète les erreurs enregistrées, elle ne déclenche aucun contrôle.

`form.submit` valide avant d’appeler le gestionnaire. Si la validation échoue, consultez `form.errors` et les messages `field.selfErrors`. Si la requête du gestionnaire échoue, conservez la saisie pour une nouvelle tentative. Évitez de valider deux fois en appelant systématiquement `validate` juste avant `submit`.

`form.reset` accepte un motif puis des options. `preserveValues` conserve la saisie tout en effaçant messages et marques de modification. `forceClear` rétablit une valeur vide adaptée au champ au lieu de sa valeur initiale. `validate` relance les contrôles après la remise à zéro. Pour annuler uniquement une adresse, ciblez ses champs avec `address.*`.

## Abonnements et champs répétés

`form.addEffects` ignore un identifiant déjà enregistré. Pour remplacer un abonnement lié à un client, appelez `form.removeEffects` avec le même identifiant avant de le recréer. Pour écouter les événements bruts, rangez le nombre renvoyé par `form.subscribe` et passez-le à `form.unsubscribe` au démontage.

`onFieldValueChange` observe aussi les changements du programme. `onFieldInputValueChange` permet de réserver une opération à la saisie, par exemple effacer la commune quand l’utilisateur change de pays. `onFieldReact` collecte les dépendances lues dans son rappel. Évitez une boucle en comparant la valeur calculée à la valeur actuelle avant d’écrire.

`form.createArrayField` fournit les opérations de liste. Attendez `arrayField.move` ou `arrayField.remove` avant de rechercher la ligne à son nouvel indice. `arrayField.spliceValue` synchronise valeurs et adresses sans émettre d’événement de saisie. Réservez cette opération aux synchronisations qui ne doivent pas déclencher les effets de saisie.
