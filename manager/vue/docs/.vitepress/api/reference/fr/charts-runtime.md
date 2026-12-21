## Rendre des lignes de données

`ChartMaterials` associe les noms de graphiques aux composants de rendu. Ajoutez la famille utilisée au registre passé à `createSchemaField`. Un graphique consomme les lignes de `rows`. Pour un graphique vide, contrôlez d’abord la longueur du tableau, puis les clés sélectionnées pour les séries et enfin les filtres appliqués.

`loadChartMappingDiagnostics` charge les outils de diagnostic adaptés au nom du graphique. Attendez la résolution avant de contrôler la configuration. Testez un petit jeu connu avec deux catégories et une valeur absente pour distinguer un problème de correspondance des colonnes d’un simple résultat vide.

## Regrouper les dates

`isDatePeriod` accepte `day`, `week` et `month`. Traitez `none` sans regroupement. `periodStart` retourne le début de la période en millisecondes UTC ou `undefined` pour une date invalide. La semaine commence le lundi. Une date et heure sans fuseau est interprétée en UTC. Un décalage explicite peut donc faire changer le jour de regroupement.
