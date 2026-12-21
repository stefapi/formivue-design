## Éditer une séquence de bouton

`ActionBuilder` reçoit le document des événements dans `document` et les cibles disponibles dans `fields`. Une commande de validation globale peut fonctionner avec une liste vide. Une commande qui écrit dans `city` exige que l’hôte fournisse ce chemin. Si une cible manque, vérifiez le catalogue issu du canevas actif.

`createActionSession` permet de manipuler la structure indépendamment du panneau. Après un changement de champs, rafraîchissez la session pour détecter les références devenues invalides. Gardez les identifiants des étapes qui fournissent un résultat aux étapes suivantes. Un changement d’ordre peut placer une lecture avant son producteur.

## Sauvegarder une bibliothèque partagée

`GlobalActionManager` regroupe les actions réutilisables. Lorsque `apply` fournit le document et une bibliothèque, enregistrez-les ensemble pour que chaque appel retrouve sa définition à la réouverture. Sur `cancel`, conservez les versions antérieures. Le moteur `@formivue/actions` exécutera ensuite la séquence avec les services enregistrés par l’hôte.
