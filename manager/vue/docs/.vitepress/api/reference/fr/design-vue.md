## Monter les panneaux dans le bon contexte

`Designer` fournit le moteur aux descendants. Placez les espaces sous ce fournisseur et le canevas dans l’espace concerné. `useDesigner` renvoie le moteur partagé. `useWorkspace` identifie le document courant et `useOperation` donne accès à son arbre et à sa sélection. Appelez ces fonctions dans `setup`, lorsque l’injection est disponible.

`ComponentTreeWidget` résout les composants du canevas à partir du registre fourni. Un élément visible dans la palette mais vide lors du dépôt peut manquer dans ce registre. Vérifiez la clé du composant de conception, puis contrôlez séparément la clé du composant de rendu dans `Materials`.

## Distinguer sélection et rendu

`useTreeNode` désigne le nœud en cours de rendu. `useSelectedNode` concerne la sélection de l’utilisateur. Utilisez le premier dans un composant du canevas et le second dans un panneau de propriétés. Prévoyez l’absence de sélection à l’ouverture. Pour un bouton d’export de tout le document, partez de `useTree`.
