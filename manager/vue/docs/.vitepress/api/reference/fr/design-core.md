## Organiser une session de conception

`createDesigner` construit un moteur avec les pilotes, effets et raccourcis du designer. Gardez cette instance pendant la session. Si plusieurs documents coexistent, identifiez d’abord l’espace de travail concerné. `engine.getCurrentTree` lit l’espace actif au moment de l’appel. Pour une sauvegarde différée, capturez le bon arbre avant un changement d’onglet.

`TreeNode` sépare l’identité stable `id`, la nature du nœud `componentName` et ses réglages `props`. Deux champs peuvent afficher « Ville » sans partager d’identifiant. Utilisez `treeNode.findById` pour retrouver la sélection après un déplacement. Le nom métier porté par `props.name` détermine la clé d’export d’un champ.

## Modifier puis sauvegarder

`treeNode.append` ajoute des enfants au conteneur. `treeNode.insertBefore` et `treeNode.insertAfter` positionnent des frères par rapport au nœud courant. Vérifiez que le conteneur accepte le composant puis modifiez ses réglages avec `treeNode.setProps`. Pour dupliquer un champ, attribuez à la copie une nouvelle identité et un nom distinct parmi ses frères.

`treeNode.serialize` conserve la structure d’édition. Pour retrouver aussi la sélection et l’historique, gérez ces éléments au niveau de l’espace de travail. Pour livrer un formulaire, passez l’arbre à `transformToSchema`. Pour conserver variantes et brouillons, utilisez l’archive de `@formivue-design/data-model`.
