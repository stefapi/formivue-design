## Lire une trace dans son contexte

`createRuleInspector` reçoit une limite entière strictement positive, 50 par défaut. Reliez `ruleInspector.onTrace` à l’option `onTrace` du moteur avant son démarrage. L’historique place le dernier passage en tête. Il compte des passages, chacun pouvant contenir plusieurs évaluations de règles.

`current` représente les résultats courants par règle et par ligne. Un montage de champ peut ne concerner qu’une ligne alors qu’un passage complet remplace la vue courante. Pour expliquer pourquoi une livraison est devenue obligatoire, retrouvez la ligne, vérifiez la condition lue et rapprochez-la de l’action enregistrée dans le même passage.

## Isoler deux essais

`ruleInspector.clearHistory` vide les passages enregistrés en conservant la vue courante. `ruleInspector.reset` efface les deux. Utilisez le premier pour observer le prochain clic et le second pour changer de projet. La fonction renvoyée par `ruleInspector.subscribe` supprime l’écouteur de l’interface. Arrêtez aussi le moteur si le scénario possède sa propre instance.
