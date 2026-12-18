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
