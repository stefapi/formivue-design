# Formulaires multilingues

Une demande de déplacement enregistre la valeur `"train"` dans toutes les langues. Le voyageur voit **Train** en français et **Rail** en anglais. Le changement de langue conserve la destination, les erreurs de validation et les saisies en cours. L’application hôte choisit la langue de chaque formulaire indépendamment. L’interface du designer et les messages de validation gardent leurs propres réglages.

## Choisir une langue dans le playground

Sélectionnez le nœud **Formulaire** dans l’arborescence. Dans le panneau de propriétés, ouvrez **Général → Langues**.

1. Ajoutez les codes de langue, par exemple `fr`, `en-GB` et `es`. Utilisez les flèches pour changer leur ordre dans l’aperçu.
2. Choisissez la langue par défaut et, si nécessaire, une langue de repli pour les traductions manquantes. Sans choix explicite, le repli utilise la langue par défaut.
3. Cliquez sur **Appliquer** pour actualiser les langues du canevas, de `ui.json` et de l’aperçu.

Désactiver une langue conserve ses traductions. Ajoutez à nouveau son code pour les retrouver. Si vous désactivez la langue par défaut, la première langue restante prend sa place.

Vous pouvez aussi ouvrir `ui.json` dans les fichiers JSON du projet. Déclarez `i18n` à la racine comme dans l’exemple ci-dessous, appliquez les fichiers à l’aperçu, puis ouvrez **Prévisualisation**. Le sélecteur **Langue du formulaire** est aussi disponible dans **Modèle de données → Données d’essai**, où il utilise le brouillon de la variante sélectionnée.

Les langues suivent l’ordre de `i18n.locales`. De deux à quatre langues, chaque langue dispose d’un bouton. À partir de cinq, une liste déroulante prend le relais. Avec une seule langue ou sans configuration, le sélecteur reste masqué. Une traduction supplémentaire dans le modèle de données ne suffit pas à ajouter une langue au sélecteur.

L’aperçu démarre dans la langue par défaut. Changer de langue conserve la saisie et ne modifie ni `defaultLocale` ni la langue du designer. L’import d’une autre archive réinitialise le choix.

## Piloter les traductions du formulaire

Ouvrez **Traductions** avec le globe de la barre d’outils du canevas. Le titre
indique le modèle de base ou la variante active et signale un éventuel brouillon.
Si le formulaire a moins de deux langues, choisissez **Langues du formulaire**
pour accéder aux propriétés de la racine.

Chaque carte affiche la couverture d’une langue pour tout le formulaire.
Le compteur additionne les traductions locales et les masquages explicites,
puis divise cette somme par le nombre de propriétés suivies. Par exemple,
six traductions et deux masquages sur dix propriétés donnent **80 %**.
Une description facultative vide sans traduction ne compte pas.
Filtrer la liste laisse les pourcentages inchangés.

| État     | Texte affiché                                                                        |
| -------- | ------------------------------------------------------------------------------------ |
| Traduit  | Traduction locale de la langue sélectionnée                                          |
| Masqué   | Texte explicitement vide dans cette langue                                           |
| Hérité   | Traduction de la même langue fournie par le modèle, une référence ou une composition |
| Repli    | Texte obtenu dans une autre langue, y compris une langue parente                     |
| Manquant | Aucune traduction résolue, le texte source reste disponible s’il existe              |

Cliquez sur une carte ou sélectionnez une langue. Combinez **Origine** et
**État** pour isoler, par exemple, les textes hérités d’une référence.
La recherche accepte les textes, composants et chemins JSON et ignore les
accents et la casse. **Réinitialiser** efface tous les filtres.

Cliquez sur une ligne pour ouvrir la propriété ou la cellule correspondante
dans sa langue. **Ouvrir la définition** mène au texte du modèle qui fournit
la traduction. Les ressources externes restent en lecture seule.
En présence d’un brouillon, les liens des composants ouvrent `ui.json`.
Appliquez ou abandonnez ce brouillon pour revenir à la saisie graphique.

## Modifier plusieurs traductions ou échanger un CSV

Dans **Traductions**, filtrez d’abord les lignes à traiter. Par exemple,
choisissez `en` et **Manquant** pour préparer les textes anglais à compléter.

- **Édition en masse** ouvre tous les résultats filtrés, y compris les pages
  suivantes. Saisissez les textes ligne par ligne ou choisissez **Remplir tout**,
  **Copier les sources**, **Tout hériter** ou **Tout masquer**. Vérifiez le
  filtre de langue avant de remplir plusieurs lignes avec un texte commun.
- **Exporter CSV** télécharge ces mêmes résultats dans `translations.csv`.
  Importez les colonnes comme du texte dans votre tableur. Conservez l’en-tête et
  modifiez uniquement `text` et `action`. La colonne `current` indique le texte
  affiché, qui peut provenir d’un héritage ou d’un repli.
- **Importer CSV** lit toutes les lignes du fichier, quels que soient les
  filtres affichés. Utilisez UTF-8 et une virgule ou un point-virgule comme
  séparateur. Vous pouvez retirer les lignes que vous souhaitez laisser intactes.

| `action`   | `text`          | Effet                                                                                       |
| ---------- | --------------- | ------------------------------------------------------------------------------------------- |
| Vide       | Texte renseigné | Enregistre une traduction locale                                                            |
| Vide       | Vide            | Conserve l’héritage ou le masquage actuel. Refuse d’effacer une traduction locale existante |
| `override` | Texte non vide  | Enregistre une traduction locale                                                            |
| `inherit`  | Ignoré          | Supprime la surcharge locale                                                                |
| `hide`     | Ignoré          | Masque explicitement le texte                                                               |

L’aperçu compare les textes **Avant** et **Après**. Il indique aussi les
effets indirects, par exemple si une traduction anglaise sert de repli à
une autre langue. Le nombre sur **Appliquer** compte les modifications
directes. Vérifiez-les puis appliquez le lot ou annulez-le. Une seule
annulation dans l’historique rétablit l’ensemble des textes.

Une ligne en double, une cible disparue, un texte source modifié ou une
variante différente bloque le lot entier. Corrigez les lignes signalées ou
exportez à nouveau les traductions. Si un brouillon est en attente, appliquez-le
ou abandonnez-le avant de reprendre l’édition en masse.

## Traduire un composant dans le panneau de propriétés

Avec au moins deux langues actives, sélectionnez un champ sur le canevas. Cliquez sur l’icône de traduction à côté du titre, de la description ou du texte indicatif. Vous pouvez aussi déplier **Traductions** pour retrouver tous les réglages compatibles du composant. Le compteur indique le nombre de traductions locales non vides sur le nombre de langues actives. Une propriété pilotée par une réaction ou réservée à une liaison indique pourquoi elle est verrouillée.

Dans la boîte de dialogue, saisissez les textes puis cliquez sur **Appliquer**. **Hériter** supprime la surcharge de la vue. **Masquer** affiche un texte vide, même en présence d’une traduction de repli. **Annuler** ferme la boîte sans modifier le formulaire.

Par exemple, si le modèle utilise « Ville », vous pouvez afficher « Ville de départ » pour ce champ uniquement. Après export, la surcharge se trouve dans `x-i18n.fr.field.title` du nœud UI. Un texte indicatif se trouve dans `x-i18n.fr.props.placeholder`. Le modèle conserve son titre.

## Traduire le modèle de données

Avec au moins deux langues dans `ui.json`, sélectionnez un champ, un objet
ou un élément de tableau dans l’arbre du modèle. Ouvrez **Traductions**
pour comparer les textes par langue, ou utilisez **Traduire** à côté du
titre ou de la description dans **Général**. **Appliquer** met à jour
`x-i18n` dans le brouillon de `data.schema.json`. Le texte source et les
traductions des langues inactives sont conservés.

Le compteur **1/3** indique qu’une langue sur trois possède une traduction
locale ou un masquage explicite pour chaque texte présent sur ce nœud.
Une description absente ne pénalise pas le compteur. Une valeur héritée
ou de repli reste à traduire. Choisissez **Traductions manquantes** pour
toutes les langues ou pour une langue précise. La recherche s’applique
aux résultats et conserve leurs parents dans l’arbre.

## Comprendre le texte affiché

Dans la saisie rapide et l’onglet **Traductions**, chaque langue indique
le texte effectif et sa provenance. Par exemple, **Modèle de données ·
Référence · Repli · en** signifie que le texte vient d’une définition
référencée en anglais. Le chemin sous le texte identifie le nœud qui le fournit.
La mention **Source** désigne le texte utilisé en l’absence de traduction.

Utilisez **Hériter** pour voir ce que fournira le modèle après suppression
d’une personnalisation UI. Modifiez la langue de repli pour voir les autres
lignes se mettre à jour avant validation. **Masquer** bloque le repli.
Une personnalisation du titre d’un champ reste locale à cette vue.

**Ouvrir la définition** affiche les traductions du nœud local dans le
modèle. Appliquez ou réinitialisez d’abord une saisie en cours.
Dans les réglages du modèle, **Champ précédent** permet de revenir au
champ d’origine. Les ressources externes enregistrées restent en lecture
seule. Vous pouvez personnaliser le texte sur le champ qui les référence.

## Traduire les choix et les options

Dans les réglages du modèle, ouvrez **Validation** ou **Traductions**, puis
**Traduire les choix**. Chaque branche `oneOf` avec une valeur `const`
possède une ligne. Pour une branche référencée, la traduction est enregistrée
sur la branche locale. Un `enum` brut ne contient que des valeurs. Pour lui
associer des libellés, définissez des options dans la vue ou des branches
`oneOf` avec `const` et `title`.

Dans les propriétés du composant, **Traductions** propose une matrice pour
les options du champ et une autre pour `props.options` si les deux existent.
Le chemin des parents situe les options imbriquées. La première colonne
affiche le libellé et la valeur JSON en lecture seule. Par exemple, `1`
et `"1"` restent deux valeurs distinctes.

Saisissez les libellés dans les colonnes des langues, ou choisissez **Hériter**
ou **Masquer**. **Appliquer** valide toute la matrice. Si vous avez ouvert
la matrice depuis **Configurer**, confirmez aussi la liste avec **OK**.
Annuler la liste abandonne ses traductions. Les déplacements et suppressions
conservent les textes de chaque option restante.

## Traduire les colonnes et les groupes

Dans **DataTable** ou **TableTransfer**, choisissez **Traduire les colonnes**
sous le réglage des colonnes ou dans **Traductions**. La matrice affiche
chaque groupe, le chemin de ses parents et les clés des colonnes.
Chaque ligne possède ses propres traductions. Les clés, les données des
lignes, les filtres et le tri restent inchangés.

Par exemple, ce groupe dans `props.columns` affiche « Sales » en anglais.
La colonne `total` peut hériter du titre anglais du modèle via
`bindings.rows.columnPaths.total`, par exemple `/metrics/amount`.

```json
[
  {
    "title": "Ventes",
    "x-i18n": { "en": { "title": "Sales" } },
    "children": [
      {
        "key": "total",
        "title": "Montant",
        "x-i18n": { "fr": { "title": "Montant" } }
      }
    ]
  }
]
```

Un groupe ne lit aucune valeur de ligne. Si vous supprimez la dernière
annotation d’une colonne, son titre UI explicite reprend la priorité.
Pour **ArrayTable**, sélectionnez chaque nœud **Column** et traduisez
son titre. Les axes de **Matrix** et **MatrixTable** utilisent `label`
et ne font pas partie de cette matrice de titres.

## Appliquer et annuler une traduction

Dans les propriétés, **Appliquer** publie ensemble les traductions du composant,
le JSON et l’aperçu. Dans le modèle, la saisie reste dans le brouillon partagé
avec l’éditeur JSON jusqu’au clic sur **Appliquer à l’aperçu**. Si vous modifiez
aussi la structure du formulaire, utilisez **Générer depuis le canevas** pour
examiner les changements avant de traduire.

Une application de traductions crée une entrée **Modifier les traductions**
dans l’historique. Annuler, rétablir ou sélectionner une étape restaure
les textes et l’aperçu ensemble. La saisie de test reste disponible quand
seuls les textes changent. **Hériter** retire la surcharge de la UI commune
à toutes les variantes. Chaque variante garde les traductions de son modèle.

Si une autre variante contient un brouillon ou si une réconciliation est en
attente, terminez-la avant de publier. En cas de conflit, la saisie en cours
reste visible dans la boîte de dialogue. Copiez le texte avant de fermer
la boîte si vous devez changer de panneau. Appliquez ou abandonnez le
brouillon concerné, puis réessayez.

## Atelier de traduction

Lancez `pnpm start:playground` à la racine du dépôt puis ouvrez [l’atelier de traduction](http://127.0.0.1:3004/?demo=business&bundle=business&translations=1). Le guide de la demande de déplacement propose aussi ce lien. L’atelier enregistre ses modifications dans un projet local distinct. Chaque bouton ouvre le gestionnaire avec des filtres prédéfinis.

1. **Héritage**. Suivez la définition du titre français **Voyageur**. Modifiez le titre dans le modèle de données et vérifiez que le champ lié reprend le nouveau texte.
2. **Repli**. L’option **Train** utilise le texte anglais en espagnol. Ouvrez le résultat, saisissez **Tren** dans la colonne `es` et appliquez. Dans la prévisualisation espagnole, vérifiez le libellé et la valeur `rail`. Le résultat quitte le filtre **Repli** après correction. Annulez la modification pour refaire l’exercice.
3. **Indication masquée**. Remplacez le masquage par **Nombre completo**. Effacez le nom prérempli dans l’aperçu espagnol pour voir l’indication.
4. **Édition en masse**. Exportez les résultats filtrés en CSV. Modifiez une traduction, importez le fichier et comparez les textes avant et après. Appliquez puis exportez le projet. À la réouverture de l’archive, vérifiez la variante active et les textes. Réimporter le même CSV exporté **après** application doit produire zéro changement.

### Vérifier le clavier et le lecteur d’écran

Avec NVDA ou VoiceOver, ouvrez **Traductions** depuis la barre d’outils au clavier. Vérifiez l’annonce du dialogue et de la recherche. Utilisez Tab et Maj+Tab pour parcourir les langues et les filtres. Changez l’état et écoutez le nombre de résultats. Ouvrez une option et vérifiez que la cellule indique sa langue. Ctrl+Entrée ou ⌘+Entrée valide la matrice.

En édition en masse, vérifiez que le focus passe au titre de chaque étape. **Annuler** ramène aux commandes du gestionnaire. Échap ferme ensuite le gestionnaire et redonne le focus au globe. Sur un projet sans langue configurée ou avec une seule langue, vérifiez que le gestionnaire propose la configuration et que la prévisualisation ne présente aucun sélecteur de langue.

## Essayer la demande de déplacement

Copiez les quatre fichiers de `examples/multilingual` dans un même dossier d’une application Vue 3.5 avec Vite. Les composants standard Input et Select sont disponibles dans les profils Light, Standard, Business et Full.

```sh
npm install @formivue/core @formivue/vue @formivue/json-schema @formivue-design/formivue-runtime @formivue-design/formivue-transformer @formivue-design/data-model
```

Avec `<TravelForm />`, le sélecteur intégré suit les langues de `ui.json`. Pour piloter la langue depuis l’application, passez la propriété `locale`.

Insérez `<TravelForm :locale="language" />` et modifiez la référence réactive `language` du parent. Remplacez Lyon par une autre ville avant de changer de langue. La nouvelle valeur doit rester dans le champ.

| Langue de l’hôte | Titre du champ | Description              | Option choisie |
| ---------------- | -------------- | ------------------------ | -------------- |
| Omise ou `fr`    | Ville          | Ville de destination     | Train          |
| `en-GB`          | Destination    | Destination town or city | Rail           |
| `en-US`          | Destination    | Destination city         | Rail           |
| `de`             | Ville          | Ville de destination     | Train          |

### data.json

Conservez les valeurs que l’application doit transmettre. Les chemins, les codes et les types restent identiques dans toutes les langues.

<<< @/../../../examples/multilingual/data.json

### data.schema.json

Définissez les titres et descriptions réutilisables dans le modèle. La résolution suit les références locales, les ressources enregistrées, les objets imbriqués et les éléments de tableau. Pour nommer les choix, associez une valeur typée `const` et un `title` traduit dans chaque branche de `oneOf`. Un simple `enum` contient les valeurs brutes.

<<< @/../../../examples/multilingual/data.schema.json

### ui.json

La définition UI personnalise le titre anglais et hérite de la description du modèle. La liste des langues actives `locales` doit inclure la langue par défaut et la langue de repli si elle est renseignée.

<<< @/../../../examples/multilingual/ui.json

### TravelForm.vue

Les imports Vite avec `?raw` fournissent les trois chaînes attendues par `parseFormDocuments`. La référence Vue actualise la session existante. Les nouveaux champs utilisent aussi le dernier schéma lors de leur montage.

<<< @/../../../examples/multilingual/TravelForm.vue

## Résoudre une traduction manquante

Pour chaque propriété, le moteur essaie la langue demandée ou celle par défaut, puis ses langues parentes. Il examine ensuite la langue de repli ou, à défaut, la langue par défaut et ses parents. Il ignore les langues inactives. À langue égale, la définition UI prime sur le modèle. Une traduction exacte du modèle prime donc sur une traduction UI moins précise. En dernier recours, le moteur utilise le texte source. Une chaîne vide explicite reste vide.

Dans cet exemple, `en-GB` fournit la description exacte et hérite du titre anglais de la UI. La langue `en-US` utilise les traductions de `en`. Une demande en allemand affiche les textes source français.

| Emplacement de `x-i18n`                | Clés admises dans chaque langue                                                                      |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Schéma de données                      | `title`, `description`                                                                               |
| Nœud UI                                | `field.title`, `field.description` sous forme d’objets imbriqués                                     |
| Propriétés du composant sur le nœud UI | `title`, `description`, `placeholder`, `label`, `aria-label`, `tooltip`, `help`, `text` dans `props` |
| Entrée de `options` ou `props.options` | `label`, y compris dans les `children` imbriqués                                                     |
| Colonne de `props.columns`             | `title`, y compris dans les `children` imbriqués                                                     |

Par exemple, placez `"x-i18n": { "en": { "label": "Rail" } }` directement sur un choix en conservant sa `value`. Un libellé explicite sans annotation reste fixe. Les propriétés liées aux données gardent leur liaison. Seuls les textes littéraux sont admis. Une traduction incorrecte produit une erreur avec un pointeur JSON, même en mode de confiance.

## Enregistrer et rouvrir

Sur une session créée par `createFormDocument`, appelez `session.setLocale('en-GB')` pour changer de langue et `session.setLocale()` pour revenir au réglage par défaut. La propriété `session.locale` indique la première langue active de la chaîne de résolution. Sans configuration ni langue demandée, le texte source s’affiche. Les projets monolingues existants ne nécessitent aucune modification.

- Récupérez les valeurs avec `session.exportData()` et les trois fichiers source avec `stringifyFormDocuments(session.exportDocuments())`. Le schéma compilé représente une seule langue.
- Avec `useDocumentProject`, appelez `exportArchive(tree.serialize())`, puis `readArchive` et `importArchive` pour restaurer un projet de version 1 avec ses brouillons et ses variantes. La langue choisie par l’hôte reste extérieure à l’archive.
- Lors de la synchronisation du canevas, conservez des identifiants de composants, valeurs d’options et clés de colonnes stables et uniques dans chaque groupe. Renommer une propriété de variante actualise sa liaison et conserve ses traductions. Un schéma de canevas combiné porte les réglages dans `form.i18n` et peut regrouper les textes du modèle et de la UI dans chaque langue.

Consultez aussi [les schémas JSON](./json-schema.md) et [les profils et extensions](./extensions.md).

Si une langue manque, [vérifiez la source de l’aperçu](./preview.md). Une variante ou un brouillon peut déclarer sa propre liste de langues.
