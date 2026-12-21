## Appliquer une commande sans perdre le dernier document valide

`createStructureSession` confie à l’adaptateur les opérations autorisées, la lecture de l’arbre et la validation. Le panneau lit `root` pour afficher l’arbre et `draft` pour poursuivre les modifications. Les accesseurs renvoient des copies. Modifier directement une copie ne met pas à jour la session.

`structureSession.dispatch` cible un identifiant. Avec `valid`, le document peut être enregistré. Avec `draft`, affichez les problèmes et gardez le dernier `document` valide. Avec `rejected`, l’opération n’est pas appliquée. Appelez `hasCapability` pour désactiver à l’avance une commande interdite sur le nœud choisi.

## Synchroniser une autre vue

`structureSession.refresh` revalide le brouillon courant lorsque les champs disponibles changent. `structureSession.replace` installe un nouveau document fourni par un autre éditeur. `structureSession.discard` retrouve le dernier brouillon validé. Lors d’un passage depuis du texte, analysez-le avec `parseStructureJson` puis validez le format métier avant de remplacer l’arbre.
