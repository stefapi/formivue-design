# Lot 06.1 — Audit des éditeurs de structures

[Plan des lots 06.1 à 06.10](vueform.md) · [Contrat TypeScript](../design/structure-editor/src/index.ts)

## Décision et périmètre

L’arbre partage la navigation et la description des actions. Chaque éditeur garde son document, ses règles de validation et ses transactions. Une propriété de schéma décrit une contrainte, une propriété de body produit une valeur et une partie multipart peut porter plusieurs fois le même nom. Les convertir en un objet JSON générique ferait perdre ces distinctions.

Le paquet autonome `@formivue-design/structure-editor` est créé dès 06.1 pour exposer le contrat par une entrée publique. Les deux éditeurs importent uniquement ses types et exportent chacun deux adaptateurs. L’entrée principale ne dépend ni de Vue ni des moteurs métier. Aucun import dans `manager/` ou `design/vue-ui`. Aucun changement du format sauvegardé, du runtime ou des écrans à ce stade.

## Parcours existants et points de vigilance

### Modèle de données

- [DataModelWidget](../design/data-model/src/ui/DataModelWidget.ts) pilote le brouillon, la validation, la réconciliation des liaisons et l’application. L’arbre doit continuer à transmettre une copie modifiée au propriétaire du brouillon.
- [SchemaBuilder](../design/data-schema-editor/src/builder.ts) expose les propriétés et les définitions de la racine, puis les propriétés imbriquées, les positions de tuple et le schéma des éléments suivants. La recherche filtre les emplacements visibles et révèle les ancêtres. Sélection et dépliage dépendent aujourd’hui des pointeurs JSON échappés.
- Au renommage, contrôler les noms vides, réservés ou en conflit. Un champ lié ne propose pas de renommage. Mettre à jour ensemble `required`, `dependentRequired`, `dependentSchemas`, les pointeurs locaux de `$ref` et `$dynamicRef`, la sélection et les branches ouvertes. Respecter les limites de ressource, ancres et références externes. À la suppression, retirer aussi le nom de `required`.
- Les schémas booléens, unions et références restent distincts. Ne jamais développer une référence en sous-arbre modifiable. Préserver les mots-clés hors arbre, notamment ceux gérés par [les réglages](../design/data-schema-editor/src/field-settings.ts), [les règles](../design/data-schema-editor/src/schema-rules.ts) et [les règles avancées](../design/data-schema-editor/src/advanced-rules.ts).

### Valeurs de test

[values.ts](../design/data-schema-editor/src/values.ts) combine les valeurs présentes et les chemins proposés par le schéma, avec résolution via le registre. Il applique des opérations JSON Patch sur une racine objet. Le lot 06.1 décrit les valeurs présentes. En 06.8, distinguer un emplacement absent à créer des valeurs existantes `null`, `false`, `0` et chaîne vide à remplacer. Un chemin de donnée ne contient pas les segments techniques du schéma.

### Corps JSON des connecteurs

- [bodyEditor.ts](../design/connector-builder/src/bodyEditor.ts) conserve des lignes ordonnées avec identifiants, état de dépliage et saisies intermédiaires. L’inspection vérifie clés, champs et portée. La validation conditionne la publication du dernier document valide et la disponibilité du test HTTP. Un objet déjà sérialisé ne représente plus deux clés en conflit. Le moteur devra donc conserver les lignes du brouillon pendant la correction.
- La duplication renouvelle les identifiants descendants. Un déplacement doit exclure les cycles, ajuster les indices et contrôler les noms dans la destination. Recalculer aussi la validité des champs relatifs quand un sous-arbre quitte une transformation de liste.
- [bodySource.ts](../design/connector-builder/src/bodySource.ts) interprète le JSON, les variables de champ et de ligne, les conditions, transformations et formules. Préserver la détection des clés répétées, les brouillons de chaque mode et les erreurs avant conversion. [BodyCode.ts](../design/connector-builder/src/BodyCode.ts) garde Monaco facultatif.
- Le [moteur des connecteurs](../manager/connectors/src/body.ts) reste responsable des limites de profondeur, de taille et d’expansion, de l’omission et de la résolution. Les adaptateurs appellent le validateur sur le document enregistré. Ils ne résolvent aucune variable et ne lancent aucune requête.

### Parties de formulaire et autres formats

[formatEditor.ts](../design/connector-builder/src/formatEditor.ts) manipule une liste ordonnée de parties URL-encoded ou multipart. Une clé répétée est légitime. L’index distingue les occurrences et le nom est éditable comme contenu de ligne. Conserver les références de fichiers sans sérialiser les binaires. Texte et XML restent dans un éditeur texte. Les en-têtes, secrets, aperçus et résultats HTTP restent hors de l’arbre.

## Contrat et capacités effectives

`describe` fournit des descripteurs métier. `projectStructure` calcule les chemins, vérifie les identifiants et filtre les capacités. Chaque nœud porte un type, un emplacement, des enfants, des capacités et des diagnostics avec code, gravité et message. Le libellé et les détails métier sont facultatifs. Le lot 06.5 relie les diagnostics du brouillon aux contrôles du panneau.

- Les segments typés distinguent la propriété `"0"` de l’index `0`. Par exemple, la clé `a/b` produit le chemin de schéma `["properties","a/b"]`, le pointeur `/properties/a~1b` et le chemin de body `["value","properties","a/b"]`.
- L’identité par défaut dérive du chemin dans un instantané. Le crochet `identify` accepte les identités de session. Les identifiants vides ou dupliqués et les indices négatifs ou non entiers sont refusés. En 06.2, conserver l’identité à travers renommages et déplacements, puis en créer une nouvelle à la duplication.
- La lecture seule conserve uniquement les capacités de consultation et dépliage proposées. La racine ne se supprime pas. Seule une propriété se renomme. Un emplacement fixe ne se déplace pas et ne se supprime que s’il est facultatif. Une capacité de déplacement ne valide jamais la destination.

| Adaptateur et emplacement                                            | Actions et restrictions propres au domaine                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [dataSchemaAdapter](../design/data-schema-editor/src/structure.ts)   | Ajout selon les collections disponibles. Changement de type hors racine. Propriétés et définitions supprimables, renommables si non liées. Positions de tuple protégées, `items` facultatif.                                                                                                   |
| [jsonValueAdapter](../design/data-schema-editor/src/structure.ts)    | Inspection et édition des valeurs présentes, suppression hors racine. Aucun renommage implicite des clés.                                                                                                                                                                                      |
| [connectorBodyAdapter](../design/connector-builder/src/structure.ts) | Ajout aux objets et tableaux. Duplication, déplacement, réorganisation et suppression des propriétés et éléments. Les opérandes sont fixes. Seul le modèle de `map` ouvre une portée de ligne. La source est restreinte et la branche `else` facultative uniquement si l’omission est permise. |
| [formDataAdapter](../design/connector-builder/src/structure.ts)      | Ajout à la racine, édition, changement de type et suppression par occurrence. Les valeurs et fichiers restent dans le domaine.                                                                                                                                                                 |

## Vérifications et critères de migration

Les tests du [contrat](../design/structure-editor/src/__tests__/contract.spec.ts), des [schémas et valeurs](../design/data-schema-editor/src/__tests__/structure.spec.ts) et des [corps et parties](../design/connector-builder/src/__tests__/structure.spec.ts) couvrent les restrictions structurelles, la lecture seule, les collisions d’identité, les pointeurs, les portées, les noms répétés et la validation runtime.

Avant de retirer chaque ancien arbre, comparer les documents produits après les mêmes opérations. Vérifier le focus après suppression, les sélections après déplacement, le refus sans modification des opérations invalides, les références après renommage et les allers-retours texte, arbre et archive. Contrôler que les profils légers ne chargent ni le constructeur de connecteurs ni Monaco via le paquet commun.

## Lot 06.2 — Sessions de modification

Le [moteur de session](../design/structure-editor/src/session.ts) utilise des lignes ordonnées. Un adaptateur de lecture ne contient pas les valeurs métier nécessaires pour modifier un document. Le contrat complémentaire `StructureSessionAdapter` ouvre donc un document valide avec `open`, décrit chaque ligne avec `describeNode` et valide la proposition avec `validate`. L’adaptateur reçoit le dernier document valide, la commande, le contexte, l’arbre précédent et l’identité affectée. Il peut ainsi vérifier une destination ou retrouver l’ancien nom d’un champ. Les adaptateurs doivent traiter leurs arguments comme des données en lecture seule.

Les commandes `add`, `edit`, `changeType`, `rename`, `remove`, `duplicate`, `move` et `reorder` ciblent un identifiant. La position finale est calculée après retrait de la ligne déplacée. Les indices sont recalculés séparément par collection. Les identifiants sont stables pendant la session, y compris pour les descendants déplacés. Une duplication renouvelle toute la branche. Un changement de type préserve la ligne et renouvelle ses enfants. Aucun identifiant technique n’est ajouté au document sauvegardé.

| Résultat de la commande | État obtenu                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `valid`                 | L’arbre et le document validé avancent ensemble.                                                                                                      |
| `draft`                 | La saisie et ses diagnostics restent disponibles. Le dernier document valide reste intact. Deux propriétés de même nom conservent chacune leur ligne. |
| `rejected`              | L’arbre et le document restent inchangés, y compris lorsqu’un brouillon était déjà en cours.                                                          |

`discard()` revient au dernier état valide avec ses identifiants. Le code appelant doit vérifier `valid` avant tout envoi. Les données de session doivent être compatibles avec `structuredClone`. Les adaptateurs Vue devront fournir des données brutes sans proxy.

Le premier [adaptateur de session](../design/connector-builder/src/structure.ts) accepte les parties multipart et URL-encoded. La validation globale utilise le même contrat que le runtime. Les erreurs locales restent attachées aux lignes pendant les corrections et les conflits entre lignes sont signalés à la racine. Les écrans existants restent en place jusqu’aux lots de migration. Les [tests du moteur](../design/structure-editor/src/__tests__/session.spec.ts) vérifient notamment le suivi des champs après déplacement et suppression, l’annulation et les refus atomiques.

## Lot 06.3 — Arbre Vue commun

[StructureTree](../design/structure-editor/src/vue.ts) est disponible dans `@formivue-design/structure-editor/vue`. La [feuille de style](../design/structure-editor/styles.css) est importée via `@formivue-design/structure-editor/styles.css`. Le moteur reste utilisable seul. Vue 3.5 est un pair facultatif. Le composant reçoit une projection via `root` et expose `v-model:selected-id` et l’événement `select`. L’hôte actualise la projection après une commande et applique la lecture seule au niveau de la session.

- La recherche ignore la casse et les accents, explore les noms, libellés, types et chemins, conserve les ancêtres et annonce le nombre de correspondances. Les branches dépliées par le filtre ont leur propre état. La sélection reste visible à la sortie du filtre.
- Une seule ligne de l’arbre participe à la tabulation. Les flèches parcourent les lignes visibles ou les branches. Début, Fin et la saisie par préfixe permettent les sauts. Entrée ou Espace sélectionnent la ligne. Échap efface le filtre.
- Les rôles d’arbre et de ligne indiquent niveau, position, taille du groupe, sélection et dépliage. Le focus suit une ligne déplacée et revient au premier ancêtre conservé après suppression. Les messages sont disponibles en français, anglais et espagnol.
- Les [tests du composant](../design/structure-editor/src/__tests__/tree.spec.ts) couvrent recherche, clavier, sélection externe, lecture seule et restauration du focus. Les migrations des écrans restent prévues aux lots 06.6 à 06.8.

## Lot 06.4 — Déplacements et menus contextuels

L’arbre accepte une fonction synchrone `dispatch` et signale chaque résultat par `command`. L’hôte recharge la projection depuis la session, y compris pour un brouillon. Après succès, le filtre est effacé pour révéler la ligne affectée et lui rendre le focus. Sans fonction de traitement ou en lecture seule, l’arbre conserve uniquement la navigation.

- [Calcul de la destination](../design/structure-editor/src/actions.ts) commun au clavier, au menu et au glisser-déposer. Les indices correspondent aux lignes réelles après retrait de la source, indépendamment du filtre. Les bords de la ligne insèrent avant ou après, le centre d’un conteneur compatible ajoute à la fin.
- [Interactions Vue](../design/structure-editor/src/interactions.ts) accessibles via le bouton ⋯, le clic droit ou Maj+F10. Ctrl+D ou Cmd+D duplique. Alt+↑/↓ réordonne. Alt+→ place dans la ligne précédente et Alt+← replace après le parent. Pour choisir une autre branche, utiliser « Déplacer vers… », naviguer puis appuyer sur Entrée pour choisir la position. Échap ferme le menu ou annule le choix de destination.
- Les copies de propriétés utilisent le premier suffixe libre à partir de `_2`. Un déplacement ou une copie en conflit est refusé. Un renommage manuel en conflit reste un brouillon corrigeable. Les lignes indexées des formulaires multipart et URL-encoded acceptent la duplication et la réorganisation sans modifier les noms ni les liaisons.
- Les [tests des interactions](../design/structure-editor/src/__tests__/actions.spec.ts) couvrent les cycles, emplacements fixes, refus métier, collisions, dépôts externes, raccourcis et lecture seule. Le [test multipart](../design/connector-builder/src/__tests__/structure.spec.ts) consomme l’entrée Vue compilée et vérifie le focus, les identifiants et les valeurs après copie, déplacement et suppression. La migration des panneaux reste prévue aux lots 06.6 à 06.8.

## Lot 06.5 — Propriétés contextuelles et diagnostics

Le [panneau commun](../design/structure-editor/src/inspector.ts) affiche le libellé, le type et le pointeur JSON échappé de la sélection. Il se place à côté de l’arbre à partir de 42 rem de largeur disponible et dessous dans les panneaux étroits. La propriété `properties` active la vue descriptive. L’emplacement Vue `#properties` ouvre aussi le panneau et reçoit `node`, `readOnly`, `can(action)` et `field(name)`. Les éditeurs métier restent propriétaires des contrôles et des valeurs. Le [README](../design/structure-editor/README.md) fournit un exemple multipart.

Les diagnostics sont associés aux identifiants des lignes. Le champ facultatif `field` désigne un contrôle local. Les erreurs de nom en double ciblent `name`. Les parties de formulaire ciblent `name`, `path` ou `value` selon le diagnostic, les conflits entre parties restant à la racine. Le panneau associe les messages au contrôle via `aria-describedby` et réserve `aria-invalid` aux erreurs.

Le récapitulatif regroupe les trois niveaux de gravité et permet d’atteindre chaque diagnostic. Une branche repliée indique aussi les diagnostics de ses descendants. La commande « Aller à la première erreur » et la méthode `focusFirstError()` effacent le filtre, déplient les ancêtres et sélectionnent le premier nœud en erreur dans l’ordre de l’arbre. Le focus cible le contrôle concerné ou la ligne si le contrôle est absent ou désactivé.

Les [tests du panneau](../design/structure-editor/src/__tests__/inspector.spec.ts) vérifient la sélection, la lecture seule, les associations accessibles et la correction sans perte de focus. Les [tests du connecteur](../design/connector-builder/src/__tests__/structure.spec.ts) vérifient le suivi de l’erreur après déplacement d’une partie et sa disparition après correction. Les migrations des écrans restent prévues aux lots 06.6 à 06.8.

## Lot 06.6 — Migration du constructeur JSON des connecteurs POST

Le [constructeur POST](../design/connector-builder/src/bodyEditor.ts) utilise désormais `StructureTree` et son panneau de propriétés. Le [nouvel adaptateur de session](../design/connector-builder/src/bodySession.ts) convertit les documents en lignes éditables et vérifie leur structure avant sérialisation. Les données de saisie restent dans la session. Le moteur runtime continue à valider le body publié. L’éditeur conserve les brouillons par connecteur et les modes paramètres, JSON libre et formats complémentaires.

- Les objets et tableaux déclarent leur collection de destination via `dropSlot`. Le passage dans un tableau retire le nom et le retour dans un objet attribue un nom libre. Les autres adaptateurs conservent leurs restrictions. Les positions des opérandes, de la source et du modèle de ligne restent fixes.
- Les contrôles dépendent du type et de la portée. Seul le modèle de chaque transformation ouvre une portée supplémentaire. Les suggestions relatives s’appuient sur la liste englobante. Une condition dans une position obligatoire conserve son alternative.
- Les diagnostics de nom, de type ou de valeur ciblent les contrôles du panneau. Un changement des champs disponibles déclenche `refresh()` sans recréer les identifiants. Un brouillon invalide conserve le dernier corps publié, masque le test HTTP et signale son état à l’hôte par `bodyValidity`.
- Les [tests du constructeur](../design/connector-builder/src/__tests__/bodyEditor.spec.ts) couvrent les échanges avec le texte libre, les clés en double, les formules et conditions, le changement de modèle et le déplacement hors portée puis son retour. Les [tests des adaptateurs](../design/connector-builder/src/__tests__/structure.spec.ts) vérifient les identités après changement de collection et la protection des opérandes.

Les écrans de modèle de données et de valeurs de test relèvent des lots 06.7 et 06.8. Les parties URL-encoded et multipart restent dans leur éditeur actuel jusqu’au lot 06.8.

## Lot 06.7 — Migration du constructeur de modèles de données

Le [constructeur de schémas](../design/data-schema-editor/src/builder.ts) utilise désormais `StructureTree` pour la navigation, la recherche facultative et le panneau de propriétés. Le [contrat de session du schéma](../design/data-schema-editor/src/schemaSession.ts) applique chaque commande à une copie du document complet. Il conserve les mots-clés absents de l’arbre. Les modifications issues du JSON ou de la fenêtre de réglages actualisent la session par `replace`. Les identifiants sont rapprochés par emplacement, puis conservés pour une branche renommée par commande.

- Le panneau propose le nom, le type, la description et le caractère obligatoire selon le nœud. Les réglages avancés, la navigation vers les composants liés et les actions de variante restent dans la fenêtre existante. Les champs liés et leurs ancêtres sont protégés du renommage direct.
- Le renommage vérifie les noms et les conflits de dépendances avant publication. Il met à jour `required`, `dependentRequired`, `dependentSchemas` et les pointeurs locaux de `$ref` et `$dynamicRef`. Les ancres et les autres ressources restent intactes. Les définitions, unions, schémas booléens et positions de tuple conservent leurs propriétés propres.
- Le modèle hôte reste responsable de la validation, des données de test, de la réconciliation des variantes et de l’application à l’aperçu. La suppression d’un champ n’efface pas ses données. Les mutations génériques de déplacement et de duplication restent indisponibles pour les schémas.
- Les [tests du constructeur](../design/data-schema-editor/src/__tests__/schema-keywords.spec.ts) et [des sessions](../design/data-schema-editor/src/__tests__/structure.spec.ts) couvrent les échanges avec le texte libre, les identités, les conflits et les références. Les [tests du projet](../design/data-model/src/__tests__/document-project.spec.ts) vérifient la réconciliation et le blocage de l’application après suppression d’un champ lié. Les [contrôles Axe du playground](../examples/designer-playground/src/__tests__/a11y.spec.ts) incluent la recherche et l’ouverture de la fenêtre des réglages.

## Lot 06.8 — Valeurs JSON et formats clé-valeur

[L’éditeur de valeurs](../design/data-schema-editor/src/values.ts) affiche les données présentes et les propriétés absentes d’un objet existant dans `StructureTree`. Un champ absent peut recevoir une valeur JSON ou un exemple du schéma. La consultation ne crée aucune donnée. La racine reste un objet et les modifications utilisent les chemins des données avec échappement JSON Pointer. Après déplacement dans un tableau, les valeurs suivent leur ligne et les exemples de tuple correspondent à leur nouvelle position.

[Les formats URL-encoded et multipart](../design/connector-builder/src/formatEditor.ts) utilisent une session par format et par connecteur. Les parties sont des éléments ordonnés de la collection `parts`. Le nom reste une propriété modifiable, ce qui autorise les répétitions. Les commandes communes permettent de déplacer, dupliquer et supprimer une partie. Les brouillons incomplets bloquent le test et conservent le dernier corps valide. La définition multipart contient uniquement les liaisons de fichiers.

Les [tests des valeurs](../design/data-schema-editor/src/__tests__/schema-keywords.spec.ts) couvrent les clés échappées, les exemples référencés, les valeurs absentes, les erreurs locales et les tuples. Les [tests des formats](../design/connector-builder/src/__tests__/formats.spec.ts) vérifient les noms répétés, la reprise des brouillons et les liaisons multipart jusqu’au test HTTP simulé.

## Lot 06.9 — Édition textuelle et synchronisation

Le [module de source](../design/structure-editor/src/source.ts) conserve le dernier texte accepté par chaque lecteur. Le contrôle des jetons JSON détecte les doublons, les erreurs de syntaxe et les pertes de précision avant conversion. Les connecteurs ajoutent leurs contrôles de noms, de variables et de portée. Les documents de projet vérifient leur racine objet puis conservent leurs validations métier.

- [StructureSource et useSourceEditor](../design/structure-editor/src/SourceEditor.ts) partagent le formatage, la restauration, la sélection et la substitution de texte. Le bouton Monaco apparaît si l’hôte fournit un chargeur. Le chargement commence au clic. Le champ texte reste utilisable pendant le chargement et en cas d’échec.
- Le modèle synchronise le schéma par variante. L’éditeur de documents suit séparément les trois fichiers. Les valeurs d’essai conservent une validation explicite. Le connecteur conserve le texte accepté pendant un aller-retour sans modification de l’arbre. Une erreur de saisie bloque la conversion et le test HTTP.
- Les [tests du module](../design/structure-editor/src/__tests__/source.spec.ts), [du modèle](../design/data-model/src/__tests__/document-project.spec.ts) et [du connecteur](../design/connector-builder/src/__tests__/bodyEditor.spec.ts) couvrent les conversions, la récupération après erreur, le chargement différé et la libération de Monaco.

## Lot 06.10

### Archives et démonstrations

Le [cas de référence v1](../examples/designer-playground/src/__tests__/fixtures/order-v1.json) utilise le contrat de la révision `411c387`. Il contient une variante avec renommage, un brouillon volontairement incomplet et un POST à paramètres sans `headers` ni `body`. Les [tests du playground](../examples/designer-playground/src/__tests__/structure-demo.spec.ts) comparent l’archive complète après réouverture et export, vérifient le corps historique envoyé et rejouent les trois formats de la commande après sérialisation. Les versions inconnues restent refusées. Aucune migration des données n’est nécessaire.

La démo `?demo=structures` ajoute une livraison avec deux colis et une clé facultative à l’exemple des variantes. Les quatre profils ont chacun une sauvegarde locale. Business et Full proposent trois POST vers le même [simulateur de commande](../examples/designer-playground/src/service/structure-demo.ts) dans le panneau des connecteurs et l’aperçu. Le JSON imbriqué et les deux listes de parties ordonnées alimentent le même champ. Les parcours sont disponibles en [français](../manager/vue/docs/fr/guide/structure-editor.md) et en [anglais](../manager/vue/docs/guide/structure-editor.md).

### Mesures des profils

Installations filtrées avec verrouillage des dépendances, dans quatre copies propres, sous Node 24.24.0 et pnpm 10.15.1. Les tailles gzip ci-dessous sont en octets. Le total inclut les chargements différés et exclut les ressources Monaco copiées séparément.

| Profil   | Entrée gzip | Total gzip isolé | Plus gros JS gzip | Paquets | Total gzip avec le workspace complet |
| -------- | ----------: | ---------------: | ----------------: | ------: | -----------------------------------: |
| Light    |      64 072 |          776 989 |           699 776 |      35 |                              777 474 |
| Standard |      64 208 |          887 260 |           553 596 |      36 |                              887 743 |
| Business |      65 759 |        1 286 309 |           226 564 |      70 |                            1 286 799 |
| Full     |      67 256 |        2 506 181 |           527 766 |     109 |                            2 506 181 |

Les [contrôles des modules émis](../scripts/profile-policy.mjs) exigent l’éditeur commun et son unique dépendance directe externe, `jsonc-parser`. Ils excluent le constructeur de connecteurs de Light et Standard et réservent Monaco à Full. Les paquets de structure, de modèle, de schéma et de connecteurs sont minifiés avec leurs cartes de source. Le build final du designer garde le même réglage de minification.

Les [références](../scripts/size-baseline.json) précédentes étaient dépassées après la migration. Les plafonds de dépendances passent de 34, 35, 69 et 108 à 35, 36, 70 et 109 pour le contrôle des jetons JSON. Après minification, les anciens plafonds gzip restaient dépassés de 8 877 octets en Light, 2 831 en Standard et 23 486 en Business dans le workspace complet. Les références de ces trois totaux gzip et des totaux bruts Light et Business reprennent les mesures du workspace complet. Les références des entrées, des plus gros JS et du total Full restent inchangées. La référence des ressources Monaco de Full baisse de 25 628 423 à 14 706 259 octets. La marge de 5 % sur les octets et le contrôle strict du nombre de paquets restent actifs.
