# Boutons et actions

Dans la demande de déplacement, **Vérifier la demande** valide le brouillon et indique au voyageur qui doit donner son accord. **Soumettre au responsable** enregistre les valeurs soumises et démarre le circuit. Le responsable peut alors valider, refuser ou demander une correction.

[Reconstruire les six boutons de déplacement depuis la palette](./action-walkthrough.md)

Pour les essais ci-dessous, choisissez **Designer** dans [le sélecteur d’aperçu](./preview.md). Les versions de Madrid et Paris ont des valeurs initiales différentes qui peuvent déclencher des contrôles supplémentaires.

## Essayer trois parcours

Lancez `pnpm start:playground` à la racine du dépôt. Ouvrez la [démo Business](http://127.0.0.1:3004/?demo=business&bundle=business) ou [Full avec Monaco](http://127.0.0.1:3004/?demo=business&bundle=full). Dans **Aperçu**, gardez Lyon, le train et 320 €. Descendez jusqu’aux groupes **Voyageur** et **Responsable**. Le playground simule les deux rôles. Les boutons deviennent disponibles au fil du circuit.

Si vous avez restauré un projet, examinez les boutons avant de choisir **Autoriser les actions**. Utilisez `&legacy=5` pour l’[exercice sans boutons](./action-walkthrough.md).

| Parcours   | Manipulation                                                                                                                                                                       | Résultat attendu                                                                               |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Accord     | **Vérifier la demande → Soumettre au responsable → Valider comme responsable**                                                                                                     | La vérification annonce le parcours. À 320 €, l’accord du responsable clôt le circuit.         |
| Refus      | **Soumettre au responsable → Refuser la demande**. Annulez puis recommencez et confirmez.                                                                                          | L’annulation laisse la demande en attente. La confirmation enregistre le refus.                |
| Correction | **Soumettre au responsable → Demander une correction**. Saisissez « Réunion annuelle client » dans **Justification**, puis **Renvoyer la correction → Valider comme responsable**. | L’historique conserve le retour et les valeurs soumises contiennent la nouvelle justification. |

Cliquez sur **Recommencer** dans le panneau du circuit entre les essais. Passez ensuite à 500 €. Saisissez une justification d’au moins cinq caractères. **Vérifier la demande** annonce le contrôle supplémentaire. L’accord du responsable transmet la demande à la finance. Poursuivez dans le panneau du circuit pour tester les [connecteurs de réservation et de billetterie](./designer.md#de-la-demande-de-deplacement-au-billet).

La langue du formulaire change les libellés des boutons. Les commandes du circuit, la confirmation et les notifications utilisent la langue du playground choisie à la création de l’exemple.

## Trouver une action

Sélectionnez un bouton et ouvrez **Ajouter une action au clic** dans ses propriétés. Choisissez une catégorie ou recherchez plusieurs mots, par exemple `regle appliquer`. La recherche ignore les accents et accepte aussi les identifiants comme `workflow.approve` et les synonymes comme `API`. Les actions grisées indiquent ce qui manque. Pour **Approuver**, il faut un circuit avec une étape de validation.

Le catalogue ajoute l’étape à la fin de la séquence, directement dans le panneau. Dans Light, **Remplacer l’action** modifie une commande simple. L’édition d’une séquence nécessite l’extension ActionBuilder.

## Modifier une séquence dans le panneau

Sur **Vérifier la demande**, choisissez **Modifier** sous la condition et changez le seuil de 500 à 800. **Annuler** rétablit le seuil initial. Pour essayer les autres commandes, dupliquez la validation, déplacez la copie avec les flèches puis supprimez-la. Au clavier, placez le focus sur une commande de l’étape et utilisez **Alt + ↑** ou **Alt + ↓**.

Si une étape utilise le résultat d’une autre, modifiez d’abord cette référence avant de supprimer la source ou de la déplacer après son utilisation. Une séquence vide ne peut pas être appliquée. **Appliquer les actions** enregistre toutes les modifications en une seule entrée d’historique.

## Passer du panneau à l’arbre, au JSON et à la simulation

Sur **Vérifier la demande**, modifiez le seuil dans **Propriétés**, puis ouvrez **Éditeur visuel** pour retrouver la même condition dans l’arbre. Dans **JSON**, changez sa valeur et revenez à **Propriétés**. Le panneau affiche la nouvelle valeur. L’identifiant de l’étape sert à la retrouver même si vous la déplacez. Si vous la supprimez, la sélection revient à la racine.

- **JSON** conserve le dernier texte valide. Corrigez une erreur ou restaurez ce texte pour débloquer les autres vues.
- **Simulation** teste le brouillon, y compris les définitions globales en attente. Vous retrouvez vos données de scénario en revenant dans cette vue. Relancez la simulation après une modification.
- **Appliquer les actions** enregistre l’ensemble. **Annuler** abandonne le brouillon de toutes les vues. Si le bouton ou la bibliothèque a changé ailleurs, copiez vos modifications utiles puis rouvrez l’éditeur pour repartir de la version actuelle.

Le bouton exécute la séquence au clic. Les autres événements éventuellement présents dans le JSON restent en lecture seule. Pour valider uniquement à la perte du focus, utilisez **Déclencheur et raccourcis**.

## Utiliser le clavier

Depuis le résumé ou la séquence, placez le focus sur une commande d’étape. **Alt + ↑** et **Alt + ↓** déplacent cette étape dans sa branche. Le lecteur d’écran reçoit sa nouvelle position. Après une suppression, le focus rejoint l’étape suivante, la précédente en fin de liste ou la commande d’ajout si la branche est vide.

Dans la barre des vues, utilisez **←** et **→** pour parcourir les vues disponibles, **Début** ou **Fin** pour atteindre une extrémité et **Entrée** ou **Espace** pour ouvrir la vue choisie. **Tab** permet de rejoindre les contrôles de l’éditeur.

Appliquez le brouillon avant de sélectionner un autre bouton sur le canevas. Changer de bouton abandonne les modifications non enregistrées.

## Choisir une cible et calculer une valeur

Le panneau et l’arbre proposent les mêmes réglages pour chaque étape. Les longues listes se filtrent par nom ou identifiant, sans tenir compte des accents. Si une cible disparaît, son identifiant reste visible. Sélectionnez une nouvelle cible ou supprimez l’étape avant d’appliquer. Quand vous changez de connecteur, de fonction hôte ou d’action globale, les paramètres de même nom sont conservés. Les entrées absentes de la nouvelle définition sont retirées du brouillon. Vérifiez le type de chaque paramètre avant de valider.

Pour calculer la valeur d’un champ numérique, ajoutez **Définir la valeur de**, choisissez le champ puis **Utiliser une expression**. Dans le sélecteur de variables, recherchez par exemple le résultat numérique d’un appel précédent. Seuls les résultats accessibles dans la branche courante peuvent être utilisés. **Utiliser une valeur fixe** revient à la saisie directe.

Pour rendre un champ obligatoire selon une condition, choisissez **Rendre obligatoire le champ** puis **Utiliser une expression**. Sélectionnez une variable booléenne ou construisez une comparaison. Vous pouvez ajouter une autre propriété compatible comme le titre. L’éditeur écarte les réglages contradictoires, par exemple `visible` et `hidden` sur la même étape.

## Imbriquer des conditions et réutiliser une action

Dans les propriétés de **Vérifier la demande**, cliquez sur **Sinon** puis ajoutez une condition. Ouvrez **Si vrai** dans cette nouvelle condition pour ajouter une étape qui ne s’exécutera que si la première condition est fausse et la seconde vraie. Le chemin en haut du panneau permet de remonter à la première condition. Le nombre à côté de chaque branche indique combien d’étapes elle contient.

Vous pouvez aussi ouvrir une séquence, un groupe parallèle ou une branche de gestion d’erreur. Cliquez sur un diagnostic pour rejoindre l’étape à corriger. Le panneau indique les limites de huit niveaux et de 100 étapes pour l’ensemble des événements du bouton.

- Pour réutiliser une action globale, ajoutez un appel, choisissez la définition et renseignez ses paramètres. Ces valeurs sont propres à cet appel.
- Pour modifier le comportement commun, consultez les usages directs et indirects enregistrés, puis choisissez **Modifier la définition partagée**. Les actions qui créeraient une boucle sont exclues des cibles.
- Pour créer une action depuis la branche courante, choisissez **Créer et appeler une action globale**. **Garder dans le brouillon** prépare la définition et insère son appel dans la branche.

**Appliquer les actions** enregistre le bouton et les définitions modifiées en une seule entrée d’historique. **Annuler** dans le panneau abandonne les deux.

## Modifier et rejouer un bouton

1. Ouvrez **Guide de test → Explorer les actions des boutons → Voir la vérification**. Dans les propriétés, dépliez la condition `amount ≥ 500` pour voir les deux branches. Choisissez **Actions avancées** pour modifier la séquence au clic. Le résumé reste disponible sans cette extension.
2. Ouvrez **JSON** pour examiner `x-actions`. Une modification invalide reste dans le brouillon. Restaurez le dernier JSON valide pour revenir à l’arbre. **Appliquer** enregistre les changements.
3. Dans **Simulation**, conservez les réponses proposées et affectez `{"amount":320}` à `values`. Cliquez sur **Simuler**. La trace passe par `policy/budget`, `policy/flight`, `validate` et `route/manager`. Essayez 500 pour atteindre `route/finance`. **Rejouer hors réseau** reprend les mêmes données de départ.
4. Pour tester un échec, remplacez l’entrée `validate` de `responses` par `{"status":"failed","error":{"code":"validation_failed"}}`. La condition ne s’exécute plus. Le simulateur utilise des réponses fictives pour les règles, les validations, les décisions et les opérations distantes. Utilisez des données inventées. Les modifications de champs sont masquées par défaut.

Ouvrez **Actions globales** pour retrouver `travel.policy` et ses trois utilisations. Ses deux étapes `rules.apply` actualisent les exigences liées au budget et au vol. La définition se trouve dans `ui.form["x-action-library"]`. Chaque bouton conserve son propre `field["x-actions"]` dans le document UI. Voici la séquence de **Soumettre au responsable**.

```json
{
  "version": 1,
  "events": {
    "click": [
      { "id": "policy", "type": "action.call", "action": "travel.policy" },
      { "id": "send", "type": "workflow.submit" }
    ]
  }
}
```

## Brancher un formulaire de confiance dans Vue

Cet extrait complète une [intégration du designer](./designer.md) existante. Conservez les composants du profil Business dans `SchemaField`, dont `ActionBar`. Transmettez le schéma compilé et la bibliothèque du document UI d’origine. Dans le setup Vue, créez un registre par formulaire monté. L’application fournit le formulaire, son moteur de règles, l’instance du circuit, l’acteur authentifié et une fonction `publishTransition` qui enregistre la décision et traite les étapes automatiques.

```ts
import { onUnmounted } from 'vue'
import { createActionRegistry, type ActionInvocation } from '@formivue/actions'
import { registerRuleActions } from '@formivue/rules'
import { registerWorkflowActions } from '@formivue/workflow'
import { FormProvider } from '@formivue/vue'
import { FormActionProvider } from '@formivue-design/formivue-runtime'

const registry = createActionRegistry()
const removeRules = registerRuleActions(registry, ruleEngine)
const removeWorkflow = registerWorkflowActions(registry, {
  instance: () => workflow,
  actor: () => session.actor,
  async readValues() {
    const snapshot = JSON.stringify(form.values)
    await form.validate()
    if (snapshot !== JSON.stringify(form.values)) {
      throw new Error('values_changed')
    }
    return JSON.parse(snapshot)
  },
  changed: publishTransition,
})
const read: ActionInvocation['read'] = (ref) =>
  ref.scope === 'field' && ref.path === 'amount'
    ? form.getValuesIn('amount')
    : undefined

onUnmounted(() => {
  removeWorkflow()
  removeRules()
})
```

```vue
<template>
  <FormProvider :form="form">
    <FormActionProvider
      :registry="registry"
      :library="ui.form['x-action-library']"
      :read="read"
    >
      <SchemaField :schema="schema" />
    </FormActionProvider>
  </FormProvider>
</template>
```

La condition ne peut lire que le budget. La soumission initiale et le renvoi après correction valident une copie JSON de toutes les valeurs. Si les données changent pendant la validation, invitez le voyageur à soumettre de nouveau sa demande. Gardez l’état du circuit réactif pour actualiser les décisions disponibles à chaque étape. Vérifiez l’acteur, les valeurs et la transition côté serveur avant d’accepter une décision.

Pour les formulaires importés, ajoutez `restricted` à `FormActionProvider`. Les actions sont refusées par défaut. Transmettez une fonction synchrone `authorize(step, target)` via `:authorize` pour autoriser uniquement les opérations examinées. Contrôlez toute la séquence, y compris les actions partagées. Conservez les permissions côté hôte et utilisez le [registre des extensions](./extensions.md) pour limiter les capacités exposées.
