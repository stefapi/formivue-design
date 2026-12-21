## Décrire les sources et les destinations

`ConnectorBuilder` reçoit le document et le catalogue des champs. Indiquez le type des sources et les chemins disponibles. Pour un choix alimenté à distance, la destination doit accepter des options. Pour un corps contenant une liste, associez le chemin de liste à un tableau et exposez les chemins de ses lignes.

`validConnectorDraft` retourne `false` si le document est invalide, si une cible est introuvable ou si une source est indisponible pour ce connecteur. `unavailableFor` permet à l’hôte d’exclure une dépendance qui ne sera pas prête à l’exécution. Ce contrôle ne contacte pas le serveur.

## Distinguer validité du corps et succès réseau

Conservez le document de `update:modelValue` et suivez `bodyValidity` pendant l’édition de la requête. `ConnectorTest` permet d’examiner l’échange HTTP. Validez ensuite la correspondance entre réponse et cible avec `mapConnectorResponse` de `@formivue/connectors`, y compris pour un résultat vide.
