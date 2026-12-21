## Choisir le bon niveau de test

`previewConnectorRequest` construit un aperçu sans appeler le transport. Contrôlez l’URL, les paramètres issus des champs et les secrets manquants. `inspectConnector` appelle le transport lorsque les secrets sont disponibles et renvoie un diagnostic, notamment le statut HTTP. Une réponse vide 204 ou 205 est traitée sans lecture JSON dans cet inspecteur.

`testConnector` envoie une requête sans exiger la définition de sortie et renvoie `status` et `data`. `executeConnector` valide aussi la sortie puis applique le mappage. Ces deux fonctions attendent une réponse HTTP réussie avec corps JSON. Un test réseau réussi suivi d’une erreur d’exécution invite à contrôler les chemins de sortie.

## Relier la réponse au formulaire

`mapConnectorResponse` permet de tester un échantillon local. Pour une réponse contenant `result.cities`, pointez `output.path` sur ce tableau, puis donnez les clés de libellé et de valeur de chaque ligne. Dans la branche `options`, mettez à jour les choix du champ. Dans la branche `value`, écrivez le scalaire dans `output.field`.

`createConnectorSecrets` garde les valeurs en mémoire pour une session. La clé inclut l’identifiant, la méthode, l’URL, le nom de l’en-tête et le schéma. Après modification de l’URL, un secret peut donc redevenir manquant. Passez `connectorSecrets.resolve` à l’appel et utilisez `connectorSecrets.clear` en quittant le projet.
