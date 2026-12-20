# Designer et modèles

Lancez `pnpm start:playground` puis ouvrez la galerie de modèles. Pour ouvrir directement un exemple, ajoutez l’un des paramètres suivants à `http://127.0.0.1:3004/`.

| Projet           | Paramètre        | Règle à vérifier                                 |
| ---------------- | ---------------- | ------------------------------------------------ |
| Demande de congé | `?demo=leave`    | Remplaçant à partir de 5 jours ouvrés            |
| Note de frais    | `?demo=expenses` | Justificatif à partir de 100 €                   |
| Audit qualité    | `?demo=audit`    | Action corrective dès la première non-conformité |

## Tester une note de frais

1. Ouvrez `?demo=expenses`. Sélectionnez le montant et consultez ses réglages de validation.
2. Dans l’aperçu, saisissez 99 puis 100. Vérifiez à quel moment le justificatif devient obligatoire.
3. Recommencez dans la [démo moteur](./demos.md). Les deux démos utilisent les projets de `@formivue-design/templates`. Le composant de galerie se trouve dans `@formivue-design/template-library`.

## Modifier le canevas

Ouvrez [le mode avancé avec les extensions Standard](http://127.0.0.1:3004/?mode=advanced&bundle=standard). Hors d’un champ de saisie, appuyez sur Ctrl+K (⌘K sur macOS) pour chercher par nom ou synonyme. Utilisez les flèches et Entrée pour insérer rapidement un composant. L’étoile l’ajoute aux favoris.

Cliquez sur l’œil d’une vignette pour tester le composant isolément. Laissez **Inclure les données d’exemple** décoché pour insérer le modèle initial. Cochez cette option pour reprendre l’exemple traduit du catalogue. Les valeurs saisies pendant l’essai restent dans l’aperçu. Le double-clic sur la vignette insère directement le composant.

Sélectionnez le champ et recherchez ses réglages. Pour un TreeSelect, modifiez les options imbriquées dans **Données** et activez la sélection multiple pour faire apparaître la limite de sélection. Conservez les valeurs des options lorsque vous [traduisez les libellés](./document-languages.md).

Dans **Apparence**, le style du composant cible le contrôle et celui du décorateur cible son enveloppe. Les propriétés du décorateur règlent notamment l’affichage de la marque obligatoire. Définissez la règle elle-même dans [Validation](./validation.md), puis vérifiez le résultat dans [l’aperçu](./preview.md).

Utilisez `?demo=business` pour tester les règles, les connecteurs et la simulation de workflow avec le [profil](./extensions.md) Business ou Full. Explorez les variantes avec `?demo=variants` et les documents dynamiques avec `?mode=live-documents`.

[Modifiez une commande dans l’arbre et en JSON](./structure-editor.md) avec `?demo=structures`. Comparez les formats POST en local avec Business ou Full.

## Outils métier

Dans les profils Business et Full, la section **Métier** de la barre de gauche regroupe les règles, le simulateur, les connecteurs et le circuit de validation. Sur mobile, ouvrez **Composants** pour afficher cette barre. Les pastilles indiquent le nombre de règles, de connecteurs ou d’étapes configurés.

Pour démarrer sur un canevas vide, cliquez sur **Ajouter un composant**. Le menu du studio regroupe la langue, le profil des extensions et l’activation du JavaScript de confiance.

Consultez [Connecteurs et circuits](./business.md) pour choisir entre une réaction, une règle, un clic et une étape du circuit.

### De la demande de déplacement au billet

Ouvrez [la démo métier](http://127.0.0.1:3004/?demo=business&bundle=business) en Business ou Full. Les versions précédentes restent accessibles avec `&legacy=7`, `&legacy=6`, `&legacy=5`, `&legacy=4`, `&legacy=3`, `&legacy=2` et `&legacy=1`.

Dans la barre du haut, **Version à tester** permet de comparer quatre versions de la demande sans les appliquer. **Designer** revient à la mission de Camille à Lyon (320 €).

Madrid présente d’abord le budget sous la Puerta de Alcalá. Paris ouvre la demande sur le trajet et les frais, sous la tour Eiffel. Les brouillons reprennent la présentation de leur ville.

| Source             | Mission                    | À vérifier                         |
| ------------------ | -------------------------- | ---------------------------------- |
| Variante · Madrid  | Nora, 720 €                | Contact local et avance de 360 €   |
| Brouillon · Madrid | Six nuits, 1 440 €         | Dépassement du plafond de 240 €    |
| Variante · Paris   | Hugo en train, 380 €       | Validation par le responsable seul |
| Brouillon · Paris  | Vol de remplacement, 840 € | Motif du vol et avance de 420 €    |

Pour modifier un brouillon, choisissez sa variante dans **Modèle de données**, puis ouvrez `data.json`. Le sélecteur d’aperçu ne change pas la variante en cours d’édition. Les exemples sont créés uniquement au premier démarrage de cet espace.

Suivez le [guide des boutons et actions](./actions.md) pour tester l’accord, le refus et le retour pour correction.

Dans **Prévisualisation**, utilisez **Langue du formulaire** pour passer du français à l’anglais ou à l’espagnol. Modifiez le nom du voyageur et passez à trois nuits d’hôtel. Les frais restent à 345 € lorsque vous changez de langue. Le designer et le circuit de validation conservent leur langue. [Comprendre les traductions JSON](./document-languages.md). [Atelier de traduction](./document-languages.md#atelier-de-traduction).

[Réactions des composants](./reactions.md) détaille le contact obligatoire, les bureaux liés à la destination et le calcul des frais par ligne.

1. Dans **Aperçu**, choisissez Madrid, renseignez le contact et lancez **Devis de voyage**. Justifiez les 720 €, sélectionnez des services et démarrez le circuit. Approuvez comme responsable puis au nom de la Finance. Vous pouvez sauvegarder entre les deux décisions et reprendre le dossier.
2. Consultez la carte **Réservation et comptabilité**. Le POST JSON transforme les services en liste d’objets, ajoute le contact pour Madrid, calcule le solde et reprend les acteurs des validations. Le billet XML utilise la référence de réservation. La comptabilité reçoit les deux références en URL-encoded. La dernière étape prépare un message texte dans la langue du playground.
3. Dans **Connecteurs**, ouvrez **Réserver la mission**. Modifiez les données de test préremplies, prévisualisez la requête puis testez-la. Repérez `booking.reference` dans la réponse. À 999 €, la simulation renvoie HTTP 409. Dans le circuit, ce refus mène à **Assistance voyages**. À 1 500 €, le barème et la règle d’écart déclenchent un accord de la Direction avant la réservation.
4. Dans l’aperçu, joignez un fichier et exécutez **Déposer les justificatifs**. Le POST multipart utilise un jeton Bearer et une clé API fictifs, masqués dans l’inspecteur. Seul l’accusé de dépôt est mappé. Sélectionnez de nouveau le fichier après rechargement.

Les cinq POST de voyage sont simulés localement. Modifier une URL peut déclencher une requête réelle. Le message reste dans la démo.

## Comprendre les fichiers du projet

Ouvrez **Fichiers JSON du projet** dans la barre du canevas. Le sélecteur indique le fichier affiché. Les badges précisent son origine et la source utilisée par l’aperçu.

| Vue        | Contenu                                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Formulaire | `ui.json` décrit les composants et les liaisons. `data.schema.json` définit les types et les validations. `data.json` fournit les valeurs initiales. |
| Canevas    | Modifier `formivue-schema.json` met directement à jour le canevas dès que le schéma est valide.                                                      |
| Métier     | Modifiez `rules.json`, `connectors.json`, `workflow.json`, `ruleScenarios.json` et `ruleBindings.json`.                                              |
| Form.vue   | Modifiez les champs dans `<template>` et la mise en page dans `<script setup>`.                                                                      |
| Vue TSX    | Modifiez le formulaire dans `Form.tsx` et appliquez les changements au canevas.                                                                      |

À l’ouverture du playground et après l’import d’une archive, **Designer** exécute le canevas actuel, même si le projet contient un ancien JSON appliqué. Cliquez sur **Prévisualiser** dans la barre du haut pour tester la version affichée. Sélectionner une autre **Version à tester** ouvre directement son aperçu, sans modifier le projet ni publier le brouillon.

**Aperçu en cours** indique la version exécutée. Changez de version pour comparer les rendus ou cliquez sur **Quitter l’aperçu** pour revenir à l’éditeur.

Après une modification des fichiers, cliquez sur **↻ Actualiser cette source** pour relire la version choisie. Si un brouillon est invalide, le formulaire en cours et les valeurs saisies restent visibles. Sélectionnez **Designer** pour revenir au canevas. Une modification du canevas réactive aussi ce mode automatiquement.

**Appliquer à l’aperçu** utilise les trois fichiers du formulaire ensemble. Une variante ou un brouillon peut différer du canevas. **Voir le JSON du canevas** affiche la version générée sans modifier le projet. Sur la base sans brouillon, **Actualiser depuis le canevas** lance la mise à jour et ouvre le modèle de données si des choix sont nécessaires.

**Télécharger le projet** crée une archive `formivue.project.json` pour reprendre le travail. **Exporter le canevas** télécharge uniquement `formivue-schema.json`.

### Modifier le composant Form.vue

Ouvrez **Code Vue → Form.vue**. Dans le bloc `<template>`, ajoutez un champ entre `<SchemaField>` et `</SchemaField>`.

```vue
<SchemaStringField
  name="city"
  title="Ville"
  x-component="Input"
  x-decorator="FormItem"
  :required="true"
  :x-component-props="{ placeholder: 'Paris' }"
/>
```

Dans `<script setup>`, modifiez l’objet JSON `layoutProps`, par exemple `const layoutProps = {"layout":"vertical"}`. Les autres déclarations et la liaison `v-bind="layoutProps"` restent générées. Utilisez des chaînes simples pour les attributs et des valeurs JSON après `:` ou `v-bind:`. Les appels de fonctions, les événements et les directives dynamiques ne sont pas pris en charge.

Cliquez sur **Appliquer le .vue**. Le champ apparaît sur le canevas et dans **Vue TSX**. Renommez-le dans le panneau de propriétés pour actualiser les deux fichiers. Gardez la clé `key` quand vous déplacez un champ. Pour en créer un, omettez la clé et indiquez un nom unique.

Chaque format garde son propre brouillon en mémoire. Si une autre vue modifie le canevas, copiez vos modifications avant d’abandonner le brouillon en conflit. **Télécharger Form.vue** exporte la version synchronisée. Les données et services métier restent à fournir par l’application hôte.

### Modifier le formulaire en Vue TSX

Dans **Vue TSX**, ajoutez cette ligne entre `<SchemaField>` et `</SchemaField>`, puis cliquez sur **Appliquer le TSX**.

```tsx
<SchemaStringField
  name="city"
  title="Ville"
  x-component="Input"
  x-decorator="FormItem"
  required
/>
```

Dans l’éditeur graphique, modifiez le titre du champ. En revenant dans **Vue TSX**, vous retrouverez le nouveau titre et une clé `key` générée. Conservez cette clé lors d’un déplacement ou d’un renommage. Pour dupliquer un champ, retirez la clé de la copie et donnez-lui un autre `name`.

Vous pouvez modifier `FormLayout`, imbriquer ou réordonner les balises de champs, et utiliser des chaînes, des booléens ou des valeurs JSON entre accolades, par exemple `x-component-props={ {"placeholder":"Paris"} }`. Les imports, `setup()` et l’enveloppe du composant restent générés. Les expressions JavaScript libres sont refusées. L’application hôte fournit les données et les services métier.

Le brouillon reste en mémoire quand vous changez de vue. En cas d’erreur, le canevas reste intact. Si le canevas a changé entre-temps, copiez vos modifications avant de cliquer sur **Abandonner le brouillon**. L’application du TSX modifie le canevas, les variantes et les brouillons JSON restent indépendants.

### Modifier les fichiers métier

Avec les profils Business ou Full, ouvrez **Fichiers JSON du projet → Métier**. Dans `?demo=business`, sélectionnez **Règles**, modifiez le nom d’une règle, puis cliquez sur **Appliquer le JSON**. Ouvrez le panneau graphique **Règles** pour retrouver ce nom. Renommez la règle dans le panneau et cliquez sur **Appliquer** pour actualiser le JSON. Les connecteurs et le circuit de validation fonctionnent de la même façon.

Pour les tests, sélectionnez **Scénarios de test · ruleScenarios.json**. Le fichier contient un tableau de scénarios. Chaque scénario a un nom unique (`name`), des données de départ (`input`) et des résultats attendus (`expected`). **Appliquer le JSON** valide le tableau et relance les tests. Les résultats d’exécution restent dans le simulateur.

Dans **Simulateur**, modifiez le scénario, cliquez sur **Enregistrer le scénario** puis sur **Appliquer** pour actualiser le fichier. **Annuler** conserve les scénarios précédents. Appliquer `[]` supprime tous les scénarios du projet sans modifier les règles.

Dans **Liaisons des champs · ruleBindings.json**, conservez chaque identifiant et modifiez le chemin de destination. Par exemple, remplacez `["field-17", "country"]` par `["field-17", "region"]` si `region` figure dans **Chemins du canevas**. **Appliquer le JSON** redirige toutes les références des règles vers ce champ et affiche son identifiant à la place de `field-17`. Les noms des champs restent inchangés.

Gardez une entrée par champ lié. Vous pouvez permuter deux chemins, mais les doublons sont refusés. Pour ajouter ou retirer une liaison, modifiez les références dans les règles. Le fichier se met à jour quand vous appliquez les règles ou renommez un champ sur le canevas.

**Formater** réindente le texte sans l’appliquer. Une erreur laisse la dernière définition valide en place. Les chemins des règles utilisent les noms du canevas, même avec une variante. Saisissez les secrets des connecteurs dans le panneau graphique.

Chaque brouillon métier reste en mémoire pendant la navigation. Si l’éditeur graphique modifie le même fichier, copiez vos changements, abandonnez le brouillon puis reportez-les sur la nouvelle version. Les téléchargements et l’archive utilisent les définitions appliquées. Un rechargement de page ou l’import d’un projet efface les brouillons métier.

## Choisir un export

Conservez une archive du projet pour reprendre l’édition avec les documents associés. Pour le [rendu](./json-schema.md#render-a-designer-export), utilisez `formivue-schema.json`. Il contient la mise en page et le schéma. Enregistrez les composants nécessaires et configurez les règles métier séparément dans l’application hôte.

Pour les fichiers externes, suivez la [procédure d’import restreint](./json-schema.md#import-documents).
