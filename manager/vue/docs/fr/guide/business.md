# Connecteurs et circuits de validation

Lancez `pnpm start:playground` et ouvrez la [demande de déplacement avec le profil Business](http://127.0.0.1:3004/?demo=business&bundle=business). La barre de gauche regroupe les outils métier. Conservez les adresses proposées et utilisez des valeurs fictives. Le playground simule localement les POST du déplacement. Une autre adresse peut envoyer une requête réelle.

## Choisir le déclencheur

| Objectif                                   | Outil                               | Exemple                                                 |
| ------------------------------------------ | ----------------------------------- | ------------------------------------------------------- |
| Actualiser une propriété de champ          | [Réaction](./reactions.md)          | Rendre le contact local obligatoire à Madrid            |
| Appliquer une politique à plusieurs champs | Règles et simulateur                | Exiger un motif à partir de 500 €                       |
| Répondre à un clic                         | [Actions des boutons](./actions.md) | Valider puis soumettre la demande                       |
| Échanger des données avec un service       | Connecteurs                         | Affecter le montant du devis à un champ                 |
| Attendre une décision puis reprendre       | Circuit de validation               | Passer du responsable aux finances avant la réservation |

## Tester la requête avant de la relier au formulaire

1. Ouvrez **Connecteurs → Réserver la mission**. Faites varier le montant et la destination dans les données de test. Repérez la liste des services et le contact conditionnel de Madrid dans l’arbre JSON. Passez au texte pour examiner les liaisons.
2. Dans le panneau du connecteur, prévisualisez la requête. Vérifiez l’URL, les en-têtes et le corps après remplacement des variables. Cette étape utilise les exemples sans rien envoyer.
3. Lancez le test. Examinez le statut HTTP, la durée et la réponse. En cas de succès, repérez `booking.reference`. Pour alimenter un champ, choisissez le chemin d’une valeur. Pour des options, choisissez une liste et les chemins du libellé et de la valeur. Si une propriété manque sur la première ligne, vous pouvez saisir son chemin.
4. Essayez 999 €. Le service simulé renvoie HTTP 409. Consultez le détail de l’erreur. Les suggestions de correspondance nécessitent une réponse réussie.
5. Appliquez la définition du connecteur. Exécutez-le depuis le formulaire ou le circuit pour observer le résultat dans le champ cible. Le test du panneau laisse le formulaire intact.

## Préparer les en-têtes et le corps

Utilisez un jeton Bearer dans l’en-tête Authorization ou une clé de service dans un en-tête nommé tel que `X-API-Key`. Déclarez les valeurs sensibles comme secrets. L’application les fournit pour la session. Saisissez-les à nouveau après réouverture du projet. L’inspecteur masque les identifiants connus, mais la réponse peut contenir des données privées.

| Corps       | Exemple métier | Vérification                                                                                                 |
| ----------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| JSON        | Réservation    | Transformez chaque service en objet et contrôlez les propriétés facultatives.                                |
| XML         | Billet         | Vérifiez la référence renvoyée par la réservation.                                                           |
| URL-encoded | Comptabilité   | Retrouvez les références de réservation et de billet.                                                        |
| Texte       | Message final  | Vérifiez la langue issue du contexte du circuit.                                                             |
| Multipart   | Justificatifs  | Sélectionnez à nouveau le fichier après rechargement. Laissez le navigateur définir le séparateur multipart. |

L’[exercice de commande](./structure-editor.md) permet de comparer l’arbre et le texte, de déplacer des paramètres répétés et de tester plusieurs formats sur les mêmes données.

## Suivre une validation entre deux requêtes

Les nouveaux circuits s’ouvrent en mode graphe. Les documents séquentiels existants conservent leurs étapes. Ouvrez la [démo de validation de commande](http://127.0.0.1:3004/?demo=approval&bundle=business), démarrez le circuit dans l’aperçu et arrêtez-vous à l’accord du responsable. Rechargez la page, reprenez la simulation enregistrée et approuvez. La confirmation combine plusieurs sources.

| Entrée du corps       | Origine                                  |
| --------------------- | ---------------------------------------- |
| `amount`              | Données du formulaire soumis             |
| `$context.requester`  | Demandeur fourni par le circuit          |
| `$steps.order.value`  | Résultat de la commande après extraction |
| `$steps.review.actor` | Personne ayant enregistré la décision    |

Utilisez les identifiants des étapes dans les expressions. Fournissez des exemples de contexte et de résultats pour les tests isolés. Une variable de contexte ou d’étape manquante bloque l’envoi. Essayez un montant nul dans le simulateur pour déclencher HTTP 422 et l’examen manuel.

Modifier la définition du circuit efface la simulation en cours. Enregistrez celle-ci séparément pour pouvoir la reprendre. L’archive du projet conserve la définition appliquée. L’application hôte gère les secrets de session, les autorisations d’envoi et la conservation des décisions.

## Intégrer les paquets

Utilisez `@formivue/connectors` pour préparer les requêtes et extraire les résultats, puis `@formivue/workflow` pour exécuter les circuits. Les éditeurs Vue facultatifs sont `@formivue-design/connector-builder` et `@formivue-design/workflow-builder`. Fournissez un transport autorisé pour activer les tests. Consultez la [politique d’import](./json-schema.md#import-documents) avant d’autoriser les [actions](./actions.md) d’un projet externe.
