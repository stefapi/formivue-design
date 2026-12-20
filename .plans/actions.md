# Actions déclaratives · Audit et moteur

[Retour aux 18 lots](./vueform.md#actions-déclaratives-et-boutons-du-formulaire) ·
[Format public et catalogue v1](../manager/actions/README.md)

## Parcours existants et points de raccordement

| Parcours et code inspecté                                                                                                                                                                       | Comportement existant                                                                                                                                                                                               | Décision pour les lots suivants                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Bouton Vue](../design/vue-ui/src/primitives/Button.ts), [palette](../examples/designer-playground/src/widgets/PaletteWidget.ts), [assemblage](../examples/designer-playground/src/app.ts)      | La primitive fournit un bouton HTML. Les commandes du playground appartiennent à son interface. Aucun matériau générique ne relie ce bouton à une séquence métier du formulaire.                                    | Matériau `void`, sans valeur ni liaison obligatoire. Rendu inerte sur le canevas. Un seul point d’entrée pour activation clavier, clic et soumission native.                                     |
| [Transformation](../design/formivue-transformer/src/index.ts), [projection UI](../design/formivue-transformer/src/documents.ts), [import](../design/formivue-transformer/src/document-trust.ts) | Les métadonnées `field` acceptent les extensions `x-*` et sont projetées sur le schéma. Les props de rendu sont filtrées.                                                                                           | Conserver `field["x-actions"]` sur le nœud UI. Valider aussi les documents fiables. Aucun ajout au modèle de données, aux valeurs ou aux attributs HTML.                                         |
| [Schema](../manager/json-schema/src/schema.ts) et [parcours des métadonnées](../manager/json-schema/src/shared.ts)                                                                              | Compilation explicite du schéma et parcours réactif des propriétés sont deux chemins distincts.                                                                                                                     | Les deux excluent le code interprété pour les actions. La construction du schéma lit une copie validée.                                                                                          |
| [Form](../manager/core/src/models/Form.ts), [validation](../manager/core/src/shared/internals.ts)                                                                                               | `validate` accepte un motif, `submit` valide déjà, `reset` et `clearErrors` ont leur propre périmètre. La visibilité et l’édition des champs influencent la validation.                                             | Appeler les API du formulaire. Éviter la double soumission et cibler une adresse concrète. Revalider après toute mutation avant engagement.                                                      |
| [Réactions](../manager/json-schema/src/declarative.ts) et [exécution](../manager/json-schema/src/declarative-runtime.ts)                                                                        | Les entrées s’abonnent à des dépendances ou au cycle de vie. Elles ne disposent pas encore d’un identifiant manuel stable.                                                                                          | Au lot 10, ajouter identifiant et mode manuel ou mixte. Réutiliser le calcul de branche. Ne pas simuler un changement de valeur pour forcer une réaction.                                        |
| [Expressions](../manager/shared/src/expressions.ts), [contexte](../manager/json-schema/src/reaction-context.ts)                                                                                 | Les références typées distinguent champ, ligne, contexte et résultats des étapes du circuit.                                                                                                                        | Conserver `steps` pour le circuit. Étendre le moteur commun au lot 08 pour les résultats d’actions, l’événement et l’erreur. Une ligne déplacée doit être retrouvée par identité avant écriture. |
| [Connecteurs](../manager/connectors/src/index.ts), [sources](../manager/json-schema/src/reaction-sources.ts), [service manuel](../examples/designer-playground/src/service/form-connectors.ts)  | Les sources de réactions et le service manuel gèrent séparément les appels. Le déclenchement d’une source ne fournit pas de promesse de résultat exploitable par la séquence. Le service manuel renvoie un booléen. | Unifier l’attente et l’annulation par session et cible. Exposer le résultat mappé. L’hôte fournit transport et secrets. Aucun POST à l’ouverture.                                                |
| [Règles](../manager/rules/src/index.ts) et [aperçu](../examples/designer-playground/src/widgets/PreviewWidget.ts)                                                                               | L’aperçu vérifie le formulaire actif, les conflits et erreurs métier avant d’utiliser ses valeurs.                                                                                                                  | Séparer évaluation et application. Conserver les protections de l’aperçu pour les actions lancées depuis le formulaire.                                                                          |
| [Workflow](../manager/workflow/src/index.ts) et [navigation](../manager/flow/src/index.ts)                                                                                                      | Le circuit soumet des valeurs et contrôle l’acteur et l’étape lors de la décision. Le parcours à étapes valide le passage entre écrans.                                                                             | `workflow.approve` passe par la décision contrôlée. `flow.next` ne confère aucun droit. L’hôte authentifie, persiste et publie le contexte autorisé.                                             |
| [Extensions](../design/formivue-transformer/src/extensions.ts) et [simulation](../manager/json-schema/src/reaction-simulation.ts)                                                               | Le registre du designer décrit les matériaux et contrats. La simulation des réactions sait tracer et rejouer hors réseau.                                                                                           | Séparer les capacités exécutables par session des descriptions visuelles. Injecter des doubles pour le réseau, les décisions et les appels hôtes lors du rejeu.                                  |

## Architecture retenue

Le lot 01 livre le lecteur du contrat dans `@formivue/actions`. Il dépend
uniquement de `@formivue/shared` et ne charge ni Vue, ni connecteur, ni
workflow. Le schéma et le transformateur consomment son export public.
Le registre d’exécution du lot 02 reçoit des adaptateurs injectés. Un
adaptateur qui dépend du schéma devra rester chez le consommateur pour
éviter un cycle. Le noyau ne doit importer aucun adaptateur métier.

`@formivue-design/action-builder` utilise `structure-editor`, le
sélecteur de variables et les expressions partagées. Les matériaux simples
sont répartis entre `formivue-vue` et `formivue-runtime`. Les groupes et
barres utilisent la famille avancée optionnelle `actions`. La primitive de
`vue-ui` reste indépendante de Formivue.

| Profil visé | Capacités ajoutées cumulativement                                 |
| ----------- | ----------------------------------------------------------------- |
| Light       | Boutons simples, validation, reset et événements hôtes autorisés. |
| Standard    | Groupes, séquences avancées et réactions manuelles.               |
| Business    | Connecteurs, règles, approbations et simulation métier.           |
| Full        | Édition enrichie avec Monaco.                                     |

## Invariants d’exécution

1. Préparer la séquence avant son premier effet. Une capacité indisponible conserve le JSON et rend la commande inactive avec un diagnostic. Un document valide ne vaut jamais autorisation.
2. Isoler le registre, les résultats et le signal d’annulation par session. Pour une même activation, identifier le nœud, la ligne et l’événement. Par défaut, ignorer un second clic pendant l’attente.
3. Attendre chaque étape dans l’ordre. Distinguer `success`, `failed`, `cancelled`, `skipped` et `stale`. Un refus ou un échec interrompt la suite ordinaire. Exécuter le nettoyage prévu. Une annulation locale ne défait pas un POST déjà reçu.
4. Vérifier la révision avant publication. Ne transmettre aux étapes suivantes que les données autorisées, jamais les secrets, en-têtes ou réponses brutes. Distinguer `host.emit` informatif de `host.call` attendu.
5. Contrôler les écritures concurrentes, la profondeur des appels et les cycles entre actions, règles et réactions. Les références `action.call` ciblent le catalogue versionné `ui.form["x-action-library"]` du formulaire.

La v1 valide les formes et les expressions locales. Elle ne vérifie pas encore
l’existence d’un connecteur, le rôle de l’utilisateur, la disponibilité d’une
réaction ou la validité d’une transition. La lecture du JSON reste sans effet. Les tests de compatibilité des archives et de renommage relèvent du lot 15.

## Lot 02 · Exécution par session

**Réalisé.** Le [registre](../manager/actions/src/registry.ts) accepte les
commandes du contrat v1. Le [moteur](../manager/actions/src/engine.ts) garde
la maîtrise des séquences, conditions, branches parallèles, blocs de traitement
des erreurs et interruptions. L’hôte fournit les implémentations des commandes
et leur politique d’autorisation. Le chargement du JSON reste indépendant du moteur.

- Créer un moteur par formulaire ouvert. Le registre initial est copié. Les fonctions fournies par l’hôte gardent leurs propres fermetures. Injecter les services propres à chaque formulaire dans sa session.
- Appeler `check` pour diagnostiquer une capacité absente ou interdite avant d’activer une commande. Appeler `dispatch` sur un événement explicite. L’événement choisi est contrôlé à nouveau au démarrage, après une éventuelle attente en file.
- Identifier la cible par nœud, identité stable de ligne et événement. Une politique de concurrence s’applique à cette cible. Les autres lignes et les autres sessions restent indépendantes.
- Transmettre un lecteur de variables autorisées et une fonction `isCurrent` qui vérifie la révision et la ligne. Le contexte expose un signal d’annulation, les résultats précédents et un mécanisme de libération des ressources.
- Distinguer une annulation métier qui passe par `finally` d’une interruption externe qui interdit tout nouvel effet. Les libérations enregistrées par `onCleanup` restent exécutées dans les deux cas.
- Tester les invariants avec des adaptateurs en mémoire, sans Vue ni réseau. Voir les [tests du moteur](../manager/actions/src/__tests__/engine.spec.ts) et [l’exemple d’intégration](../manager/actions/README.md#headless-execution).

Le lot 09 fournit les connecteurs. Le lot 10 fournit les réactions et règles. Les circuits restent au lot 11. Le lot 08 apporte la résolution automatique des paramètres dynamiques. Les appels récursifs
entre actions globales seront contrôlés au lot 14.

## Lot 03 · Formulaire et champs

**Réalisé.** [L’adaptateur facultatif](../manager/actions/src/form.ts)
s’installe sur le registre de la session avec `registerFormActions`. L’hôte
conserve la main sur les commandes autorisées, l’envoi et la prise de focus.

| Commandes                                       | Comportement vérifié                                                                                                                                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `form.validate`, `field.validate`               | Appliquer les règles du cœur dans le périmètre demandé et remonter le premier chemin en erreur. Une modification des valeurs ou de la structure pendant la validation rend son résultat périmé.                          |
| `form.submit`                                   | Disponible si l’hôte fournit `onSubmit`. Le cœur valide les valeurs courantes avant envoi. Un échec, une annulation ou une modification pendant cette validation bloque l’envoi. Un deuxième envoi simultané est refusé. |
| `form.reset`, `field.reset`, `form.clearErrors` | Restaurer les valeurs initiales et états selon les règles natives, ou effacer uniquement les erreurs.                                                                                                                    |
| `form.patch`, `field.setValue`                  | Résoudre des chemins concrets vers des champs simples déclarés. Évaluer toutes les expressions avant d’appliquer un patch groupé. Refuser les chemins absents, ambigus ou superposés.                                    |
| `field.setState`                                | Contrôler les clés, les types et les réglages exclusifs avant d’appliquer les propriétés.                                                                                                                                |
| `field.focus`                                   | Utiliser la fonction de l’hôte ou l’action de focus injectée dans le champ. Aucun accès au DOM depuis le moteur.                                                                                                         |

Le [test de régression du cœur](../manager/core/src/__tests__/form.spec.ts)
couvre aussi une validation rejetée sans message de champ. Les
[tests de l’adaptateur](../manager/actions/src/__tests__/form.spec.ts)
exercent des formulaires réels, les conteneurs sans données, les tableaux,
les changements de révision et les refus d’autorisation.

## Lot 04 · Boutons de la palette

**Réalisé.** La rubrique Actions propose trois [matériaux](../design/formivue-vue/src/components/ActionButton.ts)
sans liaison de données. Le canevas permet la sélection et la mise en forme.
L’aperçu et le rendu Vue utilisent les [boutons du runtime](../design/formivue-runtime/src/components/ActionButton.ts).

| Composant | Libellé français par défaut | Commande initiale |
| --------- | --------------------------- | ----------------- |
| Button    | Vérifier                    | `form.validate`   |
| Submit    | Envoyer                     | `form.submit`     |
| Reset     | Réinitialiser               | `form.reset`      |

- Régler le style, la taille, la pleine largeur, l’icône et sa position. Le libellé accepte les traductions `x-i18n[langue].props.label`. Le laisser vide pour employer le texte standard en français, anglais ou espagnol.
- L’activation native au clic ou au clavier passe par un seul gestionnaire. Un document `x-actions` explicite remplace la commande initiale. Un bouton indisponible reste désactivé.
- Monter `FormActionProvider` sous `FormProvider`. L’application hôte fournit `options.onSubmit`. Le playground simule l’envoi localement et annonce le résultat dans la langue du formulaire.
- Le reset intégral d’un document JSON restaure la dernière révision chargée. La réconciliation conserve les identités de lignes. Un reset ciblé ou forcé garde les règles du cœur.
- Vérifier le [parcours de conception et de rendu](../design/formivue-vue/src/__tests__/action-buttons.spec.ts) et [l’aperçu multilingue](../examples/designer-playground/src/__tests__/preview.spec.ts).

## Lot 05 · Groupes de commandes

**Réalisé.** La rubrique **Groupes d’actions** est disponible dans les profils Standard, Business et Full. La famille optionnelle `/actions` associe [les ressources et le canevas](../design/shadcn-advanced-designer/src/components/actions.ts) au [rendu Vue](../design/shadcn-advanced-runtime/src/actions.ts).

- **ButtonGroup** aligne des boutons horizontalement ou verticalement avec un espacement normal ou réduit. Le libellé nomme le groupe pour les lecteurs d’écran.
- **DropdownButton** garde les entrées visibles sur le canevas. En aperçu, les flèches parcourent les commandes disponibles, Début et Fin rejoignent les extrémités et Échap ramène le focus au bouton. Fermer le menu conserve les champs montés pour laisser terminer les commandes asynchrones.
- **ActionBar** rassemble des boutons, des groupes et des menus avec un titre facultatif, un alignement réglable et une option de fixation en bas de la zone défilante.

Les trois conteneurs sont des champs `void`. Chaque commande reste un enfant Button, Submit ou Reset avec ses propres `x-actions` et traductions. Le [test d’intégration](../examples/designer-playground/src/__tests__/action-groups.spec.ts) déplace des commandes entre conteneurs, supprime une entrée et vérifie les cibles après passage par le JSON.

## Lot 06 · Éditeur simple

**Réalisé.** La rubrique **Actions** des propriétés de Button, Submit et Reset est disponible dès le profil métier. Sélectionner également les boutons à l’intérieur des groupes et des menus. Le [panneau](../design/vue-settings-form/src/components/ActionSetter/index.ts) affiche le déclencheur, la commande, la cible éventuelle et un résumé en français, anglais ou espagnol.

- Au clic, valider, envoyer, réinitialiser ou effacer les erreurs du formulaire. Sur un champ, valider, réinitialiser, déplacer le focus, saisir une valeur fixe, afficher, masquer, activer, désactiver ou changer le caractère obligatoire.
- À la perte du focus du bouton, seules les validations du formulaire ou d’un champ sont proposées et exécutées. Le clic ne lance alors aucune commande.
- Le [modèle](../design/vue-settings-form/src/components/ActionSetter/model.ts) parcourt les champs imbriqués sans ajouter les conteneurs visuels au chemin. Les chemins ambigus et les modèles de lignes sans indice concret sont exclus. Les nombres, entiers et booléens conservent leur type.
- **Appliquer** remplace le document validé en une seule modification, en conservant l’identifiant et la politique de concurrence. **Annuler** restaure le réglage courant. Un changement externe impose de recharger la configuration. Les séquences, expressions dynamiques et commandes non représentables restent en lecture seule.
- Le [test du panneau](../design/vue-settings-form/src/__tests__/action-setter.spec.ts) couvre les brouillons, les conflits et les cibles supprimées. Les tests de [rendu](../design/formivue-vue/src/__tests__/action-buttons.spec.ts) et d’[aperçu](../examples/designer-playground/src/__tests__/preview.spec.ts) contrôlent le déclenchement et le focus dans le bon formulaire.

## Lot 07 · Éditeur avancé

**Réalisé.** À partir du profil Standard, sélectionner un bouton puis ouvrir **Actions → Actions avancées**. Le [panneau](../design/vue-settings-form/src/components/ActionSetter/index.ts) propose cette commande pour le déclencheur au clic une fois le brouillon simple appliqué ou annulé. La perte de focus reste réservée à une validation simple.

- Le [nouvel éditeur](../design/action-builder/src/index.ts) assemble l’arbre, la recherche, les menus, les déplacements au clavier et à la souris, le sélecteur de variables et l’inspecteur. Les libellés sont disponibles en français, anglais et espagnol.
- L’[adaptateur](../design/action-builder/src/model.ts) distingue les listes fixes des étapes mobiles. Il gère les séquences, les groupes parallèles, les conditions imbriquées, l’arrêt, le traitement des erreurs et le nettoyage. Une comparaison combine un champ et une constante typée. La branche « Si vrai » est obligatoire. Une branche « Sinon » vide est omise dans le JSON.
- Les mouvements conservent les identifiants. La duplication renouvelle ceux de tout le sous-arbre sans collision avec les autres événements. Le brouillon conserve le dernier document valide. Un conflit, une cible absente ou une branche obligatoire vide empêchent la publication. Le moteur ne s’exécute jamais dans l’éditeur.
- Les [tests du modèle et du rendu](../design/action-builder/src/__tests__/actions.spec.ts) vérifient les limites du contrat, le déplacement, la duplication, le rafraîchissement du catalogue et l’exécution après sérialisation JSON. Le [test du panneau](../examples/designer-playground/src/__tests__/action-builder.spec.ts) couvre l’annulation, la publication et un conflit externe.

Les commandes et expressions non représentables sont conservées en lecture seule dans l’inspecteur.

## Lot 08 · Expressions et paramètres

**Réalisé.** Dans **Actions avancées**, sélectionner une condition, une affectation de valeur ou un changement d’état et passer en mode expression. Le [constructeur](../design/action-builder/src/index.ts) réutilise le sélecteur de variables et l’éditeur d’expressions communs. Le profil Light conserve le panneau simple.

- L’[inspecteur](../design/action-builder/src/ParameterEditor.ts) permet aussi de renseigner plusieurs champs avec `form.patch`, les paramètres nommés des appels existants et les commentaires de décision. Le catalogue facultatif `SettingsForm.actionSources` décrit les données spécifiques à l’application.
- Le [calcul de portée](../manager/actions/src/scopes.ts) est commun à l’éditeur et au moteur. Dans un événement, `results.devis.data.total` lit le total renvoyé par l’action `devis`. Les étapes d’un même groupe parallèle se voient seulement après la jonction. Une branche conditionnelle ne publie pas ses étapes internes dans la suite du document. La portée `error` est réservée au traitement d’une erreur. La portée `steps` reste celle des circuits.
- Un déplacement invalide bloque la publication. La duplication réécrit les références internes à la copie et conserve les liens externes. Le moteur rejette les références locales ambiguës ou hors portée avant tout effet. Il résout les arguments juste avant chaque appel, sans exécuter de code utilisateur dans l’éditeur.
- Les [tests du moteur](../manager/actions/src/__tests__/expressions.spec.ts) et [de l’éditeur](../design/action-builder/src/__tests__/expressions.spec.ts) couvrent les types, les chemins imbriqués, les erreurs, les groupes parallèles et les modifications de l’arbre. Les adaptateurs métier restent à livrer dans leurs lots respectifs.

## Lot 09 · Connecteurs et concurrence

**Réalisé.** Dans les profils Business et Full, créer un connecteur puis ouvrir **Actions → Actions avancées** sur un bouton. Sélectionner la racine **Au clic** pour régler les clics répétés. Ajouter **Appeler un connecteur**, choisir sa destination parmi les connecteurs du projet et remplacer au besoin des paramètres par des expressions.

- L’[adaptateur facultatif](../manager/actions/src/connectors.ts) vérifie le catalogue et les autorisations avant exécution. L’hôte fournit le transport, les secrets et la lecture des données de contexte publiées. Un paramètre remplace une entrée déclarée par son nom, ou une source de champ du body personnalisé par son chemin.
- Le moteur attend le mappage et l’écriture avant de poursuivre. Une étape `devis` expose par exemple `results.devis.data.value` ou `results.devis.data.options.0.label`. La réponse brute reste dans le transport. Une erreur de requête ou de mappage produit `connector_failed` et peut être traitée dans la branche d’erreur.
- Les clics répétés peuvent être ignorés, relancer l’action, attendre leur tour ou s’exécuter en parallèle. Deux requêtes vers un même champ partagent une seule écriture possible, celle de la dernière requête lancée. Les champs différents restent indépendants.
- En prévisualisation, **Annuler** interrompt les demandes du bouton. Les appels manuels disposent aussi d’une annulation. Le changement de formulaire ou de catalogue libère la session. Une annulation locale ne peut pas retirer un POST déjà traité par le serveur.
- Les [tests du moteur](../manager/actions/src/__tests__/connectors.spec.ts) couvrent les politiques, les transports ignorant le signal, le mappage, les secrets et les déplacements ou suppressions de lignes. Les tests de [l’éditeur](../design/action-builder/src/__tests__/expressions.spec.ts) et du [playground](../examples/designer-playground/src/__tests__/connectors.spec.ts) vérifient la configuration, le passage par le JSON et le déclenchement explicite.

## Lot 10 · Réactions manuelles et règles métier

**Réalisé.** Dans l’éditeur visuel de réactions, choisir **Par action uniquement** ou **Automatique et par action**. L’identifiant proposé est modifiable, unique dans le champ et conservé lors des déplacements. La duplication en crée un nouveau. Une entrée automatique sans identifiant reste indisponible pour les boutons.

- Dans **Actions avancées**, choisir **Déclencher une réaction**, son champ source et son identifiant. Le [moteur du schéma](../manager/json-schema/src/declarative-runtime.ts) réutilise le calcul de branche existant, sans simuler une saisie. Les entrées distantes restent gérées par les connecteurs. Une cible absente provoque un échec immédiat, sans écriture différée.
- Dans les règles métier, cocher **Par action uniquement** pour désactiver les déclenchements automatiques tout en gardant la règle disponible pour une action. Une règle désactivée ne peut pas être appelée.
- **Évaluer une règle** calcule les opérations prévues sans écriture. **Appliquer une règle** relit les données courantes et contrôle toutes les destinations avant la première écriture. Les cascades automatiques du [moteur de règles](../manager/rules/src/index.ts) conservent leurs priorités et leur limite de stabilisation.
- Une condition ultérieure peut lire `results.controle.data.matched`. Sur un tableau, ce booléen signifie qu’au moins une ligne correspond. Les compteurs `evaluated`, `matches`, `planned` et `applied` détaillent le résultat de la règle sélectionnée. La réaction expose `branch`, `matched` et `applied`.
- Les [tests du schéma](../manager/json-schema/src/__tests__/declarative.spec.ts), [des règles](../manager/rules/src/__tests__/actions.spec.ts) et [de l’aperçu](../examples/designer-playground/src/__tests__/preview.spec.ts) couvrent les cibles tardives, la suppression d’un champ, les permissions, les lignes de tableau et une séquence complète avec branche conditionnelle.

## Lot 11 · Circuits de validation et navigation

**Réalisé.** Dans les actions avancées d’un bouton, choisir **Circuit de validation** pour agir sur la demande ou **Navigation du formulaire** pour changer de page dans un Stepper ou un Questionnaire.

- Le circuit accepte la soumission, le renvoi pour correction, la resoumission, l’approbation, le refus et l’actualisation. L’éditeur propose les étapes humaines avec leur rôle et un commentaire facultatif calculé. Le moteur vérifie l’étape active, le rôle et l’identité du demandeur lors d’une resoumission.
- Le [simulateur](../design/workflow-builder/src/Simulator.ts) et les boutons de l’aperçu partagent l’instance, l’historique et les étapes automatiques. Le simulateur joue les rôles localement. En production, l’hôte authentifie l’acteur, valide les valeurs, contrôle les droits, persiste les transitions et recharge la demande.
- La navigation cible la page suivante, la précédente ou une destination du parcours actif. Un saut en avant valide chaque page traversée et affiche la première page en erreur. Revenir en arrière conserve les saisies. La dernière page ne déclenche aucune soumission implicite.
- Les tests couvrent les [autorisations](../manager/workflow/src/__tests__/actions.spec.ts), le [parcours conditionnel](../manager/flow/src/__tests__/flow.spec.ts), le [rendu après export JSON](../design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts) et le [simulateur partagé](../examples/designer-playground/src/__tests__/workflow-display.spec.ts).

## Lot 12 · Événements personnalisés et extensions hôtes

**Réalisé.** Dans **Actions → Actions avancées**, sélectionner la racine ou un groupe. Les choix sont fournis par l’application qui accueille le formulaire.

- **Notifier l’application** (`host.emit`) publie un événement nommé. La séquence continue sans attendre de réponse. Une exception de l’abonné reste isolée et aucune donnée de retour n’est publiée.
- **Appeler l’application** (`host.call`) attend la fin de la fonction. Ses sorties déclarées sont proposées aux expressions des étapes suivantes. En cas d’échec, une branche de récupération peut traiter le code d’erreur.
- L’[adaptateur](../manager/actions/src/host.ts) distingue les deux opérations, les noms et la cible autorisée. Il vérifie les paramètres obligatoires, limite les sorties au contrat et refuse les réponses tardives après annulation, modification des entrées ou retrait d’autorisation. Le JSON ne contient ni callback ni chemin vers une fonction globale.
- L’hôte expose `hostActionCatalog(extensions)` à `SettingsForm.actionHost` et appelle `registerHostActions(registry, extensions)` pour chaque session. Le catalogue est descriptif. L’autorisation effective appartient à l’hôte.
- Dans le [playground](../examples/designer-playground/src/service/host-actions.ts), ajouter **Appeler l’application → Formater un montant en euros** et renseigner `amount`. Ajouter **Notifier l’application → Afficher un message**, puis choisir le résultat `formatted` de la première étape comme variable du paramètre `message`. En aperçu, cliquer sur le bouton. Ces deux opérations sont locales.
- Les tests couvrent le [moteur](../manager/actions/src/__tests__/host.spec.ts), le [catalogue et les expressions](../design/action-builder/src/__tests__/expressions.spec.ts) ainsi que le [passage du designer à l’aperçu](../examples/designer-playground/src/__tests__/action-builder.spec.ts).

## Lot 13 · Confirmations, notifications, erreurs et états

**Réalisé.** Dans **Actions → Actions avancées**, placer **Demander confirmation** avant l’opération à protéger. Ajouter **Afficher une notification** après sa réussite ou dans la branche d’erreur. L’inspecteur affiche un aperçu sans exécuter l’action.

- `ui.confirm` attend une réponse explicite. Un refus arrête la suite ordinaire et laisse le nettoyage `finally` s’exécuter. Pour protéger un groupe parallèle, placer la question avant le groupe. Une modification du formulaire invalide la question ouverte.
- `ui.notify` propose information, succès, attention et erreur. Le niveau modifie la présentation. Pour interrompre la suite après avoir traité un échec, ajouter **Arrêter** dans la branche de récupération.
- Le [fournisseur Vue](../design/formivue-runtime/src/components/actionFeedback.ts) présente une question à la fois et garde jusqu’à quatre messages fermables. Les textes saisis sont affichés tels quels. Les contrôles et les erreurs génériques sont localisés en français, anglais et espagnol. L’application peut remplacer séparément les deux services.
- Le bouton signale son activité et son état. La politique par défaut ignore les activations répétées. Une nouvelle tentative explicite reprend la séquence depuis son début. Aucun envoi en échec n’est relancé automatiquement.
- Les tests couvrent le [moteur](../manager/actions/src/__tests__/feedback.spec.ts), les [brouillons de l’éditeur](../design/action-builder/src/__tests__/expressions.spec.ts), les [boutons après sérialisation](../design/formivue-vue/src/__tests__/action-buttons.spec.ts) et les [confirmations simultanées dans le playground](../examples/designer-playground/src/__tests__/preview.spec.ts).

## Lot 14 · Actions globales et gestionnaire centralisé

**Réalisé.** Dans la barre d’outils du playground, ouvrir **Actions globales** puis **Nouvelle action**. Donner un nom à la séquence, définir ses paramètres éventuels et composer les étapes dans l’éditeur avancé. Sur chaque bouton concerné, choisir **Actions avancées → Exécuter une action globale** et renseigner les arguments.

- La bibliothèque appartient au formulaire et se trouve dans `ui.form["x-action-library"]`. Un appel `action.call` conserve l’identifiant stable de la séquence. Changer le nom de celle-ci laisse les appels intacts.
- Le [gestionnaire](../design/action-builder/src/manager.ts) permet la recherche, la modification et la duplication. Il recense les utilisations directes et indirectes, propose de sélectionner les boutons concernés et protège les définitions utilisées contre la suppression ou la modification de leurs paramètres. Un brouillon en conflit ne peut pas écraser une révision plus récente.
- Le [moteur](../manager/actions/src/engine.ts) conserve la cible, la ligne, les autorisations et le signal d’annulation. Les paramètres texte, nombre et booléen se lisent dans `event.payload`. Les résultats internes restent locaux. Le statut et les échecs remontent à l’appelant.
- Le [lecteur](../manager/actions/src/library.ts) refuse les doublons, les dépendances manquantes et les cycles, y compris dans les branches de récupération. Le moteur vérifie les capacités et la limite de 100 étapes après expansion avant le premier effet.
- Le gestionnaire est disponible dans les profils Standard, Business et Full. Light conserve le moteur d’exécution. Les [tests du playground](../examples/designer-playground/src/__tests__/global-actions.spec.ts) vérifient la gestion, les conflits, la navigation et la réutilisation après sérialisation. Les [tests du moteur](../manager/actions/src/__tests__/library.spec.ts) vérifient les limites et l’isolation des appels.

## Lot 15 · JSON synchronisé et renommage

**Réalisé.** Dans les propriétés d’un bouton, ouvrir **Actions avancées → JSON** pour modifier `x-actions`. Dans **Actions globales**, **JSON** ouvre le catalogue complet. Pendant la modification d’une seule action globale, la vue JSON affiche son tableau `steps`.

- L’[éditeur](../design/action-builder/src/source.ts) conserve le texte du dernier document accepté. Une erreur de syntaxe, une clé dupliquée ou une référence invalide bloque l’application. **Restaurer le dernier JSON valide** permet de reprendre la saisie. Monaco est chargé sur demande si l’hôte le fournit.
- Dans l’arbre, modifier **Identifiant** pour renommer une étape et ses références `results`. En JSON, les identifiants et leurs références se modifient ensemble. Un nom d’action globale reste indépendant de son identifiant.
- Le [renommage](../manager/json-schema/src/action-rename.ts) suit les champs, les lignes, les cibles de réactions et les clés de `form.patch` sur le canevas et dans les variantes. Une page cible son propre parcours. Une référence relative sans ligne identifiable ou une destination ambiguë annule la transaction.
- Les [tests de l’éditeur](../design/action-builder/src/__tests__/source.spec.ts) couvrent les conflits et le repli sans Monaco. Les [tests des archives](../examples/designer-playground/src/__tests__/action-rename.spec.ts) couvrent le canevas, la bibliothèque, les variantes et les deux modes de confiance.

## Lot 16 · Simulation et rejeu

**Réalisé.** Ouvrir **Actions avancées → Simulation** sur un bouton ou dans l’éditeur d’une action globale. Choisir l’événement, préparer des données fictives puis cliquer sur **Simuler**. Dans `responses`, la clé est le chemin des identifiants séparés par `/`. Une confirmation propose `cancelled` par défaut. Remplacer ce statut par `success` pour poursuivre, ou utiliser `{"status":"failed","error":{"code":"refus"}}` pour tester une branche de récupération.

- Le [simulateur](../manager/actions/src/simulation.ts) exécute les expressions, les conditions, les séquences, les groupes parallèles et les appels globaux sur une copie de travail. Les validations, connecteurs, règles, réactions, transitions, appels hôtes et décisions utilisent des réponses fictives. Aucun adaptateur de production n’est chargé.
- Le [moteur](../manager/actions/src/engine.ts) émet les débuts, choix de branche et fins d’étapes. Les diagnostics identifient les erreurs récupérées, les réponses manquantes et les écritures concurrentes. Le rapport masque les valeurs par défaut. L’affichage des nombres et booléens est facultatif.
- Le [panneau](../design/action-builder/src/Simulation.ts) conserve les brouillons par événement pendant l’édition. **Rejouer hors réseau** repart du même instantané. Une modification du scénario invalide le résultat précédent. Les données de simulation restent hors du JSON du projet.
- Les tests du [moteur](../manager/actions/src/__tests__/simulation.spec.ts) et du [panneau](../design/action-builder/src/__tests__/simulation.spec.ts) couvrent l’isolation, le rejeu, la confidentialité et les erreurs.

## Lot 17 · Sécurité, import restreint et accessibilité

**Réalisé.** Les boutons des archives ouvertes et des projets restaurés restent désactivés dans l’aperçu jusqu’à l’autorisation explicite de leurs actions. L’autorisation est révocable, indépendante du mode JavaScript et absente du JSON. Ouvrir une nouvelle archive ou quitter l’aperçu retire cette permission.

- Le [moteur](../manager/actions/src/engine.ts) accepte `restricted` et `authorize`. Le refus par défaut couvre les commandes prédéfinies et les appels globaux. Le contrôle porte sur toutes les branches avant le premier effet et sur chaque commande au moment de l’exécuter. Les restrictions propres aux adaptateurs restent applicables.
- Le [lecteur](../design/formivue-transformer/src/document-trust.ts) vérifie l’emplacement des métadonnées et les références globales, y compris dans les branches de schéma qui ne deviennent pas des nœuds du canevas. Chaque document d’actions ou bibliothèque est limité à 1 048 576 unités UTF-16 cumulées pour ses clés et chaînes.
- Les [tests axe-core](../examples/designer-playground/src/__tests__/a11y.spec.ts) couvrent l’arbre, le JSON, les erreurs, les résultats du simulateur et le gestionnaire global. Les tests Vue vérifient la description des refus, les annonces d’état, les flèches du menu, l’activation clavier et le retour du focus par Échap. Une vérification humaine au lecteur d’écran reste complémentaire.
- Les mesures ci-dessous proviennent des builds isolés et de `pnpm size:profiles`. Les plafonds de [size-baseline.json](../scripts/size-baseline.json) restent inchangés. Le contrôle vérifie également les ressources initiales, le plus gros bloc JavaScript, les dépendances et Monaco dans Full.

| Profil   | Total gzip en octets | Plafond en octets | Paquets |
| -------- | -------------------: | ----------------: | ------: |
| Light    |              684 848 |           816 348 |      35 |
| Standard |              796 257 |           932 131 |      36 |
| Business |            1 078 997 |         1 351 139 |      70 |
| Full     |            2 044 749 |         2 544 846 |     109 |

## Lot 18 · Demande de déplacement

Réalisé. La [démo métier](../examples/designer-playground/src/service/travel-actions.ts) partage les contrôles de budget et de vol via `travel.policy`. Le voyageur vérifie, soumet et renvoie la demande corrigée. Le responsable approuve, demande une correction ou confirme un refus. Dès 500 €, la finance intervient après le responsable. La démo utilise un nouvel espace v6. Le paramètre `&legacy=5` conserve l’accès aux sauvegardes précédentes.

Les [tests Vue](../examples/designer-playground/src/__tests__/travel-actions.spec.ts) couvrent les trois parcours, le seuil, les libellés, la simulation et l’ancien espace. Les guides [français](../manager/vue/docs/fr/guide/actions.md) et [anglais](../manager/vue/docs/guide/actions.md) suivent les actions depuis le panneau de propriétés jusqu’à l’application hôte.

## Édition unifiée dans les propriétés

Le [panneau](../design/vue-settings-form/src/components/ActionSetter/index.ts) réduit actuellement un document à une commande via `unpack`. La reconstruction par `build` remplace la liste entière. Elle doit rester réservée aux documents réductibles sans perte. L’[éditeur visuel](../design/action-builder/src/model.ts) travaille sur le clic et préserve les autres événements. Il dépend déjà de `vue-settings-form`. Garder la lecture et les libellés communs dans cette dernière librairie et injecter les outils facultatifs dans l’autre sens. Aucune seconde représentation persistée ni exécution à l’ouverture.

### Lot 19 · Lecture commune

Réalisé dans le [résumé du panneau](../design/vue-settings-form/src/components/ActionSetter/overview.ts). Afficher un résumé par événement dans l’ordre du document validé, avec les cibles, les actions globales nommées et les branches dépliables. Distinguer une extension absente, un événement non éditable et un JSON invalide. Conserver les raccourcis existants et l’accès direct à l’éditeur visuel. Tester la demande de déplacement, les documents à plusieurs événements et l’absence de mutation.

### Lot 20 · Catalogue unique

Réalisé. Le [catalogue](../design/vue-settings-form/src/components/ActionSetter/catalog.ts) et son [composant Vue](../design/vue-settings-form/src/components/ActionSetter/ActionCatalog.ts) partagent dix catégories entre panneau et arbre. La recherche combine mots, alias, libellés FR/EN/ES et identifiants. Les commandes indisponibles restent visibles avec leur prérequis. La fabrique de la session vérifie les mêmes capacités avant insertion.

Depuis le panneau, l’ajout au clic ouvre le brouillon de l’éditeur visuel avec la nouvelle étape sélectionnée. L’application reste explicite. Sans extension, le remplacement d’une commande simple reste possible. L’annulation et l’actualisation d’un connecteur ne disposent pas encore d’inspecteur. Les [tests du catalogue](../design/action-builder/src/__tests__/actions.spec.ts) vérifient le filtrage, les prérequis dynamiques et les insertions.

### Lot 21 · Séquence éditable

Réalisé. La [liste dans le panneau](../design/action-builder/src/sequence.ts) réutilise la session et les inspecteurs du constructeur. Les commandes Modifier, Monter, Descendre, Dupliquer et Supprimer sont disponibles sur les étapes au clic. Alt + ↑ et Alt + ↓ déplacent l’étape depuis sa barre de commandes. Les ajouts par le catalogue restent dans le panneau. Le profil Light conserve l’éditeur simple.

Les identifiants des étapes existantes, la politique et les autres événements sont conservés. Une copie reçoit des identifiants neufs et ses références internes sont réécrites. Une opération qui rompt une référence à un résultat est refusée avant publication du brouillon. Une séquence vide ou invalide bloque l’application. Un seul point d’historique est créé à la validation. Le [test du playground](../examples/designer-playground/src/__tests__/action-builder.spec.ts) vérifie également l’édition après retour arrière.

### Lot 22 · Paramètres contextuels

Réalisé. Le panneau et l’arbre utilisent le même [inspecteur](../design/action-builder/src/inspector.ts), le [sélecteur de cibles](../design/action-builder/src/TargetPicker.ts) et l’[éditeur de paramètres](../design/action-builder/src/ParameterEditor.ts). Les choix suivent les champs, les règles actives, les réactions manuelles, les connecteurs, les pages, les étapes de validation, les actions globales et les capacités hôtes. La recherche filtre par nom ou identifiant. Une cible disparue reste visible et bloque l’application du brouillon.

Les expressions utilisent les types attendus et les résultats antérieurs accessibles. Un changement explicite de cible conserve les entrées de même nom et écarte les paramètres non déclarés par la nouvelle cible. Les états dynamiques partagent les contraintes du [moteur](../manager/actions/src/field-state.ts). Les [tests des deux vues](../design/action-builder/src/__tests__/inspector.spec.ts) vérifient la réouverture, les références, le changement de cible et le retour à une valeur fixe.

### Lot 23 · Branches et réutilisation

Réalisé. Le [panneau de séquence](../design/action-builder/src/sequence.ts) ouvre directement les branches imbriquées, les groupes parallèles et les traitements d’erreur. Le chemin cliquable, les compteurs et les diagnostics permettent de retrouver une étape. L’[éditeur des actions globales](../design/action-builder/src/inlineLibrary.ts) distingue les paramètres de l’appel de la définition partagée, affiche les usages et exclut les appels cycliques. L’application et l’annulation portent sur les deux brouillons. Voir les [tests des branches](../design/action-builder/src/__tests__/branches.spec.ts).

### Lot 24 · Vues synchronisées

**Réalisé.** Le [panneau de propriétés](../design/vue-settings-form/src/components/ActionSetter/index.ts) conserve une même [session d’édition](../design/action-builder/src/index.ts) entre la séquence, l’arbre avancé, le JSON et la simulation. Les vues retrouvent une étape grâce à son identifiant et une branche grâce à son propriétaire. Les événements hors clic sont préservés. Un JSON incorrect reste modifiable et restaurable. Une modification externe bloque l’application. Le rejeu utilise les définitions globales en attente sans les publier. Voir les [tests de synchronisation](../design/action-builder/src/__tests__/views.spec.ts) et le [parcours du playground](../examples/designer-playground/src/__tests__/action-builder.spec.ts).

### Lot 25 · Finition ergonomique

**Réalisé.** Navigation au clavier dans le résumé, la séquence et la barre de vues. Les changements de position et de nombre d’étapes sont annoncés en FR/EN/ES. Le focus revient à l’étape concernée ou à son point d’entrée. Le panneau abandonne le brouillon lors d’une nouvelle sélection et refuse une application tardive sur l’ancien bouton. Voir les [tests clavier](../design/action-builder/src/__tests__/keyboard.spec.ts) et [l’intégration dans le playground](../examples/designer-playground/src/__tests__/action-builder.spec.ts). Contrôle des quatre vues dans Chromium avec axe-core à 264 px, libellé long, trois langues et modes clair et sombre.

### Lot 26 · Recette et publication

**Réalisé.** La [recette automatisée](../examples/designer-playground/src/__tests__/action-acceptance.spec.ts) reconstruit les six séquences à partir des ressources de la palette et des deux exemples JSON publiés. Elle compare les documents et les décisions avant sauvegarde, après réouverture et après import restreint. Sans autorisation, les six actions sont bloquées. Après autorisation, les parcours d’accord, de passage à la finance, de correction et de refus retrouvent les mêmes résultats.

Les quatre installations isolées ont passé les contrôles de dépendances et de taille de la CI sans modification des budgets. Les totaux JS et CSS compressés sont de 692 725 octets pour Light, 809 953 pour Standard, 1 092 800 pour Business et 2 059 084 pour Full. Les fichiers de Monaco sont contrôlés séparément. Le parcours est disponible dans les guides [français](../manager/vue/docs/fr/guide/action-walkthrough.md) et [anglais](../manager/vue/docs/guide/action-walkthrough.md).
