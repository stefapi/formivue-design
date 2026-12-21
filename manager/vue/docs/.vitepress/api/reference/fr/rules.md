## Définir puis activer les règles

`createRuleRegistry` rassemble les opérateurs et actions disponibles. Passez le registre correspondant à `validateRuleDocument` pour vérifier un document externe avant de l’associer au formulaire. Si l’éditeur propose un opérateur personnalisé, le moteur doit recevoir la même extension pour savoir l’évaluer.

`createRuleEngine` classe les règles par priorité décroissante, avec zéro par défaut. `engine.start` effectue un premier passage puis réagit notamment aux changements de valeurs et aux montages. `engine.evaluate` effectue un passage ponctuel. Une règle en mode `manual` reste exclue de ces passages, même lorsque vous appelez explicitement `evaluate()`.

## Contrôler une décision

`engine.available` indique si un identifiant désigne une règle active. `engine.evaluateRule` calcule la décision sans appliquer ses actions. `engine.applyRule` applique les écritures et accepte un rappel de validité. Pour un bouton « Vérifier puis appliquer », refaites le contrôle au clic si les valeurs ont changé depuis l’aperçu.

`ruleScope` extrait le contexte répété, par exemple `lines.*` pour `lines.*.price`. Vérifiez la lisibilité d’une dépendance avec `canReadRulePath`. `engine.stop` coupe l’abonnement. Si le moteur doit rétablir les états qu’il a mémorisés, choisissez `restoreStateOnStop` à la création. Par défaut, l’arrêt ne défait pas ces modifications.
