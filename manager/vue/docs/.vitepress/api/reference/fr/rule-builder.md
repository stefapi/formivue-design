## Préparer le catalogue des champs

`RuleBuilder` reçoit un document de version `"1.0"` et un tableau `fields`. Chaque entrée identifie un chemin utilisable dans les conditions et les actions. Une étiquette peut être traduite librement. Le chemin doit rester celui qu’utilisera le moteur. Indiquez le type numérique pour un montant afin que l’éditeur puisse proposer des comparaisons adaptées.

Pour calculer une ligne, utilisez le contexte de la ligne, par exemple `lines.*.quantity` et `lines.*.price`. Pour un total de commande, choisissez une agrégation. Testez deux lignes avec des quantités différentes pour repérer une dépendance accidentelle à la première ligne.

## Passer du brouillon à l’exécution

Remplacez `modelValue` avec le document fourni par `update:modelValue`. Avant de l’appliquer, vérifiez-le avec `validateRuleDocument` et le registre des extensions utilisées par l’éditeur. Pour une action comme `setRequired`, testez aussi le retour de la condition à faux. Prévoyez la branche `else` si cet état doit être annulé.
