# Réactions des composants · Lot 01

[Plan des quinze lots](vueform.md) · [Contrat TypeScript](../design/formivue-setters/src/components/ReactionsSetter/types.ts) · [Inspection et brouillon](../design/formivue-setters/src/components/ReactionsSetter/compatibility.ts)

## Décision initiale du lot 01

Depuis le [lot 03](vueform.md#décisions-du-lot-03-des-réactions), les nouvelles interfaces privilégient un modèle homogène. Cet audit décrit le fonctionnement observé au lot 01 et ne constitue plus une exigence de rétrocompatibilité.

Le format historique reste `x-reactions`. Aucune migration à l’ouverture, aucun changement de version des archives ni de comportement du moteur. Les formes non représentables dans le dialogue sont conservées sans appel à `onChange`. Un brouillon porte uniquement les données que le dialogue sait modifier. Toute conversion future exige une équivalence démontrée ou un choix explicite de l’auteur.

Il existe trois usages différents à préserver.

| Usage                        | Responsable                       | Frontière                                                                                                             |
| ---------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Réaction locale de l’auteur  | Schéma du champ ou du conteneur   | Stockée dans le canevas, exécutée au rendu du formulaire                                                              |
| Réaction interne du designer | Schémas de réglages des matériaux | Pilote le panneau avec le contexte du designer, par exemple `$node`. Les fonctions restent dans le code des matériaux |
| Règle métier                 | Extension du projet               | Cible des chemins de données, possède ses scénarios et ses traces. Aucun transfert automatique vers le schéma         |

## Inventaire de bout en bout

1. [Field/shared.ts](../design/formivue-vue/src/components/Field/shared.ts) référence le setter par nom sur les champs et les conteneurs. Les réactions internes qui masquent des groupes de réglages utilisent aussi `x-reactions`. La sélection d’un champ ne doit jamais copier ces fonctions internes dans sa configuration.
2. [ReactionsSetter](../design/formivue-setters/src/components/ReactionsSetter/index.ts) crée un formulaire temporaire à l’ouverture. `ArrayTable` associe source, propriété, alias et type. Le type sert à l’assistance du code. La propriété par défaut est `value`, le type de repli est `any`. Une ligne vide est proposée à la création. Une source sélectionnée peut générer un alias.
3. [PathSelector](../design/formivue-setters/src/components/ReactionsSetter/PathSelector.ts) part du nœud courant, écarte le champ lui-même, les listes extérieures et les conteneurs vides. Il construit des chemins depuis les noms ou identifiants. Dans un tableau, il utilise notamment `.price` et les remontées avec `[]`. La profondeur et les conteneurs de présentation rendent dangereuse une simple substitution de chaînes.
4. [FieldPropertySetter](../design/formivue-setters/src/components/ReactionsSetter/FieldPropertySetter.ts) extrait le contenu de `{{…}}`, puis encapsule de nouveau le texte. Les valeurs vides sont retirées. Le [catalogue](../design/formivue-setters/src/components/ReactionsSetter/properties.ts) couvre `visible`, `hidden`, `display`, `pattern`, `title`, `description`, `value`, `initialValue`, `required`, `dataSource`, `componentProps` et `decoratorProps`. Une valeur littérale fausse ou nulle ne peut pas être assimilée à une expression vide.
5. Le panneau des actions écrit le corps de fonction `fulfill.run`. L’assistance TypeScript de Monaco reste facultative. Une annotation de type ne transforme pas le texte enregistré en JavaScript valide.
6. [Le transformateur](../design/formivue-transformer/src/index.ts) relie le canevas au schéma. Les objets, tableaux et chaînes JSON conservent leur représentation et leur ordre. Une fonction en mémoire ne peut pas être sauvegardée fidèlement dans JSON. Ne jamais la convertir en texte exécutable. Les données JSON ordinaires contenant des accolades gardent leur statut de données.
7. [PreviewWidget](../examples/designer-playground/src/widgets/PreviewWidget.ts) applique la politique de confiance du projet. [SchemaField et le transformateur runtime](../manager/json-schema/src/transformer.ts) installent les réactions lors de la création des champs. [FieldTools](../examples/designer-playground/src/widgets/FieldTools.ts) indique leur nombre, sans tracer leurs écritures.

## Contrat public du setter

Importer `inspectReactionCompatibility`, `ReactionInput`, `IReaction`, `ReactionDraft` et `ReactionCompatibility` depuis `@formivue-design/formivue-setters`. Le protocole objet vient de [SchemaReaction](../manager/json-schema/src/types.ts). Le type d’entrée couvre aussi les chaînes historiques compilées par le runtime. Le résultat de l’inspection indique ce que le dialogue peut représenter. Il ne valide ni le code, ni les permissions, ni l’existence des chemins.

| Entrée                                                                                                    | Décision du lot 01                    | Garantie                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Absence de valeur, objet vide, lignes nommées, expressions des propriétés prises en charge, code `run`    | `editable`, `partial: false`          | Brouillon détaché. Les valeurs par défaut de la table restent possibles. Aucune ligne factice ajoutée en l’absence de dépendances renseignées |
| Même objet avec `when`, `otherwise`, `target`, `effects`, `fulfill.schema` ou métadonnées supplémentaires | `editable`, `partial: true`           | Avertissement et fusion des seuls champs édités. La partie non éditable reste hors du formulaire                                              |
| Tableau de zéro, une ou plusieurs réactions                                                               | `preserve / multiple`                 | Ordre et cardinalité inchangés, aucune sélection implicite de la première                                                                     |
| Fonction ou chaîne de portée                                                                              | `preserve / function` ou `expression` | Aucune exécution par l’inspecteur. Fonction conservée en mémoire uniquement                                                                   |
| Dictionnaire d’alias, chemins positionnels ou mixtes, source sans alias, ligne enrichie non reconnue      | `preserve / dependencies`             | Pas de conversion en tableau de lignes ni de génération silencieuse d’alias                                                                   |
| État littéral, clé absente du catalogue, expression vide ou structure non représentable                   | `preserve / state`                    | Aucun effacement de `false`, `0`, `null` ou d’une propriété inconnue                                                                          |
| Racine non reconnue, branche `fulfill` ou `run` incompatible                                              | `preserve / unsupported`              | Pas de formulaire de remplacement                                                                                                             |

Une annulation n’émet aucun changement. En mode conservation, le dialogue explique la limite et ne propose pas de validation. En édition partielle, supprimer une expression modifiable doit réellement la retirer. Réinjecter tout l’ancien état à la validation annulerait cette suppression. Les diagnostics, identifiants de nœuds, positions et sélections des futurs éditeurs restent hors du schéma.

## Sémantique du runtime à conserver

- Une chaîne de dépendance dans un tableau produit une entrée positionnelle. `amount#title` lit le titre. Le suffixe après `#` est prioritaire sur la propriété de la ligne puis sur `value`. Une ligne objet est utilisée si elle possède nom et source. Un dictionnaire produit des valeurs par alias. `$deps` et `$dependencies` sont deux noms pour le même résultat. Préserver les indices, les alias et les chemins relatifs.
- Sans effet explicite ni cible, le moteur observe les lectures réactives. Avec cible, les effets par défaut sont `onFieldInit` et `onFieldValueChange`, y compris si la liste est vide. Sans cible, une liste vide n’enregistre aucun effet. Les événements non reconnus sont ignorés. Les autres événements couvrent montage, démontage, saisie, valeur initiale, début, fin, échec et succès de validation.
- La condition sélectionne `fulfill` ou `otherwise`. Particularité historique vérifiée par test, `when: false` sélectionne la branche positive comme une condition absente, tandis que `when: "{{false}}"` sélectionne la branche alternative. Toute correction de cette divergence devra être explicite et versionnée.
- L’application suit l’ordre `state`, `schema`, `run`. `$self` désigne le propriétaire, `$target` l’état ciblé ou `null`. La portée comprend aussi `$form`, `$values`, `$record`, `$records`, `$index`, `$lookup`, `$props`, `$memo`, `$effect`, `$observable` et les entrées fournies par l’hôte. Le contrat des variables POST `$context` et `$steps` n’est pas injecté automatiquement.
- Ne pas déduire une priorité entre règles métier et réactions locales. Une double écriture, un alias ambigu ou une boucle doivent faire l’objet d’un diagnostic avant toute résolution automatique.

## Confiance, documents et limites de migration

[document-trust.ts](../design/formivue-transformer/src/document-trust.ts) refuse les métadonnées `x-reactions` à l’import restreint, même si leur structure est simple. Le mode de confiance concerne l’hôte. Aucun indicateur dans le document ni aucune décision de l’inspecteur ne l’active. L’éditeur visuel futur ne doit pas produire du JavaScript libre pour contourner cette frontière. Le lot 08 devra distinguer données déclaratives validées et code historique.

[document-rename.ts](../design/formivue-transformer/src/document-rename.ts) peut refuser un renommage avec `unresolved_ui_expression` lorsqu’une réaction possède des dépendances sans liaisons explicites. Garder ce refus pour les références ambiguës. Distinguer identité du composant, chemin des données, adresse du champ et alias. Les scripts opaques ne se réécrivent pas par recherche textuelle.

## Réemploi prévu et limites

| Source                                                     | À reprendre                                                                     | À isoler                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [structure-editor](../design/structure-editor/README.md)   | Sessions, capacités, arbre accessible, diagnostics et synchronisation de source | Adaptateur du domaine, ordre des réactions et branches protégées |
| [rules](../manager/rules/README.md)                        | Opérateurs typés, agrégations et parcours des références                        | Déclenchements du moteur et actions sur les champs               |
| [connector-builder](../design/connector-builder/README.md) | Variables, saisies de test, formules et présentation des diagnostics            | Transport, secrets, omission de clés et portée de ligne POST     |
| [workflow](../manager/workflow/README.md)                  | Contexte fourni par l’hôte et résultats publiés                                 | Identité, autorisations, reprise et effets externes              |
| [rule-debugger](../design/rule-debugger/README.md)         | Traces et restitution des résultats                                             | Observation de code libre exclusivement en contexte de confiance |

Ne pas introduire de dépendance de `manager/` vers `design/`. Les profils légers doivent pouvoir ouvrir et conserver les schémas sans charger les éditeurs métier ou Monaco. Mesurer les coûts avant de déplacer des modules dans le chemin de chargement commun.

## Vérifications reproductibles

Après construction des paquets, exécuter les suites suivantes avec `pnpm test`.

- [Inspection et brouillon](../design/formivue-setters/src/__tests__/reaction-compatibility.spec.ts) et [dialogue Vue](../design/formivue-setters/src/__tests__/reactions.spec.ts) pour les représentations prises en charge, la conservation, les chemins relatifs, la langue et le fonctionnement sans Monaco.
- [Transformateur runtime](../manager/json-schema/src/__tests__/transformer.spec.ts) pour la portée, les conditions, les cibles et les événements. [Confiance des documents](../design/formivue-transformer/src/__tests__/document-trust.spec.ts) pour les entrées historiques et les documents séparés.
- [Parcours complet](../examples/designer-playground/src/__tests__/reaction-compatibility.spec.ts) pour le refus en mode restreint, l’import de confiance, le canevas, le JSON, le rendu avec `Materials` et les changements de branche à 499, 500 puis 0.

Les tests du lot 01 ne prétendent pas démontrer une équivalence avec un futur moteur déclaratif. Chaque adaptateur devra ajouter ses propres cas de parité avant activation.
