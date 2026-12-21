// Examples use the receiver shown in the signature. Aliases share the same contract.
const methods = {
  'FormPath.deleteIn': [
    "values, 'address.city'",
    'Remove a nested key while keeping sibling properties.',
    'Supprime une clé imbriquée en conservant les propriétés voisines.',
  ],
  'FormPath.ensureIn': [
    "values, 'address.city', 'Paris'",
    'Initialize a missing path without overwriting an existing city.',
    'Initialise un chemin manquant sans écraser une ville déjà renseignée.',
  ],
  'FormPath.existIn': [
    "values, 'address.city'",
    'Test whether the path exists before deciding to initialize it.',
    'Teste l’existence du chemin avant de décider de l’initialiser.',
  ],
  'FormPath.getIn': [
    "values, 'address.city'",
    'Read a nested answer without creating missing intermediate objects.',
    'Lit une réponse imbriquée sans créer les objets intermédiaires manquants.',
  ],
  'FormPath.isPathPattern': [
    "'users.*.city'",
    'Recognize supported pattern representations before parsing. This does not check field existence.',
    'Reconnaît les représentations de motifs acceptées avant analyse sans vérifier l’existence du champ.',
  ],
  'FormPath.match': [
    "'users.*.city'",
    'Build a predicate to reuse against concrete field addresses.',
    'Construit un prédicat réutilisable sur les adresses concrètes des champs.',
  ],
  'FormPath.parse': [
    "'users.0.city'",
    'Prepare a reusable path for repeated lookups against different objects.',
    'Prépare un chemin réutilisable pour plusieurs lectures dans des objets différents.',
  ],
  'FormPath.setIn': [
    "values, 'address.city', 'Lyon'",
    'Write through the supplied path directly into the source object.',
    'Écrit directement dans l’objet source au chemin fourni.',
  ],
  'FormPath.transform': [
    "'users.2.city', /[0-9]/, id => Number(id)",
    'Filter path segments by regular expression and return the callback result.',
    'Filtre les segments par expression régulière et renvoie le résultat du rappel.',
  ],
  'Grid.id': [
    '{ minWidth: 200 }',
    'Derive an identifier from layout options to compare grid configurations.',
    'Déduit un identifiant des options de disposition pour comparer des configurations de grille.',
  ],
  'Schema.compile': [
    "expression, { currency: 'EUR' }",
    'Evaluate expressions throughout a structure with the supplied scope.',
    'Évalue les expressions de la structure avec le contexte fourni.',
  ],
  'Schema.enablePolyfills': [
    "['1.0']",
    'Activate previously registered migrations for the requested versions.',
    'Active les migrations préalablement enregistrées pour les versions demandées.',
  ],
  'Schema.getOrderProperties': [
    'schema',
    'Read children in display order before constructing the view.',
    'Lit les enfants dans l’ordre d’affichage avant de construire la vue.',
  ],
  'Schema.isSchemaInstance': [
    'input',
    'Check whether a received definition is already a schema before wrapping it.',
    'Vérifie si la définition reçue est déjà un schéma avant de l’encapsuler.',
  ],
  'Schema.registerCompiler': [
    'compileExpression',
    'Install the shared expression compiler before creating schemas that rely on it.',
    'Installe le compilateur partagé avant de créer les schémas qui en dépendent.',
  ],
  'Schema.registerPatches': [
    'normalizeLegacyLabels',
    'Register a transformation for incoming schemas. Install it once during startup.',
    'Enregistre une transformation des schémas entrants une seule fois au démarrage.',
  ],
  'Schema.registerPolyfills': [
    "'1.0', migrateLabels",
    'Store a compatibility patch under a version for later activation.',
    'Enregistre un correctif de compatibilité sous une version pour activation ultérieure.',
  ],
  'Schema.registerTypeDefaultComponents': [
    "{ string: 'Input' }",
    'Associate a schema type with a default renderer available in the registry.',
    'Associe un type de schéma à un composant par défaut disponible dans le registre.',
  ],
  'Schema.registerVoidComponents': [
    "['Panel']",
    'Identify layout components whose nodes carry no answer of their own.',
    'Identifie les composants de mise en page dont les nœuds ne portent aucune réponse propre.',
  ],
  'Schema.shallowCompile': [
    "expression, { currency: 'EUR' }",
    'Compile the current level while leaving nested structures for later processing.',
    'Compile le niveau courant et réserve les structures imbriquées à un traitement ultérieur.',
  ],
  'Schema.silent': [
    'true',
    'Control compiler error reporting globally. Restore the previous policy after a temporary change.',
    'Règle globalement le signalement des erreurs de compilation. Rétablissez le réglage après un changement temporaire.',
  ],
  'Shortcut.matchCode': [
    'pressedCode, expectedCode',
    'Compare a single key against the expected shortcut code.',
    'Compare une touche au code attendu par le raccourci.',
  ],
  'Shortcut.sortCodes': [
    'pressedCodes',
    'Normalize key order so equivalent combinations can be compared.',
    'Normalise l’ordre des touches pour comparer des combinaisons équivalentes.',
  ],
  'TreeNode.clone': [
    'selectedNodes',
    'Duplicate selected models before inserting them at the destination.',
    'Duplique les modèles sélectionnés avant insertion à destination.',
  ],
  'TreeNode.create': [
    "{ componentName: 'Input' }",
    'Construct a model from a node description with an optional parent.',
    'Construit un modèle à partir d’une description avec un parent facultatif.',
  ],
  'TreeNode.filterDraggable': [
    'selectedNodes',
    'Keep only nodes that allow dragging. Use the returned group for the gesture.',
    'Garde les nœuds qui autorisent le glissement. Utilisez le groupe renvoyé pour le geste.',
  ],
  'TreeNode.filterDroppable': [
    'selectedNodes, container',
    'Retain only nodes eligible for the proposed destination.',
    'Conserve uniquement les nœuds admissibles dans la destination proposée.',
  ],
  'TreeNode.filterResizable': [
    'selectedNodes',
    'Keep only nodes that allow resizing. Use the returned group for the gesture.',
    'Garde les nœuds qui autorisent le redimensionnement. Utilisez le groupe renvoyé pour le geste.',
  ],
  'TreeNode.filterRotatable': [
    'selectedNodes',
    'Keep only nodes that allow rotation. Use the returned group for the gesture.',
    'Garde les nœuds qui autorisent la rotation. Utilisez le groupe renvoyé pour le geste.',
  ],
  'TreeNode.filterRoundable': [
    'selectedNodes',
    'Keep only nodes that allow corner rounding. Use the returned group for the gesture.',
    'Garde les nœuds qui autorisent l’arrondi des angles. Utilisez le groupe renvoyé pour le geste.',
  ],
  'TreeNode.filterScalable': [
    'selectedNodes',
    'Keep only nodes that allow scaling. Use the returned group for the gesture.',
    'Garde les nœuds qui autorisent la mise à l’échelle. Utilisez le groupe renvoyé pour le geste.',
  ],
  'TreeNode.filterTranslatable': [
    'selectedNodes',
    'Keep only nodes that allow translation. Use the returned group for the gesture.',
    'Garde les nœuds qui autorisent la translation. Utilisez le groupe renvoyé pour le geste.',
  ],
  'TreeNode.findById': [
    "'billing'",
    'Look up a registered node by identifier. Verify membership in the active tree.',
    'Recherche un nœud enregistré par identifiant. Vérifiez son appartenance à l’arbre actif.',
  ],
  'TreeNode.remove': [
    'selectedNodes',
    'Remove a group together so nested selections are handled in one operation.',
    'Supprime un groupe en tenant compte des sélections imbriquées.',
  ],
  'TreeNode.sort': [
    'selectedNodes',
    'Order selected nodes by tree position before a grouped insertion.',
    'Ordonne les nœuds selon leur position dans l’arbre avant insertion groupée.',
  ],
  'actionSession.add': [
    'parentId, actionKind',
    'Insert a step under its parent. Supply a global ID when referencing a shared action.',
    'Insère une étape sous son parent. Fournissez un identifiant global pour référencer une action partagée.',
  ],
  'actionSession.dispatch': [
    'editCommand',
    'Apply an editor command to the active draft. Check diagnostics before publishing.',
    'Applique une commande au brouillon actif. Vérifiez les diagnostics avant publication.',
  ],
  'actionSession.refresh': [
    '',
    'Synchronize the editor with its source after an external change.',
    'Synchronise l’éditeur avec sa source après un changement externe.',
  ],
  'arrayBaseMixin.mixin': [
    'ArrayWidget',
    'Attach array helpers to the target component before adding it to the registry.',
    'Associe les outils de tableau au composant avant son ajout au registre.',
  ],
  'arrayField.insert': [
    "1, { city: 'Lyon' }",
    'Insert at the zero-based index without overwriting the row there.',
    'Insère à l’indice indiqué, compté depuis zéro, sans écraser la ligne en place.',
  ],
  'arrayField.move': [
    '2, 0',
    'Move the third row to the front. Requery addresses after the move.',
    'Place la troisième ligne en tête. Relancez la recherche des adresses après le déplacement.',
  ],
  'arrayField.moveDown': [
    '1',
    'Shift one position toward the end. The last row wraps to the start.',
    'Descend d’une place. La dernière ligne passe en première position.',
  ],
  'arrayField.moveUp': [
    '0',
    'Shift one position toward the start. The first row wraps to the end.',
    'Remonte d’une place. La première ligne passe en dernière position.',
  ],
  'arrayField.moveValue': [
    '2, 0',
    'Move the third row to the front. Requery addresses after the move.',
    'Place la troisième ligne en tête. Relancez la recherche des adresses après le déplacement.',
  ],
  'arrayField.pop': [
    '',
    'Remove the last row. Check the length first if one row must remain.',
    'Retire la dernière ligne. Contrôlez la longueur avant l’appel si une ligne doit rester.',
  ],
  'arrayField.push': [
    "{ city: 'Lyon' }",
    'Append rows after the last item. Await the operation before querying the new index.',
    'Ajoute les lignes à la fin. Attendez la fin de l’opération avant de rechercher le nouvel indice.',
  ],
  'arrayField.remove': [
    '1',
    'Delete the second row and reindex the following fields.',
    'Supprime la deuxième ligne et réindexe les champs suivants.',
  ],
  'arrayField.shift': [
    '',
    'Remove the first row. The former second row becomes index zero.',
    'Retire la première ligne. La deuxième passe à l’indice zéro.',
  ],
  'arrayField.spliceValue': [
    "1, 2, [{ city: 'Lyon' }]",
    'Replace two consecutive rows from index one with one item. Prefer insert or remove for a single edit.',
    'Remplace deux lignes à partir de l’indice un par un élément. Utilisez insert ou remove pour une opération simple.',
  ],
  'arrayField.unshift': [
    "{ city: 'Lyon' }",
    'Insert before index zero and shift existing field addresses.',
    'Insère avant la première ligne et décale les adresses des champs existants.',
  ],
  'autorun.effect': [
    '() => { console.log(price) }, [price]',
    'Schedule a side effect inside autorun when its dependencies change.',
    'Programme une action dans autorun lors d’un changement des dépendances.',
  ],
  'autorun.memo': [
    '() => format(price), [price]',
    'Reuse a calculation across autorun executions while the dependency list is stable.',
    'Réutilise un calcul entre exécutions tant que les dépendances restent stables.',
  ],
  'choiceMatrix.apply': [
    'current, config',
    'Apply the edited translation matrix to the current choices with the supplied configuration.',
    'Applique la matrice de traduction modifiée aux choix courants selon la configuration fournie.',
  ],
  'compileFormDocuments.validateBindings': [
    'form.values',
    'Check the current data against compiled field bindings before submission.',
    'Vérifie les données courantes face aux liaisons compilées avant soumission.',
  ],
  'connectorActions.dispose': [
    '',
    'Release connector action resources when replacing the active document.',
    'Libère les ressources des actions de connexion au remplacement du document.',
  ],
  'connectorActions.register': [
    'registry, actionDocument',
    'Bind connector actions to the registry before running document events.',
    'Relie les actions de connexion au registre avant exécution des événements du document.',
  ],
  'connectorActions.run': [
    'item, controller.signal',
    'Run one connector action. Pass a cancellation signal when the owner can close during the request.',
    'Exécute une action de connexion. Passez un signal d’annulation si la vue peut fermer pendant la requête.',
  ],
  'connectorReactionSource.execute': [
    'read, controller.signal',
    'Resolve inputs through the supplied reader and forward cancellation to the request.',
    'Résout les entrées avec le lecteur fourni et transmet l’annulation à la requête.',
  ],
  'connectorSecrets.clear': [
    '',
    'Remove cached header values when ending the user session.',
    'Retire les valeurs d’en-têtes mémorisées à la fermeture de session.',
  ],
  'connectorSecrets.resolve': [
    'connector, header',
    'Look up the runtime secret for one header when constructing the request.',
    'Recherche le secret associé à un en-tête lors de la construction de la requête.',
  ],
  'connectorSecrets.set': [
    'connector, header, token',
    'Associate a runtime value with a connector header. Keep credentials outside saved JSON.',
    'Associe une valeur à un en-tête du connecteur en mémoire. Gardez les secrets hors du JSON enregistré.',
  ],
  'cursor.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'cursor.setDragEndPosition': [
    'pointerPosition',
    'Record the release position before clearing drag state.',
    'Enregistre le point de relâchement avant de réinitialiser le glissement.',
  ],
  'cursor.setDragStartPosition': [
    'pointerPosition',
    'Capture the origin before computing drag deltas.',
    'Mémorise le point de départ avant de calculer les écarts.',
  ],
  'cursor.setDragType': [
    'CursorDragType.Resize',
    'Identify the active gesture so tools distinguish resizing from movement.',
    'Identifie le geste actif pour distinguer le redimensionnement du déplacement.',
  ],
  'cursor.setPosition': [
    'pointerPosition',
    'Record the pointer coordinates and recalculate movement since the last update.',
    'Enregistre les coordonnées et recalcule le déplacement depuis la dernière mise à jour.',
  ],
  'cursor.setStatus': [
    'CursorStatus.Dragging',
    'Enter the dragging phase so position updates also track displacement from the start.',
    'Active le glissement pour suivre aussi le déplacement depuis le départ.',
  ],
  'cursor.setStyle': [
    "'crosshair'",
    'Apply a CSS cursor across workspace windows during a tool interaction.',
    'Applique un curseur CSS aux fenêtres des espaces de travail pendant une interaction.',
  ],
  'cursor.setType': [
    'CursorType.Selection',
    'Switch the interaction mode for selecting canvas elements.',
    'Change le mode d’interaction pour sélectionner les éléments du canevas.',
  ],
  'dataDocument.applyPatch': [
    "{ baseRevision: 12, revision: 13, operations: [{ op: 'replace', path: '/city', value: 'Lyon' }] }",
    'Apply an incremental update against its stated base revision.',
    'Applique une modification incrémentale à partir de la révision de référence indiquée.',
  ],
  'dataDocument.dispose': [
    '',
    'Stop synchronizing the session after saving pending edits.',
    'Arrête la synchronisation de la session après sauvegarde des modifications.',
  ],
  'dataDocument.exportData': [
    '',
    'Read published data. Check validation and conflicts before assuming the latest draft was accepted.',
    'Lit les données publiées. Vérifiez la validation et les conflits avant de considérer le dernier brouillon comme accepté.',
  ],
  'dataDocument.replaceData': [
    'serverData, 12',
    'Supply a complete newer revision from the server and inspect any conflicts.',
    'Fournit une révision complète plus récente du serveur et permet de vérifier les conflits.',
  ],
  'dataDocument.resolveConflicts': [
    'true',
    'Keep the local draft with true or restore the baseline with false.',
    'Conserve le brouillon local avec true ou restaure la référence avec false.',
  ],
  'dataDocument.validateDraft': [
    '',
    'Return a validated copy of the draft without publishing it. Invalid data throws DocumentValidationError.',
    'Renvoie une copie validée du brouillon sans la publier. Des données invalides déclenchent DocumentValidationError.',
  ],
  'dataNode.contains': [
    'otherNode',
    'Check membership in a branch before invalidating dependent readers.',
    'Vérifie l’appartenance à une branche avant d’invalider les lectures dépendantes.',
  ],
  'dataNode.isEqual': [
    'otherNode',
    'Compare node identity in the dependency tree independently of displayed values.',
    'Compare les nœuds dans l’arbre de dépendances indépendamment des valeurs affichées.',
  ],
  'dataSchemaResources.absolute': [
    "origin, '#/definitions/address'",
    'Compute the absolute reference before comparing links from different origins.',
    'Calcule la référence absolue avant de comparer des liens d’origines différentes.',
  ],
  'dataSchemaResources.resolve': [
    "origin, '#/definitions/address'",
    'Look up the referenced schema relative to its originating resource.',
    'Recherche le schéma référencé relativement à sa ressource d’origine.',
  ],
  'documentI18n.resolve': [
    'source, localLayer',
    'Resolve display text from translation layers with the source as fallback.',
    'Résout le texte à afficher à partir des traductions avec le texte source en repli.',
  ],
  'documentI18n.resolveWithOrigin': [
    'localLayer, fallbackLayer',
    'Resolve a localized value together with its source to diagnose fallback behavior.',
    'Résout une valeur localisée avec son origine pour diagnostiquer les replis.',
  ],
  'documentMessages.conflictMessage': [
    "['address.city']",
    'Present conflicting paths together so the editor can ask for a resolution.',
    'Présente ensemble les chemins en conflit pour demander une résolution.',
  ],
  'documentMessages.documentError': [
    'error',
    'Convert a document failure into a message suitable for the editor.',
    'Convertit une erreur de document en message destiné à l’éditeur.',
  ],
  'documentMessages.message': [
    "label, { name: 'city' }",
    'Format a localized label with named substitution values.',
    'Formate un libellé localisé avec des valeurs de substitution nommées.',
  ],
  'documentMessages.validationMessage': [
    'detail, code',
    'Format a validation detail using the diagnostic code when available.',
    'Formate un détail de validation avec le code de diagnostic disponible.',
  ],
  'dragMoveEvent.transformCoordinates': [
    '',
    'Normalize pointer coordinates before comparing the event with canvas rectangles.',
    'Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.',
  ],
  'dragStartEvent.transformCoordinates': [
    '',
    'Normalize pointer coordinates before comparing the event with canvas rectangles.',
    'Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.',
  ],
  'dragStopEvent.transformCoordinates': [
    '',
    'Normalize pointer coordinates before comparing the event with canvas rectangles.',
    'Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.',
  ],
  'effectContext.consume': [
    '',
    'Retrieve the value provided by the surrounding effect registration.',
    'Récupère la valeur fournie lors de l’enregistrement des effets englobants.',
  ],
  'effectContext.provide': [
    'form',
    'Expose a value during registration so nested effects share one context.',
    'Expose une valeur lors de l’enregistrement pour partager un contexte entre effets imbriqués.',
  ],
  'engine.applyRule': [
    "'discount'",
    'Apply the selected rule to current data and inspect its outcome.',
    'Applique la règle sélectionnée aux données actuelles et examine son résultat.',
  ],
  'engine.attachEvents': [
    'container, window',
    'Connect the event drivers to the host and its window after mounting.',
    'Relie les pilotes d’événements au conteneur et à sa fenêtre après montage.',
  ],
  'engine.available': [
    "'discount'",
    'Check rule availability before offering a manual action.',
    'Vérifie la disponibilité de la règle avant de proposer une action manuelle.',
  ],
  'engine.createNode': [
    "{ componentName: 'Input' }",
    'Construct a model bound to this engine. Append it to a container to display it.',
    'Construit un modèle lié au moteur. Ajoutez-le à un conteneur pour l’afficher.',
  ],
  'engine.detachEvents': [
    'container',
    'Release the drivers attached to this container before replacing its DOM.',
    'Détache les pilotes de ce conteneur avant de remplacer son DOM.',
  ],
  'engine.dispatch': [
    'clickEvent',
    'Forward a constructed editor event to subscribers through the current event context.',
    'Transmet un événement du designer aux abonnés avec le contexte courant.',
  ],
  'engine.evaluate': [
    '',
    'Evaluate the rule set against current values after loading a new document.',
    'Évalue les règles avec les valeurs actuelles après chargement d’un document.',
  ],
  'engine.evaluateRule': [
    "'discount'",
    'Evaluate a single named rule to inspect its outcome.',
    'Évalue une règle nommée pour examiner son résultat.',
  ],
  'engine.findMovingNodes': [
    '',
    'Collect the nodes participating in the current drag for a drop check.',
    'Rassemble les nœuds du glissement courant pour vérifier un dépôt.',
  ],
  'engine.findNodeById': [
    "'billing'",
    'Look up a model by designer identifier, independently of its data path.',
    'Recherche un modèle par identifiant du designer indépendamment du chemin de données.',
  ],
  'engine.getAllSelectedNodes': [
    '',
    'Collect the selected models before running a bulk operation.',
    'Rassemble les modèles sélectionnés avant une opération groupée.',
  ],
  'engine.init': [
    '',
    'Prepare the engine services during creation, before mounting the designer.',
    'Prépare les services du moteur à la création avant montage du designer.',
  ],
  'engine.mount': [
    '',
    'Activate the designer lifecycle once the host is ready. Pair with unmount.',
    'Active le cycle de vie du designer une fois l’hôte prêt. Prévoyez un appel à unmount.',
  ],
  'engine.setCurrentTree': [
    'savedTree',
    'Load the tree for the active workspace. Save pending edits first.',
    'Charge l’arbre de l’espace actif. Sauvegardez les modifications en attente au préalable.',
  ],
  'engine.start': [
    '',
    'Start rule observation when the form becomes active. Pair with stop on teardown.',
    'Active le suivi des règles à l’ouverture du formulaire. Prévoyez stop à la fermeture.',
  ],
  'engine.stop': [
    '',
    'Stop automatic rule observation before releasing the associated form.',
    'Arrête le suivi automatique des règles avant de libérer le formulaire.',
  ],
  'engine.subscribe': [
    'event => console.log(event)',
    'Listen for subsequent notifications. Retain the subscription handle for cleanup.',
    'Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.',
  ],
  'engine.subscribeTo': [
    'MouseClickEvent, event => console.log(event)',
    'Filter notifications by event class before running the listener.',
    'Filtre les notifications par classe d’événement avant d’exécuter l’écouteur.',
  ],
  'engine.subscribeWith': [
    "'mouse:click', event => console.log(event)",
    'Subscribe by event type string. Use the exact type published by the driver.',
    'Écoute un événement par son type textuel. Utilisez le type exact publié par le pilote.',
  ],
  'engine.unmount': [
    '',
    'Release the engine lifecycle when closing the editor. Export the tree first.',
    'Termine le cycle de vie à la fermeture de l’éditeur. Exportez d’abord l’arbre.',
  ],
  'engine.unsubscribe': [
    'subscriptionId',
    'Remove one subscription with the identifier obtained at registration.',
    'Retire un abonnement avec l’identifiant obtenu à l’inscription.',
  ],
  'eventDriver.addEventListener': [
    "'click', handleClick",
    'Register a DOM handler through the driver. Keep the same callback for removal.',
    'Enregistre un gestionnaire DOM via le pilote. Conservez le même rappel pour le retrait.',
  ],
  'eventDriver.attach': [
    'container',
    'Start listening on the mounted host. Keep its reference for detach.',
    'Commence l’écoute sur le conteneur monté. Conservez sa référence pour detach.',
  ],
  'eventDriver.batchAddEventListener': [
    "'click', handleClick",
    'Register a DOM handler through the driver. Keep the same callback for removal.',
    'Enregistre un gestionnaire DOM via le pilote. Conservez le même rappel pour le retrait.',
  ],
  'eventDriver.batchRemoveEventListener': [
    "'click', handleClick",
    'Detach the registered function using the original event type and capture option.',
    'Détache la fonction enregistrée avec le type et l’option de capture d’origine.',
  ],
  'eventDriver.detach': [
    'container',
    'Release listeners on the same host before replacing it.',
    'Libère les écouteurs sur le même conteneur avant remplacement.',
  ],
  'eventDriver.eventTarget': [
    "'click'",
    'Resolve the event target used by this driver for the requested event type.',
    'Détermine la cible utilisée par ce pilote pour le type d’événement demandé.',
  ],
  'eventDriver.removeEventListener': [
    "'click', handleClick",
    'Detach the registered function using the original event type and capture option.',
    'Détache la fonction enregistrée avec le type et l’option de capture d’origine.',
  ],
  'field.destroy': [
    'false',
    'Remove the field model. Pass false when its stored value must survive removal.',
    'Retire le modèle du champ. Passez false pour conserver sa valeur après suppression.',
  ],
  'field.dispose': [
    '',
    'Run registered cleanup callbacks and remove effects owned by the field.',
    'Exécute les fonctions de nettoyage et retire les effets associés au champ.',
  ],
  'field.getState': [
    'state => state.visible',
    'Project state through a callback. Only the selected value is returned here.',
    'Lit l’état à travers un rappel. Ici seule la visibilité est renvoyée.',
  ],
  'field.inject': [
    '{ focus: () => input.focus() }',
    'Register callable actions under names that consumers can pass to invoke.',
    'Enregistre des actions sous des noms utilisables avec invoke.',
  ],
  'field.invoke': [
    "'focus'",
    'Call a previously injected action. Further arguments are forwarded to the handler.',
    'Appelle une action injectée au préalable. Les arguments suivants sont transmis au gestionnaire.',
  ],
  'field.locate': [
    "'address.city'",
    'Compute the model address and data path. Let the factory handle this when creating fields.',
    'Calcule l’adresse du modèle et le chemin de données. À la création, laissez cette tâche à la fabrique.',
  ],
  'field.match': [
    "'users.*.city'",
    'Check one field against a selector before handling a shared event.',
    'Vérifie si ce champ correspond au sélecteur avant de traiter un événement partagé.',
  ],
  'field.modify': [
    '',
    'Mark the field as modified without supplying a new value.',
    'Marque le champ comme modifié sans fournir de nouvelle valeur.',
  ],
  'field.notify': [
    "'address:updated', { city: 'Lyon' }",
    'Publish a named event with a payload for subscribers. Update values separately.',
    'Publie un événement nommé avec ses données pour les abonnés. Modifiez les valeurs séparément.',
  ],
  'field.onBlur': [
    '',
    'Signal loss of focus and trigger checks registered for blur.',
    'Signale la perte de focus et déclenche les contrôles associés.',
  ],
  'field.onFocus': [
    '',
    'Signal entry into the control so the model can track active interaction.',
    'Signale l’entrée dans le contrôle pour que le modèle suive l’interaction active.',
  ],
  'field.onInit': [
    '',
    'Signal model initialization to effects. Creation normally invokes this hook automatically.',
    'Signale l’initialisation aux effets. La création du modèle appelle normalement ce point d’entrée.',
  ],
  'field.onInput': [
    "'Lyon'",
    'Process a user edit, marking the field modified and running input checks.',
    'Traite une saisie utilisateur, marque le champ modifié et lance les contrôles associés.',
  ],
  'field.onMount': [
    '',
    'Signal that the view is attached. Pair with onUnmount when writing a custom binding.',
    'Signale le montage de la vue. Prévoyez onUnmount dans une liaison personnalisée.',
  ],
  'field.onUnmount': [
    '',
    'Signal detachment to lifecycle listeners when the view goes away.',
    'Prévient les abonnés au cycle de vie lors du retrait de la vue.',
  ],
  'field.query': [
    "'.city'",
    'Resolve a relative selector from this address. Use take to read the first match.',
    'Résout un sélecteur relatif depuis cette adresse. Utilisez take pour lire le premier résultat.',
  ],
  'field.queryFeedbacks': [
    "{ type: 'error' }",
    'Select feedback by severity before displaying a summary. Reading messages leaves them in place.',
    'Sélectionne les messages par gravité pour construire un récapitulatif sans les effacer.',
  ],
  'field.reset': [
    '',
    'Restore the initial value and reset interaction state for this field.',
    'Rétablit la valeur initiale et réinitialise l’état de saisie du champ.',
  ],
  'field.setComponent': [
    "'Input', { placeholder: 'Paris' }",
    'Choose the renderer and its initial props. Register the name in the rendering layer.',
    'Choisit le composant de rendu et ses propriétés initiales. Enregistrez son nom dans la couche de rendu.',
  ],
  'field.setComponentProps': [
    "{ placeholder: 'Paris' }",
    'Merge props into the current control. Existing unrelated keys survive.',
    'Fusionne les propriétés avec celles du contrôle en conservant les autres clés.',
  ],
  'field.setContent': [
    "'Détails'",
    'Supply content to the renderer independently of form values.',
    'Fournit le contenu à afficher indépendamment des valeurs du formulaire.',
  ],
  'field.setData': [
    "{ source: 'catalog' }",
    'Attach application metadata to the model. Read it through field.data.',
    'Associe des métadonnées applicatives au modèle. Relisez-les dans field.data.',
  ],
  'field.setDataSource': [
    "[{ label: 'France', value: 'FR' }]",
    'Supply choices to the control. Store the selected code separately as the field value.',
    'Fournit les choix au contrôle. Enregistrez le code sélectionné séparément dans la valeur du champ.',
  ],
  'field.setDecorator': [
    "'FormItem'",
    'Choose the wrapper that displays the label and feedback around the control.',
    'Choisit le conteneur qui affiche le libellé et les messages autour du contrôle.',
  ],
  'field.setDecoratorProps': [
    "{ class: 'compact' }",
    'Update wrapper options independently of the inner input props.',
    'Modifie les options du conteneur indépendamment des propriétés du contrôle.',
  ],
  'field.setDescription': [
    "'Code postal'",
    'Update the help text available to the decorator independently of validation messages.',
    'Modifie le texte d’aide accessible au décorateur indépendamment des messages de validation.',
  ],
  'field.setDisplay': [
    "'hidden'",
    'Hide the view while retaining its data. Use the visible mode to show it again.',
    'Masque la vue en conservant ses données. Le mode visible rétablit l’affichage.',
  ],
  'field.setFeedback': [
    "{ type: 'error', code: 'stock', messages: ['Stock épuisé'] }",
    'Group messages by severity and code. Pass an empty message list for the same group to clear it.',
    'Regroupe les messages par gravité et code. Passez une liste vide pour effacer ce groupe.',
  ],
  'field.setInitialValue': [
    "'Paris'",
    'Change the reset baseline. Use setValue for a current edit.',
    'Modifie la référence de réinitialisation. Utilisez setValue pour la saisie courante.',
  ],
  'field.setLoading': [
    'true',
    'Expose a pending load to the view. Set it back to false in finally even if the request fails.',
    'Signale un chargement à la vue. Rétablissez false dans finally même en cas d’échec.',
  ],
  'field.setPattern': [
    "'readOnly'",
    'Switch to read-only interaction while keeping the value available for display.',
    'Passe en lecture seule et garde la valeur disponible à l’affichage.',
  ],
  'field.setRequired': [
    'true',
    'Make an empty value fail the required check on the next validation.',
    'Rend une valeur vide invalide au prochain contrôle du caractère obligatoire.',
  ],
  'field.setSelfErrors': [
    "['Code invalide']",
    'Report a blocking error on this field. Child messages have their own owners.',
    'Signale une erreur bloquante sur ce champ. Les messages des enfants restent associés à leurs champs.',
  ],
  'field.setSelfSuccesses': [
    "['OK']",
    'Show a local confirmation. Clear it when the checked value changes.',
    'Affiche une confirmation locale. Effacez-la quand la valeur vérifiée change.',
  ],
  'field.setSelfWarnings': [
    "['Stock faible']",
    'Show a local warning without introducing a validation error.',
    'Affiche un avertissement local sans déclencher d’erreur de validation.',
  ],
  'field.setState': [
    'state => { state.visible = true }',
    'Apply related state changes in one callback. The callback receives the writable state.',
    'Applique plusieurs changements dans un rappel qui reçoit l’état modifiable.',
  ],
  'field.setSubmitting': [
    'true',
    'Signal an ongoing submission to controls. The application still has to send the request.',
    'Signale aux contrôles une soumission en cours. L’application doit encore envoyer la requête.',
  ],
  'field.setTitle': [
    "'Destination'",
    'Change the displayed label while preserving the field address.',
    'Modifie le libellé affiché en conservant l’adresse du champ.',
  ],
  'field.setValidating': [
    'true',
    'Expose the progress of a custom check. Call validate to execute registered rules.',
    'Indique qu’un contrôle personnalisé est en cours. Appelez validate pour exécuter les règles enregistrées.',
  ],
  'field.setValidator': [
    '{ maxLength: 30 }',
    'Replace the field validation configuration. Call validate to check the current input immediately.',
    'Remplace la configuration de validation. Appelez validate pour vérifier immédiatement la saisie.',
  ],
  'field.setValidatorRule': [
    "'maxLength', 30",
    'Change one named constraint while preserving unrelated rules.',
    'Modifie une contrainte par son nom en conservant les autres règles.',
  ],
  'field.setValue': [
    "'Lyon'",
    'Set the current value programmatically. Use onInput for edits made by the user.',
    'Définit la valeur par programmation. Utilisez onInput pour les modifications utilisateur.',
  ],
  'field.submit': [
    'value => save(value)',
    'Validate before passing the submitted value to the persistence callback.',
    'Valide avant de transmettre la valeur au rappel de sauvegarde.',
  ],
  'field.validate': [
    '',
    'Run field validation and await completion before advancing to the next step.',
    'Lance la validation du champ. Attendez son résultat avant de passer à l’étape suivante.',
  ],
  'flow.back': [
    '',
    'Return to the preceding step in the active flow.',
    'Revient à l’étape précédente du parcours actif.',
  ],
  'flow.goTo': [
    "'review'",
    'Request navigation to a specific step and check the result before updating the view.',
    'Demande une étape précise. Vérifiez le résultat avant de modifier la vue.',
  ],
  'form.clearErrors': [
    "'users.*.city'",
    'Remove error messages from matching data fields. The next validation may recreate them.',
    'Efface les erreurs des champs de données correspondants. La prochaine validation peut les recréer.',
  ],
  'form.clearFormGraph': [
    "'users.*', false",
    'Remove matching models while retaining values with forceClear disabled.',
    'Retire les modèles ciblés et conserve les valeurs quand forceClear est désactivé.',
  ],
  'form.clearSuccesses': [
    "'users.*.city'",
    'Clear confirmations after an edit without resetting answers.',
    'Retire les confirmations après modification sans réinitialiser les réponses.',
  ],
  'form.clearWarnings': [
    "'users.*.city'",
    'Clear warnings for matching fields while retaining errors.',
    'Efface les avertissements des champs ciblés en conservant les erreurs.',
  ],
  'form.createArrayField': [
    "{ name: 'rows' }",
    'Register a repeating field and use its row operations to keep child addresses synchronized.',
    'Enregistre une liste. Utilisez ses opérations pour synchroniser les adresses des enfants.',
  ],
  'form.createObjectField': [
    "{ name: 'address' }",
    'Create a model for nested answers grouped under one key.',
    'Crée un modèle de réponses imbriquées sous une clé commune.',
  ],
  'form.createVoidField': [
    "{ name: 'panel' }",
    'Register a layout node that groups fields without adding a key to their data path.',
    'Enregistre un nœud de disposition qui regroupe les champs sans ajouter de clé au chemin de données.',
  ],
  'form.deleteInitialValuesIn': [
    "'address.city'",
    'Remove the reset baseline at this path independently of current answers.',
    'Supprime la référence de réinitialisation à ce chemin indépendamment des réponses courantes.',
  ],
  'form.deleteValuesIn': [
    "'address.city'",
    'Remove a key from current answers. Its initial value remains available for reset.',
    'Supprime une clé des réponses courantes. Sa valeur initiale reste disponible pour la réinitialisation.',
  ],
  'form.existInitialValuesIn': [
    "'address.city'",
    'Check whether the initial document supplies a key before changing its default.',
    'Vérifie si le document initial contient la clé avant de modifier sa valeur par défaut.',
  ],
  'form.existValuesIn': [
    "'address.city'",
    'Check path presence before assigning a default. An empty string is still a value.',
    'Teste la présence du chemin avant de fournir une valeur par défaut. Une chaîne vide reste une valeur.',
  ],
  'form.getFieldState': [
    "'city', state => state.title",
    'Read a property of the matching field model. Query values directly for unmounted data.',
    'Lit une propriété du modèle ciblé. Interrogez directement les valeurs pour les données sans modèle.',
  ],
  'form.getFormGraph': [
    '',
    'Capture the field states for later restoration with setFormGraph.',
    'Capture les états des champs pour les restaurer avec setFormGraph.',
  ],
  'form.getFormState': [
    'state => state.visible',
    'Project state through a callback. Only the selected value is returned here.',
    'Lit l’état à travers un rappel. Ici seule la visibilité est renvoyée.',
  ],
  'form.getInitialValuesIn': [
    "'address.city'",
    'Read the reset baseline for comparison with getValuesIn at the same path.',
    'Lit la référence de réinitialisation à comparer avec getValuesIn au même chemin.',
  ],
  'form.getValuesIn': [
    "'address.city'",
    'Read a nested answer even when its control has not yet mounted.',
    'Lit une réponse imbriquée même avant montage du contrôle.',
  ],
  'form.query': [
    "'users.*.city'",
    'Select registered models matching a path. Run the query again after changing the row structure.',
    'Sélectionne les modèles enregistrés correspondant au chemin. Relancez la recherche après modification des lignes.',
  ],
  'form.removeEffects': [
    "'preview'",
    'Detach the effect group using the same key supplied to addEffects.',
    'Retire le groupe d’effets avec la clé fournie à addEffects.',
  ],
  'form.reset': [
    "'address.city'",
    'Restore the selected field from its initial value without resetting unrelated fields.',
    'Rétablit la valeur initiale du champ ciblé en conservant les autres champs.',
  ],
  'form.setEffects': [
    '() => onFormValuesChange(f => console.log(f.values))',
    'Replace the main effect registrations. Use addEffects for a separately removable group.',
    'Remplace les effets principaux. Utilisez addEffects pour un groupe que vous souhaitez retirer séparément.',
  ],
  'form.setFormGraph': [
    'savedGraph',
    'Restore a graph captured earlier. Use setValues for a document containing answers alone.',
    'Restaure un graphe précédemment capturé. Utilisez setValues pour un document contenant uniquement les réponses.',
  ],
  'form.setFormState': [
    'state => { state.visible = true }',
    'Apply related state changes in one callback. The callback receives the writable state.',
    'Applique plusieurs changements dans un rappel qui reçoit l’état modifiable.',
  ],
  'form.setInitialValues': [
    "{ city: 'Lyon' }",
    'Define the values used by later resets after loading a document.',
    'Définit les valeurs utilisées lors des prochaines réinitialisations après chargement d’un document.',
  ],
  'form.setInitialValuesIn': [
    "'address.city', 'Paris'",
    'Set the reset default for one nested key.',
    'Définit la valeur de réinitialisation d’une clé imbriquée.',
  ],
  'form.unsubscribe': [
    'subscriptionId',
    'Pass the ID returned by subscribe to stop a single listener.',
    'Passez l’identifiant renvoyé par subscribe pour arrêter un seul écouteur.',
  ],
  'formPath.concat': [
    "'city'",
    'Build a new descendant path. Use a concrete base without wildcards.',
    'Construit un nouveau chemin descendant à partir d’une base sans joker.',
  ],
  'formPath.deleteIn': [
    'values',
    'Delete the addressed property directly on the source object.',
    'Supprime la propriété ciblée directement dans l’objet source.',
  ],
  'formPath.ensureIn': [
    "values, 'Paris'",
    'Supply a fallback at the current path while retaining existing answers.',
    'Fournit une valeur de repli au chemin courant et conserve les réponses existantes.',
  ],
  'formPath.existIn': [
    'values',
    'Test key presence before writing a default, including falsy values.',
    'Teste la présence de la clé avant écriture, même si sa valeur vaut false.',
  ],
  'formPath.forEach': [
    'key => console.log(key)',
    'Visit concrete segments from root to leaf, including numeric indices.',
    'Parcourt les segments de la racine à la feuille, indices numériques compris.',
  ],
  'formPath.getIn': [
    'values',
    'Follow this path in the supplied object. Missing keys yield undefined.',
    'Suit ce chemin dans l’objet fourni. Une clé absente donne undefined.',
  ],
  'formPath.includes': [
    "'users'",
    'Check a prefix on a concrete path. A match in the middle is insufficient.',
    'Teste un préfixe du chemin concret. Une occurrence au milieu ne suffit pas.',
  ],
  'formPath.map': [
    'String',
    'Return an array of transformed segments, one per key.',
    'Renvoie un tableau contenant une transformation par segment.',
  ],
  'formPath.match': [
    "'users.0.city'",
    'Compare a concrete address with a pattern. Two wildcard patterns cannot be compared.',
    'Compare une adresse concrète avec un motif. Deux motifs à jokers ne peuvent être comparés.',
  ],
  'formPath.matchAliasGroup': [
    "'panel.city', 'city'",
    'Check both the structural address and its data alias for a grouped selector.',
    'Teste l’adresse structurelle et son alias de données pour un sélecteur groupé.',
  ],
  'formPath.parent': [
    '',
    'Return a path without its last segment. The original remains intact.',
    'Renvoie un chemin sans son dernier segment en conservant l’original.',
  ],
  'formPath.pop': [
    '',
    'Return a path without its last segment. The original remains intact.',
    'Renvoie un chemin sans son dernier segment en conservant l’original.',
  ],
  'formPath.push': [
    "'city'",
    'Build a new descendant path. Use a concrete base without wildcards.',
    'Construit un nouveau chemin descendant à partir d’une base sans joker.',
  ],
  'formPath.reduce': [
    "(s, k) => s + '/' + k, ''",
    'Fold segments left to right with an explicit initial accumulator.',
    'Combine les segments de gauche à droite avec un accumulateur initial explicite.',
  ],
  'formPath.setIn': [
    "values, 'Lyon'",
    'Write into the supplied object at this path. Clone first to isolate a draft.',
    'Écrit dans l’objet fourni à ce chemin. Copiez-le avant pour isoler un brouillon.',
  ],
  'formPath.slice': [
    '0, 2',
    'Keep the first two segments in a new path. The end index is excluded.',
    'Conserve les deux premiers segments dans un nouveau chemin. La borne finale est exclue.',
  ],
  'formPath.splice': [
    '1, 1, 3',
    'Replace the second segment in a copy to address another row.',
    'Remplace le deuxième segment dans une copie pour cibler une autre ligne.',
  ],
  'formPath.toArr': [
    '',
    'Copy the segments. Editing the array leaves the path unchanged.',
    'Copie les segments. Modifier le tableau laisse le chemin intact.',
  ],
  'formPath.toString': [
    '',
    'Read the complete path for logging or use as an address key.',
    'Lit le chemin complet pour les journaux ou comme clé d’adresse.',
  ],
  'formPath.transform': [
    '/^[0-9]+$/, (...ids) => ids',
    'Pass matching segments as separate callback arguments and return its result.',
    'Passe les segments retenus comme arguments séparés du rappel et renvoie son résultat.',
  ],
  'getEditorLoader.config': [
    'loaderOptions',
    'Set loader options before the first initialization so assets resolve correctly.',
    'Définit les options avant la première initialisation pour localiser les ressources.',
  ],
  'getEditorLoader.init': [
    '',
    'Initialize the configured editor loader before creating an editor instance.',
    'Initialise le chargeur configuré avant de créer une instance de l’éditeur.',
  ],
  'graph.getGraph': [
    '',
    'Capture model states by address for restoration in the same form structure.',
    'Capture les états par adresse pour les restaurer dans la même structure.',
  ],
  'graph.setGraph': [
    'savedGraph',
    'Apply previously captured model states to the associated form.',
    'Applique au formulaire associé les états précédemment capturés.',
  ],
  'heart.addLifeCycles': [
    "'preview', [listener]",
    'Register a group under a stable key so it can be removed separately.',
    'Enregistre un groupe sous une clé stable pour pouvoir le retirer séparément.',
  ],
  'heart.buildLifeCycles': [
    '[listener]',
    'Normalize listener registrations before attaching them to a group.',
    'Normalise les écouteurs avant de les associer à un groupe.',
  ],
  'heart.clear': [
    '',
    'Remove primary listeners, external groups and subscriptions when releasing the owner.',
    'Supprime les écouteurs principaux, groupes externes et abonnements en fin de vie.',
  ],
  'heart.hasLifeCycles': [
    "'preview'",
    'Check the external group registry before installing handlers twice.',
    'Interroge le registre des groupes externes pour éviter une double installation.',
  ],
  'heart.notify': [
    "{ city: 'Lyon' }",
    'Deliver a payload to registered observers after the change.',
    'Transmet les données aux observateurs inscrits après la modification.',
  ],
  'heart.publish': [
    "'save', form.values",
    'Deliver the event to primary and external listeners, then notify subscribers.',
    'Transmet l’événement aux écouteurs principaux et externes puis prévient les abonnés.',
  ],
  'heart.removeLifeCycles': [
    "'preview'",
    'Detach just the named group. Other groups keep receiving events.',
    'Détache le groupe indiqué. Les autres continuent à recevoir les événements.',
  ],
  'heart.setLifeCycles': [
    '[listener]',
    'Replace the primary listeners while retaining separately keyed groups.',
    'Remplace les écouteurs principaux en conservant les groupes nommés.',
  ],
  'heart.subscribe': [
    'event => console.log(event)',
    'Listen for subsequent notifications. Retain the subscription handle for cleanup.',
    'Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.',
  ],
  'heart.unsubscribe': [
    'subscriptionId',
    'Remove one subscription with the identifier obtained at registration.',
    'Retire un abonnement avec l’identifiant obtenu à l’inscription.',
  ],
  'history.clear': [
    '',
    'Discard history entries when switching to an unrelated project.',
    'Efface les entrées de l’historique lors du passage à un autre projet.',
  ],
  'history.goTo': [
    '0',
    'Request a specific snapshot by index using the order returned by list.',
    'Demande un instantané par indice dans l’ordre renvoyé par list.',
  ],
  'history.guardNavigation': [
    'confirmNavigation',
    'Install a guard to check pending changes before history navigation.',
    'Installe un contrôle des changements en attente avant navigation dans l’historique.',
  ],
  'history.list': [
    '',
    'Read the available snapshots to populate a navigation menu.',
    'Lit les instantanés disponibles pour construire un menu de navigation.',
  ],
  'history.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'history.push': [
    "'rename'",
    'Record the current state as a named undo step after an edit.',
    'Enregistre l’état courant comme étape d’annulation nommée après modification.',
  ],
  'history.redo': [
    '',
    'Advance to the next recorded state after an undo.',
    'Avance à l’état enregistré suivant après une annulation.',
  ],
  'history.undo': [
    '',
    'Restore the previous snapshot when available. Redo can revisit the later snapshot.',
    'Restaure l’instantané précédent si disponible. Redo permet de revenir au suivant.',
  ],
  'httpRecorder.begin': [
    "'GET', '/cities'",
    'Start a request trace before sending it so the outcome can be attached.',
    'Démarre une trace avant l’envoi de la requête pour pouvoir y associer son résultat.',
  ],
  'httpRecorder.snapshot': [
    '',
    'Capture recorded requests for display in the debugger.',
    'Capture les requêtes enregistrées pour affichage dans le débogueur.',
  ],
  'keyDownEvent.preventDefault': [
    '',
    'Suppress the native browser action when the editor handles the key.',
    'Bloque l’action native du navigateur quand l’éditeur traite la touche.',
  ],
  'keyDownEvent.stopPropagation': [
    '',
    'Stop propagation to ancestors. Cancel the default action separately if needed.',
    'Arrête la propagation aux ancêtres. Annulez séparément l’action par défaut si nécessaire.',
  ],
  'keyUpEvent.preventDefault': [
    '',
    'Suppress the native browser action when the editor handles the key.',
    'Bloque l’action native du navigateur quand l’éditeur traite la touche.',
  ],
  'keyUpEvent.stopPropagation': [
    '',
    'Stop propagation to ancestors. Cancel the default action separately if needed.',
    'Arrête la propagation aux ancêtres. Annulez séparément l’action par défaut si nécessaire.',
  ],
  'keyboard.addKeyCode': [
    'keyCode',
    'Record a pressed key until the matching release.',
    'Enregistre une touche enfoncée jusqu’à son relâchement.',
  ],
  'keyboard.excludes': [
    'keyCode',
    'Check that a key is absent before handling an unmodified gesture.',
    'Vérifie l’absence d’une touche avant de traiter un geste simple.',
  ],
  'keyboard.handleKeyboard': [
    'keyEvent, eventContext',
    'Process a key event against shortcuts for the supplied workspace.',
    'Traite un événement clavier avec les raccourcis de l’espace indiqué.',
  ],
  'keyboard.handleModifiers': [
    'keyEvent',
    'Synchronize modifier flags with the incoming keyboard event.',
    'Synchronise les modificateurs avec l’événement clavier reçu.',
  ],
  'keyboard.includes': [
    'keyCode',
    'Test the tracked key state before acting on a repeated keyboard event.',
    'Teste l’état enregistré de la touche avant de traiter une répétition.',
  ],
  'keyboard.isKeyDown': [
    'keyCode',
    'Test the tracked key state before acting on a repeated keyboard event.',
    'Teste l’état enregistré de la touche avant de traiter une répétition.',
  ],
  'keyboard.isModifier': [
    'keyCode',
    'Identify modifier keys before matching the main shortcut key.',
    'Identifie les modificateurs avant de comparer la touche principale.',
  ],
  'keyboard.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'keyboard.matchCodes': [
    'eventContext',
    'Compare active keys with shortcuts in the current workspace context.',
    'Compare les touches actives aux raccourcis dans le contexte de travail courant.',
  ],
  'keyboard.preventCodes': [
    '',
    'Check whether active shortcuts require suppressing browser defaults.',
    'Vérifie si les raccourcis actifs nécessitent de bloquer le comportement du navigateur.',
  ],
  'keyboard.removeKeyCode': [
    'keyCode',
    'Remove a released key from the active combination.',
    'Retire une touche relâchée de la combinaison active.',
  ],
  'keyboard.requestClean': [
    '250',
    'Schedule cleanup of tracked keys to avoid keeping a stale combination.',
    'Programme le nettoyage des touches pour éviter une combinaison persistante.',
  ],
  'layoutObserver.disconnect': [
    '',
    'Release observed targets when the view is destroyed.',
    'Libère les cibles observées à la destruction de la vue.',
  ],
  'layoutObserver.observe': [
    'container',
    'Watch the mounted element for layout changes before measuring overlays.',
    'Surveille les changements de disposition de l’élément monté avant mesure des surcouches.',
  ],
  'lifeCycle.buildListener': [
    "['save', onSave]",
    'Prepare a listener from the constructor arguments before dispatch.',
    'Prépare un écouteur à partir des arguments du constructeur avant la diffusion.',
  ],
  'lifeCycle.notify': [
    "'save', form.values",
    'Forward the payload and optional context to the matching listener.',
    'Transmet les données et le contexte éventuel à l’écouteur correspondant.',
  ],
  'lruMap.assign': [
    "[['city', 'Paris']]",
    'Replace entries from an iterable of pairs. Exceeding capacity throws an overflow error.',
    'Remplace les entrées à partir de paires itérables. Un dépassement de capacité déclenche une erreur.',
  ],
  'lruMap.clear': [
    '',
    'Remove every cached entry when switching data sets.',
    'Supprime toutes les entrées en cache lors du changement de jeu de données.',
  ],
  'lruMap.delete': [
    "'city'",
    'Evict a single key while retaining the other cached results.',
    'Évince une clé en conservant les autres résultats mémorisés.',
  ],
  'lruMap.entries': [
    '',
    'Iterate key and value pairs from oldest to newest for an ordered export.',
    'Parcourt les paires clé et valeur de la plus ancienne à la plus récente pour un export ordonné.',
  ],
  'lruMap.find': [
    "'city'",
    'Read a value without updating eviction order. A miss yields undefined.',
    'Lit sans modifier l’ordre d’éviction. Une clé absente donne undefined.',
  ],
  'lruMap.forEach': [
    '(value, key) => console.log(key, value), undefined',
    'Visit entries in order. The callback receives the value before the key.',
    'Parcourt les entrées dans l’ordre. Le rappel reçoit la valeur avant la clé.',
  ],
  'lruMap.get': [
    "'city'",
    'Read a value and promote the entry to most recently used.',
    'Lit une valeur et place l’entrée parmi les plus récemment utilisées.',
  ],
  'lruMap.has': [
    "'city'",
    'Check membership without promoting the entry or reading its value.',
    'Teste la présence sans promouvoir l’entrée ni lire sa valeur.',
  ],
  'lruMap.keys': [
    '',
    'Iterate keys in eviction order to inspect the oldest candidates.',
    'Parcourt les clés dans l’ordre d’éviction pour examiner les plus anciennes.',
  ],
  'lruMap.set': [
    "'city', 'Paris'",
    'Write a value and evict the oldest entry when capacity is exceeded.',
    'Inscrit une valeur et évince la plus ancienne entrée en cas de dépassement.',
  ],
  'lruMap.shift': [
    '',
    'Evict the least recently used entry and return its key and value, or undefined if empty.',
    'Évince l’entrée la moins récemment utilisée et renvoie sa clé et sa valeur ou undefined si le cache est vide.',
  ],
  'lruMap.toJSON': [
    '',
    'Produce a serializable cache description for inspection.',
    'Produit une description sérialisable du cache pour inspection.',
  ],
  'lruMap.toString': [
    '',
    'Produce a readable diagnostic representation of the current entries.',
    'Produit une représentation lisible des entrées pour le diagnostic.',
  ],
  'lruMap.values': [
    '',
    'Iterate cached values without promoting them through get.',
    'Parcourt les valeurs sans les promouvoir par un appel à get.',
  ],
  'lruMap[Symbol.iterator]': [
    '',
    'Iterate key and value pairs from oldest to newest for an ordered export.',
    'Parcourt les paires clé et valeur de la plus ancienne à la plus récente pour un export ordonné.',
  ],
  'mouseClickEvent.transformCoordinates': [
    '',
    'Normalize pointer coordinates before comparing the event with canvas rectangles.',
    'Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.',
  ],
  'mouseDoubleClickEvent.transformCoordinates': [
    '',
    'Normalize pointer coordinates before comparing the event with canvas rectangles.',
    'Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.',
  ],
  'mouseMoveEvent.transformCoordinates': [
    '',
    'Normalize pointer coordinates before comparing the event with canvas rectangles.',
    'Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.',
  ],
  'moveHelper.calcClosestNode': [
    'point, viewport',
    'Find the drop candidate near the pointer in the supplied viewport.',
    'Recherche la cible de dépôt proche du pointeur dans la vue indiquée.',
  ],
  'moveHelper.calcClosestOffsetRect': [
    'viewport, direction',
    'Compute the local insertion rectangle for an overlay inside the canvas.',
    'Calcule le rectangle d’insertion local pour une surcouche dans le canevas.',
  ],
  'moveHelper.calcClosestPosition': [
    'point, viewport',
    'Determine the insertion side from the pointer position and target geometry.',
    'Détermine le côté d’insertion à partir du pointeur et de la géométrie cible.',
  ],
  'moveHelper.calcClosestRect': [
    'viewport, direction',
    'Compute the insertion rectangle for the selected side in screen coordinates.',
    'Calcule le rectangle d’insertion du côté choisi en coordonnées écran.',
  ],
  'moveHelper.dragDrop': [
    'dropOptions',
    'Handle release over the candidate before ending the drag session.',
    'Traite le relâchement sur la cible avant de terminer le glissement.',
  ],
  'moveHelper.dragEnd': [
    '',
    'Finish the gesture and release temporary drag state after the last update.',
    'Termine le geste et libère l’état temporaire après la dernière mise à jour.',
  ],
  'moveHelper.dragMove': [
    'dragOptions',
    'Refresh the drop candidate as the pointer crosses containers.',
    'Actualise la cible de dépôt quand le pointeur change de conteneur.',
  ],
  'moveHelper.dragStart': [
    'dragOptions',
    'Capture starting geometry before processing pointer updates.',
    'Capture la géométrie de départ avant de traiter les déplacements.',
  ],
  'moveHelper.getClosestLayout': [
    'viewport',
    'Read the candidate container layout before positioning a drop indicator.',
    'Lit la disposition du conteneur candidat avant de placer l’indicateur de dépôt.',
  ],
  'moveHelper.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'moveHelper.trigger': [
    'dragEvent',
    'Publish the current drag event to editor listeners.',
    'Diffuse l’événement de glissement aux écouteurs du designer.',
  ],
  'numberSummary.add': [
    '19.95',
    'Accumulate one row value. Use a separate accumulator per column.',
    'Cumule une valeur de ligne. Utilisez un accumulateur distinct par colonne.',
  ],
  'numberSummary.result': [
    '',
    'Read the aggregate after all relevant rows have been added.',
    'Lit le résultat agrégé après ajout de toutes les lignes pertinentes.',
  ],
  'objectField.addProperty': [
    "'city', 'Paris'",
    'Write a named child value into the object before binding its control.',
    'Inscrit la valeur d’une propriété dans l’objet avant de connecter son contrôle.',
  ],
  'objectField.existProperty': [
    "'city'",
    'Check whether the object contains the named property before adding it.',
    'Vérifie la présence de la propriété dans l’objet avant de l’ajouter.',
  ],
  'objectField.removeProperty': [
    "'city'",
    'Delete the child key instead of storing an empty string.',
    'Supprime la clé enfant au lieu d’enregistrer une chaîne vide.',
  ],
  'observable.box': [
    '0',
    'Wrap a scalar for reactive reads and writes through get() and set().',
    'Encapsule un scalaire pour lire et écrire de manière réactive via get() et set().',
  ],
  'observable.computed': [
    '() => order.qty * order.price',
    'Derive a value from the observables read by the calculation.',
    'Calcule une valeur à partir des observables lus pendant le calcul.',
  ],
  'observable.deep': [
    "{ address: { city: 'Paris' } }",
    'Track nested changes so reading a city establishes a dependency.',
    'Suit les changements imbriqués pour que la lecture de la ville crée une dépendance.',
  ],
  'observable.ref': [
    'externalModel',
    'Track the reference when replacing a model managed outside the reactive system.',
    'Suit la référence lors du remplacement d’un modèle géré hors du système réactif.',
  ],
  'observable.shallow': [
    '{ rows: [] }',
    'Track top-level changes. Replace rows to signal an update to nested data.',
    'Suit les modifications de premier niveau. Remplacez rows pour signaler une modification interne.',
  ],
  'operation.dispatch': [
    'clickEvent',
    'Forward a constructed editor event to subscribers through the current event context.',
    'Transmet un événement du designer aux abonnés avec le contexte courant.',
  ],
  'operation.from': [
    'savedState',
    'Restore the serialized representation into the current model before resuming edits.',
    'Restaure la représentation sérialisée dans le modèle courant avant de reprendre les modifications.',
  ],
  'operation.serialize': [
    '',
    'Extract a portable description for restoration with from. Save it before replacing the model.',
    'Extrait une description réutilisable avec from. Sauvegardez-la avant de remplacer le modèle.',
  ],
  'operation.snapshot': [
    "'rename'",
    'Request a history entry for the current edit. Use snapshotNow on the operation for immediate capture.',
    'Demande une entrée d’historique pour la modification. Utilisez snapshotNow sur l’opération pour une capture immédiate.',
  ],
  'operation.snapshotNow': [
    "'rename'",
    'Record the operation immediately before another edit changes its state.',
    'Enregistre immédiatement l’opération avant qu’une autre modification change son état.',
  ],
  'prepareFormDocumentReconciliation.migrate': [
    'variant, choices',
    'Apply reviewed path decisions to a data variant during schema migration.',
    'Applique les décisions de chemins à une variante pendant la migration du schéma.',
  ],
  'prepareFormDocumentReconciliation.resolve': [
    'choices',
    'Resolve pending mapping decisions before accepting the reconciled documents.',
    'Résout les correspondances en attente avant acceptation des documents réconciliés.',
  ],
  'query.forEach': [
    'field => console.log(field.title)',
    'Visit each match for its side effects. Use map to collect results.',
    'Parcourt les résultats pour exécuter une action. Utilisez map pour collecter les résultats.',
  ],
  'query.get': [
    "'title'",
    'Read one property from the first matching field. An empty query yields undefined.',
    'Lit une propriété du premier champ trouvé. Une recherche vide donne undefined.',
  ],
  'query.getIn': [
    "'componentProps.placeholder'",
    'Read a nested property on the first model using a path relative to that model.',
    'Lit une propriété imbriquée du premier modèle avec un chemin relatif à celui-ci.',
  ],
  'query.initialValue': [
    '',
    'Read the first match’s reset baseline for comparison with value().',
    'Lit la valeur initiale du premier résultat pour la comparer à value().',
  ],
  'query.map': [
    'field => field.title',
    'Return one result per matching model. An empty selection produces an empty array.',
    'Renvoie un résultat par modèle trouvé. Une sélection vide donne un tableau vide.',
  ],
  'query.reduce': [
    '(count, field) => count + Number(field.visible), 0',
    'Fold matches into a single result. The seed also covers an empty selection.',
    'Cumule les résultats en une seule valeur. La valeur de départ couvre aussi une sélection vide.',
  ],
  'query.value': [
    '',
    'Read the current answer of the first match. Use map to inspect every row.',
    'Lit la réponse courante du premier résultat. Utilisez map pour parcourir toutes les lignes.',
  ],
  'reactionSession.discard': [
    '',
    'Abandon pending edits and return to the source state.',
    'Abandonne les changements en attente pour revenir à l’état source.',
  ],
  'reactionSession.dispatch': [
    'editCommand',
    'Apply an editor command to the active draft. Check diagnostics before publishing.',
    'Applique une commande au brouillon actif. Vérifiez les diagnostics avant publication.',
  ],
  'reactionSession.refresh': [
    '',
    'Synchronize the editor with its source after an external change.',
    'Synchronise l’éditeur avec sa source après un changement externe.',
  ],
  'reactionSession.replace': [
    'editedDocument',
    'Replace the entire edited structure in one operation after parsing the source.',
    'Remplace toute la structure éditée en une opération après analyse de la source.',
  ],
  'reactionSources.cancel': [
    "'cities'",
    'Cancel a pending source when its input changes before completion.',
    'Annule une source en attente si son entrée change avant la fin.',
  ],
  'reactionSources.dispose': [
    '',
    'Release all active sources when discarding the form session.',
    'Libère toutes les sources actives à la fermeture de session.',
  ],
  'reactionSources.run': [
    "'cities'",
    'Start the named source to refresh dependent choices.',
    'Démarre la source nommée pour actualiser les choix dépendants.',
  ],
  'roundedFooterSummary.add': [
    '19.95',
    'Accumulate one row value. Use a separate accumulator per column.',
    'Cumule une valeur de ligne. Utilisez un accumulateur distinct par colonne.',
  ],
  'roundedFooterSummary.result': [
    '',
    'Read the aggregate after all relevant rows have been added.',
    'Lit le résultat agrégé après ajout de toutes les lignes pertinentes.',
  ],
  'roundedFooterSummary.sumParts': [
    '',
    'Read the parts of the sum before formatting a rounded footer.',
    'Lit les composantes de la somme avant formatage du pied de tableau arrondi.',
  ],
  'ruleInspector.clearHistory': [
    '',
    'Remove recorded events before starting a fresh diagnostic run.',
    'Retire les événements enregistrés avant un nouveau diagnostic.',
  ],
  'ruleInspector.onTrace': [
    'trace',
    'Feed a rule execution trace into the inspector for later analysis.',
    'Transmet une trace d’exécution à l’inspecteur pour analyse.',
  ],
  'ruleInspector.reset': [
    '',
    'Reset inspector state when switching scenarios.',
    'Réinitialise l’inspecteur lors du changement de scénario.',
  ],
  'ruleInspector.subscribe': [
    '() => refreshPanel()',
    'Refresh a panel when inspector state changes. Release the listener on unmount.',
    'Actualise un panneau quand l’inspecteur change. Libérez l’écouteur au démontage.',
  ],
  'scenarioRequestCheck.observe': [
    "'GET', '/cities'",
    'Record a request for comparison with the scenario’s expectations.',
    'Enregistre une requête pour comparaison avec les attentes du scénario.',
  ],
  'scenarioRequestCheck.result': [
    '',
    'Read the request check after pending scenario requests finish.',
    'Lit le bilan des requêtes après la fin des appels du scénario.',
  ],
  'schema.addPatternProperty': [
    "'^code_', { type: 'string' }",
    'Describe dynamic keys by pattern. The example covers keys starting with code_.',
    'Décrit des clés dynamiques par motif. Cet exemple cible les clés commençant par code_.',
  ],
  'schema.addProperty': [
    "'city', { type: 'string' }",
    'Attach a named property and return the new child schema for further edits.',
    'Ajoute une propriété nommée et renvoie le schéma enfant à compléter.',
  ],
  'schema.compile': [
    "{ currency: 'EUR' }",
    'Resolve expressions against the supplied scope before producing field options.',
    'Résout les expressions avec le contexte fourni avant de produire les options du champ.',
  ],
  'schema.findDefinitions': [
    "'#/definitions/address'",
    'Look up a reusable definition from a reference before building its field.',
    'Recherche une définition réutilisable à partir d’une référence avant de construire le champ.',
  ],
  'schema.fromJSON': [
    "{ type: 'string', title: 'Destination' }",
    'Load a plain definition into the node and rebuild nested schemas.',
    'Charge une définition simple dans le nœud et reconstruit les schémas imbriqués.',
  ],
  'schema.mapPatternProperties': [
    '(node, pattern) => pattern',
    'Collect one result for each pattern declaration, independently of current answers.',
    'Collecte un résultat par motif déclaré indépendamment des réponses courantes.',
  ],
  'schema.reducePatternProperties': [
    '(count, child) => count + 1, 0',
    'Accumulate a result across child schemas. Start with zero to count declarations.',
    'Cumule un résultat sur les schémas enfants. Partez de zéro pour compter les déclarations.',
  ],
  'schema.reduceProperties': [
    '(count, child) => count + 1, 0',
    'Accumulate a result across child schemas. Start with zero to count declarations.',
    'Cumule un résultat sur les schémas enfants. Partez de zéro pour compter les déclarations.',
  ],
  'schema.removePatternProperty': [
    "'^code_'",
    'Remove a pattern by its original expression rather than a matching field name.',
    'Supprime le motif avec son expression d’origine et non avec un nom de champ correspondant.',
  ],
  'schema.removeProperty': [
    "'city'",
    'Detach a named child and return the removed schema for reuse.',
    'Détache un enfant nommé et renvoie son schéma pour réutilisation.',
  ],
  'schema.setAdditionalItems': [
    "{ type: 'number' }",
    'Describe extra array entries beyond the positions defined by a tuple.',
    'Décrit les éléments supplémentaires au-delà des positions définies par un tuple.',
  ],
  'schema.setAdditionalProperties': [
    "{ type: 'string' }",
    'Describe object properties outside the explicitly named entries.',
    'Décrit les propriétés de l’objet en dehors des clés explicitement nommées.',
  ],
  'schema.setItems': [
    "{ type: 'string' }",
    'Define the schema used for array entries. The actual rows belong in form values.',
    'Définit le schéma des éléments du tableau. Les lignes se trouvent dans les valeurs du formulaire.',
  ],
  'schema.setPatternProperties': [
    "{ '^code_': { type: 'string' } }",
    'Configure several key patterns at once using their expressions as keys.',
    'Configure plusieurs motifs à la fois avec leurs expressions comme clés.',
  ],
  'schema.setProperties': [
    "{ city: { type: 'string' } }",
    'Build named child nodes with this schema as their parent.',
    'Construit les enfants nommés en leur donnant ce schéma comme parent.',
  ],
  'schema.toFieldProps': [
    '',
    'Convert the node into field creation options for the core model.',
    'Convertit le nœud en options de création d’un champ du moteur.',
  ],
  'screen.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'screen.resetSize': [
    '',
    'Restore default dimensions after a fixed-size preview.',
    'Rétablit les dimensions par défaut après un aperçu à taille fixe.',
  ],
  'screen.setBackground': [
    "'#ffffff'",
    'Change the preview background to check contrast around the form.',
    'Modifie le fond de l’aperçu pour vérifier le contraste autour du formulaire.',
  ],
  'screen.setFlip': [
    'true',
    'Change the orientation flag used by the preview.',
    'Modifie l’indicateur d’orientation de l’aperçu.',
  ],
  'screen.setScale': [
    '0.75',
    'Set preview zoom as a factor. One restores the original scale.',
    'Règle le facteur de zoom. La valeur un rétablit l’échelle initiale.',
  ],
  'screen.setSize': [
    '375, 812',
    'Set preview width and height to test a specific device.',
    'Fixe la largeur et la hauteur pour simuler un appareil précis.',
  ],
  'screen.setStatus': [
    'ScreenStatus.Resizing',
    'Expose an ongoing resize to tools observing the preview.',
    'Signale un redimensionnement aux outils qui observent l’aperçu.',
  ],
  'screen.setType': [
    'ScreenType.Mobile',
    'Switch the preview device mode. Set dimensions separately when needed.',
    'Change le mode de l’aperçu. Réglez séparément les dimensions si nécessaire.',
  ],
  'selection.add': [
    "'shipping'",
    'Extend the selection without dropping previously selected nodes.',
    'Étend la sélection en conservant les nœuds déjà retenus.',
  ],
  'selection.batchSafeSelect': [
    'candidates',
    'Replace the selection only if the candidate list contains at least one entry.',
    'Remplace la sélection uniquement si la liste contient au moins un candidat.',
  ],
  'selection.batchSelect': [
    "['billing', 'shipping']",
    'Replace the current selection with the supplied group.',
    'Remplace la sélection courante par le groupe fourni.',
  ],
  'selection.clear': [
    '',
    'Deselect everything while preserving the document.',
    'Vide la sélection en conservant le document.',
  ],
  'selection.crossAddTo': [
    'node',
    'Extend a range toward a sibling or deselect an already selected target.',
    'Étend une plage vers un voisin ou désélectionne une cible déjà retenue.',
  ],
  'selection.has': [
    "'billing'",
    'Check selection membership before toggling a toolbar action.',
    'Teste l’appartenance à la sélection avant d’activer une action de la barre d’outils.',
  ],
  'selection.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'selection.mapIds': [
    '[first, second]',
    'Normalize nodes to identifiers before a grouped selection.',
    'Convertit les nœuds en identifiants avant une sélection groupée.',
  ],
  'selection.remove': [
    "'billing'",
    'Deselect one identifier while leaving the model in the tree.',
    'Désélectionne un identifiant en laissant le modèle dans l’arbre.',
  ],
  'selection.safeSelect': [
    'candidate',
    'Select a node when supplied. An absent candidate leaves the selection unchanged.',
    'Sélectionne le nœud fourni. Un candidat absent laisse la sélection intacte.',
  ],
  'selection.select': [
    "'billing'",
    'Replace the selection with one node addressed by ID.',
    'Remplace la sélection par un seul nœud identifié par sa clé.',
  ],
  'selection.trigger': [
    '',
    'Notify selection observers after updating the selected identifiers.',
    'Prévient les observateurs après modification des identifiants sélectionnés.',
  ],
  'shortcut.handler': [
    'eventContext',
    'Run the shortcut action with the active editor context after a match.',
    'Exécute le raccourci avec le contexte actif après correspondance.',
  ],
  'shortcut.match': [
    'pressedCodes, eventContext',
    'Resolve a key combination in the active context and handle a match.',
    'Résout une combinaison dans le contexte actif et traite la correspondance.',
  ],
  'shortcut.matched': [
    'true, eventContext',
    'Pass a successful match and context to the shortcut’s action logic.',
    'Transmet une correspondance positive et le contexte à la logique du raccourci.',
  ],
  'shortcut.matcher': [
    'pressedCodes',
    'Test a candidate key combination using this shortcut’s matcher.',
    'Teste une combinaison candidate avec le comparateur du raccourci.',
  ],
  'shortcut.parseCodes': [
    'shortcutCodes',
    'Normalize the shortcut definition before comparing keystrokes.',
    'Normalise la définition du raccourci avant comparaison des touches.',
  ],
  'shortcut.preventCodes': [
    'pressedCodes',
    'Check whether these keys should suppress native handling.',
    'Vérifie si ces touches doivent bloquer le traitement natif.',
  ],
  'structureSession.discard': [
    '',
    'Abandon pending edits and return to the source state.',
    'Abandonne les changements en attente pour revenir à l’état source.',
  ],
  'structureSession.dispatch': [
    'editCommand',
    'Apply an editor command to the active draft. Check diagnostics before publishing.',
    'Applique une commande au brouillon actif. Vérifiez les diagnostics avant publication.',
  ],
  'structureSession.refresh': [
    '',
    'Synchronize the editor with its source after an external change.',
    'Synchronise l’éditeur avec sa source après un changement externe.',
  ],
  'structureSession.replace': [
    'editedDocument',
    'Replace the entire edited structure in one operation after parsing the source.',
    'Remplace toute la structure éditée en une opération après analyse de la source.',
  ],
  'structureSource.read': [
    'source, JSON.parse',
    'Parse source text through the supplied reader before replacing the draft.',
    'Analyse le texte via le lecteur fourni avant remplacement du brouillon.',
  ],
  'structureSource.write': [
    'editedDocument',
    'Serialize the edited structure for display in the source editor.',
    'Sérialise la structure modifiée pour affichage dans l’éditeur de source.',
  ],
  'subscribable.dispatch': [
    'clickEvent',
    'Forward a constructed editor event to subscribers through the current event context.',
    'Transmet un événement du designer aux abonnés avec le contexte courant.',
  ],
  'subscribable.notify': [
    "{ city: 'Lyon' }",
    'Deliver a payload to registered observers after the change.',
    'Transmet les données aux observateurs inscrits après la modification.',
  ],
  'subscribable.subscribe': [
    'event => console.log(event)',
    'Listen for subsequent notifications. Retain the subscription handle for cleanup.',
    'Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.',
  ],
  'subscribable.unsubscribe': [
    'subscriptionId',
    'Remove one subscription with the identifier obtained at registration.',
    'Retire un abonnement avec l’identifiant obtenu à l’inscription.',
  ],
  'trackConnectorInputs.changed': [
    '',
    'Check previously read inputs before applying an asynchronous result that may be stale.',
    'Vérifie les entrées déjà lues avant application d’un résultat asynchrone potentiellement périmé.',
  ],
  'trackConnectorInputs.read': [
    "'address.city'",
    'Read through the tracker so the input participates in later change detection.',
    'Lit via le suivi pour inclure cette entrée dans la détection des changements.',
  ],
  'tracker.dispose': [
    '',
    'Release dependencies after the tracked view unmounts.',
    'Libère les dépendances après démontage de la vue suivie.',
  ],
  'tracker.track': [
    '() => order.qty',
    'Collect dependencies while the callback runs. Dispose the tracker when its owner leaves.',
    'Collecte les dépendances pendant le rappel. Libérez le suivi à la disparition de son propriétaire.',
  ],
  'transformHelper.addRulerSnapLine': [
    'guide',
    'Add a persistent alignment candidate for later gestures.',
    'Ajoute un guide d’alignement pour les gestes suivants.',
  ],
  'transformHelper.calcAroundSnapLines': [
    'dragRect',
    'Compare dragged bounds with nearby nodes to find alignment guides.',
    'Compare la zone déplacée aux nœuds voisins pour trouver les guides d’alignement.',
  ],
  'transformHelper.calcAroundSpaceBlocks': [
    'dragRect',
    'Measure nearby gaps to display spacing hints during movement.',
    'Mesure les intervalles voisins pour afficher les espacements pendant le déplacement.',
  ],
  'transformHelper.calcBaseResize': [
    'node',
    'Compute the reference geometry before applying deltas to this node.',
    'Calcule la géométrie de référence avant d’appliquer les écarts au nœud.',
  ],
  'transformHelper.calcBaseTranslate': [
    'node',
    'Compute the reference geometry before applying deltas to this node.',
    'Calcule la géométrie de référence avant d’appliquer les écarts au nœud.',
  ],
  'transformHelper.calcDragStartStore': [
    'selectedNodes',
    'Capture initial measurements for every selected node in a grouped gesture.',
    'Mémorise les mesures initiales des nœuds sélectionnés pour un geste groupé.',
  ],
  'transformHelper.calcRulerSnapLines': [
    'dragRect',
    'Compute alignment candidates against ruler guides for the dragged bounds.',
    'Calcule les alignements possibles avec les guides des règles pour la zone déplacée.',
  ],
  'transformHelper.calcViewportNodes': [
    '',
    'Collect visible candidates before computing alignment and spacing.',
    'Rassemble les candidats visibles avant de calculer alignements et espacements.',
  ],
  'transformHelper.dragEnd': [
    '',
    'Finish the gesture and release temporary drag state after the last update.',
    'Termine le geste et libère l’état temporaire après la dernière mise à jour.',
  ],
  'transformHelper.dragMove': [
    '',
    'Refresh the transform from the current cursor and starting geometry.',
    'Actualise la transformation selon le curseur courant et la géométrie initiale.',
  ],
  'transformHelper.dragStart': [
    'dragOptions',
    'Capture starting geometry before processing pointer updates.',
    'Capture la géométrie de départ avant de traiter les déplacements.',
  ],
  'transformHelper.eachViewportNodes': [
    'node => console.log(node)',
    'Visit candidates in the viewport for a custom alignment pass.',
    'Parcourt les candidats de la vue pour un calcul d’alignement personnalisé.',
  ],
  'transformHelper.findRulerSnapLine': [
    "'guide-1'",
    'Look up a ruler guide by ID before editing it.',
    'Recherche un guide de règle par identifiant avant modification.',
  ],
  'transformHelper.getNodeRect': [
    'node',
    'Read the node bounds used for transformation calculations.',
    'Lit les limites du nœud utilisées dans les calculs de transformation.',
  ],
  'transformHelper.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'transformHelper.removeRulerSnapLine': [
    "'guide-1'",
    'Retire a guide by ID so later gestures ignore it.',
    'Retire un guide par identifiant pour les gestes suivants.',
  ],
  'transformHelper.resize': [
    'node, applySize',
    'Pass resizing information to a handler that updates component dimensions.',
    'Transmet le redimensionnement à un rappel qui actualise les dimensions du composant.',
  ],
  'transformHelper.translate': [
    'node, applyTranslation',
    'Apply movement through a handler that adapts offsets to component properties.',
    'Applique le déplacement via un rappel qui adapte les écarts aux propriétés du composant.',
  ],
  'translationPreviews.branch': [
    'node',
    'Inspect translation targets under a selected subtree.',
    'Examine les cibles de traduction sous une branche sélectionnée.',
  ],
  'translationPreviews.forBinding': [
    'binding, rows',
    'Compute preview information for a binding with its repeated row context.',
    'Calcule les informations d’aperçu d’une liaison dans le contexte des lignes répétées.',
  ],
  'translationPreviews.preview': [
    'target',
    'Render a translation target for review before committing messages.',
    'Prépare un aperçu de la traduction ciblée avant validation des messages.',
  ],
  'treeNode.allowAppend': [
    '[inputNode]',
    'Check a group against container restrictions before appending children.',
    'Vérifie un groupe selon les contraintes du conteneur avant ajout des enfants.',
  ],
  'treeNode.allowClone': [
    '',
    'Check whether the node permits duplication before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise la duplication avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowDelete': [
    '',
    'Check whether the node permits deletion before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise la suppression avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowDrag': [
    '',
    'Check whether the node permits dragging before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise le glissement avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowDrop': [
    'container',
    'Check whether this node may enter the proposed parent before moving it.',
    'Vérifie si ce nœud peut rejoindre le parent proposé avant de le déplacer.',
  ],
  'treeNode.allowResize': [
    '',
    'Check whether the node permits resizing before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise le redimensionnement avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowRotate': [
    '',
    'Check whether the node permits rotation before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise la rotation avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowRound': [
    '',
    'Check whether the node permits corner rounding before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise l’arrondi des angles avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowScale': [
    '',
    'Check whether the node permits scaling before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise la mise à l’échelle avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.allowSibling': [
    '[inputNode]',
    'Check whether candidates may be inserted beside this node before showing the drop zone.',
    'Vérifie si les candidats peuvent être insérés à côté du nœud avant d’afficher la zone de dépôt.',
  ],
  'treeNode.allowTranslate': [
    '',
    'Check whether the node permits translation before enabling the tool. The check leaves the tree intact.',
    'Vérifie si le nœud autorise la translation avant activation de l’outil. Le test laisse l’arbre intact.',
  ],
  'treeNode.append': [
    'inputNode',
    'Add a child after the last existing node. Check allowAppend before a user drop.',
    'Ajoute un enfant en dernière position. Vérifiez allowAppend avant un dépôt utilisateur.',
  ],
  'treeNode.clone': [
    '',
    'Create a separate model for duplication before inserting the copy.',
    'Crée un modèle distinct pour duplication avant insertion de la copie.',
  ],
  'treeNode.contains': [
    'candidate',
    'Test branch membership before moving a node to avoid circular nesting.',
    'Teste l’appartenance à la branche avant déplacement pour éviter une imbrication circulaire.',
  ],
  'treeNode.crossSiblings': [
    'candidate',
    'Collect a sibling range. Different parents yield an empty array.',
    'Construit une plage de voisins. Des parents différents donnent un tableau vide.',
  ],
  'treeNode.distanceTo': [
    'candidate',
    'Compare relative proximity. Nodes in different trees have infinite distance.',
    'Compare la proximité relative. La distance entre arbres différents est infinie.',
  ],
  'treeNode.eachChildren': [
    'n => console.log(n.id)',
    'Visit children starting below the current node.',
    'Parcourt les enfants en partant sous le nœud courant.',
  ],
  'treeNode.eachTree': [
    'n => console.log(n.id)',
    'Traverse the branch including its root for a complete inventory.',
    'Parcourt la branche avec sa racine pour un inventaire complet.',
  ],
  'treeNode.find': [
    "n => n.componentName === 'Input'",
    'Return the first match, testing the current node before descendants.',
    'Renvoie la première correspondance en testant le nœud courant avant ses descendants.',
  ],
  'treeNode.findAll': [
    "n => n.componentName === 'Input'",
    'Collect matching models for a bulk update in this branch.',
    'Rassemble les modèles correspondants pour une modification groupée de la branche.',
  ],
  'treeNode.findById': [
    "'billing'",
    'Resolve an identifier in the current tree before mutating a node.',
    'Résout un identifiant dans l’arbre courant avant de modifier un nœud.',
  ],
  'treeNode.from': [
    'savedState',
    'Restore the serialized representation into the current model before resuming edits.',
    'Restaure la représentation sérialisée dans le modèle courant avant de reprendre les modifications.',
  ],
  'treeNode.getAfter': [
    '1',
    'Read the next sibling. Check the result at the end of the list.',
    'Lit le voisin suivant. Vérifiez le résultat en fin de liste.',
  ],
  'treeNode.getElement': [
    '',
    'Locate the rendered element in the active area. Wait for mounting before measuring it.',
    'Repère l’élément rendu dans la zone active. Attendez le montage avant de le mesurer.',
  ],
  'treeNode.getElementOffsetRect': [
    '',
    'Read local bounds for drawing an overlay relative to the canvas.',
    'Lit les limites locales pour dessiner une surcouche relative au canevas.',
  ],
  'treeNode.getElementRect': [
    '',
    'Measure the rendered bounds for comparison with pointer coordinates.',
    'Mesure les limites du rendu pour les comparer aux coordonnées du pointeur.',
  ],
  'treeNode.getMessage': [
    "'title'",
    'Resolve a translation token using the node’s designer locales.',
    'Résout une clé de traduction avec les langues du nœud dans le designer.',
  ],
  'treeNode.getParentByDepth': [
    '0',
    'Search upward for an ancestor at an absolute depth. Zero targets the root.',
    'Remonte vers un ancêtre à une profondeur absolue. Zéro cible la racine.',
  ],
  'treeNode.getParents': [
    '',
    'Collect ancestors from the immediate parent up to the root.',
    'Rassemble les ancêtres du parent direct jusqu’à la racine.',
  ],
  'treeNode.getPrevious': [
    '1',
    'Read the preceding sibling. Guard against the first position.',
    'Lit le voisin précédent. Vérifiez le cas de la première position.',
  ],
  'treeNode.getSibling': [
    '0',
    'Look up a sibling by its index within the same parent.',
    'Recherche un voisin par indice dans le même parent.',
  ],
  'treeNode.getValidElement': [
    '',
    'Resolve the usable DOM target when a layout node has no direct rendering.',
    'Résout la cible DOM utilisable quand un nœud de disposition n’a pas de rendu direct.',
  ],
  'treeNode.getValidElementOffsetRect': [
    '',
    'Read local bounds for drawing an overlay relative to the canvas.',
    'Lit les limites locales pour dessiner une surcouche relative au canevas.',
  ],
  'treeNode.getValidElementRect': [
    '',
    'Measure the rendered bounds for comparison with pointer coordinates.',
    'Mesure les limites du rendu pour les comparer aux coordonnées du pointeur.',
  ],
  'treeNode.insertAfter': [
    'inputNode',
    'Insert immediately after this node under its current parent.',
    'Insère juste après ce nœud sous le même parent.',
  ],
  'treeNode.insertBefore': [
    'inputNode',
    'Insert immediately before this node under its current parent.',
    'Insère juste avant ce nœud sous le même parent.',
  ],
  'treeNode.insertChildren': [
    '1, inputNode',
    'Insert at the second child position while retaining the other children.',
    'Insère en deuxième position en conservant les autres enfants.',
  ],
  'treeNode.isMyAncestor': [
    'candidate',
    'Test a more distant ancestor. The immediate parent and the node itself are excluded.',
    'Teste un ancêtre éloigné. Le parent direct et le nœud lui-même sont exclus.',
  ],
  'treeNode.isMyChild': [
    'candidate',
    'Check direct membership one level below this node.',
    'Teste l’appartenance au niveau immédiatement inférieur.',
  ],
  'treeNode.isMyChildren': [
    'candidate',
    'Test descendants at any depth, including immediate children.',
    'Teste les descendants à toute profondeur, enfants directs compris.',
  ],
  'treeNode.isMyParent': [
    'candidate',
    'Check only the direct parent link before inserting a sibling.',
    'Vérifie uniquement le lien de parenté direct avant d’insérer un voisin.',
  ],
  'treeNode.isMyParents': [
    'candidate',
    'Check the whole ancestor chain including the direct parent but excluding self.',
    'Teste tous les ancêtres en incluant le parent direct et en excluant le nœud courant.',
  ],
  'treeNode.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'treeNode.notifyFieldRename': [
    "'oldCity'",
    'Supply the previous name so dependent bindings can react to a rename.',
    'Fournit l’ancien nom pour que les liaisons dépendantes réagissent au renommage.',
  ],
  'treeNode.prepend': [
    'inputNode',
    'Insert before all existing children, shifting their indices.',
    'Insère avant les enfants existants et décale leurs indices.',
  ],
  'treeNode.remove': [
    '',
    'Detach the node from its parent. Serialize first if it must be restored.',
    'Détache le nœud du parent. Sérialisez-le avant si vous devez le restaurer.',
  ],
  'treeNode.resetNodesParent': [
    '[inputNode], container',
    'Restore parent links after restructuring. Prefer insertion methods for ordinary edits.',
    'Rétablit les liens de parenté après restructuration. Préférez les méthodes d’insertion pour les modifications courantes.',
  ],
  'treeNode.serialize': [
    '',
    'Extract a portable description for restoration with from. Save it before replacing the model.',
    'Extrait une description réutilisable avec from. Sauvegardez-la avant de remplacer le modèle.',
  ],
  'treeNode.setChildren': [
    'titleNode, inputNode',
    'Replace the child list in argument order. Include all nodes to retain.',
    'Remplace la liste des enfants dans l’ordre des arguments. Incluez tous les nœuds à conserver.',
  ],
  'treeNode.setComponentName': [
    "'Input'",
    'Change the component identifier. Check that the registry supplies the replacement.',
    'Change l’identifiant du composant. Vérifiez la présence du remplaçant dans le registre.',
  ],
  'treeNode.setNodeChildren': [
    'titleNode, inputNode',
    'Replace the child list in argument order. Include all nodes to retain.',
    'Remplace la liste des enfants dans l’ordre des arguments. Incluez tous les nœuds à conserver.',
  ],
  'treeNode.setProps': [
    "{ title: 'Destination' }",
    'Update component properties on the model so the canvas reflects the edit.',
    'Actualise les propriétés du composant sur le modèle pour refléter la modification dans le canevas.',
  ],
  'treeNode.takeSnapshot': [
    "'rename'",
    'Request a history entry for the current edit. Use snapshotNow on the operation for immediate capture.',
    'Demande une entrée d’historique pour la modification. Utilisez snapshotNow sur l’opération pour une capture immédiate.',
  ],
  'treeNode.triggerMutation': [
    'mutationEvent, applyEdit',
    'Dispatch a mutation through the operation so listeners can participate in the edit.',
    'Transmet la mutation à l’opération pour associer les écouteurs à la modification.',
  ],
  'treeNode.wrap': [
    'panel',
    'Place a wrapper around the current node to introduce a layout container.',
    'Entoure le nœud courant pour introduire un conteneur de disposition.',
  ],
  'untracked.bound': [
    '() => console.log(order.id)',
    'Create a callback whose reads do not subscribe the enclosing reaction.',
    'Crée un rappel dont les lectures n’abonnent pas la réaction englobante.',
  ],
  'useDocumentPreview.apply': [
    'documents',
    'Apply the current documents to the preview and inspect the resulting session.',
    'Applique les documents courants à l’aperçu et examine la session obtenue.',
  ],
  'useDocumentPreview.applyTranslations': [
    'translatedDocuments',
    'Refresh translated labels in the preview without rebuilding the entire editing session.',
    'Actualise les libellés traduits de l’aperçu sans reconstruire toute la session.',
  ],
  'useDocumentPreview.clear': [
    '',
    'Release the active preview session when closing the panel.',
    'Libère la session d’aperçu active à la fermeture du panneau.',
  ],
  'useDocumentPreview.replace': [
    'documents, saveDraft',
    'Install a new preview session. Use the callback to preserve pending edits before replacement.',
    'Installe une nouvelle session d’aperçu. Utilisez le rappel pour conserver les modifications avant remplacement.',
  ],
  'useDocumentPreview.setLocale': [
    "'fr'",
    'Choose the preview language before checking localized field labels.',
    'Choisit la langue de l’aperçu avant vérification des libellés.',
  ],
  'useDocumentProject.addVariant': [
    "'demo', true",
    'Create a named data variant. Enable duplication to start from an existing example.',
    'Crée une variante de données nommée. Activez la duplication pour partir d’un exemple existant.',
  ],
  'useDocumentProject.apply': [
    'editedDocuments',
    'Apply the reviewed document set to the project after editing the draft.',
    'Applique les documents vérifiés au projet après modification du brouillon.',
  ],
  'useDocumentProject.beginTranslationBatch': [
    '',
    'Group several translation changes before updating dependent views.',
    'Regroupe plusieurs modifications de traduction avant actualisation des vues dépendantes.',
  ],
  'useDocumentProject.cancelReconciliation': [
    '',
    'Close the pending migration review without applying its proposed changes.',
    'Ferme la revue de migration en attente sans appliquer les changements proposés.',
  ],
  'useDocumentProject.choose': [
    "'demo'",
    'Select the named data variant before editing its answers.',
    'Sélectionne la variante nommée avant de modifier ses réponses.',
  ],
  'useDocumentProject.clearPreview': [
    '',
    'Release the current preview when leaving the project view.',
    'Libère l’aperçu courant en quittant la vue du projet.',
  ],
  'useDocumentProject.commitTranslation': [
    'node, patch',
    'Apply edited messages to the selected node through the project’s translation layer.',
    'Applique les messages modifiés au nœud sélectionné via les traductions du projet.',
  ],
  'useDocumentProject.connectTranslations': [
    'tree',
    'Bind the current canvas tree to project translations after loading it.',
    'Relie l’arbre du canevas chargé aux traductions du projet.',
  ],
  'useDocumentProject.edit': [
    'nextDraft',
    'Update the working draft before reviewing or applying changes.',
    'Actualise le brouillon de travail avant revue ou application des modifications.',
  ],
  'useDocumentProject.exportArchive': [
    'canvas',
    'Package the current canvas and project documents together for reopening.',
    'Réunit le canevas courant et les documents du projet pour réouverture.',
  ],
  'useDocumentProject.generate': [
    'tree',
    'Derive project documents from the current tree. Review binding changes before applying.',
    'Produit les documents du projet depuis l’arbre courant. Vérifiez les changements de liaison avant application.',
  ],
  'useDocumentProject.importArchive': [
    'archive, tree',
    'Load the archive into the project with the corresponding canvas tree.',
    'Charge l’archive dans le projet avec l’arbre du canevas associé.',
  ],
  'useDocumentProject.install': [
    'loadedProject',
    'Install an already loaded project as the new editing context.',
    'Installe un projet déjà chargé comme nouveau contexte d’édition.',
  ],
  'useDocumentProject.readArchive': [
    'source',
    'Read an archive before choosing whether to import it into the active project.',
    'Lit une archive avant de décider de l’importer dans le projet actif.',
  ],
  'useDocumentProject.resetDraft': [
    '',
    'Discard pending draft edits to return to the project’s reference state.',
    'Abandonne les changements du brouillon pour retrouver l’état de référence du projet.',
  ],
  'useDocumentProject.restorePreview': [
    '',
    'Rebuild the preview from project state after a temporary edit.',
    'Rétablit l’aperçu depuis le projet après une modification temporaire.',
  ],
  'useDocumentProject.restoreReconciliation': [
    'tree',
    'Reopen pending reconciliation against the restored designer tree.',
    'Rouvre la réconciliation en attente sur l’arbre du designer restauré.',
  ],
  'useDocumentProject.reviewMove': [
    'moveChange',
    'Check path changes caused by moving a node into another container.',
    'Vérifie les changements de chemins dus au déplacement vers un autre conteneur.',
  ],
  'useDocumentProject.reviewRename': [
    'renameChange',
    'Inspect affected bindings and data paths before accepting a field rename.',
    'Examine les liaisons et chemins affectés avant d’accepter un renommage.',
  ],
  'useDocumentProject.setExtension': [
    'extensionKey, extensionDocument',
    'Update one extension by key while keeping the other project documents.',
    'Actualise une extension par clé en conservant les autres documents du projet.',
  ],
  'useDocumentProject.setExtensions': [
    'extensionChanges',
    'Apply related extension documents together to keep project data synchronized.',
    'Applique ensemble les documents d’extension associés pour synchroniser le projet.',
  ],
  'useDocumentProject.translationModel': [
    "'billing', tree",
    'Obtain editable translation information for one component by its node identifier.',
    'Obtient les informations de traduction d’un composant via son identifiant de nœud.',
  ],
  'useDocumentProject.translationReport': [
    'tree',
    'Inspect translation coverage for the supplied canvas before exporting the project.',
    'Examine la couverture des traductions du canevas avant export du projet.',
  ],
  'useHover.clear': [
    '',
    'Remove the highlight when the pointer leaves the canvas.',
    'Retire le surlignage quand le pointeur quitte le canevas.',
  ],
  'useHover.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'useHover.setHover': [
    'node',
    'Mark the pointer target for highlighting independently of selection.',
    'Désigne la cible à surligner sous le pointeur indépendamment de la sélection.',
  ],
  'useHover.trigger': [
    '',
    'Notify observers after a change of hover target.',
    'Avertit les observateurs après un changement de cible survolée.',
  ],
  'useSourceEditor.render': [
    '',
    'Build the editor view with optional toolbar and keyboard handling.',
    'Construit la vue de l’éditeur avec barre d’outils et gestion du clavier facultatives.',
  ],
  'useSourceEditor.replace': [
    "0, 4, 'city'",
    'Replace a source range using character offsets. Equal offsets insert text.',
    'Remplace une plage par positions de caractères. Deux positions identiques insèrent du texte.',
  ],
  'useSourceEditor.selection': [
    '',
    'Read the selected text range before inserting a variable.',
    'Lit la plage de texte sélectionnée avant insertion d’une variable.',
  ],
  'variableCatalog.resolve': [
    'reference',
    'Look up a variable descriptor by its stored reference.',
    'Recherche la description d’une variable par sa référence enregistrée.',
  ],
  'variableCatalog.search': [
    "'city'",
    'Filter variable suggestions using text entered in the picker.',
    'Filtre les suggestions de variables selon le texte saisi.',
  ],
  'variableCatalog.typeOf': [
    'reference',
    'Read the referenced variable’s type before proposing compatible operators.',
    'Lit le type de la variable référencée avant de proposer des opérateurs compatibles.',
  ],
  'viewport.attachEvents': [
    '',
    'Enable listeners once the viewport has a host element.',
    'Active les écouteurs une fois le conteneur disponible.',
  ],
  'viewport.cacheElements': [
    '',
    'Index rendered elements for repeated lookups during a gesture.',
    'Indexe les éléments rendus pour accélérer les recherches pendant un geste.',
  ],
  'viewport.clearCache': [
    '',
    'Invalidate cached elements after the canvas DOM changes.',
    'Invalide les éléments mémorisés après modification du DOM.',
  ],
  'viewport.containsElement': [
    'element',
    'Verify DOM membership before measuring an element from another window.',
    'Vérifie l’appartenance au DOM avant de mesurer un élément issu d’une autre fenêtre.',
  ],
  'viewport.detachEvents': [
    '',
    'Remove viewport listeners before switching canvas hosts.',
    'Retire les écouteurs avant de changer de conteneur.',
  ],
  'viewport.digestViewport': [
    '',
    'Recalculate viewport measurements after a layout change.',
    'Recalcule les mesures après modification de la disposition.',
  ],
  'viewport.elementFromPoint': [
    'point',
    'Resolve the element under a pointer before looking up its node.',
    'Identifie l’élément sous le pointeur avant de rechercher son nœud.',
  ],
  'viewport.findElementById': [
    "'billing'",
    'Find a rendered element by designer node ID after mounting.',
    'Recherche après montage un élément par identifiant de nœud.',
  ],
  'viewport.findElementsById': [
    "'billing'",
    'Collect all DOM occurrences when a node renders repeatedly.',
    'Rassemble toutes les occurrences DOM quand un nœud se répète.',
  ],
  'viewport.getChildrenOffsetRect': [
    'node',
    'Compute combined child bounds relative to the canvas.',
    'Calcule les limites réunies des enfants relativement au canevas.',
  ],
  'viewport.getChildrenRect': [
    'node',
    'Measure the area covered by rendered children for a container overlay.',
    'Mesure la zone couverte par les enfants rendus pour encadrer un conteneur.',
  ],
  'viewport.getCurrentData': [
    '',
    'Read current viewport measurements for comparison with the initial drag snapshot.',
    'Lit les mesures courantes à comparer à la capture de début du glissement.',
  ],
  'viewport.getElementOffsetRect': [
    'element',
    'Measure the DOM element relative to the canvas for overlay placement.',
    'Mesure l’élément DOM relativement au canevas pour placer une surcouche.',
  ],
  'viewport.getElementOffsetRectById': [
    "'billing'",
    'Read bounds by node ID in local canvas coordinates.',
    'Lit les limites par identifiant en coordonnées locales.',
  ],
  'viewport.getElementRect': [
    'element',
    'Measure the DOM element in screen coordinates for hit testing.',
    'Mesure l’élément DOM en coordonnées écran pour détecter les cibles.',
  ],
  'viewport.getElementRectById': [
    "'billing'",
    'Locate and measure a rendered node by ID in screen coordinates.',
    'Localise et mesure un nœud rendu par identifiant en coordonnées écran.',
  ],
  'viewport.getOffsetPoint': [
    'pointerPosition',
    'Convert a top-level pointer position into local canvas coordinates.',
    'Convertit la position globale du pointeur en coordonnées locales du canevas.',
  ],
  'viewport.getValidNodeElement': [
    'node',
    'Resolve a usable rendered element before computing node geometry.',
    'Résout un élément rendu utilisable avant calcul de la géométrie du nœud.',
  ],
  'viewport.getValidNodeLayout': [
    'node',
    'Determine the rendered layout before choosing the insertion axis.',
    'Détermine la disposition rendue avant de choisir l’axe d’insertion.',
  ],
  'viewport.getValidNodeOffsetRect': [
    'node',
    'Resolve usable local bounds for an overlay inside the viewport.',
    'Détermine les limites locales utilisables pour une surcouche dans la vue.',
  ],
  'viewport.getValidNodeRect': [
    'node',
    'Resolve usable screen bounds before positioning selection handles.',
    'Détermine les limites écran utilisables avant de placer les poignées de sélection.',
  ],
  'viewport.isOffsetPointInViewport': [
    'localPoint',
    'Test a canvas-relative point after converting pointer coordinates.',
    'Teste un point relatif au canevas après conversion des coordonnées.',
  ],
  'viewport.isOffsetRectInViewport': [
    'localRect',
    'Test local bounds without applying the viewport offset twice.',
    'Teste des limites locales sans appliquer deux fois le décalage.',
  ],
  'viewport.isPointInViewport': [
    'point',
    'Check pointer bounds before hit testing. Adjust sensitivity near edges if needed.',
    'Teste les limites avant de chercher une cible. Ajustez la sensibilité près des bords.',
  ],
  'viewport.isPointInViewportArea': [
    'point',
    'Check pointer bounds before hit testing. Adjust sensitivity near edges if needed.',
    'Teste les limites avant de chercher une cible. Ajustez la sensibilité près des bords.',
  ],
  'viewport.isRectInViewport': [
    'rect',
    'Test screen bounds against the viewport before displaying handles.',
    'Teste le rectangle écran par rapport à la vue avant affichage des poignées.',
  ],
  'viewport.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'viewport.matchViewport': [
    'event.target',
    'Check which viewport owns the event target in a multi-canvas editor.',
    'Identifie la vue correspondant à la cible dans un éditeur à plusieurs canevas.',
  ],
  'viewport.onMount': [
    'container, window',
    'Bind the viewport to the mounted container and its own window.',
    'Relie la vue au conteneur monté et à sa fenêtre.',
  ],
  'viewport.onUnmount': [
    '',
    'Release viewport bindings before discarding the container.',
    'Libère les liaisons de la vue avant retrait du conteneur.',
  ],
  'viewport.takeDragStartSnapshot': [
    '',
    'Remember viewport geometry before scrolling or moving the pointer.',
    'Mémorise la géométrie avant le défilement ou le déplacement du pointeur.',
  ],
  'workbench.addWorkspace': [
    "{ id: 'billing' }",
    'Create a workspace with a stable ID for subsequent navigation.',
    'Crée un espace avec un identifiant stable pour les navigations suivantes.',
  ],
  'workbench.eachWorkspace': [
    'w => console.log(w.id)',
    'Visit each workspace for a side effect without building a result array.',
    'Parcourt les espaces pour exécuter une action sans construire de tableau de résultats.',
  ],
  'workbench.ensureWorkspace': [
    "{ id: 'billing' }",
    'Obtain a workspace, creating one when needed during initialization.',
    'Obtient un espace en le créant si nécessaire à l’initialisation.',
  ],
  'workbench.findWorkspaceById': [
    "'billing'",
    'Look up a workspace without activating it.',
    'Recherche un espace sans l’activer.',
  ],
  'workbench.findWorkspaceIndexById': [
    "'billing'",
    'Resolve the position of a workspace for tab navigation.',
    'Recherche la position d’un espace pour naviguer entre onglets.',
  ],
  'workbench.getEventContext': [
    '',
    'Collect the editor context to dispatch an event to the correct workspace.',
    'Rassemble le contexte pour envoyer un événement au bon espace de travail.',
  ],
  'workbench.makeObservable': [
    '',
    'Install reactive tracking during construction. Reuse the initialized instance across renders.',
    'Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.',
  ],
  'workbench.mapWorkspace': [
    'w => w.id',
    'Collect a result per workspace to build a tab list.',
    'Collecte un résultat par espace pour construire une liste d’onglets.',
  ],
  'workbench.removeWorkspace': [
    "'billing'",
    'Remove a workspace by ID. Export pending edits first.',
    'Retire un espace par identifiant. Exportez les changements au préalable.',
  ],
  'workbench.setActiveWorkspace': [
    'workspace',
    'Use an existing workspace instance as the current editing target.',
    'Désigne une instance existante comme cible courante des modifications.',
  ],
  'workbench.setWorkbenchType': [
    'mode',
    'Switch the workbench presentation mode without rebuilding the project.',
    'Change le mode de présentation sans reconstruire le projet.',
  ],
  'workbench.switchWorkspace': [
    "'billing'",
    'Activate an existing workspace by identifier before editing its tree.',
    'Active un espace existant par identifiant avant modification de son arbre.',
  ],
  'workflow.decide': [
    "'review', 'approve', { id: 'sam', roles: ['manager'] }",
    'Record a decision on the pending step with an actor authorized for its role.',
    'Enregistre une décision sur l’étape en attente avec un acteur habilité pour le rôle.',
  ],
  'workflow.runAutomatic': [
    'input, executeStep',
    'Provide an executor for automatic steps and await completion before taking a snapshot.',
    'Fournit un exécuteur pour les étapes automatiques. Attendez la fin avant de capturer l’état.',
  ],
  'workflow.snapshot': [
    '',
    'Capture workflow progress for persistence and subsequent restoration.',
    'Capture l’avancement du processus pour sauvegarde et restauration ultérieure.',
  ],
  'workflow.submit': [
    "'alice', { city: 'Lyon' }",
    'Submit the actor’s answers to begin review. Check the returned status before advancing.',
    'Soumet les réponses de l’acteur pour lancer la revue. Vérifiez le statut renvoyé avant de poursuivre.',
  ],
  'workspace.from': [
    'savedState',
    'Restore the serialized representation into the current model before resuming edits.',
    'Restaure la représentation sérialisée dans le modèle courant avant de reprendre les modifications.',
  ],
  'workspace.getEventContext': [
    '',
    'Collect the editor context to dispatch an event to the correct workspace.',
    'Rassemble le contexte pour envoyer un événement au bon espace de travail.',
  ],
  'workspace.serialize': [
    '',
    'Extract a portable description for restoration with from. Save it before replacing the model.',
    'Extrait une description réutilisable avec from. Sauvegardez-la avant de remplacer le modèle.',
  ],
}
// Shared methods keep the receiver of the current documentation page.
const sharedOwners = {
  voidField: 'field',
  path: 'formPath',
  Path: 'FormPath',
  restored: 'workflow',
  eventDriver: 'engine',
  event: 'engine',
  workspace: 'engine',
  form: 'field',
}

export function methodGuide(name, fr) {
  const [owner, method] = name.split('.')
  const entry = methods[name] ?? methods[sharedOwners[owner] + '.' + method]
  if (!entry) return
  const [args, en, french] = entry
  return { doc: fr ? french : en, sample: name + '(' + args + ')' }
}
