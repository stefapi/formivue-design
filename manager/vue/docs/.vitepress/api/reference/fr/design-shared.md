## Calculer une zone de dépôt

`Point` reçoit les coordonnées du pointeur et `Rect` l’origine, la largeur et la hauteur du rectangle. Exprimez-les dans le même repère. Si la sélection se décale après un défilement, vérifiez que les coordonnées client ne sont pas comparées à une position déjà corrigée du défilement.

`isPointInRect` teste l’appartenance. Pour départager plusieurs zones, comparez les distances calculées par `calcDistanceOfPointToRect`. `calcEdgeLinesOfRect` fournit les bords utilisés pour l’alignement. Refaites la mesure après un changement de zoom ou de taille du canevas.

## Limiter le cache du canevas

`LRUMap` borne le nombre d’entrées conservées. Utilisez comme clé l’identifiant du nœud plutôt que sa position courante. `lruMap.delete` invalide une mesure précise et `lruMap.clear` convient au remplacement du document. La limite de capacité ne détecte pas les changements de géométrie à votre place.
