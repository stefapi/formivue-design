## Résultats et ordre d’exécution

`validate` reçoit la valeur, une règle ou une liste de règles, puis les options. Les règles s’exécutent successivement et chaque promesse est attendue. La réponse regroupe les messages sous `error`, `warning` et `success`. Testez `result.error?.length` avant de bloquer la progression. Une liste vide est vraie dans une condition JavaScript.

Avec `validateFirst`, le premier **message** interrompt la boucle, même s’il s’agit d’un avertissement. Placez les contrôles de présence et de syntaxe avant une requête distante, puis vérifiez que les avertissements ne masquent pas un contrôle bloquant. À l’échelle du formulaire, `form.validate()` rejette la promesse en cas d’erreurs.

## Réutiliser une règle

`registerValidateFormats` associe un nom à une expression régulière réutilisable. `registerValidateRules` convient à une vérification qui dépend de la valeur et du contexte. Installez ces registres au démarrage. `setValidateLanguage` modifie une configuration partagée, donc évitez de changer la langue entre deux attentes asynchrones concurrentes.

`zodValidator` adapte un schéma de champ depuis le sous-chemin `@formivue/validator/zod`. Il utilise `safeParse` et restitue le premier message Zod. Si vous validez une adresse complète, associez le schéma objet au groupe ou sélectionnez son sous-schéma pour chaque contrôle. Une vérification réseau nécessite une règle asynchrone dédiée.
