# Reconstruire les six boutons de déplacement

Vous allez créer deux barres d’actions à partir de la palette, tester une demande de 320 € puis une de 500 €, et vérifier les décisions après réouverture du projet.

Lancez `pnpm start:playground` à la racine du dépôt. Ouvrez [l’exercice Business sans les boutons](http://127.0.0.1:3004/?demo=business&bundle=business&legacy=5) et gardez [le résultat attendu](http://127.0.0.1:3004/?demo=business&bundle=business) dans un autre onglet. Ces deux versions enregistrent leur travail séparément. Si vous avez déjà modifié l’exercice, téléchargez votre projet avant de repartir de zéro.

## 1. Partager les règles du voyage

L’exercice contient déjà le montant `amount`, les règles `budget` et `flight` et les étapes `manager` et `finance` du circuit. Dans **Actions globales → JSON**, saisissez cette bibliothèque si elle est vide. Si elle contient déjà des actions, ajoutez uniquement la définition de `travel.policy` à la liste `actions`, puis appliquez.

```json
{
  "version": 1,
  "actions": [
    {
      "id": "travel.policy",
      "name": "Conditions de voyage",
      "steps": [
        { "id": "budget", "type": "rules.apply", "rule": "budget" },
        { "id": "flight", "type": "rules.apply", "rule": "flight" }
      ]
    }
  ]
}
```

## 2. Composer les deux barres

Déposez deux **Barres d’actions** en bas du formulaire. Donnez-leur les libellés **Voyageur** et **Responsable**. Retirez les commandes fournies par défaut dans chaque barre et insérez trois **Boutons** ordinaires par barre.

Sélectionnez un bouton et renseignez son libellé. Dans **Actions**, supprimez la validation initiale puis utilisez **Ajouter une étape**. La séquence vide est un brouillon. Complétez-la avant d’appliquer.

| Barre       | Bouton                    | Étapes dans l’ordre                                                                                                                                                     |
| ----------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voyageur    | Vérifier la demande       | Exécuter une action globale `travel.policy` → Valider le formulaire → Condition sur `amount`                                                                            |
| Voyageur    | Soumettre au responsable  | Exécuter `travel.policy` → Soumettre pour validation                                                                                                                    |
| Voyageur    | Renvoyer la correction    | Exécuter `travel.policy` → Soumettre après correction                                                                                                                   |
| Responsable | Demander une correction   | Renvoyer pour correction à l’étape `manager`. Ajoutez le commentaire « Merci de préciser l’objectif de la mission. »                                                    |
| Responsable | Refuser la demande        | Demander confirmation « Refuser cette demande de déplacement et clôturer le circuit ? » → Refuser à l’étape `manager` avec le commentaire « Déplacement non autorisé. » |
| Responsable | Valider comme responsable | Approuver à l’étape `manager`                                                                                                                                           |

Sur le premier bouton, sélectionnez **Budget (€)** (`amount`), la comparaison **≥** et la valeur numérique **500**. Dans **Si vrai**, ajoutez une notification **Information** « Validation du responsable et de la finance requise. ». Revenez à la condition avec le chemin de sélection. Dans **Sinon**, ajoutez une notification **Succès** « Demande prête pour le responsable. ».

Passez à **Éditeur visuel** pour vérifier l’ordre et les deux branches. Dans **JSON**, vous pouvez remplacer les identifiants générés par ceux du [guide des actions](./actions.md) pour retrouver les mêmes traces. Les trois étapes du premier bouton se nomment `policy`, `validate` et `route`. Les notifications se nomment `finance` et `manager`.

**Appliquer les actions** enregistre un bouton. Appliquez avant de changer de sélection. Vérifiez ensuite que **Actions globales** indique trois utilisations de `travel.policy`.

## 3. Contrôler les décisions

Dans **Simulation**, gardez les réponses proposées pour le premier bouton et remplacez `values` par `{"amount":320}`, puis par `{"amount":500}`. La trace doit passer de `route/manager` à `route/finance`. **Rejouer hors réseau** réutilise le scénario. Pour observer le circuit réel de la démo, passez à **Aperçu**.

Gardez le train et Lyon. Choisissez **Recommencer** dans le panneau du circuit entre les essais.

| Essai              | Manipulation                                                                                                         | Résultat attendu                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Accord à 320 €     | Vérifiez, soumettez puis validez comme responsable.                                                                  | La demande est approuvée.                                                                                              |
| Seuil de 500 €     | Laissez la justification vide, puis saisissez « Visite du bureau régional ». Soumettez et validez comme responsable. | La justification est obligatoire. Une fois la demande validée par le responsable, la finance doit encore se prononcer. |
| Correction à 320 € | Soumettez, demandez une correction, modifiez la justification, renvoyez et validez.                                  | La demande revient au responsable avec la nouvelle valeur, puis elle est approuvée.                                    |
| Refus à 320 €      | Soumettez, refusez et annulez la confirmation. Refusez de nouveau et confirmez.                                      | La première tentative laisse la demande en attente. La seconde la clôture par un refus.                                |

## 4. Sauvegarder et rouvrir

1. Dans **Modèle de données**, choisissez **Générer depuis le canevas**. Examinez les changements proposés avant de les accepter.
2. Ouvrez **Projet et variantes → Exporter le projet**. Conservez `formivue.project.json`. [L’archive du projet](./designer.md#comprendre-les-fichiers-du-projet) inclut les règles et le circuit.
3. Dans **Projet et variantes**, choisissez **Importer le projet** puis **Ouvrir le projet**. Comparez les six séquences `x-actions` et la bibliothèque `x-action-library` avec la version enregistrée.
4. Dans **Aperçu**, vérifiez que les actions importées sont désactivées. Après examen du projet, choisissez **Autoriser les actions** et confirmez pour cette prévisualisation. Reprenez les quatre essais. Une nouvelle importation nécessite une nouvelle autorisation.

## Choisir un profil

| Profil   | Vérification                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------- |
| Light    | Modifiez une commande simple dans les propriétés.                                                             |
| Standard | Ajoutez et réordonnez des étapes. Les décisions sans circuit sont grisées.                                    |
| Business | Réalisez le parcours complet avec les règles et le circuit.                                                   |
| Full     | Répétez [l’exercice avec Monaco](http://127.0.0.1:3004/?demo=business&bundle=full&legacy=5) dans la vue JSON. |

Pour rejouer la recette automatisée depuis la racine du dépôt après compilation des packages, lancez `pnpm test examples/designer-playground/src/__tests__/action-acceptance.spec.ts`.
