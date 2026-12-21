## Choisir les familles de graphiques

`chartExtension` fournit les éléments nécessaires à l’intégration des graphiques. Pour limiter la palette, importez `chartFamily` depuis les sous-chemins `classic`, `network` ou `maps` et passez les familles retenues à `createChartExtension`. La fabrique refuse les noms en double. Évitez de réunir une famille et une extension globale qui la contient déjà.

`ChartDesignerComponents` sert au rendu du canevas. `ChartSettingsComponents` et `ChartSettingsSections` alimentent le panneau de réglages. Si le graphique apparaît mais que la configuration des séries manque, contrôlez la présence des éditeurs et des sections dans le profil actif.

## Vérifier la liaison avant publication

Pour un `BarChart` de ventes par région, préparez plusieurs lignes dont la région est textuelle et le montant numérique. Configurez la dimension et la série avec les clés de ces lignes. Modifiez une valeur dans les données puis contrôlez le rendu après export avec le registre correspondant de `@formivue-design/charts-runtime`.
