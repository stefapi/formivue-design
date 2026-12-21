## Adresse de contrôle ou chemin de données

`Path.parse` prépare un chemin que l’on peut réutiliser. Pour la ville du premier arrêt, `stops.0.city` désigne une valeur précise. `stops.*.city` sert à sélectionner plusieurs champs via `form.query`. Utilisez le chemin précis pour écrire dans un objet. Un élément purement visuel peut figurer dans l’adresse du contrôle sans figurer dans les valeurs.

`Path.match` reçoit le motif et renvoie un prédicat à appliquer aux chemins candidats. Pour contrôler le rattachement de deux champs à une ligne, utilisez `path.parent` puis `path.toString`. Si une liste change d’ordre, recalculez le chemin numérique depuis la position courante de la ligne.

## Mettre à jour un objet

`Path.getIn` lit un objet à un chemin donné. `Path.existIn` permet de distinguer une clé absente d’une valeur fausse comme `0`. `Path.setIn` modifie l’objet fourni. Copiez les données au préalable si vous devez conserver un état de comparaison. `Path.deleteIn` supprime la propriété, ce qui peut changer le résultat d’une contrainte de présence.
