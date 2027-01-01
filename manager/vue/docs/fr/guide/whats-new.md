# Formivue 3.2

La version **3.2.0** du 21 décembre 2026 concerne les 45 bibliothèques. Le moteur expose les événements de prise et de perte de focus des champs. Les [validateurs](./validation.md) acceptent les schémas synchrones avec `safeParse`, dont Zod Mini.

Dans une liste de dépenses, vous pouvez filtrer les lignes à totaliser, calculer un sous-total par catégorie et répartir les écarts d’arrondi. Le [débogueur de règles](./api/rule-debugger.md) permet de rejouer les réponses HTTP et de comparer les résultats par clé de ligne.

## Nouveautés du designer

- **L’aperçu suit le canevas.** Testez immédiatement les changements non enregistrés. Le [sélecteur de source](./preview.md) ouvre aussi les versions enregistrées et les brouillons JSON. Madrid et Paris ont des mises en page distinctes dans l’exemple métier.
- **Plusieurs vues pour un formulaire.** Essayez les exemples traduits avant insertion. Réglez les options, la validation et les styles dans le panneau. Modifiez [Form.vue, TSX et les JSON du projet](./designer.md#comprendre-les-fichiers-du-projet) en lien avec les éditeurs graphiques.
- **Révision des traductions.** Configurez les langues, identifiez les libellés hérités, traduisez les options imbriquées et les groupes de colonnes, puis [vérifiez les modifications CSV](./document-languages.md) avant application.
- **Mise à jour des champs.** Les [réactions déclaratives](./reactions.md) gèrent conditions imbriquées, totaux, listes dépendantes et résultats du circuit. Comparez les valeurs et rejouez une simulation hors réseau.
- **Séquences au clic.** Combinez validation, branches et actions partagées. Passez du panneau à l’arbre et au JSON dans l’[exercice des six boutons](./action-walkthrough.md).
- **Test des intégrations.** Composez un [corps POST](./structure-editor.md), inspectez la requête résolue et extrayez les données de la réponse. Réutilisez les résultats dans les [circuits de validation](./business.md).

## Plateforme et distribution

Les composants ciblent Vue 3.5. Le moteur fonctionne aussi seul. Les paquets partagent une version et publient des modules ESM avec leurs déclarations TypeScript. Le dépôt utilise Node 24, pnpm 10.34.11 et TypeScript 6.

## Rendu et édition

Le [registre standard](./json-schema.md#render-a-designer-export) fournit les composants et les sources Tailwind. Le designer ajoute les réglages du canevas avec `formivue-vue`.

Un projet peut associer `ui.json`, `data.schema.json` et `data.json` avec des variantes, des brouillons et des archives. Consultez les [règles d’import](./json-schema.md#import-documents).

## Moteur et validation

`FormPath` parcourt les propriétés propres. `compileDataValidator` et `createDataDocument` prennent en charge le brouillon 2020-12 de JSON Schema, JSON Patch et les révisions. L’[adaptateur Zod](./validation.md) accepte aussi Zod Mini.

## Découvrir Formivue 3.2

[Lancez les sept démos](./demos.md), [testez un modèle de projet](./designer.md) ou [choisissez un profil](./extensions.md).
