# Édition des traductions · Audit du lot 01

[Retour aux douze lots](./vueform.md#édition-graphique-des-traductions-du-formulaire)

## Du réglage au document

Le [validateur du modèle](../manager/json-schema/src/document-i18n.ts) et
[les formes UI](../design/formivue-transformer/src/document-i18n.ts) autorisent
14 chemins répartis sur quatre types de propriétaires. Le chemin se lit sous
`x-i18n[langue]` sur le propriétaire indiqué. Par exemple, la traduction du
titre d’une colonne est stockée sur la colonne elle-même. La liste donne les
capacités du format. Pour proposer un bouton, vérifier aussi que le composant
expose ce réglage, que son rendu l’utilise et qu’il est modifiable.

| Propriétaire | Chemin              | Usage et décision                                                                                                                                                 |
| ------------ | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modèle       | `title`             | Libellé de la racine, d’une propriété, d’un objet, d’un tableau, d’un élément, d’une définition ou d’une branche nommée. Éditer le sous-schéma objet sélectionné. |
| Modèle       | `description`       | Aide multiligne du même sous-schéma. Respecter les annotations de chaque niveau et les références.                                                                |
| Nœud UI      | `field.title`       | Libellé du champ pour cette vue. Une personnalisation ne doit pas renommer le champ dans les autres vues.                                                         |
| Nœud UI      | `field.description` | Aide du champ. L’héritage est indépendant de celui du titre.                                                                                                      |
| Nœud UI      | `props.title`       | Titre du composant, par exemple Card, Sheet, Drawer ou ArrayTable.Column. Vérifier les réservations du registre.                                                  |
| Nœud UI      | `props.description` | Description interne de Sheet ou Drawer. Distincte de l’aide du champ.                                                                                             |
| Nœud UI      | `props.placeholder` | Indication de saisie de Input, Select, TreeSelect, Cascader, Combobox ou NumberPicker. Écarter les valeurs composites.                                            |
| Nœud UI      | `props.label`       | Libellé propre au composant, par exemple DataTable. Les options ont leur propre propriétaire.                                                                     |
| Nœud UI      | `props.aria-label`  | Nom accessible littéral. Vérifier sa transmission à l’élément interactif et signaler un masquage qui supprimerait le seul nom accessible.                         |
| Nœud UI      | `props.tooltip`     | Infobulle textuelle uniquement si le composant la déclare. Exclure booléens et objets de configuration.                                                           |
| Nœud UI      | `props.help`        | Aide littérale du composant lorsqu’elle est exposée. Ne pas modifier le décorateur.                                                                               |
| Nœud UI      | `props.text`        | Texte littéral si le composant le consomme. Badge réserve cette propriété aux liaisons.                                                                           |
| Option UI    | `label`             | Élément de `node.options` ou `props.options`, puis de chaque `children`. Conserver `value`, l’ordre et la hiérarchie.                                             |
| Colonne UI   | `title`             | Élément de `props.columns` ou de ses `children`. Conserver `key`, les réglages de tri, les lignes et les liaisons.                                                |

## Cas qui changent la décision

- Le [compilateur](../design/formivue-transformer/src/documents.ts) résout
  les langues dans l’ordre du moteur. Pour une même langue, la surcharge UI
  prévaut sur le modèle. Une traduction du modèle dans la langue demandée
  peut donc primer sur une surcharge UI de repli. En l’absence de traduction,
  conserver le comportement de la source. Une chaîne vide interrompt le repli.
- La [projection des choix](../design/formivue-transformer/src/document-projection.ts)
  rapproche une option d’une branche `oneOf` par sa valeur `const`, type inclus.
  Un `enum` brut ne porte aucune annotation par valeur. Proposer le titre de
  la branche nommée ou le libellé de l’option UI. Ne jamais traduire les valeurs.
  Le compilateur conserve un libellé explicite d’option ou un titre explicite
  de colonne sans annotation locale. Avec annotation ou sans texte explicite,
  il peut consulter la branche ou le champ de ligne associé. Tester la
  suppression de la dernière annotation sur ces deux chemins.
- Les [contrats avancés](../design/data-schema-advanced/src/index.ts) réservent
  `Badge.text`, `Result.title`, `Result.description` et les titres de Timeline,
  Descriptions et HoverCard, même sans liaison configurée. Passer le même
  registre qu’à la compilation. Signaler séparément les écritures pilotées
  par une réaction ou un connecteur, y compris sur une collection parente.
- Les [schémas standard](../design/formivue-vue/src/schemas) et
  [avancés](../design/shadcn-advanced-designer/src/schemas) contiennent aussi
  des textes hors contrat, par exemple `Text.content`, `Sheet.triggerText` et
  `DataTable.emptyText`, `previousText`, `nextText`, `searchLabel` et
  `detailsText`. Les exclure tant que validation, projection et rendu ne les
  prennent pas en charge ensemble. Idem pour les textes d’étapes de Tour.
- Exclure schémas booléens, identifiants, chemins, expressions, validations,
  unités, formats, valeurs initiales, données de lignes, contenu riche saisi,
  règles, scénarios, workflow et paramètres HTTP. Aucun parcours récursif de
  données métier à la recherche de chaînes ou de clés `x-i18n`.

## Intégration dans les éditeurs

| Point d’entrée                                                                                                                        | Constat et suite                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [SettingsForm](../design/vue-settings-form/src/SettingsForm.ts)                                                                       | Les réglages alimentent les propriétés du nœud et l’historique. Rattacher le bouton au chemin réel du réglage. Garder la saisie multilingue dans un brouillon jusqu’à validation.                                                                                              |
| [Migration du canevas](../design/formivue-transformer/src/document-migration.ts)                                                      | Le canevas combine dans une entrée par langue les clés du modèle et les groupes UI `field` et `props`. Séparer ces parties avant édition puis les réunir sans écraser les autres. Un nœud `void` ne porte que la partie UI. La configuration passe de `form.i18n` à `ui.i18n`. |
| [Éditeur du modèle](../design/data-schema-editor/src/index.ts) et [FieldSettings](../design/data-schema-editor/src/field-settings.ts) | Réutiliser les contrôles de titre et de description et le brouillon de la session. Distinguer l’annotation locale de la définition visée par une référence. Ouvrir les ressources externes en lecture seule.                                                                   |
| [DataSourceSetter](../design/formivue-setters/src/components/DataSourceSetter)                                                        | Réserver `x-i18n` dans l’éditeur de clés. Réutiliser sa validation et son annulation. Suivre l’identité de l’option lors des déplacements, sans conserver un index périmé.                                                                                                     |
| [DataTable](../design/shadcn-advanced-designer/src/schemas/DataTable.ts)                                                              | Les colonnes sont éditées comme tableau JSON. Conserver le titre source requis. ArrayTable utilise des nœuds de colonne distincts et relève de `props.title`.                                                                                                                  |
| [Variantes](../design/formivue-transformer/src/document-variants.ts)                                                                  | La réconciliation peut restaurer une annotation absente à partir du document précédent. Distinguer une suppression volontaire d’une omission de l’éditeur avant de publier une variante.                                                                                       |

## Contrat livré

Le [module public](../design/formivue-transformer/src/document-translation-editor.ts)
reste indépendant de Vue. `translationProperties(kind)` dérive les chemins des
mêmes formes que le validateur. `createTranslationEditor(target, options)`
reçoit le propriétaire dans le document séparé, le chemin de propriété et la
configuration de l’hôte. Le chemin de diagnostic désigne le propriétaire.

- `source` est le texte local brut. `entries` suit les langues actives
  canonisées, y compris la langue par défaut. L’état `inherit` indique une
  absence locale, sans garantir qu’un texte hérité existe.
- `disabledReason` identifie une liaison, une réservation, une expression, un
  type incompatible, un producteur déclaré par l’hôte ou une configuration
  absente. La détection des producteurs externes incombe à l’intégration.
- `apply` reçoit les changements par langue d’une même propriété. `override`
  écrit un texte non vide, `hide` écrit une chaîne vide et `inherit` supprime
  la clé puis ses conteneurs devenus vides. Les autres langues, y compris
  inactives, et les propriétés voisines sont conservées.
- L’application renvoie un nouveau propriétaire ou échoue pour l’ensemble
  des changements. Reconstruire l’éditeur après chaque validation à partir
  de la dernière version. La résolution effective et la gestion des conflits
  entre versions relèvent des lots 06 et 09.

[Tests du contrat](../design/formivue-transformer/src/__tests__/document-translation-editor.spec.ts)
et [tests de projection](../design/formivue-transformer/src/__tests__/document-i18n.spec.ts)
à lancer après construction du transformateur avec
`pnpm test design/formivue-transformer/src/__tests__`.
