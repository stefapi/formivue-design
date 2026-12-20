# Formivue — Analyse de Vueform et feuille de route

**Statut** — Proposition à prioriser, sans engagement de calendrier.

**Premier objectif** — Permettre à un concepteur de configurer une sélection multiple avec recherche, puis de remplacer la liste locale par une source distante sans changer de composant ni perdre les valeurs enregistrées.

## 1. Enseignements de Vueform

La [démo de Vueform Builder](https://builder.vueform.com/demo) propose dès l’ouverture un profil simplifié et un profil développeur. Dans le formulaire d’inscription, sélectionner le champ « State » donne accès à la source des options, aux clés de valeur et de libellé et au paramètre de recherche. C’est le parcours à privilégier dans Formivue pour rendre les connecteurs accessibles depuis un champ.

| Référence                                                                                        | Idées à retenir                                                                                              | Point de départ dans Formivue                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Builder](https://github.com/vueform/builder) et [présentation](https://builder.vueform.com/)    | Profils, palette par usage, propriétés contextuelles, thèmes et modèles                                      | Arborescence, historique, canevas, panneaux de propriétés et prévisualisation                                                                                                                               |
| [Multiselect](https://github.com/vueform/multiselect)                                            | Groupes, recherche distante, création de tags, chargement progressif et valeurs absentes de la page courante | La sélection multiple est disponible dans [Select](../design/vue-ui/src/primitives/Select.ts). La recherche et les tags existent dans [les champs avancés](../design/shadcn-advanced-runtime/src/fields.ts) |
| [Slider](https://github.com/vueform/slider)                                                      | Plusieurs poignées, infobulles formatées, orientation verticale et fusion des libellés proches               | Le [Slider actuel](../design/vue-ui/src/primitives/Slider.ts) émet une valeur scalaire. Le formatage numérique est déjà disponible                                                                          |
| [Vueform](https://github.com/vueform/vueform) et [documentation du moteur](https://vueform.com/) | Champs spécialisés, traductions du contenu, structures imbriquées et parcours conditionnels                  | Formivue dispose déjà des tableaux répétables, des règles, des questionnaires et des parcours à étapes                                                                                                      |

Ces observations portent sur la démo et les fonctionnalités documentées. Elles ne constituent pas un audit exhaustif des autres produits.

### Arbitrages

- Mutualiser la gestion des options en conservant les contrats de valeur des champs existants.
- Améliorer l’accès aux règles, aux connecteurs et aux workflows depuis le canevas. Reporter les raffinements supplémentaires du simulateur et des calculs.
- Proposer des préréglages pour les besoins simples comme l’e-mail et l’URL. Réserver les modules spécialisés aux fonctions qui ont une logique autonome ou une dépendance lourde.
- Réutiliser les composants de dates et de plages horaires existants. Étudier séparément la sélection de plusieurs dates disjointes.

## 2. Feuille de route

Les cases indiquent les évolutions proposées. Les efforts sont relatifs et restent à confirmer après conception.

### Phase 1 — Composants fondamentaux

- [x] **01 · Options et sélection multiple** — Recherche locale insensible aux accents, groupes, éléments désactivés, tags, création facultative et limite de sélection. Effort moyen.
- [ ] **02 · Sources distantes** — Brancher un connecteur depuis les propriétés du champ, gérer la pagination, les valeurs initiales et les listes dépendantes. Effort moyen.
- [x] **03 · Curseurs** — Ajouter une plage à deux poignées et plusieurs seuils, avec graduations, distance minimale, orientation, infobulles et navigation clavier. Préserver le Slider scalaire. Effort faible à moyen.
- [ ] **04 · Champs spécialisés** — Ajouter les préréglages e-mail et URL, le téléphone international et les masques de saisie. Étudier IBAN et SIRET selon les besoins. Effort moyen.
- [x] **05 · Choix visuels** — ToggleGroup propose des variantes cartes et boutons segmentés pour les choix simples et multiples, avec icône et description facultatives. Effort faible.

### Phase 2 — Expérience de conception

- [x] **06 · Palette** — Recherche par synonymes, catégories métier, favoris, historique récent, aperçu et insertion par double-clic.
- [x] **07 · Propriétés contextuelles** — Regrouper les réglages généraux, les données, l’apparence, la validation et les conditions. Permettre aux modules installés d’ajouter leurs sections.
- [x] **08 · Profils** — Proposer les profils métier, avancé et développeur configurables par l’application hôte. Conserver les réglages masqués lors de l’enregistrement. Ces profils ne confèrent aucune autorisation. Effort moyen.
- [x] **09 · Édition directe** — Modifier les libellés sur le canevas, redimensionner au clavier et afficher les règles, connecteurs et erreurs associés au champ. Effort moyen à élevé.
- [ ] **10 · Thèmes** — Prévisualiser couleurs, typographie, densité, arrondis et modes clair ou sombre. Contrôler les contrastes et partager les thèmes en JSON. Effort élevé.

### Phase 3 — Composants métier facultatifs

- [x] **11 · Matrix et MatrixTable** — Proposer une matrice de questionnaire et une grille de saisie typée. Commencer par les identifiants stables de lignes et colonnes, la validation et le clavier. Ajouter ensuite le collage depuis un tableur et l’import CSV. Effort élevé.
- [x] **12 · Signature manuscrite** — Dessiner, saisir ou importer une signature, annuler un trait, exporter et verrouiller la capture après validation. Prévoir une intégration séparée pour les services de signature électronique certifiée. Effort moyen.
- [x] **13 · Texte riche** — Étudier Tiptap en chargement facultatif, définir le format de stockage et filtrer le HTML avant affichage. Effort moyen.
- [x] **14 · Images et fichiers** — Galerie, recadrage et prévisualisation avant envoi en réutilisant Upload. Effort moyen.
- [x] **15 · Adresse et localisation** — Adresse structurée, saisie manuelle et autocomplétion par fournisseur interchangeable. Effort moyen.

Autres pistes à évaluer selon les usages réels — durée, protection des formulaires publics et lecture de codes-barres ou QR codes.

### Phase 4 — Séparation en sous-bibliothèques

Conserver les imports publics et les documents JSON existants. Maintenir le moteur indépendant du designer et conserver les dépendances entre packages sans cycle. Un point d’entrée secondaire permet de différer le chargement. Pour éviter aussi l’installation, sortir la dépendance du socle et laisser l’application enregistrer l’extension.

- [x] **16 · Mesures et budgets** — Inventorier les dépendances externes de sept packages. Mesurer les deux démos, leurs imports statiques, le total JS/CSS, le plus gros fichier JS et les ressources Monaco. Vérifier les seuils avec `pnpm size:check` après [construction des démos](../DEVELOPMENT.md#size-budgets). Effort faible.
- [x] **17 · Contrat des extensions** — Enregistrer matériaux, palette, propriétés, éditeurs et contrats de documents depuis l’hôte. Préserver la configuration et signaler les extensions absentes. Voir le [registre commun](../design/formivue-transformer/README.md#host-extensions) et son [intégration](../examples/designer-playground/src/extensions.ts). Effort élevé.
- [x] **18 · Éditeur de code** — [Extension facultative](../design/code-editor/README.md) pour Monaco, Babel, Prettier et la copie des ressources locales. Basic utilise la saisie texte avec validation JSON. Le playground enregistre l’éditeur et l’autocomplétion des réactions. Le budget du panneau passe de 48 à 39 dépendances externes.
- [x] **19 · Texte riche** — [rich-text-runtime](../design/rich-text-runtime/README.md) charge Tiptap uniquement en édition. [rich-text-designer](../design/rich-text-designer/README.md) enregistre la palette et les réglages contextuels sans installer Tiptap. Le rendu statique conserve le filtrage HTML et les anciens schémas. Le budget du runtime avancé passe de 79 à 37 dépendances externes.
- [x] **20 · Graphiques facultatifs** — Le mode avancé fonctionne sans Unovis. Le mode `?mode=charts` ajoute [chartExtension](../design/charts-designer/README.md) et conserve les anciens projets avancés. [Installation et build isolés](../examples/designer-playground/README.md#advanced-controls-without-unovis) vérifiés dans Chromium avec la palette, la prévisualisation et la démo complète.
- [x] **21 · Réseau et cartes** — Entrées `/classic` (16), `/network` (1) et `/maps` (3) dans les deux paquets graphiques. Registre complet conservé. Vérification avec `pnpm size:charts` et Chromium.
  - JS gzip de toutes les ressources JS du playground, chargements différés compris — classique 1 684 270 octets, classique + réseau 2 313 690, classique + cartes 1 763 963.
  - ELK (527 766 octets gzip) chargé au choix de la disposition ELK. TopoJSON et géométrie (73 110 octets gzip) chargés à la première carte. Aucun des deux à l’ouverture de la palette. Leaflet et MapLibre absents des trois distributions.
  - Installation inchangée — 86 dépendances externes distinctes pour le runtime graphique selon `pnpm size:check`. Le parcours des dépendances de `@unovis/ts` 1.8.1 donne 63 noms hors types et paquet racine, dont ELK 0.10.2, Leaflet 1.7.1 et MapLibre GL 6.19.0 (23 dépendances). Les entrées séparées isolent le code livré au navigateur. Le profil sans graphiques du lot 20 permet d’éviter l’installation d’Unovis.
- [x] **22 · Workflow** — Entrées facultatives `@formivue-design/workflow-builder/editor`, `/graph` et `/simulation`. Composition avec `createWorkflowBuilder` et compatibilité de l’entrée complète. Chargement du graphe SVG à l’ouverture d’un document v2 ou à la conversion du circuit. Validation via `@formivue/workflow/document`, opérateurs partagés via `@formivue/rules/conditions`. Autorisations, exécution des opérations externes et persistance chez l’hôte. Imports isolés testés dans Node et réouverture vérifiée dans Chromium.
- [x] **23 · Familles avancées** — [Neuf entrées publiques](../design/shadcn-advanced-runtime/README.md#select-component-families) dans le runtime et le designer — `selection`, `inputs`, `display`, `data`, `navigation`, `flow`, `signature`, `media` et `location`. Les 39 composants de base et leurs contrats se composent via `createAdvancedExtension`. Le registre complet conserve RichText, également disponible via `/rich-text`. Tests des imports isolés, de la palette et des champs imbriqués après export JSON. Les entrées partagent les dépendances npm du paquet.
- [x] **24 · Profils et compatibilité** — [Sélecteur des extensions](../examples/designer-playground/README.md#extension-profiles) indépendant des réglages et du stockage. Light conserve le socle, Standard ajoute cinq familles, Business les neuf familles avec Tiptap et les outils métier, Full ajoute les graphiques et Monaco. Les anciens modes gardent leur configuration. Réouverture du même JSON et du canevas dans les quatre profils, signalement des composants absents et vérification de la conservation des données dans Chromium.
- [x] **25 · Intégration continue** — Les quatre profils sont construits avec des installations filtrées. La CI vérifie les dépendances, les [budgets de taille](../DEVELOPMENT.md#size-budgets), le canevas, la sérialisation JSON et le rendu SchemaField avec Materials.

### Phase 5 — Réutilisation et publication

- [x] **26 · Modèles** — [Galerie de projets](../examples/designer-playground/README.md#project-templates) avec demande de congés, note de frais et audit qualité. Chaque modèle a ses données fictives, sa règle, deux scénarios et un espace de sauvegarde indépendant.
- [ ] **27 · Blocs réutilisables** — Enregistrer une sélection de champs comme bloc. Livrer d’abord la copie indépendante avec réécriture des références internes, puis les blocs liés et versionnés. Effort élevé.
- [ ] **28 · Traductions** — Traduire le contenu du formulaire indépendamment de la langue du designer. Gérer les textes manquants, la langue de repli, la progression et les échanges CSV. Effort élevé.
- [ ] **29 · Dépendances** — Afficher les champs, règles, connecteurs et étapes concernés avant une suppression. Signaler les références rompues et les cycles. Effort élevé.
- [ ] **30 · Diagnostic** — Regrouper les erreurs de configuration, problèmes d’accessibilité, étapes inaccessibles et résultats des scénarios. Relier chaque constat au champ concerné. Effort élevé.
- [ ] **31 · Versions et publication** — Séparer brouillon et version publiée, comparer les changements, rejouer les scénarios, détecter les incompatibilités de données et restaurer une version. Effort élevé.

## 3. Premier chantier — Options et sélection multiple

### Lot A · Sélection locale

Implémenté dans le champ **Arbre de sélection** (`TreeSelect`). Les groupes utilisent des `children` imbriqués à profondeur libre. Les calculs restent dans [treeSelection.ts](../design/vue-ui/src/composite/treeSelection.ts), sans dépendance Vue. L’extraction du package proposé au point 2 reste à étudier lors de la mutualisation avec les champs plats. Le lot B relève de la phase 02.

1. Recenser les contrats de Select, Combobox et TagsInput, notamment les valeurs vides et les identifiants numériques.
2. Introduire `@formivue/options` pour normaliser, filtrer et regrouper les options indépendamment de Vue. Distinguer les identifiants numériques des chaînes de même apparence.
3. Exposer les interactions de recherche et de sélection dans `vue-ui` par propriétés et événements. Conserver le comportement actuel par défaut.
4. Relier le contrôle aux champs dans `formivue-runtime` et exposer les réglages dans `formivue-vue`. Garder les options avancées facultatives.
5. Vérifier la réouverture des anciens projets et l’utilisation du rendu autonome sans connecteur.

### Lot B · Recherche distante

Dans le panneau de « Ville », le concepteur choisit le connecteur « Villes », associe le paramètre pays au champ « Pays » et sélectionne les clés `id` et `name`. Il teste la source puis vérifie la liste dans la prévisualisation.

- Conserver une référence au connecteur dans le projet et laisser l’application fournir le transport.
- Prévoir le déclenchement à l’ouverture, à la recherche ou au changement d’un champ parent. Conserver le déclenchement manuel existant.
- Réutiliser les protections de [formConnectors](../examples/designer-playground/src/service/form-connectors.ts) contre les réponses périmées. Isoler les requêtes par instance de champ et par ligne.
- Définir explicitement le comportement lors d’un changement de parent. Une page de résultats incomplète ne suffit pas à invalider une sélection.
- Prévoir les états chargement, erreur, aucun résultat et nouvelle tentative. Résoudre les libellés des valeurs déjà enregistrées hors de la page courante.

### Critères d’acceptation

- [ ] Un ancien Select simple ou multiple conserve sa valeur et son comportement après réouverture.
- [x] La recherche « evry » trouve « Évry ». Les options désactivées restent inaccessibles à la sélection, y compris au clavier.
- [ ] La recherche et la pagination conservent les sélections temporairement invisibles.
- [ ] Une réponse tardive pour un ancien pays ne remplace jamais les villes du pays courant.
- [ ] Le déplacement ou la suppression d’une ligne pendant une requête ne modifie aucune autre ligne.
- [ ] Les réglages survivent à l’archivage du projet et au parcours `transformToSchema` → JSON → `SchemaField` avec `Materials`.
- [ ] Les scénarios HTTP simulés couvrent les délais, erreurs et résultats vides. Les tests locaux fonctionnent sans réseau.

## 4. Frontières des modules

Respecter [ARCHITECTURE.md](../ARCHITECTURE.md). Les noms de nouveaux packages ci-dessous sont des propositions à confirmer lors de chaque chantier.

| Responsabilité                                       | Emplacement proposé                                                                                                                                |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Options et calculs de sélection sans Vue             | `@formivue/options`                                                                                                                                |
| Contrôles visuels indépendants des packages Formivue | `@formivue-design/vue-ui`                                                                                                                          |
| Liaison aux champs et métadonnées du designer        | `@formivue-design/formivue-runtime` et `@formivue-design/formivue-vue`                                                                             |
| Requêtes et correspondance des réponses              | `@formivue/connectors` existant, assemblé par l’application                                                                                        |
| Matrices                                             | `@formivue/matrix` si la logique le justifie, avec les modules facultatifs `matrix-runtime`, `matrix-designer` et `data-schema-matrix` côté design |
| Thèmes                                               | `@formivue-design/theme` et `@formivue-design/theme-editor`                                                                                        |
| Modèles et bibliothèque visuelle                     | `@formivue-design/templates` et `@formivue-design/template-library`                                                                                |

Les packages de manager restent indépendants du designer. Les applications composent les registres et adaptateurs facultatifs. Aucun module ne doit importer les exemples. Les contrats persistés doivent être sérialisables et versionnés.

Pour chaque lot, vérifier les dépendances publiques, le canevas et le rendu autonome. Suivre [DEVELOPMENT.md](../DEVELOPMENT.md) pour les tests ciblés et exécuter `pnpm harness` avant livraison.

## 5. Réutilisation et licences

Les dépôts [Vueform](https://github.com/vueform/vueform#license), [Multiselect](https://github.com/vueform/multiselect#license) et [Slider](https://github.com/vueform/slider#license) annoncent une licence MIT. Vérifier les versions retenues et préserver les mentions requises en cas de réutilisation.

[Vueform Builder](https://github.com/vueform/builder#license) renvoie à un [contrat distinct](https://vueform.com/license-agreement). Utiliser la démo comme référence ergonomique et développer les interactions avec les primitives de Formivue.

## 5. Composants avancés inspirés d’Ant Design

Ces lots complètent les phases précédentes. Les numéros AD donnent l’ordre de réalisation. Les contrôles restent en Vue, avec les registres avancés existants, les contrats de documents et des réglages traduits en français, anglais et espagnol.

| Lot  | Composants et périmètre                                                                                                                                                                                                                                                                   | Effort         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| AD01 | [TreeTransfer et TableTransfer](https://ant.design/components/transfer/) pour composer une sélection depuis un arbre ou une table                                                                                                                                                         | Moyen          |
| AD02 | [Descriptions](https://ant.design/components/descriptions/) pour relire les champs avant envoi, [Timeline](https://ant.design/components/timeline/) pour les événements du workflow et [Result](https://ant.design/components/result/) pour les écrans de succès, erreur ou refus         | Faible à moyen |
| AD03 | [RangeSlider](https://ant.design/components/slider/) avec plusieurs seuils (03), [MultiDatePicker](https://ant.design/components/date-picker/) pour des jours indépendants et [ColorPicker](https://ant.design/components/color-picker/) avec palettes et transparence                    | Faible à moyen |
| AD04 | [AutoComplete](https://ant.design/components/auto-complete/) avec saisie libre et suggestions locales ou distantes (02, 15), [Mentions](https://ant.design/components/mentions/) avec préfixes configurables pour utilisateurs, dossiers et champs                                        | Moyen          |
| AD05 | [Statistic](https://ant.design/components/statistic/) pour les montants et compteurs, [Progress](https://ant.design/components/progress/) pour les scores et objectifs, [QRCode](https://ant.design/components/qr-code/) généré localement à partir d’un champ                            | Faible         |
| AD06 | [Calendar](https://ant.design/components/calendar/) pour événements et disponibilités, [Tour](https://ant.design/components/tour/) pour guider la saisie et [DataTable](https://ant.design/components/table/) avec filtres par colonne, tri multiple, colonnes fixes et lignes dépliables | Élevé          |

### AD01 · Critères de livraison

- [x] Les deux champs sont disponibles dans les entrées avancées. Les options viennent de `enum` ou de la source du champ. La valeur est un tableau d’identifiants uniques de type chaîne ou nombre.
- [x] TreeTransfer conserve les ancêtres dans les deux panneaux. Une branche coche les feuilles visibles et actives, avec état intermédiaire. Seules les feuilles sont transférées.
- [x] TableTransfer projette les attributs des options dans des colonnes configurables. Chaque panneau a sa recherche et sa pagination. La sélection persiste entre les pages.
- [x] Vérifier les transferts dans les deux sens, les éléments désactivés, la lecture seule, le canevas, la réouverture JSON et le rendu autonome.

### AD02 · Récapitulatif, historique et résultat

- [x] **Descriptions** — Choisir les champs dans les propriétés, afficher leurs libellés et leurs valeurs à jour sur une à quatre colonnes. Gérer les options imbriquées, les valeurs absentes et les champs masqués. Exclure les mots de passe et les codes à usage unique du sélecteur.
- [x] **Timeline** — Afficher les événements datés saisis en JSON ou fournis par une liaison, dans l’ordre choisi. En mode workflow, suivre les étapes réelles, les décisions, les acteurs et les commentaires de la simulation.
- [x] **Result** — Afficher un statut, un titre et un message. En mode workflow, synchroniser le titre et le statut avec la simulation, y compris après un redémarrage.
- [x] **Intégration** — Enregistrer les trois composants dans Affichage avancé et les contrats de documents. Vérifier les propriétés, le canevas, la réouverture JSON et le rendu sans ajout de données au formulaire.

Le [guide du runtime](../design/shadcn-advanced-runtime/README.md#summary-and-workflow-displays) explique comment fournir l’état du workflow depuis une application hôte. Les événements du moteur ne contiennent pas de date. L’historique respecte leur ordre et n’invente aucun horodatage.

### AD03 · Plages, dates multiples et couleurs

- [x] **RangeSlider** — Deux poignées ou plusieurs seuils, bornes, pas décimal, écart minimal, graduations, unité, orientation verticale, infobulles et navigation clavier. Valeur ordonnée de type `number[]`. Le Slider simple reste scalaire.
- [x] **MultiDatePicker** — Jours indépendants sur plusieurs mois, calendrier localisé, bornes inclusives, dates indisponibles, limite et effacement. Valeur triée sans doublons au format `AAAA-MM-JJ`.
- [x] **ColorPicker** — Sélecteur natif, saisie hexadécimale, palette personnalisable, opacité facultative et effacement. Valeur `#RRGGBB` ou `#RRGGBBAA`.
- [x] **Intégration** — Propriétés en français, anglais et espagnol, champs avancés du designer, contrats de documents, mode consultation et tests du canevas jusqu’à la prévisualisation après réimport JSON.

Les [exemples de schémas](../design/shadcn-advanced-runtime/README.md#range-date-and-color-inputs) précisent les valeurs initiales et la configuration de chaque champ.

### AD04 · Saisie assistée et mentions

- [x] **AutoComplete** — Texte libre, suggestions locales sans distinction de casse ou d’accents, sélection du libellé et conservation des valeurs hors liste.
- [x] **Mentions** — Édition multiligne au curseur, préfixes configurables et filtrage des options par préfixe. L’insertion conserve le texte environnant. Le champ reste une chaîne de caractères.
- [x] **Sources distantes** — Choix d’un connecteur d’options ciblant le champ, délai de recherche, annulation par instance, protection contre les réponses périmées, chargement, erreur, nouvelle tentative et résultat vide. La recherche d’une mention transmet le fragment actif et peut transmettre son préfixe.
- [x] **Intégration** — Vérifier les interactions clavier, le canevas, la réouverture JSON, les documents sans restriction de saisie et le transport HTTP simulé. Le [guide du runtime](../design/shadcn-advanced-runtime/README.md#autocomplete-and-mentions) décrit le fournisseur de suggestions.

La phase 02 reste ouverte pour la pagination distante, les sources dépendantes généralisées et la configuration des connecteurs des lignes répétées. Le sélecteur de connecteur du playground cible les champs scalaires hors listes.

### AD05 · Indicateurs et QR code

- [x] **Statistic** — Montant fixe ou lié à un champ, format décimal, devise ou pourcentage, langue, précision, groupement, préfixe et suffixe.
- [x] **Progress** — Barre ou cercle, valeur et objectif indépendamment fixes ou liés, pourcentage borné et affichage facultatif des valeurs réelles.
- [x] **QRCode** — Encodage local en SVG, taille, correction d’erreur, contenu visible en option et gestion des valeurs absentes ou trop longues.
- [x] **Intégration** — Sélecteur de champs, canevas, traductions, export et réouverture JSON, dépendances des documents et renommage. Voir le [guide du runtime](../design/shadcn-advanced-runtime/README.md#statistic-progress-and-qrcode).

### AD06 · Calendrier, visite guidée et tableaux

- [x] **Calendar** — Vue mensuelle, événements et disponibilités par jour, navigation au clavier, date initiale et premier jour de la semaine configurable.
- [x] **Tour** — Étapes ordonnées, aide au niveau du champ ciblé, repli dans le bloc du guide, navigation et retour du focus à la fermeture.
- [x] **DataTable** — Filtres par colonne combinés à la recherche, tri multiple par priorité, colonnes fixes à gauche ou à droite et détails dépliables par ligne.
- [x] **Intégration** — Palette, propriétés, traductions, canevas, prévisualisation après export JSON et suivi des chemins des étapes dans les documents. Voir les [exemples de schémas](../design/shadcn-advanced-runtime/README.md#calendar-tour-and-datatable).

### Évolutions des composants existants

- [x] **TreeSelect** — Sélection indépendante, résumé limité aux feuilles, chargement des branches par fournisseur Vue et défilement virtuel. La recherche porte sur les branches chargées.
- [x] **ArrayTable** — Édition en ligne, regroupement visuel par champ de sous-total, totaux réactifs et redimensionnement à la souris ou au clavier. Le regroupement conserve les indices des champs.
- [x] **DatePicker** — Périodes prédéfinies et choix par semaine ISO, mois, trimestre ou année. Le champ simple conserve le premier jour et la plage couvre la période entière.
- [x] **Upload et ToggleGroup** — Galerie, aperçu des images et réorganisation des fichiers, boutons segmentés et cartes avec image, icône et description facultatives.
- [x] **Stepper** — Étape en erreur, disposition verticale et progression recalculée selon les branches conditionnelles.
- [x] **Palette avancée** — Sélection, saisie, données, indicateurs, parcours et mise en page.

Les [réglages des composants standards](../design/formivue-runtime/README.md#tree-selection-and-branch-loading) et les [variantes avancées](../design/shadcn-advanced-runtime/README.md#visual-choices-and-step-progress) détaillent le contrat JSON. Les fonctionnalités complémentaires des phases 11 et 14 restent suivies séparément.

### 06 · Palette du designer

- [x] Recherche multilingue par nom, catégorie et synonymes, insensible à la casse et aux accents. Les catégories correspondantes se déplient pendant la recherche.
- [x] Favoris et huit derniers types insérés sans doublon, enregistrés dans le navigateur. Les deux modes partagent les préférences et filtrent les composants indisponibles.
- [x] Aperçu isolé avec les composants du runtime et des champs d’exemple pour les conteneurs. Seul le modèle d’origine est inséré.
- [x] Insertion en fin de formulaire par double-clic, au clavier ou depuis l’aperçu. Le glisser-déposer conserve le choix de l’emplacement.

### 07 · Propriétés contextuelles

- [x] Cinq rubriques repliables traduites en français, anglais et espagnol. Le panneau omet les groupes vides et conserve les valeurs des réglages masqués.
- [x] Classement selon le composant sélectionné et les propriétés disponibles. Les éditeurs conservent leurs chemins de données, leurs réactions et les réglages de style existants.
- [x] Les modules peuvent déplacer des éditeurs dans une rubrique dédiée ou en ajouter via [SettingsSection](../design/vue-settings-form/README.md#module-integration). Le module de graphiques fournit « Axes et séries ».
- [x] Tests de changement de contexte, de langue, de saisie conditionnelle, d’accessibilité et de réouverture JSON.

### 08 · Profils

- [x] L’hôte pilote le panneau avec la propriété réactive `profile` de `SettingsForm`. Le profil développeur conserve l’affichage complet par défaut.
- [x] Les modules peuvent définir le profil minimal de chaque éditeur avec `x-settings-profile`. Les rubriques vides disparaissent.
- [x] Le test de changement de profil vérifie la conservation des valeurs masquées après sérialisation JSON. Les profils agissent uniquement sur l’affichage.

### 09 · Édition directe

- [x] Le crayon de la sélection ouvre un éditeur de libellé texte. Entrée valide la modification dans l’historique et Échap annule. Les expressions existantes sont préservées.
- [x] Les poignées latérales acceptent les flèches sur les axes redimensionnables et réutilisent les pas et bornes du composant.
- [x] La sélection indique les règles et réactions, les connecteurs en entrée ou sortie, les erreurs du document de prévisualisation et les sources de suggestions indisponibles.
- [x] Tests du clavier, du filtrage par champ et du libellé après export JSON et rendu autonome.

### 11 · Matrix et MatrixTable

- [x] Les deux composants figurent dans les saisies avancées. Les identifiants des lignes et colonnes restent indépendants des libellés et de leur ordre.
- [x] Matrix accepte une réponse ou plusieurs choix par ligne. MatrixTable propose du texte, des nombres bornés, des dates, des booléens et des listes de choix.
- [x] Validation du formulaire et des axes, navigation au clavier, lecture seule et rendu de consultation.
- [x] Collage tabulé depuis la cellule active et import CSV par identifiants. Une erreur rejette le bloc entier. Voir les [formats et exemples](../design/shadcn-advanced-runtime/README.md#matrix-and-matrixtable).
- [x] Tests du canevas, de la réouverture JSON, des documents, du rendu autonome et des imports.

### 12 · Signature manuscrite

- [x] Signature dans les saisies avancées, avec dessin à la souris, au stylet ou au doigt, saisie du nom et import local PNG ou JPEG.
- [x] Annulation du dernier trait, effacement, contrôle de la capture et confirmation explicite. Le champ conserve un PNG de 900 × 300 pixels sous forme d’URL de données.
- [x] Téléchargement et verrouillage après confirmation configurables. La signature électronique certifiée relève d’une intégration distincte.
- [x] Tests sur le canevas, la réouverture JSON, la validation, la réinitialisation, les imports interrompus et la consultation.

### 13 · Texte riche

- [x] RichText dans les saisies avancées. Tiptap 3 et StarterKit sont chargés à la demande au montage du premier champ éditable. Le canevas, la lecture seule et la consultation utilisent le rendu statique.
- [x] Stockage sous forme de chaîne HTML. DOMPurify filtre le contenu avant affichage, au collage et avant émission des modifications. Les liens sont limités à HTTP, HTTPS et mailto.
- [x] Titres, styles, listes, citations, liens, annulation et rétablissement. Langue, barre d’outils, hauteur minimale, texte indicatif, compteur et limite de caractères configurables.
- [x] Tests sur le canevas, la réouverture JSON, les collages, la validation du texte visible et la réinitialisation de l’historique.

### 14 · Images et fichiers

- [x] MediaUpload réutilise Upload. Le choix, la consultation, le réordonnancement et le retrait des fichiers précèdent la confirmation. Aucune requête pendant cette préparation.
- [x] Galerie avec aperçu agrandi des images, extrait des fichiers texte et métadonnées des autres fichiers.
- [x] Recadrage local PNG, JPEG et WebP. Zoom, déplacement du cadre à la souris ou avec les curseurs au clavier, formats prédéfinis ou ratio imposé et restauration de l’original.
- [x] Contrôles de type, taille et nombre. Validation des envois en attente, gestion des erreurs et annulation des requêtes retirées.
- [x] Vérifications du canevas, de la réouverture JSON, du rendu autonome, du contenu multipart et du recadrage dans Chromium.

### 15 · Adresse et localisation

- [x] Address dans les saisies avancées. Rue, complément, code postal, ville, région, pays et coordonnées sont enregistrés dans un objet. Les codes postaux restent des chaînes.
- [x] Saisie manuelle disponible sans service. L’hôte enregistre ses fournisseurs par identifiant. La recherche temporisée et annulable utilise le sélecteur au clavier d’AutoComplete.
- [x] Coordonnées facultatives, contrôlées par paire. La localisation de l’appareil est désactivée par défaut. Le bouton dédié renseigne uniquement la latitude et la longitude.
- [x] Démonstration locale, vérification de la réouverture JSON et tests du rendu autonome, des réponses tardives, de la consultation et des erreurs.

## Connecteurs REST · Corps des requêtes POST

Ce chantier complète les sources distantes de la phase 02. Les numéros ci-dessous sont propres aux connecteurs. Les documents version 1.0, les en-têtes et les liaisons de réponse restent compatibles. L’éditeur et le runtime partagent le même contrat dans `@formivue/connectors`.

- [x] **01 · Contrat et résolution runtime** — Décrire un corps JSON avec des objets, des tableaux, des constantes typées et des références aux champs. Valider à l’import, résoudre sans exécuter de code et partager la sérialisation entre test et exécution. Vérifier les POST historiques, les types, les erreurs avant transport et le passage par une archive JSON.
- [x] **02 · Constructeur visuel** — Dans le panneau POST, choisir entre paramètres et JSON structuré. Créer, déplacer, renommer, dupliquer et supprimer des propriétés, objets et éléments de tableau. Sélectionner les champs du modèle et signaler les erreurs au niveau du nœud.
- [x] **03 · JSON libre et variables** — Proposer un éditeur texte avec Monaco facultatif, autocomplétion des chemins et diagnostics. Convertir les variables en références typées. Vérifier l’aller-retour avec le mode visuel et empêcher les conversions avec perte de données.
- [x] **04 · Tableaux et conditions** — Transformer chaque ligne d’une liste, résoudre les champs relatifs, appliquer les formules et gérer les conditions d’inclusion, valeurs de remplacement et omissions. Tester les listes vides, les déplacements et les suppressions.
- [x] **05 · Aperçu et test HTTP** — Présenter la requête résolue, le corps et la réponse dans trois onglets. Générer l’aperçu sans réseau, masquer les secrets, afficher la durée et les diagnostics puis réutiliser le JSON reçu pour le mapping.
- [x] **06 · Formats complémentaires** — Ajouter texte, XML, URL-encoded et multipart avec fichiers. Respecter les types MIME, laisser le navigateur définir la frontière multipart et exclure les données binaires des projets.
- [x] **06.1 · Audit détaillé et contrat commun** — [Auditer les éditeurs et leurs capacités](structure-editor.md), publier dans le workspace le contrat des nœuds et tester les quatre adaptateurs de lecture sans changer les documents.
- [x] **06.2 · Sous-librairie et moteur de manipulation arborescente** — Compléter le paquet créé en 06.1 avec les sessions, les identités stables et les commandes typées. Préserver les brouillons invalides et valider chaque opération avec l’adaptateur.
- [x] **06.3 · Composant Vue commun et accessibilité** — Unifier le rendu, le CSS, la recherche, la sélection, le dépliage et la navigation au clavier. Vérifier le focus et la lecture seule.
- [x] **06.4 · Déplacements et menus contextuels** — Partager duplication, réorganisation et glisser-déposer avec équivalents clavier. Refuser les cycles, les collisions et les destinations incompatibles.
- [x] **06.5 · Propriétés contextuelles et diagnostics** — Fournir les emplacements des contrôles métier, afficher les erreurs par nœud et permettre d’atteindre le premier champ invalide.
- [x] **06.6 · Migration du constructeur de body** — Remplacer l’arbre POST en conservant les brouillons, les portées de lignes, les conditions, les formules et le blocage des tests HTTP en cas d’erreur.
- [x] **06.7 · Migration des modèles de données** — Basculer le constructeur de schémas avec ses liaisons, définitions et règles. Vérifier le renommage, les références et la réconciliation avant application.
- [x] **06.8 · Valeurs JSON et formats clé-valeur** — Intégrer les données de test, y compris les chemins absents, puis les parties URL-encoded et multipart en préservant leur ordre et les noms répétés.
- [x] **06.9 · Édition textuelle et synchronisation** — Mutualiser le passage entre arbre et texte avec Monaco facultatif. Tester les conversions sans perte, les erreurs de saisie et le retour au dernier document valide.
- [x] **06.10 · Compatibilité et diffusion** — Vérifier les archives historiques, les quatre profils et les budgets de taille. Livrer les démonstrations locales et la documentation FR/EN avant le lot 07.
- [x] **07 · Intégration et démonstrations** — Relier les corps aux données de contexte et résultats des étapes précédentes, tester les branches d’échec et la reprise sans double envoi. Livrer un parcours métier local, la documentation FR/EN et les vérifications des profils.

### Décisions du lot 01

Sans `body`, GET conserve sa query string et POST son objet plat. Un POST avec `body.kind = "json"` exige `parameters: []`. Les valeurs de type `field` lisent uniquement le chemin déclaré via le lecteur de l’hôte. Une liste peut être transmise telle quelle dès ce lot. La transformation ligne par ligne relève du lot 04. Les secrets ne font pas partie des sources du corps.

### Décisions du lot 02

Au premier passage en **JSON visuel**, chaque paramètre devient une propriété de l’objet racine. Les deux modes gardent ensuite leurs brouillons séparés pendant l’édition. **Appliquer** enregistre uniquement le mode actif. Les erreurs de saisie restent locales et bloquent le test du connecteur concerné ainsi que l’enregistrement du document.

Les flèches changent l’ordre des lignes. **Déplacer vers…** permet de choisir un objet ou un tableau sans glisser-déposer. La duplication copie toute la branche. Les champs du formulaire conservent leur type au moment de la résolution. Un tableau lié est transmis en entier.

### Décisions du lot 03

**JSON libre** et **JSON visuel** partagent un seul corps typé. Une chaîne entière comme `"{{client.id}}"` désigne un champ du modèle. La valeur résolue conserve son type. Une chaîne littérale qui commence par `{{` se protège avec une barre oblique inverse, par exemple `"\\{{client.id}}"` dans le JSON. Les noms de propriétés restent littéraux. Aucune expression n’est exécutée.

Le texte est disponible dans tous les profils disposant des connecteurs. Le bouton **Monaco** apparaît quand l’hôte fournit son chargeur. Le chargement se fait à la demande. Les suggestions sont accessibles dans les deux éditeurs. Une erreur de syntaxe, une variable inconnue, une clé dupliquée ou réservée ou une perte de précision bloque le passage au visuel, le test et l’application. Le brouillon reste modifiable. Seul le modèle validé est exporté, la mise en forme du texte est régénérée au retour du visuel.

### Décisions du lot 04

**Transformer une liste** applique un modèle à chaque ligne dans son ordre actuel. `{{@}}` désigne la ligne entière et `{{@.produit.id}}` un champ relatif à la liste la plus proche. Les références globales restent accessibles. Les éditeurs partagent les directives `$map`, `$formula` et `$if` avec le contrat typé du runtime. En JSON libre, doubler le premier `$` pour transmettre une clé littérale réservée.

Les quatre opérations arithmétiques acceptent des nombres finis. Une condition compare deux valeurs et évalue uniquement la branche retenue. Sans alternative, elle omet une propriété ou un élément lorsque le test échoue. La racine et les opérandes obligatoires exigent une alternative. Une référence absente dans une comparaison vaut `null`. Les autres lectures manquantes et les divisions par zéro interrompent la requête avant transport.

### Décisions du lot 05

**Aperçu** résout la requête hors réseau avec les données de test ou les valeurs du formulaire. **Tester** envoie la requête une seule fois si les secrets sont disponibles. Les onglets **Requête**, **Corps** et **Réponse** réutilisent le même résultat. Changer de liaison ne déclenche aucun envoi. Les erreurs HTTP peuvent inclure du JSON pour le diagnostic. Seules les réponses réussies alimentent les suggestions de liaison.

Le rapport masque les en-têtes secrets, les valeurs de session connues et les propriétés sensibles courantes. Les données de test et les rapports restent temporaires. Le transport reçoit les valeurs réelles. Un POST de test peut modifier les données du serveur.

### Décisions du lot 06

**Autres formats** propose Texte et XML avec variables scalaires, ainsi que URL-encoded et Multipart avec des valeurs fixes ou liées. Les listes produisent des paramètres répétés dans leur ordre d’origine. Le navigateur définit le type multipart et sa frontière. Un en-tête manuel incompatible bloque la requête.

Les parties fichier désignent un chemin du modèle. Upload, Upload.Dragger et MediaUpload conservent le fichier local hors du JSON. L’aperçu affiche uniquement son nom, son type et sa taille. Le test utilise des fichiers temporaires distincts du formulaire. Après rechargement, il faut sélectionner les fichiers à nouveau. Les réponses restent au format JSON.

### Décisions du lot 07

- Les variables de corps `$context` et `$steps` restent distinctes des données du formulaire. L’éditeur utilise les prédécesseurs possibles du graphe. Le moteur vérifie les valeurs effectivement disponibles avant envoi.
- La sauvegarde conserve les résultats publiés avec succès pour la soumission courante. La restauration reconstruit les décisions sans rejouer les appels. Un envoi interrompu avant sauvegarde nécessite toujours une clé d’idempotence côté service.
- Le parcours local `?demo=approval&bundle=business` couvre commande, accord du responsable, confirmation et contrôle manuel en cas d’échec. Il est également disponible en Full.

## Réactions des composants · Édition visuelle et mutualisation

Objectif commun aux quinze lots — configurer les comportements locaux depuis les propriétés d’un champ, unifier les formats de configuration et réutiliser les outils métier sans les imposer aux profils légers. Les règles du projet restent distinctes des réactions portées par le schéma. Les nouveaux modules commencent derrière des interfaces internes. Décider d’une publication séparée après validation des usages et des poids.

- [x] **01 · Audit et contrat de compatibilité** — [Inventorier les formes historiques](reactions.md), aligner les types sur le runtime, isoler les brouillons, préserver les données hors périmètre et vérifier le trajet canevas → JSON → rendu Vue.
- [x] **02 · Moteur commun d’expressions typées** — Définir les constantes, références, opérateurs, conditions, calculs et diagnostics, avec limites d’évaluation. Tester la parité avec les règles et les corps POST par adaptateurs, sans conversion implicite des anciens documents.
- [x] **03 · Sélecteur commun de variables** — Exposer les sources autorisées par l’hôte, les propriétés du champ, chemins absolus et relatifs, alias et types. Distinguer une source disparue d’une valeur vide.
- [x] **04 · Constructeur visuel d’expressions** — Composer groupes ET/OU, conditions imbriquées et formules avec opérateurs compatibles, aperçu typé et erreurs localisées.
- [x] **05 · Adaptateur de réactions pour structure-editor** — Projeter dépendances, branches et actions, définir les capacités par nœud, conserver les identifiants de session et tester les déplacements interdits.
- [x] **06 · Éditeur graphique dans les propriétés** — Intégrer l’arbre et l’inspecteur au ReactionsSetter, proposer des modèles simples, la navigation clavier et une validation transactionnelle. Garder les nouvelles formes en brouillon jusqu’à disponibilité du runtime.
- [x] **07 · Réactions multiples et déclencheurs** — Gérer l’ordre, les événements explicites et par défaut, le ciblage, les conditions et les branches alternatives. Distinguer un effet absent d’une liste vide.
- [x] **08 · Exécution déclarative et import restreint** — Versionner et valider un contrat de données sans code libre. Tester la parité des branches, l’arrêt des observations et le refus des métadonnées exécutables. Séparer explicitement les documents exécutables de confiance.
- [x] **09 · Tableaux et agrégations** — Résoudre la ligne courante, les lignes imbriquées, les totaux et arrondis. Vérifier les associations après insertion, suppression, déplacement et duplication.
- [x] **10 · Connecteurs et sources distantes** — Lier requête, paramètres, corps et réponse. Tester chargement, temporisation, annulation et réponse obsolète. Exiger un déclenchement explicite pour les écritures métier.
- [x] **11 · Contexte et circuits de validation** — Exposer les seules données autorisées, décisions et résultats publiés par soumission. Vérifier l’absence de source, la reprise et la remise à zéro, sans confier les autorisations à l’interface.
- [x] **12 · Simulation et conflits** — Montrer lectures, branches et valeurs avant/après, détecter alias dupliqués, cycles et écritures concurrentes avec les règles. Rejouer hors réseau sur données de test.
- [x] **13 · Édition textuelle synchronisée** — Relier arbre, JSON et expressions avec Monaco facultatif et solution de repli. Conserver le dernier document valide et les blocs JavaScript opaques sans les exécuter à l’ouverture.
- [x] **14 · Archives, renommage et profils** — Documenter les ruptures de format et tester la version courante, les changements de chemin et le refus des réécritures ambiguës. Contrôler les imports, builds isolés et budgets Light, Standard, Business et Full.
- [x] **15 · Démonstrations et documentation** — Décliner la demande de déplacement, les listes dépendantes et les calculs par ligne dans le playground. Finaliser accessibilité, ergonomie, exemples d’intégration et guides français et anglais.

### Décisions du lot 15 des réactions

- [La demande de déplacement](../examples/designer-playground/src/service/travel-reactions.ts) s’ouvre avec `?demo=business&bundle=business` ou Full. Elle utilise une sauvegarde séparée. Le paramètre `&legacy=3` rouvre la version précédente. La règle gère la visibilité du contact, la réaction son caractère obligatoire à Madrid. Le GET local des bureaux attend une activation explicite. Les frais arrondis par ligne restent indépendants du devis.
- Le guide sélectionne les cinq champs à examiner. La barre d’ordre prend en charge les flèches, Début, Fin et le déplacement avec Alt. Le focus suit la réaction et sa position est annoncée. Le [rejeu](../design/formivue-setters/src/reaction-editor/replay.ts) traduit les adresses de présentation en chemins de données pour les champs hors tableau.
- [Tests du playground](../examples/designer-playground/src/__tests__/business-demo.spec.ts) pour l’éditeur, le scénario Madrid, le GET local, le déplacement et la suppression de lignes. Les guides VitePress [français](../manager/vue/docs/fr/guide/reactions.md) et [anglais](../manager/vue/docs/guide/reactions.md) fournissent les données de rejeu et les exemples d’intégration.

### Décisions du lot 14 des réactions

- Le [format des archives](../design/data-model/README.md#reaction-documents-in-archives) reste en version 1. Seul le document déclaratif version 1 avec `entries` est accepté, même en mode de confiance. Aucune conversion automatique des anciens brouillons ou scripts. Le texte JSON incomplet reste un brouillon.
- Le [moteur de renommage](../manager/json-schema/src/reaction-rename.ts) compare les adresses et les chemins avant et après modification dans les deux sens. Le canevas prépare toutes les réactions avant écriture. Les variantes rejouent les renommages et déplacements sur une copie de la base. Les collisions, captures et sorties de ligne déclenchent `ambiguous_reaction_path`. Une variante avec un script opaque renvoie `unresolved_ui_expression`.
- Les [tests de parcours](../examples/designer-playground/src/__tests__/reaction-rename.spec.ts) couvrent cibles, conditions, dépendances, actions, tableaux imbriqués, agrégats, refus atomique et réouverture des archives. Le [contrôle des imports](../scripts/profile-policy.mjs) réserve l’éditeur de réactions à Business et Full et Monaco à Full. Les quatre profils conservent les réactions déclaratives.

### Décisions du lot 13 des réactions

- [La synchronisation textuelle](../design/formivue-setters/src/reaction-editor/source.ts) s’appuie sur le parseur et le composant communs de `structure-editor`. Le panneau **JSON** édite le document versionné, une réaction seule ou l’expression sélectionnée. **Écrire en JSON** permet de partir d’un champ vide.
- [La séquence](../design/formivue-setters/src/reaction-editor.ts) vérifie toutes les entrées, les types, les sources autorisées, les cibles et les connecteurs avant de remplacer le brouillon. Une erreur de saisie conserve le texte et le dernier arbre valide. **Restaurer le dernier JSON valide** récupère le texte accepté avec sa mise en forme. Les modifications restent locales jusqu’à l’enregistrement.
- [Le constructeur d’expressions](../design/formivue-setters/src/expressions.ts) synchronise la condition ou la formule avec l’inspecteur. La navigation est suspendue pendant la correction d’un texte invalide. Monaco se charge sur demande si l’hôte le fournit. La zone de texte reste disponible sans extension ou en cas d’échec.
- Les blocs JavaScript `x-reactions` restent opaques et séparés du JSON déclaratif. [Tests des transactions et de Monaco](../design/formivue-setters/src/__tests__/reaction-source.spec.ts) et [test du designer au runtime](../examples/designer-playground/src/__tests__/reaction-compatibility.spec.ts) avec sérialisation, import restreint et rendu dans un conteneur.

### Décisions du lot 12 des réactions

- [Simulation hors réseau](../design/formivue-setters/src/reaction-editor/replay.ts) rejoue le brouillon et les réactions des autres champs. Dans [le simulateur](../examples/designer-playground/src/widgets/RulesWidget.ts), l’onglet **Réactions** peut reprendre les données initiales d’un scénario. Choisir le déclencheur et renseigner les valeurs, les propriétés initiales, les chemins publiés et les résultats de connecteurs déjà mappés. Chaque clic repart d’une copie des données de test.
- [Le moteur](../manager/json-schema/src/reaction-simulation.ts) partage le compilateur déclaratif, les chemins de lignes et les projections de colonnes avec le runtime. Les traces montrent les lectures effectuées, la branche choisie, les propriétés avant et après et les données manquantes. Les résultats simulés remplacent les transports, sans appel HTTP ni exécution de JavaScript importé.
- Le graphe analyse les deux branches et les [écritures déclarées par les règles actives](../examples/designer-playground/src/service/reaction-writers.ts). Les alertes signalent un risque, y compris si une branche est inactive. Le rejeu suit les lectures effectives et limite les cascades à 16 passages par réaction et 1 024 traces. Les règles restent exécutées dans le simulateur de règles.
- [Tests du moteur](../manager/json-schema/src/__tests__/reaction-simulation.spec.ts), [du brouillon](../design/formivue-setters/src/__tests__/reaction-sequence.spec.ts) et [du simulateur](../examples/designer-playground/src/__tests__/rules.spec.ts) pour les conflits, les alias, les cycles, les changements de branche, les lignes imbriquées et l’absence de réseau.

### Décisions du lot 11 des réactions

- [Le circuit](../manager/workflow/src/index.ts) expose une copie des décisions, des acteurs et des résultats publiés pour la soumission courante. Une reprise reconstruit ces données sans rejouer les appels. Une nouvelle soumission les remplace. Une étape automatique en échec ne conserve pas le résultat de son précédent succès.
- [Le playground](../examples/designer-playground/src/service/reaction-publication.ts) expose la langue, le nom et l’état du circuit, la personne à l’origine de la demande et l’étape en cours. Par étape, il autorise le statut, l’acteur d’une décision et le résultat scalaire d’un connecteur réussi. Les commentaires, en-têtes et réponses brutes restent hors du catalogue.
- [Le moteur](../manager/json-schema/src/reaction-context.ts) ne lit que les chemins publiés explicitement par l’hôte pour le formulaire. Les portées `context` et `steps` sont en lecture seule. La condition **Est vide** permet de prévoir une branche de repli. La disparition d’une entrée de connecteur bloque ou annule la requête.
- Les [tests du playground](../examples/designer-playground/src/__tests__/workflow-display.spec.ts) vérifient la décision et la remise à zéro après import restreint. Les [tests de reprise](../examples/designer-playground/src/__tests__/approval-demo.spec.ts) vérifient la séparation entre soumissions. Le contrôle des droits et la validation finale restent à la charge de l’application et du serveur.

### Décisions du lot 10 des réactions

- Dans [l’éditeur](../design/formivue-setters/src/reaction-editor.ts), **Source distante** propose les connecteurs qui alimentent la valeur ou les options du champ. La réaction référence leur identifiant. Les paramètres, les en-têtes, le corps et le mapping restent dans le connecteur. La condition pilote la requête indépendamment des actions locales.
- L’hôte fournit les sources autorisées à [createReactionSources](../manager/json-schema/src/reaction-sources.ts). Aucun appel à l’import ou à l’ouverture. Dans [l’aperçu](../examples/designer-playground/src/widgets/ConnectorActions.ts), cliquer sur **Exécuter** pour chaque POST ou GET manuel. Pour un GET automatique, cliquer sur **Activer le suivi**. La temporisation va de 0 à 60 000 ms, avec 300 ms proposés dans l’éditeur.
- Un changement des entrées, une condition devenue fausse, **Annuler** ou le démontage interrompent l’attente et les appels en cours. Les [tests du moteur](../manager/json-schema/src/__tests__/reaction-sources.spec.ts) et [du playground](../examples/designer-playground/src/__tests__/connectors.spec.ts) couvrent le chargement, les réponses tardives, les saisies manuelles et les corps imbriqués. Le contexte et les résultats d’étapes restent au lot 11.

### Décisions du lot 09 des réactions

- Le [catalogue](../design/formivue-setters/src/reaction-editor/templates.ts) propose les valeurs de la ligne, les lignes parentes et les colonnes. Les chemins de colonnes omettent les conteneurs de présentation. Dans une commande, `row` et `lines.*.amount` donnent le sous-total de ses articles. Le chemin `orders.*.lines.*.amount` avec `field` donne le total général. Le préfixe `^.` remonte d’une ligne dans une référence scalaire relative.
- Le modèle **Total de colonne arrondi** initialise une somme à deux décimales. Dans le constructeur, choisir somme, moyenne, minimum, maximum ou nombre de lignes. L’aperçu accepte une liste JSON. Un arrondi peut porter sur le résultat ou sur chaque ligne avant agrégation. Le [moteur](../manager/shared/src/expressions/evaluate.ts) réutilise le calcul décimal des pieds de tableau et limite les opérations.
- Les projections lisent les données, même sans champ monté. Seules les agrégations acceptent les marqueurs de colonne. Les écritures ciblent un champ concret. Les déclencheurs suivent le champ lors des déplacements.
- [Tests de lignes imbriquées](../manager/json-schema/src/__tests__/declarative.spec.ts) pour l’insertion, la duplication, le déplacement et la suppression. Le [test ArrayTable](../examples/designer-playground/src/__tests__/reaction-compatibility.spec.ts) couvre le modèle du designer, le JSON, l’import restreint et le rendu avec Materials.

### Décisions du lot 08 des réactions

- **Enregistrer les réactions** écrit dans `x-declarative-reactions` sur le champ du canevas. Le [contrat v1](../manager/json-schema/src/declarative.ts) contient `version: 1` et la liste ordonnée `entries`. Le JSON de l’éditeur correspond à cette propriété. Annuler laisse la version enregistrée intacte.
- Le [runtime](../manager/json-schema/src/declarative-runtime.ts) évalue les expressions typées sur les champs, la ligne courante, le porteur et les alias locaux. Il calcule la branche entière avant application. Une entrée manquante ou de type incompatible suspend l’écriture jusqu’au prochain déclenchement. La destruction du porteur libère les observations et les écritures en attente.
- Les [imports restreints](../design/formivue-transformer/src/document-trust.ts) contrôlent le contrat, y compris les branches inactives, dans les documents UI, les schémas et les canevas archivés. Le code libre `x-reactions` exige toujours une décision de confiance de l’hôte. Un document ne peut pas se déclarer fiable.
- [Tests du moteur](../manager/json-schema/src/__tests__/declarative.spec.ts), [import documentaire](../design/formivue-transformer/src/__tests__/document-trust.spec.ts), [archives](../design/data-model/src/__tests__/archive-trust.spec.ts) et [parcours canevas → JSON → SchemaField](../examples/designer-playground/src/__tests__/reaction-compatibility.spec.ts). Les agrégations et les lignes imbriquées restent au lot 09.

### Décisions du lot 07 des réactions

- [Éditeur de séquences](../design/formivue-setters/src/reaction-editor.ts) dans le dialogue visuel. Ajouter, dupliquer, monter, descendre ou supprimer une réaction conserve les brouillons des autres. Une liste vide efface les réactions visuelles du champ. La validation porte sur toute la liste et ramène à la première réaction à corriger.
- Les événements appartiennent au champ porteur. Sans cible externe, omettre `effects` observe les dépendances et `effects: []` désactive la réaction. Avec cible, ces deux formes déclenchent à l’initialisation et au changement de valeur. Une sélection non vide remplace les défauts. Le JSON préserve la distinction.
- Les cibles autorisées sont séparées des sources en lecture. Le champ porteur reste lisible par `self.value`. La cible détermine le type attendu pour la valeur et la valeur initiale. Un chemin ambigu ou disparu bloque la validation.
- [Planification](../design/formivue-setters/src/reaction-structure.ts) sur un instantané de données fourni par l’hôte. Après validation, conserver l’ordre des réactions concernées, résoudre les alias locaux et choisir la branche selon la condition. Les abonnements, écritures et exports restent au lot 08.

### Décisions du lot 06 des réactions

- Dans les profils Business et Full du playground, sélectionner un champ puis **Réactions → Éditeur visuel**. Le [dialogue optionnel](../design/formivue-setters/src/reaction-editor.ts) réunit l’arbre et son inspecteur, le sélecteur commun et le constructeur d’expressions. Les éditions par code sont accessibles séparément.
- [Modèles](../design/formivue-setters/src/reaction-editor/templates.ts) pour afficher un champ si une source est renseignée, le rendre obligatoire à partir de 100 ou calculer le double d’un nombre. Le modèle vide permet de repartir de zéro. Remplacer un brouillon non vide nécessite une confirmation.
- Chaque ouverture crée une transaction locale. La validation exige au moins une action et revérifie les types, les alias et les sources. **Annuler** ou fermer abandonne les changements. **Valider le brouillon** conserve le document en mémoire sur le nœud du designer, jusqu’à son remplacement ou au rechargement. Aucune écriture dans le schéma, aucun effet runtime avant le lot 08.
- [Tests du dialogue](../design/formivue-setters/src/__tests__/reaction-editor.spec.ts) et [accessibilité](../design/formivue-setters/src/__tests__/a11y.spec.ts). Les builds isolés Light et Standard excluent l’éditeur graphique. La minification des paquets Vue du designer permet de conserver les seuils de taille existants.

### Décisions du lot 05 des réactions

- [L’adaptateur](../design/formivue-setters/src/reaction-structure.ts) est disponible dans l’entrée optionnelle `@formivue-design/formivue-setters/reaction-structure`. La projection et la session partagent les mêmes capacités. Le document représente une seule réaction locale en brouillon. Son intégration dans le panneau relève du lot 06.
- [Le modèle](../design/formivue-setters/src/reaction-structure/model.ts) contient les dépendances nommées, la condition facultative, la liste ordonnée des actions « Alors » et la liste facultative « Sinon ». Les expressions du lot 04 sont des feuilles de l’arbre. Une action affecte une propriété scalaire de la cible. Les identifiants restent propres à la session.
- [La validation](../design/formivue-setters/src/reaction-structure/validation.ts) limite les lectures aux sources et propriétés fournies par l’hôte. L’alias et les expressions qui le consomment sont diagnostiqués séparément. Une incompatibilité de type reste modifiable dans le brouillon. Une structure interdite est refusée avant publication.
- [Tests de projection et de session](../design/formivue-setters/src/__tests__/reaction-structure.spec.ts) pour les commandes, les identifiants, les destinations interdites, la lecture seule, le changement de catalogue et le parcours clavier de l’arbre Vue. [Contrat et exemple](../design/formivue-setters/README.md#reaction-structure-adapter).

### Décisions du lot 04 des réactions

- [ExpressionBuilder](../design/formivue-setters/README.md#visual-expression-builder) édite le format JSON natif du moteur typé. La portée et le type attendu filtrent les choix. Les groupes ET/OU restent non vides et conservent leurs enfants lors d’un changement de groupe.
- [Le moteur commun](../manager/shared/src/expressions.ts) vérifie la structure avant affichage, les types de toutes les branches avant lecture et le résultat à l’évaluation. L’aperçu indique le type, la valeur ou le chemin de l’erreur. L’hôte fournit des valeurs de test ou un lecteur explicite.
- Le composant **Brouillon visuel** reste disponible pour les hôtes qui activent uniquement le constructeur. Le playground utilise désormais l’éditeur complet du lot 06. Le JSON est copiable et les valeurs de test restent locales. L’enregistrement des nouvelles réactions et leur exécution relèvent des lots suivants. Light et Standard ne chargent pas cette extension.
- [Tests du constructeur](../design/formivue-setters/src/__tests__/expressions.spec.ts) et [intégration au dialogue](../design/formivue-setters/src/__tests__/reactions.spec.ts) avec alias, groupes imbriqués, valeurs absentes, branche ignorée, dépassement de profondeur et séparation du code de confiance.

### Décisions du lot 03 des réactions

- L’homogénéité des éditeurs et des formats prime désormais sur la rétrocompatibilité. Le lot 01 décrit l’existant. Les lots suivants peuvent rompre un ancien contrat et doivent documenter la rupture. Les autorisations et le contrôle des imports restent obligatoires.
- [Catalogue et sélecteur](../design/structure-editor/README.md#variable-picker) partagent une référence par portée et chemin. Les hôtes filtrent les sources, fournissent leur type et assurent la conversion vers leur moteur. Le sélecteur ne reçoit aucune valeur de formulaire ni aucun secret.
- Le sélecteur remplace les contrôles de chemins des dépendances de réactions, des champs et colonnes des règles, des paramètres, cibles et corps JSON visuels des connecteurs. Les chemins relatifs entre groupes d’une ligne conservent les segments intermédiaires. Le champ libre reste utile lorsque la structure de ligne est inconnue.
- [Tests du catalogue et du clavier](../design/structure-editor/src/__tests__/variables.spec.ts), [chemins en ligne](../design/formivue-setters/src/__tests__/reactions.spec.ts), [portées de règles](../design/rule-builder/src/__tests__/builder.spec.ts) et [sources du circuit](../design/connector-builder/src/__tests__/bodyEditor.spec.ts).

### Décisions du lot 02 des réactions

- [Le moteur typé](../manager/shared/README.md#typed-expressions) est une entrée séparée de `@formivue/shared`, sans dépendance d’exécution. Le catalogue de l’hôte indique les types et les références autorisées. Le lecteur fournit les valeurs à chaque évaluation. L’inspection couvre toutes les branches, l’exécution suit le court-circuit.
- [Les adaptateurs](../manager/shared/src/expressions/decode.ts) acceptent le sous-ensemble scalaire des conditions, formules et expressions POST. Ils conservent les conventions d’erreur propres à chaque domaine. Les documents existants restent inchangés. Les règles utilisent le calcul numérique commun hors arrondi décimal.
- [Tests du moteur](../manager/shared/src/__tests__/expressions.spec.ts) et [parité avec les moteurs historiques](../examples/designer-playground/src/__tests__/expression-parity.spec.ts). Les agrégations et les portées de listes complètes relèvent du lot 09. Les objets, transformations de listes et omissions restent à la charge des connecteurs.

## Multilingue limité aux documents JSON

Le langage de conception et les panneaux du designer restent inchangés. Le
projet garde ses trois documents. Seuls `data.schema.json` et `ui.json`
portent les traductions. Aucun traitement de `data.json`, des règles, des
réactions, des connecteurs, du workflow ou des scénarios. Aucun catalogue
externe, sélecteur de langue ou nouveau package.

| Lot | État       | Périmètre et critère de sortie                                                                                                                                                                                           |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 01  | Implémenté | Contrat `x-i18n`, configuration `ui.i18n`, validation avec pointeurs JSON et moteur de résolution indépendant de Vue. Tester les langues régionales, les priorités, les entrées interdites et l’absence de mutation.     |
| 02  | Implémenté | Projeter les titres et descriptions du modèle, les libellés de `oneOf` avec `const`, les objets, tableaux, `$defs` et références locales ou enregistrées. Conserver les contraintes et les valeurs brutes.               |
| 03  | Implémenté | Projeter les textes de `field` et `props`, options arborescentes et colonnes. Fusionner les annotations UI et modèle propriété par propriété. Vérifier les liaisons et les composants imbriqués.                         |
| 04  | Implémenté | Brancher la locale de l’hôte dans la compilation et le rendu. Préserver les annotations au fil des transformations, renommages, variantes et exports. Deux formulaires doivent pouvoir utiliser des langues différentes. |
| 05  | Implémenté | Vérifier les archives, les projets monolingues, les quatre profils et leurs budgets. Livrer des exemples JSON et les guides français et anglais.                                                                         |

### Décisions du lot 01

- [Moteur et types publics](../manager/json-schema/src/document-i18n.ts) dans
  `@formivue/json-schema`. [Contrat UI](../design/formivue-transformer/src/document-i18n.ts)
  dans le transformateur. Les documents sans ces extensions restent valides.
- `ui.i18n` est facultatif. Lorsqu’il existe, `locales` énumère les langues
  actives et inclut `defaultLocale` et le repli facultatif `fallbackLocale`.
  Un schéma partagé peut conserver des traductions supplémentaires.
- `x-i18n` associe une balise de langue à des textes littéraux. Le modèle
  accepte `title` et `description`. Un nœud UI accepte ces deux clés dans
  `field` et dans `props`, ainsi que `placeholder`, `label`, `tooltip`, `help`
  et `text` dans `props`. Chaque option peut traduire son `label` et chaque
  colonne son `title` sur l’objet concerné.
- Résoudre d’abord la locale demandée, ou celle par défaut, puis ses parents,
  le repli et ses parents, enfin le texte source. À locale égale, consulter
  la UI avant le modèle. Une chaîne vide explicite reste vide.
- Le lot 01 valide les annotations sans changer la langue du rendu existant.
  [Tests du moteur](../manager/json-schema/src/__tests__/document-i18n.spec.ts)
  et [tests des deux documents](../design/formivue-transformer/src/__tests__/document-i18n.spec.ts).

### Décisions du lot 02

- [La compilation](../design/formivue-transformer/src/documents.ts) accepte
  `{ locale: 'en-GB' }` dans `compileFormDocuments` et `createFormDocument`.
  Sans option, elle utilise `ui.i18n.defaultLocale` si elle existe. Le choix
  de la langue dans l’application hôte et sa mise à jour restent au lot 04.
- Le [résolveur de schémas](../design/formivue-transformer/src/document-schema.ts)
  conserve les traductions des références locales ou enregistrées et des
  branches `allOf`. Il choisit le titre et la description séparément. Pour
  une même langue, la propriété locale prime sur la définition référencée.
  Une traduction exacte héritée prime sur un repli local.
- Les libellés de choix utilisent le `title` des branches `oneOf` avec
  `const`, y compris dans `items`. Un `enum` seul reste une liste de valeurs
  brutes. En présence des deux formes, les libellés suivent les valeurs
  typées dans l’ordre de `enum`. Les options explicites de la UI restent
  prioritaires. Leurs propres traductions relèvent du lot 03.
- [Tests de projection](../design/formivue-transformer/src/__tests__/document-i18n.spec.ts)
  et [test du rendu après transport JSON](../examples/designer-playground/src/__tests__/schema-constraints.spec.ts).
  Les exports conservent les textes source, les références et les valeurs métier.

### Décisions du lot 03

- La [projection UI](../design/formivue-transformer/src/document-i18n.ts)
  résout séparément chaque texte de `field` et de `props`. Pour chaque langue,
  une traduction UI prime sur celle du modèle. Une chaîne vide peut masquer
  un texte hérité. Les propriétés liées aux données ou réservées par le
  contrat du composant restent sous le contrôle de ce contrat.
- Les options de `options` et `props.options`, les colonnes de `props.columns`
  et leurs `children` conservent leurs clés, valeurs et ordre. Une entrée
  annotée ou sans libellé peut hériter du titre du modèle par valeur typée
  de `const` ou par chemin de colonne dans `rows`. Un libellé explicite
  sans annotation reste inchangé.
- Les [tests du transformateur](../design/formivue-transformer/src/__tests__/document-i18n.spec.ts)
  et le [rendu après transport JSON](../examples/designer-playground/src/__tests__/schema-constraints.spec.ts)
  vérifient la projection et la conservation des documents source. Le designer
  graphique ne change pas.

### Décisions du lot 04

- Chaque [session](../design/formivue-transformer/src/documents.ts) expose
  `locale` et `setLocale(locale?)`. Sans argument, elle reprend la langue
  par défaut du document ou ses textes source. La projection est recalculée
  avant de modifier les champs montés. Les valeurs, conflits et révisions
  restent propres à la session.
- [L’aperçu Vue](../design/data-model/src/document-preview.ts) accepte une
  chaîne ou une référence réactive fournie par l’hôte. Aucun sélecteur
  supplémentaire dans le designer. Les exports conservent les documents
  source et toutes les langues, sans enregistrer le choix de l’hôte.
- Le passage par un schéma de canevas transporte les langues dans `form.i18n`.
  La séparation répartit `title` et `description` dans le modèle, `field` et
  `props` dans la UI. La réconciliation retrouve les annotations absentes par
  identifiant du nœud, valeur typée de l’option ou clé de colonne.
- [Tests de transformation et de variantes](../design/formivue-transformer/src/__tests__/document-i18n.spec.ts),
  [aperçu réactif](../design/data-model/src/__tests__/document-preview.spec.ts)
  et [rendu des champs montés](../examples/designer-playground/src/__tests__/schema-constraints.spec.ts).

### Vérifications du lot 05

- [Exemple de déplacement](../examples/multilingual) partagé par les guides
  [français](../manager/vue/docs/fr/guide/document-languages.md) et
  [anglais](../manager/vue/docs/guide/document-languages.md). VitePress
  affiche directement les trois fichiers JSON et le composant Vue de l’hôte.
- [Tests des archives et des profils](../examples/designer-playground/src/__tests__/document-languages.spec.ts).
  L’aller-retour en version 1 conserve le modèle de base, la variante
  renommée, les brouillons, les documents appliqués et la synchronisation
  en attente. Un projet monolingue ne reçoit aucune clé de traduction.
  Une erreur de traduction indique sa position dans l’archive.
- Le même exemple est rendu dans les quatre profils. Les tests vérifient
  la description régionale, les langues de repli, les valeurs soumises et
  la fidélité des exports. Reproduire les mesures avec `pnpm build:profiles`
  puis `pnpm size:profiles`. Les plafonds proviennent des budgets existants.

| Profil   | Total gzip en octets | Plafond en octets | Paquets |
| -------- | -------------------: | ----------------: | ------: |
| Light    |              774 847 |           816 348 |      35 |
| Standard |              880 668 |           932 131 |      36 |
| Business |            1 308 311 |         1 351 139 |      70 |
| Full     |            2 527 773 |         2 544 846 |     109 |

## Édition graphique des traductions du formulaire

Cette série prolonge les cinq lots JSON. Elle ouvre la saisie dans les deux
éditeurs en conservant la langue du designer et les seuls supports existants,
`data.schema.json` et `ui.json`. La prévisualisation reste pilotée par
`ui.i18n`. Le choix de sa langue ne modifie aucun texte source.

| Lot | État       | Périmètre et critère de sortie                                                                                                                                                                                                            |
| --- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | Implémenté | [Audit des propriétés](./edition-traductions.md) et [contrat TypeScript partagé](../design/formivue-transformer/src/document-translation-editor.ts). Tester les cibles, les protections et les trois états locaux jusqu’à la compilation. |
| 02  | Implémenté | Configurer graphiquement les langues de `ui.i18n`, leur ordre, les variantes régionales, la langue par défaut et le repli. Désactiver puis réactiver une langue sans perdre ses textes.                                                   |
| 03  | Implémenté | Créer la sous-librairie Vue `@formivue-design/i18n-editor`, chargée à la demande. Éditer une propriété dans plusieurs langues avec navigation clavier, validation, application ou annulation du brouillon.                                |
| 04  | Implémenté | Ajouter un bouton par propriété éligible et une section Traductions au panneau de propriétés. Conserver le panneau monolingue et expliquer les propriétés protégées.                                                                      |
| 05  | Implémenté | Intégrer la saisie rapide et un onglet Traductions aux réglages du modèle de données. Repérer et filtrer les champs incomplets dans l’arbre, y compris les objets et tableaux.                                                            |
| 06  | Implémenté | Afficher la provenance de chaque texte effectif, modèle, UI, référence, composition `allOf`, langue de repli ou source. Naviguer vers la définition et tester Hériter, Personnaliser et Masquer sans modifier une ressource externe.      |
| 07  | Implémenté | Éditer les libellés des branches `oneOf` avec `const` et des options imbriquées dans une matrice par langue. Préserver les valeurs et leur association lors des déplacements et suppressions.                                             |
| 08  | Implémenté | Intégrer les colonnes, leurs groupes et les composants avancés compatibles. Vérifier les titres de colonnes liés au modèle et les emplacements réservés par les extensions.                                                               |
| 09  | Implémenté | Synchroniser arbre, JSON et aperçu en une transaction annulable. Préserver les suppressions explicites lors des exports de variantes et signaler les conflits avec un brouillon non appliqué.                                             |
| 10  | Implémenté | Créer le gestionnaire global avec navigation vers la propriété et filtres par langue, origine et état. Distinguer couverture explicite, textes hérités, replis, masquages et absences.                                                    |
| 11  | Implémenté | Ajouter édition en masse et échange CSV. Prévisualiser les changements, signaler doublons et cibles disparues, puis appliquer le lot validé en une seule opération.                                                                       |
| 12  | Implémenté | Livrer la démonstration métier et les guides français et anglais. Vérifier le clavier, les lecteurs d’écran, les archives, les projets monolingues et les budgets des quatre profils.                                                     |

### Lot 02 · Langues du formulaire

- Le [réglage Langues](../design/vue-settings-form/src/components/FormLanguages.ts)
  est disponible dans la rubrique Général du formulaire pour tous les profils
  de propriétés. Le brouillon local est initialisé à chaque ouverture et
  validé par `readDocumentI18n` avant une écriture unique dans `form.i18n`.
  La transformation habituelle l’exporte dans `ui.i18n`.
- Une configuration active garde au moins une langue. Le réordonnancement
  ne change pas la langue par défaut. Si celle-ci est désactivée, la première
  langue restante prend sa place. La suppression du repli explicite rétablit
  le repli sur la langue par défaut. Les annotations `x-i18n` restent intactes.
- [Test du panneau jusqu’à la prévisualisation](../examples/designer-playground/src/__tests__/advanced-settings.spec.ts)
  et [contrôle d’accessibilité de la boîte de dialogue](../design/vue-settings-form/src/__tests__/a11y.spec.ts).
  L’aperçu d’un document déjà appliqué conserve son cycle de publication.

### Lot 03 · Saisie rapide et brouillons

- [Sous-librairie Vue](../design/i18n-editor/README.md) et
  [éditeur rapide](../design/i18n-editor/src/index.ts). Le bouton indique le
  nombre de traductions explicites non vides. La boîte de dialogue est chargée
  à la première ouverture. La langue des commandes est indépendante des langues
  du formulaire. Les intégrations aux deux panneaux suivent aux lots 04 et 05.
- Une ouverture crée un [brouillon local](../design/i18n-editor/src/draft.ts)
  par propriété. Chaque langue active garde son texte pendant les changements
  de mode. Réinitialiser restaure les valeurs initiales. Annuler ou Échap
  abandonne le brouillon. Une validation émet le nouveau propriétaire une fois.
- Entrée et Maj+Entrée parcourent les champs simples en sautant les textes
  masqués. Ctrl+Entrée ou Cmd+Entrée applique les modifications valides.
  Un remplacement du propriétaire ou une modification concurrente du texte
  bloque l’écriture et laisse la saisie visible. La réconciliation entre
  documents et l’historique restent au lot 09.
- [Tests du package compilé](../design/i18n-editor/src/__tests__/editor.spec.ts)
  sur les quatre propriétaires, les changements de mode, la conservation
  des autres traductions, le clavier, la validation et l’accessibilité.

### Lot 04 · Traductions dans le panneau de propriétés

- Le [panneau](../design/vue-settings-form/src/translations.ts) charge
  l’éditeur rapide pour les propriétés textuelles visibles d’un formulaire
  configuré avec au moins deux langues. Le bouton de chaque réglage et la
  rubrique repliable Traductions ouvrent le même éditeur. Le compteur indique
  les traductions locales non vides parmi les langues actives.
- Les titres et descriptions du champ ciblent `field`, les textes propres
  au composant ciblent `props`. Le [transformateur](../design/formivue-transformer/src/document-migration.ts)
  sépare puis réunit les annotations du canevas sans recopier une traduction
  du modèle dans la vue. L’application utilise une seule mutation du nœud.
- Les propriétés réservées par le registre, les expressions et les textes
  pilotés par des réactions déclaratives sont en lecture seule. La rubrique
  indique le motif. Les listes et colonnes restent prévues aux lots 07 et 08.
- [Tests du playground](../examples/designer-playground/src/__tests__/advanced-settings.spec.ts)
  sur les deux accès, les propriétés protégées, le passage à une langue,
  l’héritage après suppression, la sérialisation et l’aperçu.

### Lot 05 · Traductions dans le modèle de données

- Le [panneau du modèle](../design/data-model/src/ui/DataModelWidget.ts)
  et l’éditeur de documents lisent les langues du brouillon UI actif.
  À partir de deux langues, les boutons de l’onglet Général et l’onglet
  Traductions ouvrent la même [saisie rapide](../design/data-schema-editor/src/translations.ts).
  L’application actualise uniquement `x-i18n` sur le schéma ciblé.
- Dans le [constructeur](../design/data-schema-editor/src/builder.ts), le
  compteur indique les langues dont chaque texte présent (titre, description)
  est traduit localement ou masqué. Le filtre des traductions manquantes
  se combine avec la recherche, conserve les ancêtres et déplie les résultats.
- [Tests de l’éditeur](../design/data-schema-editor/src/__tests__/translations.spec.ts)
  sur les chemins échappés, objets et tableaux, les langues inactives,
  le retour au monolingue et les deux accès. Le [test du projet](../design/data-model/src/__tests__/document-project.spec.ts)
  vérifie la synchronisation avec le brouillon JSON.

### Lot 06 · Provenance et héritage

- Le [résolveur de langues](../manager/json-schema/src/document-i18n.ts)
  renvoie la langue et la couche qui fournissent le texte. Le
  [transformateur](../design/formivue-transformer/src/document-translation-editor.ts)
  suit la liaison et les mêmes références et compositions que la compilation.
  La provenance reste une information d’affichage, absente des documents.
- La [saisie rapide](../design/i18n-editor/src/dialog.ts) recalcule le texte
  de chaque langue à partir du brouillon entier. Les réglages du modèle et
  de la vue permettent d’ouvrir une définition locale. Les ressources externes
  enregistrées sont consultées en lecture seule, sans requête réseau.
- [Tests de résolution](../design/formivue-transformer/src/__tests__/document-translation-editor.spec.ts)
  par comparaison avec la compilation, y compris les langues parentes,
  le repli, les références de lignes et `allOf`. Les
  [tests du modèle](../design/data-schema-editor/src/__tests__/translations.spec.ts)
  couvrent la navigation aller-retour et le masquage d’un texte externe.

### Lot 07 · Matrice des choix et options

- La [matrice multilingue](../design/i18n-editor/src/matrix.ts) présente les
  langues actives en colonnes, avec un brouillon par propriétaire et un seul
  événement d’application. Le chemin des parents et la valeur JSON permettent
  de distinguer des libellés identiques. Une modification concurrente de la
  liste ou de la configuration des langues bloque l’application.
- Le modèle expose les titres des branches `oneOf` avec `const` dans Validation
  et Traductions. Une branche référencée reçoit sa propre surcharge.
  Le [transformateur](../design/formivue-transformer/src/document-translation-editor.ts)
  retrouve la branche d’une option par sa valeur typée et respecte le libellé
  UI explicite après suppression de la dernière traduction.
- La rubrique Traductions couvre les options du champ et du composant. Dans
  [DataSourceSetter](../design/formivue-setters/src/components/DataSourceSetter),
  les annotations suivent chaque nœud du brouillon et la clé `x-i18n`
  est réservée. Annuler la configuration abandonne aussi la traduction.
- [Tests de la matrice](../design/i18n-editor/src/__tests__/matrix.spec.ts),
  du [tri et des suppressions](../design/formivue-setters/src/__tests__/datasource.spec.ts)
  et du [passage du canevas aux documents](../examples/designer-playground/src/__tests__/advanced-settings.spec.ts).

### Lot 08 · Colonnes, groupes et composants avancés

- Les [propriétés](../design/vue-settings-form/src/translations.ts) proposent
  la matrice depuis le réglage des colonnes et la rubrique Traductions.
  Les groupes et feuilles portent chacun leur `x-i18n`. Les axes `id/label`,
  compteurs de colonnes et données de lignes sont exclus. Les collections
  réservées par le registre ou pilotées par une réaction sont protégées.
- Le [compilateur](../design/formivue-transformer/src/documents.ts) expose
  les chemins de lignes et les alias résolus à l’éditeur. Seules les feuilles
  héritent du modèle. La suppression de la dernière annotation rétablit
  le titre UI explicite. Les renommages conservent les groupes et leurs textes.
- [DataTable et TableTransfer](../design/shadcn-advanced-runtime/src/column-headers.ts)
  rendent des en-têtes multiniveaux avec des portées et des cellules fusionnées.
  ArrayTable.Column garde son réglage individuel `props.title`.
- Tests de [saisie et aperçu](../examples/designer-playground/src/__tests__/advanced-settings.spec.ts),
  de [liaison et renommage](../examples/designer-playground/src/__tests__/documents.spec.ts)
  et de [rendu](../design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts).

### Lot 09 · Synchronisation et historique des traductions

- La [session du projet](../design/data-model/src/document-project.ts) relie le
  canevas aux fichiers et à l’aperçu. Chaque application de traductions crée
  une étape dans [l’historique](../design/core/src/models/History.ts).
  Les sauts vérifient toutes les étapes traversées avant de restaurer la cible.
- La [projection](../design/data-model/src/document-translations.ts) associe
  les composants par identifiant et les champs par liaison. Elle répercute
  les suppressions dans la UI commune sans remplacer les liaisons des variantes.
  Les traductions du modèle restent propres à la variante active.
- Un brouillon concurrent ou une réconciliation en cours bloque la publication.
  Les modifications structurelles suivent le parcours de génération existant.
- [Tests de synchronisation](../design/data-model/src/__tests__/translation-sync.spec.ts)
  et [test du panneau de propriétés](../examples/designer-playground/src/__tests__/advanced-settings.spec.ts)
  avec saisie conservée après un conflit et nouvelle tentative.

### Lot 10 · Gestionnaire global des traductions

- Le [rapport de traduction](../design/formivue-transformer/src/document-translation-report.ts)
  parcourt les propriétaires du modèle et de la UI de la variante sélectionnée.
  Il réutilise la résolution de l’éditeur pour les références, les compositions,
  les choix, les groupes et les colonnes liés aux données. Chaque langue a
  cinq compteurs exclusifs. Traductions explicites et masquages locaux
  composent la couverture.
- Le [gestionnaire](../design/data-model/src/ui/TranslationManager.ts)
  associe cartes par langue, recherche, filtres d’origine et d’état, pagination
  et accès à la définition locale. Le calcul se lance à l’ouverture.
- Dans le [playground](../examples/designer-playground/src/app.ts), le globe
  ouvre le gestionnaire. Un résultat ouvre la saisie de la langue choisie
  dans les propriétés, la matrice ou le modèle. Un brouillon actif redirige
  les résultats UI vers la source JSON pour éviter les écritures concurrentes.
- Tests du [rapport](../design/formivue-transformer/src/__tests__/translation-report.spec.ts)
  et des [parcours de navigation](../examples/designer-playground/src/__tests__/translation-manager.spec.ts).

### Lot 11 · Édition en masse et échange CSV

- Dans le [gestionnaire](../design/data-model/src/ui/translation-batch.ts),
  la saisie et l’export portent sur tous les résultats filtrés. Les actions
  groupées permettent de remplir les lignes, copier les sources, rétablir
  l’héritage ou masquer les textes. L’import prévisualise le fichier complet.
- Le [format CSV](../design/data-model/src/translation-csv.ts) accepte
  les virgules et points-virgules, les guillemets et les textes multilignes.
  L’export UTF-8 protège les débuts de cellules interprétables par un tableur.
- La [préparation du lot](../design/data-model/src/translation-batch.ts)
  confronte chaque ligne à l’inventaire courant, signale les doublons, cibles
  disparues, valeurs périmées et propriétés protégées. Elle recalcule les
  effets indirects sur les textes hérités et de repli.
- La [session](../design/data-model/src/document-project.ts) vérifie la variante,
  le canevas et les brouillons avant validation et publication. Une transaction
  met à jour les documents et l’aperçu avec une seule étape d’historique.
- [Tests du moteur et du CSV](../design/data-model/src/__tests__/translation-batch.spec.ts)
  et [parcours du playground](../examples/designer-playground/src/__tests__/translation-manager.spec.ts).

### Lot 12 · Atelier métier et vérifications

- Le [guide de la demande de déplacement](../examples/designer-playground/src/widgets/BusinessDemoGuide.ts)
  ouvre un projet local séparé avec `?demo=business&bundle=business&translations=1`.
  Quatre raccourcis illustrent l’héritage, le repli, le masquage et le traitement en masse.
- Les guides [français](../manager/vue/docs/fr/guide/document-languages.md#atelier-de-traduction)
  et [anglais](../manager/vue/docs/guide/document-languages.md#translation-workshop)
  décrivent la manipulation et la recette manuelle avec NVDA ou VoiceOver.
- [Accessibilité](../examples/designer-playground/src/__tests__/a11y.spec.ts) — axe-core,
  focus de la recherche, des titres d’étape et du bouton de retour, fermeture avec Échap.
  La restitution vocale sur un poste équipé reste à vérifier manuellement.
- [Atelier et projets monolingues](../examples/designer-playground/src/__tests__/translation-manager.spec.ts) —
  validation au clavier, conservation de `rail`, annulation et absence de modification
  en consultant un formulaire avec une langue ou sans configuration.
- [Archives de variantes](../design/data-model/src/__tests__/translation-batch.spec.ts) —
  réouverture après édition groupée, conservation des langues inactives,
  réimport CSV sans changement et contrôle de la base.
  [Rendu des documents archivés](../examples/designer-playground/src/__tests__/document-languages.spec.ts)
  dans les quatre profils.

Mesures de `pnpm build:profiles` et `pnpm size:profiles`, en octets gzip.
Les plafonds proviennent de [la référence existante](../scripts/size-baseline.json)
avec la tolérance de 5 % du contrôle de taille. Les limites de dépendances,
de chargement initial, de taille brute et du plus gros fichier JavaScript sont respectées.

| Profil   | Total gzip | Plafond gzip | Packages |
| -------- | ---------: | -----------: | -------: |
| Light    |    638 279 |      816 348 |       35 |
| Standard |    714 975 |      932 131 |       36 |
| Business |  1 001 951 |    1 351 139 |       70 |
| Full     |  1 968 203 |    2 544 846 |      109 |

## Actions déclaratives et boutons du formulaire

**Lots 01 à 04 réalisés.** Consulter [l’audit et les décisions d’architecture](./actions.md)
et [le contrat v1 avec un exemple complet](../manager/actions/README.md).
Le [moteur du lot 02](./actions.md#lot-02--exécution-par-session) exécute les commandes enregistrées par l’hôte.
Le [lot 03](./actions.md#lot-03--formulaire-et-champs) relie le moteur aux formulaires et aux champs.
Le [lot 04](./actions.md#lot-04--boutons-de-la-palette) ajoute Button, Submit et Reset aux quatre profils.
Le [lot 05](./actions.md#lot-05--groupes-de-commandes) ajoute ButtonGroup, DropdownButton et ActionBar à partir du profil Standard.
Le [lot 06](./actions.md#lot-06--éditeur-simple) ajoute la rubrique Actions dans les propriétés des boutons.
Le [lot 07](./actions.md#lot-07--éditeur-avancé) intègre les séquences et branches imbriquées avec `structure-editor`. Le [lot 08](./actions.md#lot-08--expressions-et-paramètres) permet de composer des expressions typées et de réutiliser les résultats des étapes précédentes. Le [lot 09](./actions.md#lot-09--connecteurs-et-concurrence) intègre les connecteurs, les politiques de concurrence et l’annulation des appels. Le [lot 10](./actions.md#lot-10--réactions-manuelles-et-règles-métier) ajoute les réactions nommées et sépare l’évaluation de l’application des règles. Le [lot 11](./actions.md#lot-11--circuits-de-validation-et-navigation) sépare les décisions du circuit et la navigation entre pages du formulaire. Le [lot 12](./actions.md#lot-12--événements-personnalisés-et-extensions-hôtes) permet de notifier l’application et d’attendre une fonction autorisée. Le [lot 13](./actions.md#lot-13--confirmations-notifications-erreurs-et-états) ajoute les confirmations, les notifications et le suivi de l’exécution. Le [lot 14](./actions.md#lot-14--actions-globales-et-gestionnaire-centralisé) permet de réutiliser une séquence et de retrouver ses appels directs et indirects. Le [lot 15](./actions.md#lot-15--json-synchronisé-et-renommage) synchronise l’arbre et le JSON, propose Monaco à la demande et protège les références lors des renommages et des imports. Le [lot 16](./actions.md#lot-16--simulation-et-rejeu) permet de simuler les actions hors réseau et d’inspecter les traces, les effets et les diagnostics. Le [lot 17](./actions.md#lot-17--sécurité-import-restreint-et-accessibilité) protège les actions des projets importés et vérifie l’accessibilité et les budgets des quatre profils. Le [lot 18](./actions.md#lot-18--demande-de-déplacement) clôt les 18 lots avec la demande de déplacement et les guides en français et en anglais.
Le premier parcours métier part d’un clic sur « Soumettre ma demande ».
Il valide les données, consulte le budget, demande confirmation, soumet le
dossier au circuit puis informe l’application. Chaque lot conserve la lecture
des documents sans actions et ajoute ses tests au fur et à mesure.

| Lot | Périmètre                                                  | Critère de sortie                                                                                                            |
| --- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 01  | Audit, architecture et contrat JSON `x-actions`            | Valider une définition versionnée, la projeter et la sérialiser sans déclencher d’action.                                    |
| 02  | Moteur headless, registre extensible et contexte           | Isoler deux sessions, ordonner les étapes et signaler une capacité absente avant tout effet.                                 |
| 03  | Formulaire et champs                                       | Valider, soumettre, réinitialiser, modifier et cibler un champ. Une erreur bloque l’envoi.                                   |
| 04  | Button, Submit et Reset                                    | Insérer depuis la palette, régler style, icône et libellé multilingue. Assurer une seule exécution au clavier comme au clic. |
| 05  | ButtonGroup, DropdownButton et ActionBar                   | Regrouper les commandes et conserver la cible de chaque entrée après réordonnancement.                                       |
| 06  | Éditeur simple dans les propriétés                         | Choisir le déclencheur, une action et sa cible avec une phrase récapitulative.                                               |
| 07  | Éditeur avancé avec `structure-editor`                     | Éditer des séquences et branches imbriquées avec identifiants stables et validation du brouillon.                            |
| 08  | Expressions typées et paramètres dynamiques                | Sélectionner des variables, lire les résultats antérieurs et refuser les références hors portée.                             |
| 09  | Connecteurs et concurrence                                 | Attendre, annuler ou relancer une requête. Écarter une réponse périmée après édition ou suppression de ligne.                |
| 10  | Réactions manuelles et règles métier                       | Cibler une réaction par identifiant et distinguer l’évaluation de l’application des règles.                                  |
| 11  | Circuits de validation et navigation                       | Soumettre et décider sur une étape autorisée. Distinguer ces décisions de la navigation du formulaire.                       |
| 12  | Événements personnalisés et extensions hôtes               | Distinguer notification et appel attendu. Limiter les handlers aux capacités enregistrées par l’hôte.                        |
| 13  | Confirmations, notifications, erreurs et états             | Rendre visibles l’attente, le refus, l’échec et la reprise sans double déclenchement.                                        |
| 14  | Actions globales et gestionnaire centralisé                | Réutiliser une séquence, trouver ses usages et empêcher les cycles d’appels.                                                 |
| 15  | JSON synchronisé, Monaco facultatif, archives et renommage | Conserver le dernier document valide, migrer les références non ambiguës et tester les allers-retours.                       |
| 16  | Simulation, traces, diagnostics et rejeu                   | Rejouer hors réseau, inspecter les effets et masquer les données sensibles.                                                  |
| 17  | Sécurité, import restreint, accessibilité et budgets       | Vérifier les refus par défaut, le clavier, les lecteurs d’écran et les quatre profils isolés.                                |
| 18  | Démonstration métier et documentation FR/EN                | Publier un exemple de demande de déplacement avec succès, refus et correction, du designer à l’hôte.                         |

## Unification de l’édition des actions dans les propriétés

Cette suite prolonge les lots 01 à 18. Le [plan détaillé](./actions.md#édition-unifiée-dans-les-propriétés) conserve le contrat `x-actions` et les extensions facultatives.

| Lot | Objectif                    | Critère de sortie                                                                                     |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------- |
| 19  | Lecture commune des actions | Afficher les déclencheurs, les étapes ordonnées et les branches dans le panneau, même sans extension. |
| 20  | Catalogue unique            | Proposer les commandes par catégorie avec recherche et motifs d’indisponibilité.                      |
| 21  | Séquence éditable           | Ajouter, modifier, déplacer, dupliquer et supprimer des étapes dans un seul brouillon.                |
| 22  | Paramètres contextuels      | Partager les inspecteurs, les cibles et les expressions entre panneau et éditeur visuel.              |
| 23  | Branches et réutilisation   | Éditer les branches imbriquées et naviguer vers les actions globales.                                 |
| 24  | Vues synchronisées          | Conserver le brouillon, l’événement et la sélection entre propriétés, arbre, JSON et simulation.      |
| 25  | Finition ergonomique        | Vérifier clavier, lecteurs d’écran, panneau étroit, thèmes et traductions.                            |
| 26  | Recette et publication      | Recréer les boutons métier depuis la palette, vérifier les profils, les budgets et les guides FR/EN.  |
