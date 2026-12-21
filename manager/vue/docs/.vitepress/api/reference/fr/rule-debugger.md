## Relier le panneau à une évaluation

`RuleDebugger` fournit `onTrace` dans son slot par défaut. Passez ce rappel au moteur associé au formulaire testé. Si le panneau reste vide, vérifiez que l’instance qui exécute les règles est bien celle qui a reçu le rappel et qu’une évaluation a eu lieu après le montage du panneau.

`ScenarioPanel` distingue les scénarios et les résultats calculés. Pour reproduire une anomalie, réduisez `input` aux champs qui participent à la décision et exprimez l’effet attendu dans `expected`. Rejouez avec la valeur située juste de l’autre côté du seuil. Cela distingue une mauvaise comparaison d’une mauvaise cible.

## Reproduire une dépendance HTTP

`RequestMockEditor` prépare les réponses simulées et `RequestExpectationEditor` précise les requêtes attendues. `createHttpRecorder` relève les appels pendant l’essai. Comparez les requêtes envoyées avant d’inspecter la réponse simulée. Une valeur finale correcte peut masquer deux appels identiques ou un paramètre omis.
