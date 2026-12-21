## Définir un parcours conditionnel

`createFormFlow` vérifie les identifiants d’étapes et leurs destinations. Chaque identifiant doit être unique et non vide. La première branche dont `path` contient exactement la valeur `equals` gagne. Le nombre `1` et la chaîne `"1"` suivent donc potentiellement deux routes différentes. Sans branche correspondante, `next` désigne la suite, son absence suit l’ordre du tableau et `null` termine le parcours.

`scope` délimite les adresses de contrôles, y compris les conteneurs visuels. `fields` ajoute des motifs à valider. Pour une étape de livraison, ciblez l’adresse et le choix du transporteur. Gardez les champs de paiement pour leur propre étape afin qu’un paiement encore vide ne bloque pas la livraison.

## Piloter les boutons

`flow.next` et `flow.goTo` sont asynchrones. Pendant `pending`, désactivez les commandes concurrentes. Si la promesse renvoie `false`, relisez `current`, `route` et `errors` avant de déplacer le focus. Une réponse modifiée peut avoir retiré la destination du parcours. `flow.back` renvoie immédiatement un booléen et peut refuser un retour pendant un traitement.

`flow.finish` est réservé à la dernière étape. Fournissez le rappel qui traite les valeurs validées, puis lisez `completed` pour afficher la confirmation. Si vous devez partager la décision avec un approbateur et la reprendre plus tard, transmettez les valeurs à un circuit `@formivue/workflow`.
