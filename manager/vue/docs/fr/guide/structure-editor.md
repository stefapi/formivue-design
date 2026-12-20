# Modifier un arbre et son JSON

Lancez `pnpm start:playground` depuis la racine du dépôt. Ouvrez la [démo de commande](http://127.0.0.1:3004/?demo=structures&bundle=business) pour modifier une commande de deux colis. Chaque profil conserve sa propre sauvegarde dans le navigateur. Exportez le projet pour transférer vos modifications vers un autre profil.

## Choisir un profil

| Démo locale                                                        | Schéma et données d’essai | Éditeur POST | Monaco       |
| ------------------------------------------------------------------ | ------------------------- | ------------ | ------------ |
| [Light](http://127.0.0.1:3004/?demo=structures&bundle=light)       | Oui                       | Non          | Non          |
| [Standard](http://127.0.0.1:3004/?demo=structures&bundle=standard) | Oui                       | Non          | Non          |
| [Business](http://127.0.0.1:3004/?demo=structures&bundle=business) | Oui                       | Oui          | Non          |
| [Full](http://127.0.0.1:3004/?demo=structures&bundle=full)         | Oui                       | Oui          | À la demande |

Le playground général accepte le paramètre `bundle`. Une [version compilée pour un profil](./extensions.md) conserve le profil choisi à la compilation.

## Modifier une commande

1. Dans **Modèle de données**, gardez **Modèle de base** sélectionné. Recherchez `quantity` dans le schéma. Sélectionnez ce champ sous `delivery` → `parcels` → `items`. Saisissez une description et vérifiez sa présence dans **Source du schéma**.
2. Supprimez la dernière accolade de la source. Le brouillon reste visible pendant la suspension de l’édition visuelle. Cliquez sur **Restaurer le dernier JSON valide**. Les clés en double et les nombres qui perdraient de la précision bloquent aussi la conversion. Les contraintes du schéma et les liaisons avec l’interface sont vérifiées séparément avant application à l’aperçu.
3. Ouvrez **Données d’essai** et recherchez `express`. La mention **Absent** indique qu’aucune valeur n’est enregistrée pour cette clé. Choisissez `false` dans **Utiliser un exemple du schéma**. Revenez à la racine pour vérifier que `delivery.express` existe désormais. Pour une saisie manuelle, cliquez sur **Définir la valeur d’essai**.
4. Effacez la recherche et dépliez `delivery.parcels`. Placez le focus sur le deuxième élément du tableau et appuyez sur Alt + ↑. La quantité suit la référence du colis. Le premier colis doit désormais contenir `B-20` et `1`.

Utilisez ↑ et ↓ pour naviguer, → et ← pour déplier ou replier et Échap pour effacer la recherche. Le menu de chaque ligne présente les actions autorisées à cet endroit. Dans Full, cliquez sur **Monaco** pour charger l’éditeur de code. Si le chargement échoue, poursuivez la saisie dans la zone de texte.

## Comparer trois requêtes POST locales

Dans Business ou Full, cliquez sur **Retour au canevas** puis ouvrez **Connecteurs**. Sélectionnez **Commande · JSON**. Passez de **JSON visuel** à **JSON libre**. Les références aux champs apparaissent sous forme de variables entre guillemets.

```json
{
  "customer": { "code": "{{account}}" },
  "total": "{{amount}}",
  "tags": ["web", "priority"]
}
```

Dans les champs de test, saisissez `ACME-01` pour `account` et `40` pour `amount`. **Aperçu** résout le corps sans envoi. Cliquez sur **Tester** puis ouvrez **Réponse**. Le chemin `receipt.summary` contient `ACME-01 · 40 € · web · priority` et alimente le champ `note`. Pour mettre à jour le formulaire, exécutez le connecteur dans l’aperçu du formulaire.

Recommencez avec **URL-encoded** et **Multipart**. Les deux formats contiennent deux parties nommées `tag`. Remontez la dernière partie et relancez le test pour observer le changement d’ordre. La démo utilise des parties texte. Pour lier un fichier multipart, il faut un champ de téléversement et un fichier sélectionné localement pour le test.

Dans le panneau des connecteurs et l’aperçu du formulaire, la démo de commande simule les POST vers `/__formivue_demo__/order`. Modifier l’adresse peut déclencher une requête réelle. Le service de démonstration ne fait pas partie du formulaire exporté.

## Confirmer une commande après validation

Ouvrez la [démo de validation](http://127.0.0.1:3004/?demo=approval&bundle=business) en Business ou Full. Dans **Aperçu**, démarrez le circuit. Le premier POST local crée un récapitulatif dans la note de commande. À l’étape **Accord du responsable**, vous pouvez recharger la page, rouvrir l’aperçu et reprendre la simulation sauvegardée. Approuvez la commande. Le second POST ajoute le demandeur, le responsable et la langue à la note. Le premier POST reste acquis.

Dans **Connecteurs**, ouvrez **Confirmer la commande**. L’arbre et la source JSON utilisent les mêmes variables.

```json
{
  "order": "{{$steps.order.value}}",
  "requester": "{{$context.requester}}",
  "reviewer": "{{$steps.review.actor}}",
  "locale": "{{$context.locale}}",
  "total": "{{amount}}"
}
```

Le montant vient du formulaire. Le récapitulatif vient du résultat mappé de l’étape `order`, même si la note a changé. Le chemin utilise l’identifiant de l’étape. Utilisez `$steps.order.status` pour lire son issue, `$context.workflow` pour le nom du circuit et `$context.stepId` pour l’étape active. Dans le test isolé, fournissez des valeurs d’exemple. Dans le circuit, une variable absente déclenche la branche d’échec avant l’envoi.

Pour tester le contrôle manuel, lancez une simulation du circuit avec `{"account":"ACME-01","amount":0}` puis approuvez. La confirmation locale renvoie HTTP 422. Seuls les POST vers `/__formivue_demo__/order` et `/__formivue_demo__/confirm` sont simulés. Les résultats mappés sont conservés dans la sauvegarde de la simulation. Utilisez des données fictives.

## Rouvrir un projet

Dans **Modèle de données** → **Projet et variantes**, cliquez sur **Exporter le projet**. Importez `formivue.project.json` dans un espace distinct et vérifiez la confirmation avant de remplacer son canevas et ses brouillons. L’archive v1 conserve les variantes, les documents en cours d’édition et les définitions de connecteurs enregistrées. Un ancien POST à paramètres garde son encodage tant que vous ne choisissez pas un corps personnalisé. Light et Standard conservent les définitions de connecteurs sans afficher leur éditeur.

Un brouillon de document incomplet peut se rouvrir en texte. Les modifications temporaires des connecteurs, les fichiers locaux, les valeurs des secrets de session et la sélection dans l’arbre restent hors de l’archive. Ressaisissez les secrets et sélectionnez à nouveau les fichiers pour les tests. Pour un projet externe, suivez la [procédure d’import restreint](./json-schema.md#import-documents).

Poursuivez avec les [en-têtes, les correspondances de réponse et les circuits de validation](./business.md).
