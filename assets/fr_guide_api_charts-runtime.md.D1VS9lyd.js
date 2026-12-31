import{_ as e,o,c as t,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue-design/charts-runtime","description":"","frontmatter":{},"headers":[],"params":{"pkg":"charts-runtime"},"relativePath":"fr/guide/api/charts-runtime.md","filePath":"fr/guide/api/[pkg].md"}'),a={name:"fr/guide/api/charts-runtime.md"};function i(s,n,u,l,d,b){return o(),t("div",null,[...n[0]||(n[0]=[r(`<h1 id="formivue-design-charts-runtime" tabindex="-1">@formivue-design/charts-runtime <a class="header-anchor" href="#formivue-design-charts-runtime" aria-label="Permalink to &quot;@formivue-design/charts-runtime&quot;">​</a></h1><p>Enregistrer <code>ChartMaterials</code> pour afficher les graphiques dans Vue.</p><h2 id="usage-1" tabindex="-1">Rendre des lignes de données <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Rendre des lignes de données {#usage-1}&quot;">​</a></h2><p><code>ChartMaterials</code> associe les noms de graphiques aux composants de rendu. Ajoutez la famille utilisée au registre passé à <code>createSchemaField</code>. Un graphique consomme les lignes de <code>rows</code>. Pour un graphique vide, contrôlez d’abord la longueur du tableau, puis les clés sélectionnées pour les séries et enfin les filtres appliqués.</p><p><code>loadChartMappingDiagnostics</code> charge les outils de diagnostic adaptés au nom du graphique. Attendez la résolution avant de contrôler la configuration. Testez un petit jeu connu avec deux catégories et une valeur absente pour distinguer un problème de correspondance des colonnes d’un simple résultat vide.</p><h2 id="usage-2" tabindex="-1">Regrouper les dates <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Regrouper les dates {#usage-2}&quot;">​</a></h2><p><code>isDatePeriod</code> accepte <code>day</code>, <code>week</code> et <code>month</code>. Traitez <code>none</code> sans regroupement. <code>periodStart</code> retourne le début de la période en millisecondes UTC ou <code>undefined</code> pour une date invalide. La semaine commence le lundi. Une date et heure sans fuseau est interprétée en UTC. Un décalage explicite peut donc faire changer le jour de regroupement.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Complétez le registre standard pour afficher des champs et un graphique à barres dans le même schéma. La table <code>components</code> résout les noms de <code>x-component</code> comme BarChart. Utilisez les contrats de graphiques pour compiler les liaisons des documents séparés.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ChartMaterials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/charts-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  components: { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Materials, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">ChartMaterials },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-charts-runtime-1" tabindex="-1"><code>@formivue-design/charts-runtime</code> <a class="header-anchor" href="#formivue-design-charts-runtime-1" aria-label="Permalink to &quot;\`@formivue-design/charts-runtime\`&quot;">​</a></h2><details class="api-symbol"><summary><code>AreaChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>BarChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>BoxplotChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>chartLabels</code> · Export</summary><pre><code>chartLabels: {
  readonly dataLabel: readonly [&quot;Chart data&quot;, &quot;Données du graphique&quot;, &quot;Datos del gráfico&quot;];
  readonly emptyText: readonly [&quot;No chart data&quot;, &quot;Aucune donnée à afficher&quot;, &quot;No hay datos para mostrar&quot;];
}</code></pre></details><details class="api-symbol"><summary><code>chartLanguageIndex</code> · Fonction</summary><pre><code>chartLanguageIndex(locale?)

Paramètres
  locale?: string

Retour
2 | 0 | 1</code></pre></details><details class="api-symbol"><summary><code>ChartLocaleKey</code> · Export</summary><pre><code>ChartLocaleKey: InjectionKey&lt;Readonly&lt;Ref&lt;string&gt;&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>ChartMaterials</code> · Export</summary><p><a href="#usage-1">Rendre des lignes de données</a></p><pre><code>ChartMaterials: typeof index_d_exports</code></pre></details><details class="api-symbol"><summary><code>chartTitles</code> · Export</summary><pre><code>chartTitles: {
  readonly AreaChart: readonly [&quot;Area&quot;, &quot;Aires&quot;, &quot;Áreas&quot;];
  readonly BarChart: readonly [&quot;Bar&quot;, &quot;Barres&quot;, &quot;Barras&quot;];
  readonly BoxplotChart: readonly [&quot;Box plot&quot;, &quot;Boîte à moustaches&quot;, &quot;Diagrama de caja&quot;];
  readonly ChordChart: readonly [&quot;Chord diagram&quot;, &quot;Diagramme en cordes&quot;, &quot;Diagrama de cuerdas&quot;];
  readonly ChoroplethMap: readonly [&quot;Choropleth&quot;, &quot;Carte choroplèthe&quot;, &quot;Mapa coroplético&quot;];
  readonly CircularBarChart: readonly [&quot;Circular bars&quot;, &quot;Barres circulaires&quot;, &quot;Barras circulares&quot;];
  readonly DonutChart: readonly [&quot;Donut&quot;, &quot;Anneau&quot;, &quot;Anillo&quot;];
  readonly FlowMap: readonly [&quot;Flow map&quot;, &quot;Carte de flux&quot;, &quot;Mapa de flujos&quot;];
  readonly HeatmapChart: readonly [&quot;Heatmap&quot;, &quot;Carte de chaleur&quot;, &quot;Mapa de calor&quot;];
  readonly LineChart: readonly [&quot;Line&quot;, &quot;Courbes&quot;, &quot;Líneas&quot;];
  readonly NestedDonutChart: readonly [&quot;Nested donut&quot;, &quot;Anneaux imbriqués&quot;, &quot;Anillos anidados&quot;];
  readonly NetworkGraph: readonly [&quot;Network graph&quot;, &quot;Graphe de réseau&quot;, &quot;Grafo de red&quot;];
  readonly PieChart: readonly [&quot;Pie&quot;, &quot;Secteurs&quot;, &quot;Circular&quot;];
  readonly PointMap: readonly [&quot;Point map&quot;, &quot;Carte de points&quot;, &quot;Mapa de puntos&quot;];
  readonly RadialBarChart: readonly [&quot;Radial bars&quot;, &quot;Barres radiales&quot;, &quot;Barras radiales&quot;];
  readonly SankeyChart: readonly [&quot;Sankey&quot;, &quot;Sankey&quot;, &quot;Sankey&quot;];
  readonly ScatterChart: readonly [&quot;Scatter plot&quot;, &quot;Nuage de points&quot;, &quot;Dispersión&quot;];
  readonly StackedBarChart: readonly [&quot;Stacked bars&quot;, &quot;Barres empilées&quot;, &quot;Barras apiladas&quot;];
  readonly TimelineChart: readonly [&quot;Timeline&quot;, &quot;Frise chronologique&quot;, &quot;Cronología&quot;];
  readonly TreemapChart: readonly [&quot;Treemap&quot;, &quot;Treemap&quot;, &quot;Mapa de árbol&quot;];
}</code></pre></details><details class="api-symbol"><summary><code>ChordChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>ChoroplethMap</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>CircularBarChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>DonutChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>FlowMap</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>HeatmapChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>isDatePeriod</code> · Fonction</summary><p><a href="#usage-2">Regrouper les dates</a></p><pre><code>isDatePeriod(period?)

Paramètres
  period?: DatePeriod

Retour
period is Exclude&lt;DatePeriod, &quot;none&quot;&gt;</code></pre></details><details class="api-symbol"><summary><code>LineChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>loadChartMappingDiagnostics</code> · Fonction</summary><p><a href="#usage-1">Rendre des lignes de données</a></p><pre><code>loadChartMappingDiagnostics(name)

Paramètres
  name: ChartName

Retour
Promise&lt;(props: MappingOptions, rows: readonly unknown[], declaredColumns?: readonly string[]) =&gt; {
  missingColumns: string[];
  incomplete: boolean;
  ignored: number;
  examples: MappingExample[];
}&gt;</code></pre></details><details class="api-symbol"><summary><code>NestedDonutChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>NetworkGraph</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>periodStart</code> · Fonction</summary><p><a href="#usage-2">Regrouper les dates</a></p><pre><code>periodStart(value, period)

Paramètres
  value: unknown
  period: Exclude&lt;DatePeriod, &#39;none&#39;&gt;

Retour
number</code></pre></details><details class="api-symbol"><summary><code>PieChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>PointMap</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>RadialBarChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>SankeyChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>ScatterChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>StackedBarChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>TimelineChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><details class="api-symbol"><summary><code>TreemapChart</code> · Composant Vue</summary><pre><code>props {
  barGap?: number
  groupGap?: number
  barRadius?: number
  barMaxWidth?: number
  lineWidth?: number
  curve?: string
  showPoints?: boolean
  pointSize?: number
  fillOpacity?: number
  showOutline?: boolean
  sliceGap?: number
  sliceRadius?: number
  ringWidth?: number
  centerLabel?: string
  pointShape?: string
  boxWidth?: number
  rowHeight?: number
  showRowLabels?: boolean
  roundIntervals?: boolean
  nodeWidth?: number
  nodePadding?: number
  nodeAlign?: import(&quot;@unovis/ts/types&quot;).SankeyNodeAlign
  graphLayout?: string
  nodeSize?: number
  showNodeLabels?: boolean
  showArrows?: boolean
  linkWidth?: number
  cellGap?: number
  cellRadius?: number
  showGridLabels?: boolean
  colorScale?: string
  tileGap?: number
  tileRadius?: number
  showGroupLabels?: boolean
  layerGap?: number
  showSegmentLabels?: boolean
  trackWidth?: number
  trackGap?: number
  scaleMax?: number
  petalGap?: number
  innerRadius?: number
  showTracks?: boolean
  markerSize?: number
  showPointLabels?: boolean
  fitToData?: boolean
  reverseColorScale?: boolean
  datePeriod?: DatePeriod
  countRows?: boolean
  rows?: Record&lt;string, unknown&gt;[]
  filters?: ChartFilter[]
  xKey?: string
  series?: ChartSeries[]
  groupKey?: string
  valueKey?: string
  sourceKey?: string
  targetKey?: string
  startKey?: string
  endKey?: string
  latitudeKey?: string
  longitudeKey?: string
  destinationLatitudeKey?: string
  destinationLongitudeKey?: string
  aggregation?: &quot;sum&quot; | &quot;mean&quot;
  categoryOrder?: &quot;source&quot; | &quot;ascending&quot; | &quot;descending&quot;
  valueFormat?: &quot;auto&quot; | (&quot;decimal&quot; | &quot;percent&quot; | &quot;euro&quot;)
  decimalPlaces?: number
  height?: number
  label?: string
  dataLabel?: string
  emptyText?: string
  locale?: string
}</code></pre></details><h2 id="formivue-design-charts-runtime-data-contract" tabindex="-1"><code>@formivue-design/charts-runtime/data-contract</code> <a class="header-anchor" href="#formivue-design-charts-runtime-data-contract" aria-label="Permalink to &quot;\`@formivue-design/charts-runtime/data-contract\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>periodStart</code></p><details class="api-symbol"><summary><code>chartAppearance</code> · Export</summary><pre><code>chartAppearance: {
  BarChart: (&quot;barGap&quot; | &quot;groupGap&quot; | &quot;barRadius&quot;)[];
  StackedBarChart: (&quot;barGap&quot; | &quot;barRadius&quot; | &quot;barMaxWidth&quot;)[];
  LineChart: (&quot;lineWidth&quot; | &quot;curve&quot; | &quot;showPoints&quot; | &quot;pointSize&quot;)[];
  AreaChart: (&quot;lineWidth&quot; | &quot;curve&quot; | &quot;fillOpacity&quot; | &quot;showOutline&quot;)[];
  PieChart: (&quot;sliceGap&quot; | &quot;sliceRadius&quot;)[];
  DonutChart: (&quot;sliceGap&quot; | &quot;sliceRadius&quot; | &quot;ringWidth&quot; | &quot;centerLabel&quot;)[];
  ScatterChart: (&quot;pointSize&quot; | &quot;pointShape&quot;)[];
  BoxplotChart: (&quot;barRadius&quot; | &quot;boxWidth&quot;)[];
  TimelineChart: (&quot;lineWidth&quot; | &quot;rowHeight&quot; | &quot;showRowLabels&quot; | &quot;roundIntervals&quot;)[];
  SankeyChart: (&quot;nodeWidth&quot; | &quot;nodePadding&quot; | &quot;nodeAlign&quot;)[];
  NetworkGraph: (&quot;graphLayout&quot; | &quot;nodeSize&quot; | &quot;showNodeLabels&quot; | &quot;showArrows&quot; | &quot;linkWidth&quot;)[];
  ChordChart: (&quot;sliceGap&quot; | &quot;nodeWidth&quot; | &quot;showNodeLabels&quot;)[];
  HeatmapChart: (&quot;cellGap&quot; | &quot;cellRadius&quot; | &quot;showGridLabels&quot; | &quot;colorScale&quot;)[];
  TreemapChart: (&quot;tileGap&quot; | &quot;tileRadius&quot; | &quot;showGroupLabels&quot;)[];
  NestedDonutChart: (&quot;centerLabel&quot; | &quot;layerGap&quot; | &quot;showSegmentLabels&quot;)[];
  RadialBarChart: (&quot;centerLabel&quot; | &quot;trackWidth&quot; | &quot;trackGap&quot; | &quot;scaleMax&quot; | &quot;showTracks&quot;)[];
  CircularBarChart: (&quot;sliceRadius&quot; | &quot;scaleMax&quot; | &quot;petalGap&quot; | &quot;innerRadius&quot; | &quot;showTracks&quot;)[];
  PointMap: (&quot;markerSize&quot; | &quot;showPointLabels&quot; | &quot;fitToData&quot;)[];
  ChoroplethMap: (&quot;colorScale&quot; | &quot;reverseColorScale&quot;)[];
  FlowMap: (&quot;linkWidth&quot; | &quot;markerSize&quot; | &quot;showPointLabels&quot; | &quot;fitToData&quot;)[];
}</code></pre></details><details class="api-symbol"><summary><code>chartColumnProperties</code> · Export</summary><pre><code>chartColumnProperties: (&quot;xKey&quot; | &quot;groupKey&quot; | &quot;valueKey&quot; | &quot;series&quot; | &quot;startKey&quot; | &quot;endKey&quot; | &quot;sourceKey&quot; | &quot;targetKey&quot; | &quot;latitudeKey&quot; | &quot;longitudeKey&quot; | &quot;destinationLatitudeKey&quot; | &quot;destinationLongitudeKey&quot; | &quot;aggregation&quot; | &quot;datePeriod&quot; | &quot;countRows&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>chartDataColumns</code> · Fonction</summary><pre><code>chartDataColumns(name, props)

Paramètres
  name: ChartName
  props: MappingOptions

Retour
{
  columns: {
    column: string;
    types: (&quot;string&quot; | &quot;number&quot; | &quot;boolean&quot;)[];
  }[];
  incomplete: boolean;
}</code></pre></details><details class="api-symbol"><summary><code>validateChartRows</code> · Fonction</summary><pre><code>validateChartRows(name, props, rows)

Paramètres
  name: ChartName
  props: MappingOptions
  rows: Record&lt;string, unknown&gt;[]

Retour
{
  cyclic: boolean;
  missingColumns: string[];
  incomplete: boolean;
  ignored: number;
  examples: MappingExample[];
}</code></pre></details><h2 id="formivue-design-charts-runtime-classic" tabindex="-1"><code>@formivue-design/charts-runtime/classic</code> <a class="header-anchor" href="#formivue-design-charts-runtime-classic" aria-label="Permalink to &quot;\`@formivue-design/charts-runtime/classic\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>AreaChart</code>, <code>BarChart</code>, <code>BoxplotChart</code>, <code>ChordChart</code>, <code>CircularBarChart</code>, <code>DonutChart</code>, <code>HeatmapChart</code>, <code>LineChart</code>, <code>NestedDonutChart</code>, <code>PieChart</code>, <code>RadialBarChart</code>, <code>SankeyChart</code>, <code>ScatterChart</code>, <code>StackedBarChart</code>, <code>TimelineChart</code>, <code>TreemapChart</code></p><h2 id="formivue-design-charts-runtime-network" tabindex="-1"><code>@formivue-design/charts-runtime/network</code> <a class="header-anchor" href="#formivue-design-charts-runtime-network" aria-label="Permalink to &quot;\`@formivue-design/charts-runtime/network\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>NetworkGraph</code></p><h2 id="formivue-design-charts-runtime-maps" tabindex="-1"><code>@formivue-design/charts-runtime/maps</code> <a class="header-anchor" href="#formivue-design-charts-runtime-maps" aria-label="Permalink to &quot;\`@formivue-design/charts-runtime/maps\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>ChoroplethMap</code>, <code>FlowMap</code>, <code>PointMap</code></p><h2 id="formivue-design-charts-runtime-shared" tabindex="-1"><code>@formivue-design/charts-runtime/shared</code> <a class="header-anchor" href="#formivue-design-charts-runtime-shared" aria-label="Permalink to &quot;\`@formivue-design/charts-runtime/shared\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>chartLabels</code>, <code>chartLanguageIndex</code>, <code>ChartLocaleKey</code>, <code>chartTitles</code>, <code>isDatePeriod</code>, <code>loadChartMappingDiagnostics</code>, <code>periodStart</code></p>`,55)])])}const g=e(a,[["render",i]]);export{c as __pageData,g as default};
