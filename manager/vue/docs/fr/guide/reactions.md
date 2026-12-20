# Réactions des composants

Une réaction observe des données ou un événement et modifie une propriété de champ. Dans la demande de déplacement, la règle métier affiche le contact à Madrid. La réaction du champ le rend obligatoire. Cette répartition permet de modifier la validation sans toucher à la règle de visibilité.

## Essayer la demande de déplacement

Lancez `pnpm start:playground` à la racine du dépôt. Ouvrez [la demande de déplacement](http://127.0.0.1:3004/?demo=business&bundle=business), puis **Guide de test → Explorer les réactions**. Les boutons sélectionnent les champs dans le canevas. Dans les propriétés, ouvrez **Conditions → Éditeur visuel**.

Utilisez le profil d’extensions Business ou Full avec les propriétés développeur par défaut. Les paramètres `profile=business` et `profile=advanced` masquent ce réglage. Light et Standard conservent les réactions déclaratives. Full ajoute Monaco pour le JSON. Choisissez [Designer](./preview.md) pour partir de la demande à 320 € pour Lyon.

### Contact à Madrid

Dans **Aperçu**, choisissez Madrid et démarrez le circuit sans saisir de contact. La validation bloque le départ. Saisissez un nom d’au moins deux caractères. Pour isoler ce test, gardez le budget initial de 320 € et le train. À partir de 500 €, le budget exige aussi une justification.

Examinez **Contact**. La dépendance `destination` lit le champ `city`. La condition compare sa valeur à `madrid`. Les branches écrivent respectivement `true` et `false` dans `required`. En revenant à Lyon, la règle masque le contact et la réaction retire l’obligation.

### Listes dépendantes

1. Dans l’aperçu, cliquez sur **Activer le suivi · Bureaux locaux**. À Lyon, choisissez Part-Dieu.
2. Passez à Madrid. La réaction de **Destination** efface le bureau précédent à chaque changement de valeur. La réaction de **Bureau** demande les options après 200 ms. Vous pouvez choisir Atocha ou Castellana.
3. Dans **Connecteurs**, examinez le GET `offices`. Le paramètre `city` vient du formulaire. La réponse contient `offices`, avec `name` pour le libellé et `id` pour la valeur.

Le playground simule ce service localement. Un changement d’adresse peut déclencher une requête réelle. Le suivi doit être activé dans chaque nouvelle session. Les POST demandent toujours une action explicite.

### Calculs par ligne

Dans **Détail des frais**, deux nuits à 95 € et trois repas à 20 € donnent 250 €. Passez à trois nuits et quittez le champ. Le total atteint 345 €. Déplacez l’hôtel vers le bas puis supprimez les repas. Les 285 € restants correspondent à l’hôtel. Le devis et le budget demandé restent indépendants de cette estimation.

**Sous-total** multiplie `quantity` par `unitPrice` dans la ligne courante, puis arrondit au centime. **Total** additionne les sous-totaux. Voici l’expression du total à coller dans le JSON de l’expression sélectionnée.

```json
{
  "kind": "round",
  "mode": "halfUp",
  "decimals": 2,
  "value": {
    "kind": "aggregate",
    "op": "sum",
    "source": { "kind": "ref", "scope": "field", "path": "expenses.*.subtotal" }
  }
}
```

Utilisez `row` pour une cellule de la ligne, `^.taxRate` pour le taux de la ligne parente et `field` pour un chemin absolu. Seule une agrégation accepte `.*.`. Les colonnes de présentation sont absentes du chemin des données.

## Modifier et vérifier

- Dans la barre d’ordre, **←** et **→** sélectionnent une réaction. **Début** et **Fin** atteignent les extrémités. **Alt + ←** et **Alt + →** déplacent la réaction. Dans l’arbre, utilisez **Alt + ↑/↓** pour déplacer un nœud et **Maj + F10** pour son menu.
- Les réactions s’exécutent dans l’ordre affiché. Sans cible ni déclencheur explicite, elles observent les lectures. Avec une autre cible, les événements par défaut sont l’initialisation et le changement de valeur du champ source.
- L’arbre, le JSON et les expressions partagent un brouillon. Une erreur de saisie empêche l’enregistrement. Corrigez le texte ou restaurez le dernier JSON valide. **Corriger les erreurs** sélectionne la première réaction invalide. **Enregistrer les réactions** applique toute la liste. **Annuler** abandonne les changements.

Dans le simulateur, ouvrez **Réactions**, choisissez **Déplacement à Madrid**, puis **Rejouer hors réseau**. Pour inclure une réponse fictive, utilisez ce jeu de données.

```json
{
  "values": {
    "city": "madrid",
    "expenses": [
      { "quantity": 2, "unitPrice": 95 },
      { "quantity": 3, "unitPrice": 20 }
    ]
  },
  "responses": { "offices": [{ "label": "Atocha", "value": "madrid-0" }] }
}
```

Vérifiez `contact#required`, `office#dataSource` et `expenseTotal#value`. Le rejeu affiche les lectures, la branche et les valeurs avant et après. Il signale les cycles et écritures concurrentes possibles. Les règles métier alimentent les diagnostics. Leur exécution se teste séparément. Le rejeu n’envoie aucune requête.

## Intégrer dans une application Vue

Pour ajouter la boîte de dialogue au designer, fournissez le composant avant le montage de l’application.

```ts
import { ReactionEditorKey } from '@formivue-design/formivue-setters'
import { DesignerReactionEditor } from '@formivue-design/formivue-setters/reaction-editor'
import '@formivue-design/structure-editor/styles.css'
import '@formivue-design/formivue-setters/expressions.css'
import '@formivue-design/formivue-setters/reaction-editor.css'

app.provide(ReactionEditorKey, DesignerReactionEditor)
```

Le [rendu du schéma exporté](./json-schema.md#render-a-designer-export) exécute les réactions locales. Pour les sources distantes, l’application choisit le connecteur autorisé, le transport et la résolution des en-têtes. Sur la même instance de formulaire, publiez uniquement les valeurs de contexte autorisées.

```ts
import {
  createReactionSources,
  setReactionContext,
} from '@formivue/json-schema'
import { connectorReactionSource } from '@formivue/connectors'

const session = createReactionSources(form, [
  connectorReactionSource(offices, transport, resolveHeader),
])
enableButton.onclick = () => session.run('offices')
cancelButton.onclick = () => session.cancel('offices')
setReactionContext(form, {
  '$context.locale': 'fr-FR',
  '$steps.review.status': 'approve',
})
```

Remplacez la projection à chaque décision. Une référence `steps` lit ici `review.status`. À la fermeture, appelez `session.dispose()` et `setReactionContext(form)`. Gardez les secrets hors du schéma et vérifiez les droits côté serveur.

L’[import restreint](./json-schema.md#import-documents) valide `x-declarative-reactions` avec `version: 1` et `entries`. Les scripts `x-reactions` restent séparés et nécessitent une source de confiance. Il n’y a pas de conversion automatique. Une archive de projet conserve également les connecteurs et les variantes. Un renommage ambigu est refusé avec `ambiguous_reaction_path`.

## Déclencher une réaction nommée par un bouton

Donnez un identifiant stable à la réaction. Appelez `registerReactionActions(registry, form, allow)` de `@formivue/json-schema` sur le formulaire utilisé par le [fournisseur d’actions](./actions.md). La fonction facultative `allow` peut limiter le champ, l’identifiant de réaction et la cible. Une étape `reaction.run` désigne le champ source et la réaction par son identifiant. Si le champ n’est plus monté ou si l’identifiant est introuvable, vérifiez la cible avant de réessayer.

Pour exploiter les [résultats du circuit](./business.md), actualisez le contexte autorisé après chaque décision. Excluez les secrets de session des données de rejeu.
