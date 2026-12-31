import{_ as n,o as t,c as s,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/shared","description":"","frontmatter":{},"headers":[],"params":{"pkg":"design-shared"},"relativePath":"fr/guide/api/design-shared.md","filePath":"fr/guide/api/[pkg].md"}'),r={name:"fr/guide/api/design-shared.md"};function o(i,e,l,c,d,p){return t(),s("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-shared" tabindex="-1">@formivue-design/shared <a class="header-anchor" href="#formivue-design-shared" aria-label="Permalink to &quot;@formivue-design/shared&quot;">​</a></h1><p>Mutualiser la gestion des événements et du défilement entre outils du designer.</p><h2 id="usage-1" tabindex="-1">Calculer une zone de dépôt <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Calculer une zone de dépôt {#usage-1}&quot;">​</a></h2><p><code>Point</code> reçoit les coordonnées du pointeur et <code>Rect</code> l’origine, la largeur et la hauteur du rectangle. Exprimez-les dans le même repère. Si la sélection se décale après un défilement, vérifiez que les coordonnées client ne sont pas comparées à une position déjà corrigée du défilement.</p><p><code>isPointInRect</code> teste l’appartenance. Pour départager plusieurs zones, comparez les distances calculées par <code>calcDistanceOfPointToRect</code>. <code>calcEdgeLinesOfRect</code> fournit les bords utilisés pour l’alignement. Refaites la mesure après un changement de zoom ou de taille du canevas.</p><h2 id="usage-2" tabindex="-1">Limiter le cache du canevas <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Limiter le cache du canevas {#usage-2}&quot;">​</a></h2><p><code>LRUMap</code> borne le nombre d’entrées conservées. Utilisez comme clé l’identifiant du nœud plutôt que sa position courante. <code>lruMap.delete</code> invalide une mesure précise et <code>lruMap.clear</code> convient au remplacement du document. La limite de capacité ne détecte pas les changements de géométrie à votre place.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Copiez un nœud feuille avant de le réinsérer. Donnez à la copie un nouvel identifiant et un nom de champ distinct. <code>uid(len?)</code> renvoie une chaîne qui identifie le nœud. Le <code>name</code> du champ détermine séparément son chemin de données.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { uid, clone } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/shared&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ITreeNode } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ITreeNode</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  componentName: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Field&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  id: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">uid</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  props: { name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> copy</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ITreeNode</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  ...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">city,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  id: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">uid</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  props: { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">clone</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.props), name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;arrival&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(copy)</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Comparer la position du pointeur à un rectangle du canevas et mettre le résultat en cache pour un nœud.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  Point,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  Rect,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  LRUMap,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isPointInRect,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  getRectPoints,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  calcDistanceOfPointToRect,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  calcRelativeOfPointToRect,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  calcEdgeLinesOfRect,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/shared&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> pointer</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Point</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">24</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">16</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rect</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Rect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">120</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">40</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> cache</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> LRUMap</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">boolean</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">cache.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">set</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isPointInRect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(pointer, rect))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (cache.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">has</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(cache.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">get</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// true</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getRectPoints</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(rect), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">calcEdgeLinesOfRect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(rect))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  calcDistanceOfPointToRect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(pointer, rect),</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  calcRelativeOfPointToRect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(pointer, rect),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">cache.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">delete</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">cache.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">clear</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span></code></pre></div><p><a href="./design-core.html"><code>@formivue-design/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-shared-1" tabindex="-1"><code>@formivue-design/shared</code> <a class="header-anchor" href="#formivue-design-shared-1" aria-label="Permalink to &quot;\`@formivue-design/shared\`&quot;">​</a></h2><details class="api-symbol"><summary><code>calcAutoScrollBasicInfo</code> · Fonction</summary><pre><code>calcAutoScrollBasicInfo(point, axis, viewport, maxSpeed?)

Paramètres
  point: IPoint
  axis: &quot;x&quot; | &quot;y&quot;
  viewport: DOMRect
  maxSpeed?: number

Retour
IAutoScrollBasicInfo | null</code></pre></details><details class="api-symbol"><summary><code>calcBoundingRect</code> · Fonction</summary><pre><code>calcBoundingRect(rects)

Paramètres
  rects: IRect[]

Retour
Rect</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L48">Extrait du test</a></strong><pre><code>const bounding = calcBoundingRect([
      { x: 0, y: 0, width: 10, height: 10 },
      { x: 20, y: 20, width: 10, height: 10 },
    ])</code></pre></details><details class="api-symbol"><summary><code>calcClosestEdges</code> · Fonction</summary><pre><code>calcClosestEdges(line, edges)

Paramètres
  line: ILineSegment
  edges: IRectEdgeLines

Retour
[number, ILineSegment]</code></pre></details><details class="api-symbol"><summary><code>calcCombineSnapLineSegment</code> · Fonction</summary><pre><code>calcCombineSnapLineSegment(target, source)

Paramètres
  target: ILineSegment
  source: ILineSegment

Retour
ILineSegment</code></pre></details><details class="api-symbol"><summary><code>calcDistanceOfPointToRect</code> · Fonction</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>calcDistanceOfPointToRect(point, rect)

Paramètres
  point: IPoint
  rect: IRect

Retour
number</code></pre><strong>Exemple d’appel</strong><pre><code>calcDistanceOfPointToRect(pointer, rect)</code></pre></details><details class="api-symbol"><summary><code>calcDistanceOfSnapLineToEdges</code> · Fonction</summary><pre><code>calcDistanceOfSnapLineToEdges(line, edges)

Paramètres
  line: ILineSegment
  edges: IRectEdgeLines

Retour
number</code></pre></details><details class="api-symbol"><summary><code>calcDistancePointToEdge</code> · Fonction</summary><pre><code>calcDistancePointToEdge(point, rect)

Paramètres
  point: IPoint
  rect: IRect

Retour
number</code></pre></details><details class="api-symbol"><summary><code>calcEdgeLinesOfRect</code> · Fonction</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>calcEdgeLinesOfRect(rect)

Paramètres
  rect: IRect

Retour
IRectEdgeLines</code></pre><strong>Exemple d’appel</strong><pre><code>calcEdgeLinesOfRect(rect)</code></pre></details><details class="api-symbol"><summary><code>calcElementLayout</code> · Fonction</summary><pre><code>calcElementLayout(element)

Paramètres
  element: Element

Retour
&quot;vertical&quot; | &quot;horizontal&quot;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/materials.spec.ts#L198">Extrait du test</a></strong><pre><code>calcElementLayout(container(name).element)</code></pre></details><details class="api-symbol"><summary><code>calcElementOuterWidth</code> · Fonction</summary><pre><code>calcElementOuterWidth(innerWidth, style)

Paramètres
  innerWidth: number
  style: CSSStyleDeclaration

Retour
number</code></pre></details><details class="api-symbol"><summary><code>calcElementRotate</code> · Fonction</summary><pre><code>calcElementRotate(element)

Paramètres
  element: HTMLElement

Retour
number</code></pre></details><details class="api-symbol"><summary><code>calcElementScale</code> · Fonction</summary><pre><code>calcElementScale(element)

Paramètres
  element: HTMLElement

Retour
number</code></pre></details><details class="api-symbol"><summary><code>calcElementTranslate</code> · Fonction</summary><pre><code>calcElementTranslate(element)

Paramètres
  element: HTMLElement

Retour
Point</code></pre></details><details class="api-symbol"><summary><code>calcExtendsLineSegmentOfRect</code> · Fonction</summary><pre><code>calcExtendsLineSegmentOfRect(targetRect, referRect)

Paramètres
  targetRect: Rect
  referRect: Rect

Retour
{
  start: {
    x: number;
    y: number;
  };
  end: {
    x: number;
    y: number;
  };
}</code></pre></details><details class="api-symbol"><summary><code>calcOffsetOfSnapLineSegmentToEdge</code> · Fonction</summary><pre><code>calcOffsetOfSnapLineSegmentToEdge(line, current)

Paramètres
  line: ILineSegment
  current: IRect

Retour
{
  x: number;
  y: number;
}</code></pre></details><details class="api-symbol"><summary><code>calcQuadrantOfPointToRect</code> · Fonction</summary><p>Compute which quadrant of the rectangle the point is in</p><pre><code>calcQuadrantOfPointToRect(point, rect)

Paramètres
  point: IPoint
  rect: IRect

Retour
RectQuadrant</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L74">Extrait du test</a></strong><pre><code>calcQuadrantOfPointToRect({ x: 10, y: 10 } as Point, rect)</code></pre></details><details class="api-symbol"><summary><code>calcRectByStartEndPoint</code> · Fonction</summary><pre><code>calcRectByStartEndPoint(startPoint, endPoint, scrollX?, scrollY?)

Paramètres
  startPoint: IPoint
  endPoint: IPoint
  scrollX?: number
  scrollY?: number

Retour
Rect</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L36">Extrait du test</a></strong><pre><code>const rect = calcRectByStartEndPoint(
      { x: 10, y: 20 } as Point,
      { x: 30, y: 60 } as Point,
    )</code></pre></details><details class="api-symbol"><summary><code>calcRectOfAxisLineSegment</code> · Fonction</summary><pre><code>calcRectOfAxisLineSegment(line)

Paramètres
  line: ILineSegment

Retour
Rect</code></pre></details><details class="api-symbol"><summary><code>calcRelativeOfPointToRect</code> · Fonction</summary><p>Compute the relative position of the point within the rectangle</p><pre><code>calcRelativeOfPointToRect(point, rect)

Paramètres
  point: IPoint
  rect: IRect

Retour
IPointToRectRelative</code></pre><strong>Exemple d’appel</strong><pre><code>calcRelativeOfPointToRect(pointer, rect)</code></pre></details><details class="api-symbol"><summary><code>calcSpaceBlockOfRect</code> · Fonction</summary><pre><code>calcSpaceBlockOfRect(target, source, type?)

Paramètres
  target: IRect
  source: IRect
  type?: string

Retour
{
  type: string;
  distance: number;
  rect: Rect;
}</code></pre></details><details class="api-symbol"><summary><code>calcSpeedFactor</code> · Fonction</summary><pre><code>calcSpeedFactor(delta?, threshold?)

Paramètres
  delta?: number
  threshold?: number

Retour
number</code></pre></details><details class="api-symbol"><summary><code>cancelIdle</code> · Fonction</summary><pre><code>cancelIdle(id)

Paramètres
  id: number

Retour
void</code></pre></details><details class="api-symbol"><summary><code>clone</code> · Fonction</summary><pre><code>clone(values, filter?)

Paramètres
  values: any
  filter?: Filter

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>clone(city.props)</code></pre></details><details class="api-symbol"><summary><code>compose</code> · Fonction</summary><pre><code>compose(...fns)

Paramètres
  ...fns: ((payload: any) =&gt; any)[]

Retour
(payload: any) =&gt; any</code></pre></details><details class="api-symbol"><summary><code>createUniformSpeedAnimation</code> · Fonction</summary><pre><code>createUniformSpeedAnimation(speed, callback)

Paramètres
  speed: number
  callback: (delta: number) =&gt; void

Retour
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>each</code> · Fonction</summary><pre><code>each(val, iterator, revert?)

Paramètres
  val: string
  iterator: EachStringIterator
  revert?: boolean

Retour
void

each&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
void

each&lt;T extends {}, TValue = T[keyof T]&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator&lt;TValue&gt;
  revert?: boolean

Retour
void</code></pre></details><details class="api-symbol"><summary><code>every</code> · Fonction</summary><pre><code>every&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
boolean

every&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
boolean

every&lt;T extends {}, TValue = T[keyof T]&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>find</code> · Fonction</summary><pre><code>find&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
any

find&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
T

find&lt;T extends {}, TValue = T[keyof T]&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
T[keyof T]</code></pre></details><details class="api-symbol"><summary><code>findIndex</code> · Fonction</summary><pre><code>findIndex&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
number

findIndex&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
number

findIndex&lt;T extends {}, TValue = T[keyof T]&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
keyof T</code></pre></details><details class="api-symbol"><summary><code>flat</code> · Fonction</summary><pre><code>flat&lt;T&gt;(array)

Paramètres
  array: Array&lt;T | T[]&gt;

Retour
T[]</code></pre></details><details class="api-symbol"><summary><code>getKeyCodeFromEvent</code> · Fonction</summary><pre><code>getKeyCodeFromEvent(event)

Paramètres
  event: KeyboardEvent

Retour
KeyCode</code></pre></details><details class="api-symbol"><summary><code>getRectPoints</code> · Fonction</summary><pre><code>getRectPoints(source)

Paramètres
  source: IRect

Retour
Point[]</code></pre><strong>Exemple d’appel</strong><pre><code>getRectPoints(rect)</code></pre></details><details class="api-symbol"><summary><code>getType</code> · Fonction</summary><pre><code>getType(obj)

Paramètres
  obj: any

Retour
any</code></pre></details><details class="api-symbol"><summary><code>globalThisPolyfill</code> · Export</summary><pre><code>globalThisPolyfill: Window</code></pre></details><details class="api-symbol"><summary><code>includes</code> · Fonction</summary><pre><code>includes&lt;T extends string&gt;(val, searchElement, revert?)

Paramètres
  val: T
  searchElement: string
  revert?: boolean

Retour
boolean

includes&lt;T&gt;(val, searchElement, revert?)

Paramètres
  val: T[]
  searchElement: T
  revert?: boolean

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>includesWith</code> · Fonction</summary><pre><code>includesWith&lt;T extends string&gt;(val, search)

Paramètres
  val: T
  search: (item: string) =&gt; boolean

Retour
boolean

includesWith&lt;T&gt;(val, search)

Paramètres
  val: T[]
  search: (item: T) =&gt; boolean

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>instOf</code> · Fonction</summary><pre><code>instOf(value, cls)

Paramètres
  value: any
  cls: any

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>isArr</code> · Fonction</summary><pre><code>isArr(arg)

Paramètres
  arg: any

Retour
arg is any[]</code></pre></details><details class="api-symbol"><summary><code>isBool</code> · Fonction</summary><pre><code>isBool(obj)

Paramètres
  obj: unknown

Retour
obj is boolean</code></pre></details><details class="api-symbol"><summary><code>isCrossRectInRect</code> · Fonction</summary><pre><code>isCrossRectInRect(target, source)

Paramètres
  target: IRect
  source: IRect

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L69">Extrait du test</a></strong><pre><code>isCrossRectInRect(crossing, outer)</code></pre></details><details class="api-symbol"><summary><code>isEqualRect</code> · Fonction</summary><pre><code>isEqualRect(target, source)

Paramètres
  target: IRect
  source: IRect

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L31">Extrait du test</a></strong><pre><code>isEqualRect(a, b)</code></pre></details><details class="api-symbol"><summary><code>isFn</code> · Fonction</summary><pre><code>isFn(obj)

Paramètres
  obj: unknown

Retour
obj is (...args: any[]) =&gt; any</code></pre></details><details class="api-symbol"><summary><code>isHTMLElement</code> · Fonction</summary><pre><code>isHTMLElement(obj)

Paramètres
  obj: any

Retour
obj is HTMLElement</code></pre></details><details class="api-symbol"><summary><code>isLineSegment</code> · Fonction</summary><pre><code>isLineSegment(val)

Paramètres
  val: any

Retour
val is ILineSegment</code></pre></details><details class="api-symbol"><summary><code>isNearAfter</code> · Fonction</summary><pre><code>isNearAfter(point, rect, inline?)

Paramètres
  point: IPoint
  rect: IRect
  inline?: boolean

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>isNum</code> · Fonction</summary><pre><code>isNum(obj)

Paramètres
  obj: unknown

Retour
obj is number</code></pre></details><details class="api-symbol"><summary><code>isObj</code> · Fonction</summary><pre><code>isObj(val)

Paramètres
  val: unknown

Retour
val is object</code></pre></details><details class="api-symbol"><summary><code>isPlainObj</code> · Fonction</summary><pre><code>isPlainObj(obj)

Paramètres
  obj: unknown

Retour
obj is object</code></pre></details><details class="api-symbol"><summary><code>isPoint</code> · Fonction</summary><pre><code>isPoint(val)

Paramètres
  val: any

Retour
val is IPoint</code></pre></details><details class="api-symbol"><summary><code>isPointInRect</code> · Fonction</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>isPointInRect(point, rect, sensitive?)

Paramètres
  point: IPoint
  rect: IRect
  sensitive?: boolean

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>isPointInRect(pointer, rect)</code></pre></details><details class="api-symbol"><summary><code>isRect</code> · Fonction</summary><pre><code>isRect(rect)

Paramètres
  rect: any

Retour
rect is IRect</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L62">Extrait du test</a></strong><pre><code>isRect({ x: 1, y: 2, width: 3, height: 4 })</code></pre></details><details class="api-symbol"><summary><code>isRectInRect</code> · Fonction</summary><pre><code>isRectInRect(target, source)

Paramètres
  target: IRect
  source: IRect

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shared/src/__tests__/coordinate.spec.ts#L67">Extrait du test</a></strong><pre><code>isRectInRect(inner, outer)</code></pre></details><details class="api-symbol"><summary><code>isRegExp</code> · Fonction</summary><pre><code>isRegExp(obj)

Paramètres
  obj: unknown

Retour
obj is RegExp</code></pre></details><details class="api-symbol"><summary><code>isStr</code> · Fonction</summary><pre><code>isStr(obj)

Paramètres
  obj: unknown

Retour
obj is string</code></pre></details><details class="api-symbol"><summary><code>isValid</code> · Fonction</summary><pre><code>isValid(val)

Paramètres
  val: any

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>isValidNumber</code> · Fonction</summary><pre><code>isValidNumber(val)

Paramètres
  val: any

Retour
val is number</code></pre></details><details class="api-symbol"><summary><code>isWindow</code> · Fonction</summary><pre><code>isWindow(obj)

Paramètres
  obj: any

Retour
obj is Window</code></pre></details><details class="api-symbol"><summary><code>KeyCode</code> · Export</summary><pre><code>enum KeyCode {
  Backspace = &quot;Backspace&quot;,
  Tab = &quot;Tab&quot;,
  Enter = &quot;Enter&quot;,
  Shift = &quot;Shift&quot;,
  Control = &quot;Control&quot;,
  Alt = &quot;Alt&quot;,
  CapsLock = &quot;CapsLock&quot;,
  Escape = &quot;Escape&quot;,
  Space = &quot; &quot;,
  PageUp = &quot;PageUp&quot;,
  PageDown = &quot;PageDown&quot;,
  End = &quot;End&quot;,
  Home = &quot;Home&quot;,
  ArrowLeft = &quot;ArrowLeft&quot;,
  ArrowUp = &quot;ArrowUp&quot;,
  ArrowRight = &quot;ArrowRight&quot;,
  ArrowDown = &quot;ArrowDown&quot;,
  Left = &quot;Left&quot;,
  Up = &quot;Up&quot;,
  Right = &quot;Right&quot;,
  Down = &quot;Down&quot;,
  Insert = &quot;Insert&quot;,
  Delete = &quot;Delete&quot;,
  Zero = &quot;0&quot;,
  ClosedParen = &quot;)&quot;,
  One = &quot;1&quot;,
  ExclamationMark = &quot;!&quot;,
  Two = &quot;2&quot;,
  AtSign = &quot;@&quot;,
  Three = &quot;3&quot;,
  PoundSign = &quot;£&quot;,
  Hash = &quot;#&quot;,
  Four = &quot;4&quot;,
  DollarSign = &quot;$&quot;,
  Five = &quot;5&quot;,
  PercentSign = &quot;%&quot;,
  Six = &quot;6&quot;,
  Caret = &quot;^&quot;,
  Hat = &quot;^&quot;,
  Seven = &quot;7&quot;,
  Ampersand = &quot;&amp;&quot;,
  Eight = &quot;8&quot;,
  Star = &quot;*&quot;,
  Asterisk = &quot;*&quot;,
  Nine = &quot;9&quot;,
  OpenParen = &quot;(&quot;,
  a = &quot;a&quot;,
  b = &quot;b&quot;,
  c = &quot;c&quot;,
  d = &quot;d&quot;,
  e = &quot;e&quot;,
  f = &quot;f&quot;,
  g = &quot;g&quot;,
  h = &quot;h&quot;,
  i = &quot;i&quot;,
  j = &quot;j&quot;,
  k = &quot;k&quot;,
  l = &quot;l&quot;,
  m = &quot;m&quot;,
  n = &quot;n&quot;,
  o = &quot;o&quot;,
  p = &quot;p&quot;,
  q = &quot;q&quot;,
  r = &quot;r&quot;,
  s = &quot;s&quot;,
  t = &quot;t&quot;,
  u = &quot;u&quot;,
  v = &quot;v&quot;,
  w = &quot;w&quot;,
  x = &quot;x&quot;,
  y = &quot;y&quot;,
  z = &quot;z&quot;,
  A = &quot;A&quot;,
  B = &quot;B&quot;,
  C = &quot;C&quot;,
  D = &quot;D&quot;,
  E = &quot;E&quot;,
  F = &quot;F&quot;,
  G = &quot;G&quot;,
  H = &quot;H&quot;,
  I = &quot;I&quot;,
  J = &quot;J&quot;,
  K = &quot;K&quot;,
  L = &quot;L&quot;,
  M = &quot;M&quot;,
  N = &quot;N&quot;,
  O = &quot;O&quot;,
  P = &quot;P&quot;,
  Q = &quot;Q&quot;,
  R = &quot;R&quot;,
  S = &quot;S&quot;,
  T = &quot;T&quot;,
  U = &quot;U&quot;,
  V = &quot;V&quot;,
  W = &quot;W&quot;,
  X = &quot;X&quot;,
  Y = &quot;Y&quot;,
  Z = &quot;Z&quot;,
  Meta = &quot;Meta&quot;,
  LeftWindowKey = &quot;Meta&quot;,
  RightWindowKey = &quot;Meta&quot;,
  Numpad0 = &quot;0&quot;,
  Numpad1 = &quot;1&quot;,
  Numpad2 = &quot;2&quot;,
  Numpad3 = &quot;3&quot;,
  Numpad4 = &quot;4&quot;,
  Numpad5 = &quot;5&quot;,
  Numpad6 = &quot;6&quot;,
  Numpad7 = &quot;7&quot;,
  Numpad8 = &quot;8&quot;,
  Numpad9 = &quot;9&quot;,
  Multiply = &quot;*&quot;,
  Add = &quot;+&quot;,
  Subtract = &quot;-&quot;,
  DecimalPoint = &quot;.&quot;,
  MSDecimalPoint = &quot;Decimal&quot;,
  Divide = &quot;/&quot;,
  F1 = &quot;F1&quot;,
  F2 = &quot;F2&quot;,
  F3 = &quot;F3&quot;,
  F4 = &quot;F4&quot;,
  F5 = &quot;F5&quot;,
  F6 = &quot;F6&quot;,
  F7 = &quot;F7&quot;,
  F8 = &quot;F8&quot;,
  F9 = &quot;F9&quot;,
  F10 = &quot;F10&quot;,
  F11 = &quot;F11&quot;,
  F12 = &quot;F12&quot;,
  NumLock = &quot;NumLock&quot;,
  ScrollLock = &quot;ScrollLock&quot;,
  SemiColon = &quot;;&quot;,
  Equals = &quot;=&quot;,
  Comma = &quot;,&quot;,
  Dash = &quot;-&quot;,
  Period = &quot;.&quot;,
  UnderScore = &quot;_&quot;,
  PlusSign = &quot;+&quot;,
  ForwardSlash = &quot;/&quot;,
  Tilde = &quot;~&quot;,
  GraveAccent = &quot;\`&quot;,
  OpenBracket = &quot;[&quot;,
  ClosedBracket = &quot;]&quot;,
  Quote = &quot;&#39;&quot;
}</code></pre></details><details class="api-symbol"><summary><code>map</code> · Fonction</summary><pre><code>map&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: string
  iterator: MapStringIterator&lt;T&gt;
  revert?: boolean

Retour
any

map&lt;TItem, TResult&gt;(val, iterator, revert?)

Paramètres
  val: TItem[]
  iterator: MapArrayIterator&lt;TItem, TResult&gt;
  revert?: boolean

Retour
any

map&lt;T extends {}, TResult&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: MapObjectIterator&lt;T[keyof T], TResult&gt;
  revert?: boolean

Retour
any</code></pre></details><details class="api-symbol"><summary><code>RectQuadrant</code> · Export</summary><pre><code>enum RectQuadrant {
  Inner1 = &quot;I1&quot;, // inner first quadrant
  Inner2 = &quot;I2&quot;, // inner second quadrant
  Inner3 = &quot;I3&quot;, // inner third quadrant
  Inner4 = &quot;I4&quot;, // inner fourth quadrant
  Outer1 = &quot;O1&quot;, // outer first quadrant
  Outer2 = &quot;O2&quot;, // outer second quadrant
  Outer3 = &quot;O3&quot;, // outer third quadrant
  Outer4 = &quot;O4&quot;
}</code></pre></details><details class="api-symbol"><summary><code>reduce</code> · Fonction</summary><pre><code>reduce&lt;T, U&gt;(val, iterator, accumulator?, revert?)

Paramètres
  val: T[]
  iterator: MemoArrayIterator&lt;T, U&gt;
  accumulator?: U
  revert?: boolean

Retour
U

reduce&lt;T&gt;(val, iterator, accumulator?, revert?)

Paramètres
  val: string
  iterator: MemoStringIterator&lt;T&gt;
  accumulator?: T
  revert?: boolean

Retour
T

reduce&lt;T extends {}, TValue = T[keyof T], TResult = any&gt;(val, iterator, accumulator?, revert?)

Paramètres
  val: T
  iterator: MemoObjectIterator&lt;TValue, TResult&gt;
  accumulator?: TResult
  revert?: boolean

Retour
TResult</code></pre></details><details class="api-symbol"><summary><code>requestIdle</code> · Fonction</summary><pre><code>requestIdle(callback, options?)

Paramètres
  callback: (params: IIdleDeadline) =&gt; void
  options?: IdleCallbackOptions

Retour
number</code></pre></details><details class="api-symbol"><summary><code>scrollAnimate</code> · Fonction</summary><pre><code>scrollAnimate(element, axis, direction, speed, callback?)

Paramètres
  element: HTMLElement | Window
  axis: &quot;x&quot; | &quot;y&quot;
  direction: &quot;begin&quot; | &quot;end&quot;
  speed: number
  callback?: (scrollValue: number) =&gt; void

Retour
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>shallowClone</code> · Fonction</summary><pre><code>shallowClone(values)

Paramètres
  values: any

Retour
any</code></pre></details><details class="api-symbol"><summary><code>some</code> · Fonction</summary><pre><code>some&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
boolean

some&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
boolean

some&lt;T extends {}, TValue = T[keyof T]&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>toArr</code> · Fonction</summary><pre><code>toArr(val)

Paramètres
  val: any

Retour
any[]</code></pre></details><details class="api-symbol"><summary><code>uid</code> · Fonction</summary><pre><code>uid(len?)

Paramètres
  len?: number

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>uid()</code></pre></details><details class="api-symbol"><summary><code>updateScrollValue</code> · Fonction</summary><pre><code>updateScrollValue(element, axis, value, callback?)

Paramètres
  element: HTMLElement | Window
  axis: &quot;x&quot; | &quot;y&quot;
  value: number
  callback?: (scrollValue: number) =&gt; void

Retour
void</code></pre></details><h3 id="class-event" tabindex="-1"><code>Event</code> <a class="header-anchor" href="#class-event" aria-label="Permalink to &quot;\`Event\` {#class-event}&quot;">​</a></h3><p>Méthodes héritées de <a href="#class-subscribable"><code>Subscribable</code></a></p><details class="api-symbol"><summary><code>Event</code> · Classe</summary><p>Event engine</p><pre><code>Event extends Subscribable&lt;ICustomEvent&lt;any&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>new Event</code> · Constructeur</summary><pre><code>new Event(props?)

Paramètres
  props?: IEventProps

Retour
Event</code></pre></details><details class="api-symbol"><summary><code>event.subscribeTo</code> · Méthode</summary><p>Filtre les notifications par classe d’événement avant d’exécuter l’écouteur.</p><pre><code>event.subscribeTo&lt;T extends CustomEventClass&gt;(type, subscriber)

Paramètres
  type: T
  subscriber: ISubscriber&lt;InstanceType&lt;T&gt;&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>event.subscribeTo(MouseClickEvent, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>event.subscribeWith</code> · Méthode</summary><p>Écoute un événement par son type textuel. Utilisez le type exact publié par le pilote.</p><pre><code>event.subscribeWith&lt;T extends ICustomEvent = ICustomEvent&gt;(type, subscriber)

Paramètres
  type: string | string[]
  subscriber: ISubscriber&lt;T&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>event.subscribeWith(&#39;mouse:click&#39;, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>event.attachEvents</code> · Méthode</summary><p>Relie les pilotes d’événements au conteneur et à sa fenêtre après montage.</p><pre><code>event.attachEvents(container, contentWindow?, context?)

Paramètres
  container: EventContainer
  contentWindow?: Window
  context?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>event.attachEvents(container, window)</code></pre></details><details class="api-symbol"><summary><code>event.detachEvents</code> · Méthode</summary><p>Détache les pilotes de ce conteneur avant de remplacer son DOM.</p><pre><code>event.detachEvents(container?)

Paramètres
  container?: EventContainer

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>event.detachEvents(container)</code></pre></details><h3 id="class-eventdriver" tabindex="-1"><code>EventDriver</code> <a class="header-anchor" href="#class-eventdriver" aria-label="Permalink to &quot;\`EventDriver\` {#class-eventdriver}&quot;">​</a></h3><details class="api-symbol"><summary><code>EventDriver</code> · Classe</summary><p>Event driver base class</p><pre><code>EventDriver implements IEventDriver
engine: Engine;
container: EventDriverContainer;
contentWindow: Window;
context: Context;</code></pre></details><details class="api-symbol"><summary><code>new EventDriver</code> · Constructeur</summary><pre><code>new EventDriver(engine, context?)

Paramètres
  engine: Engine
  context?: Context

Retour
EventDriver</code></pre></details><details class="api-symbol"><summary><code>eventDriver.dispatch</code> · Méthode</summary><p>Transmet un événement du designer aux abonnés avec le contexte courant.</p><pre><code>eventDriver.dispatch&lt;T extends ICustomEvent&lt;any&gt; = any&gt;(event)

Paramètres
  event: T

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.subscribe</code> · Méthode</summary><p>Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.</p><pre><code>eventDriver.subscribe&lt;T extends ICustomEvent&lt;any&gt; = any&gt;(subscriber)

Paramètres
  subscriber: ISubscriber&lt;T&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.subscribe(event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>eventDriver.subscribeTo</code> · Méthode</summary><p>Filtre les notifications par classe d’événement avant d’exécuter l’écouteur.</p><pre><code>eventDriver.subscribeTo&lt;T extends CustomEventClass&gt;(type, subscriber)

Paramètres
  type: T
  subscriber: ISubscriber&lt;InstanceType&lt;T&gt;&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.subscribeTo(MouseClickEvent, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>eventDriver.subscribeWith</code> · Méthode</summary><p>Écoute un événement par son type textuel. Utilisez le type exact publié par le pilote.</p><pre><code>eventDriver.subscribeWith&lt;T extends ICustomEvent = ICustomEvent&gt;(type, subscriber)

Paramètres
  type: string | string[]
  subscriber: ISubscriber&lt;T&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.subscribeWith(&#39;mouse:click&#39;, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>eventDriver.attach</code> · Méthode</summary><p>Commence l’écoute sur le conteneur monté. Conservez sa référence pour detach.</p><pre><code>eventDriver.attach(container)

Paramètres
  container: EventDriverContainer

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.attach(container)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.detach</code> · Méthode</summary><p>Libère les écouteurs sur le même conteneur avant remplacement.</p><pre><code>eventDriver.detach(container)

Paramètres
  container: EventDriverContainer

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.detach(container)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.eventTarget</code> · Méthode</summary><p>Détermine la cible utilisée par ce pilote pour le type d’événement demandé.</p><pre><code>eventDriver.eventTarget(type)

Paramètres
  type: string

Retour
Window | EventDriverContainer</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.eventTarget(&#39;click&#39;)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.addEventListener</code> · Méthode</summary><p>Enregistre un gestionnaire DOM via le pilote. Conservez le même rappel pour le retrait.</p><pre><code>eventDriver.addEventListener&lt;K extends keyof HTMLElementEventMap&gt;(type, listener, options?)

Paramètres
  type: K
  listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) =&gt; any
  options?: boolean | EventOptions

Retour
void

eventDriver.addEventListener(type, listener, options?)

Paramètres
  type: string
  listener: EventListenerOrEventListenerObject
  options?: boolean | EventOptions

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.addEventListener(&#39;click&#39;, handleClick)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.removeEventListener</code> · Méthode</summary><p>Détache la fonction enregistrée avec le type et l’option de capture d’origine.</p><pre><code>eventDriver.removeEventListener&lt;K extends keyof HTMLElementEventMap&gt;(type, listener, options?)

Paramètres
  type: K
  listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) =&gt; any
  options?: boolean | EventOptions

Retour
void

eventDriver.removeEventListener(type, listener, options?)

Paramètres
  type: string
  listener: EventListenerOrEventListenerObject
  options?: boolean | EventOptions

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.removeEventListener(&#39;click&#39;, handleClick)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.batchAddEventListener</code> · Méthode</summary><p>Enregistre un gestionnaire DOM via le pilote. Conservez le même rappel pour le retrait.</p><pre><code>eventDriver.batchAddEventListener&lt;K extends keyof HTMLElementEventMap&gt;(type, listener, options?)

Paramètres
  type: K
  listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) =&gt; any
  options?: boolean | EventOptions

Retour
void

eventDriver.batchAddEventListener(type, listener, options?)

Paramètres
  type: string
  listener: EventListenerOrEventListenerObject
  options?: boolean | EventOptions

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.batchAddEventListener(&#39;click&#39;, handleClick)</code></pre></details><details class="api-symbol"><summary><code>eventDriver.batchRemoveEventListener</code> · Méthode</summary><p>Détache la fonction enregistrée avec le type et l’option de capture d’origine.</p><pre><code>eventDriver.batchRemoveEventListener&lt;K extends keyof HTMLElementEventMap&gt;(type, listener, options?)

Paramètres
  type: K
  listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) =&gt; any
  options?: boolean | EventOptions

Retour
void

eventDriver.batchRemoveEventListener(type, listener, options?)

Paramètres
  type: string
  listener: EventListenerOrEventListenerObject
  options?: boolean | EventOptions

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>eventDriver.batchRemoveEventListener(&#39;click&#39;, handleClick)</code></pre></details><h3 id="class-layoutobserver" tabindex="-1"><code>LayoutObserver</code> <a class="header-anchor" href="#class-layoutobserver" aria-label="Permalink to &quot;\`LayoutObserver\` {#class-layoutobserver}&quot;">​</a></h3><details class="api-symbol"><summary><code>LayoutObserver</code> · Classe</summary><pre><code>LayoutObserver</code></pre></details><details class="api-symbol"><summary><code>new LayoutObserver</code> · Constructeur</summary><pre><code>new LayoutObserver(observer?)

Paramètres
  observer?: () =&gt; void

Retour
LayoutObserver</code></pre></details><details class="api-symbol"><summary><code>layoutObserver.observe</code> · Méthode</summary><p>Surveille les changements de disposition de l’élément monté avant mesure des surcouches.</p><pre><code>layoutObserver.observe(target)

Paramètres
  target: HTMLElement | Element

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>layoutObserver.observe(container)</code></pre></details><details class="api-symbol"><summary><code>layoutObserver.disconnect</code> · Méthode</summary><p>Libère les cibles observées à la destruction de la vue.</p><pre><code>layoutObserver.disconnect()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>layoutObserver.disconnect()</code></pre></details><h3 id="class-linesegment" tabindex="-1"><code>LineSegment</code> <a class="header-anchor" href="#class-linesegment" aria-label="Permalink to &quot;\`LineSegment\` {#class-linesegment}&quot;">​</a></h3><details class="api-symbol"><summary><code>LineSegment</code> · Classe</summary><pre><code>LineSegment
start: IPoint;
end: IPoint;</code></pre></details><details class="api-symbol"><summary><code>new LineSegment</code> · Constructeur</summary><pre><code>new LineSegment(start, end)

Paramètres
  start: IPoint
  end: IPoint

Retour
LineSegment</code></pre></details><h3 id="class-lrumap" tabindex="-1"><code>LRUMap</code> <a class="header-anchor" href="#class-lrumap" aria-label="Permalink to &quot;\`LRUMap\` {#class-lrumap}&quot;">​</a></h3><details class="api-symbol"><summary><code>LRUMap</code> · Classe</summary><p>A doubly linked list-based Least Recently Used (LRU) cache. Will keep most recently used items while discarding least recently used items when its limit is reached. Licensed under MIT. Copyright (c) 2010 Rasmus Andersson &lt;http://hunch.se/&gt; See README.md for details. Illustration of the design: entry entry entry entry ______ ______ ______ ______ | head |.newer =&gt; | |.newer =&gt; | |.newer =&gt; | tail | | A | | B | | C | | D | |______| &lt;= older.|______| &lt;= older.|______| &lt;= older.|______| removed &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- &lt;-- added</p><p><a href="#usage-2">Limiter le cache du canevas</a></p><pre><code>LRUMap
size: number;
limit: number;
oldest: any;
newest: any;
_keymap: Map&lt;K, {
    key: K;
    value: V;
  }&gt;;</code></pre></details><details class="api-symbol"><summary><code>new LRUMap</code> · Constructeur</summary><p><a href="#usage-2">Limiter le cache du canevas</a></p><pre><code>new LRUMap(limit, entries?)

Paramètres
  limit: number
  entries?: any

Retour
LRUMap</code></pre><strong>Exemple d’appel</strong><pre><code>const cache = new LRUMap&lt;string, boolean&gt;(10)</code></pre></details><details class="api-symbol"><summary><code>lruMap.assign</code> · Méthode</summary><p>Remplace les entrées à partir de paires itérables. Un dépassement de capacité déclenche une erreur.</p><pre><code>lruMap.assign(entries)

Paramètres
  entries: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.assign([[&#39;city&#39;, &#39;Paris&#39;]])</code></pre></details><details class="api-symbol"><summary><code>lruMap.get</code> · Méthode</summary><p>Lit une valeur et place l’entrée parmi les plus récemment utilisées.</p><pre><code>lruMap.get(key)

Paramètres
  key: K

Retour
V</code></pre><strong>Exemple d’appel</strong><pre><code>cache.get(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>lruMap.set</code> · Méthode</summary><p>Inscrit une valeur et évince la plus ancienne entrée en cas de dépassement.</p><pre><code>lruMap.set(key, value)

Paramètres
  key: K
  value: V

Retour
this</code></pre><strong>Exemple d’appel</strong><pre><code>cache.set(&#39;city&#39;, isPointInRect(pointer, rect))</code></pre></details><details class="api-symbol"><summary><code>lruMap.shift</code> · Méthode</summary><p>Évince l’entrée la moins récemment utilisée et renvoie sa clé et sa valeur ou undefined si le cache est vide.</p><pre><code>lruMap.shift()

Paramètres
  Aucun

Retour
any[]</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.shift()</code></pre></details><details class="api-symbol"><summary><code>lruMap.find</code> · Méthode</summary><p>Lit sans modifier l’ordre d’éviction. Une clé absente donne undefined.</p><pre><code>lruMap.find(key)

Paramètres
  key: K

Retour
V</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.find(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>lruMap.has</code> · Méthode</summary><p>Teste la présence sans promouvoir l’entrée ni lire sa valeur.</p><pre><code>lruMap.has(key)

Paramètres
  key: K

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>cache.has(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>lruMap.delete</code> · Méthode</summary><p>Évince une clé en conservant les autres résultats mémorisés.</p><p><a href="#usage-2">Limiter le cache du canevas</a></p><pre><code>lruMap.delete(key)

Paramètres
  key: any

Retour
V</code></pre><strong>Exemple d’appel</strong><pre><code>cache.delete(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>lruMap.clear</code> · Méthode</summary><p>Supprime toutes les entrées en cache lors du changement de jeu de données.</p><p><a href="#usage-2">Limiter le cache du canevas</a></p><pre><code>lruMap.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cache.clear()</code></pre></details><details class="api-symbol"><summary><code>lruMap.keys</code> · Méthode</summary><p>Parcourt les clés dans l’ordre d’éviction pour examiner les plus anciennes.</p><pre><code>lruMap.keys()

Paramètres
  Aucun

Retour
KeyIterator</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.keys()</code></pre></details><details class="api-symbol"><summary><code>lruMap.values</code> · Méthode</summary><p>Parcourt les valeurs sans les promouvoir par un appel à get.</p><pre><code>lruMap.values()

Paramètres
  Aucun

Retour
ValueIterator</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.values()</code></pre></details><details class="api-symbol"><summary><code>lruMap.entries</code> · Méthode</summary><p>Parcourt les paires clé et valeur de la plus ancienne à la plus récente pour un export ordonné.</p><pre><code>lruMap.entries()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.entries()</code></pre></details><details class="api-symbol"><summary><code>lruMap.forEach</code> · Méthode</summary><p>Parcourt les entrées dans l’ordre. Le rappel reçoit la valeur avant la clé.</p><pre><code>lruMap.forEach(fun, thisObj)

Paramètres
  fun: (value: any, key: any, ctx: object) =&gt; void
  thisObj: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.forEach((value, key) =&gt; console.log(key, value), undefined)</code></pre></details><details class="api-symbol"><summary><code>lruMap.toJSON</code> · Méthode</summary><p>Produit une description sérialisable du cache pour inspection.</p><pre><code>lruMap.toJSON()

Paramètres
  Aucun

Retour
any[]</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.toJSON()</code></pre></details><details class="api-symbol"><summary><code>lruMap.toString</code> · Méthode</summary><p>Produit une représentation lisible des entrées pour le diagnostic.</p><pre><code>lruMap.toString()

Paramètres
  Aucun

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap.toString()</code></pre></details><details class="api-symbol"><summary><code>lruMap[Symbol.iterator]</code> · Méthode</summary><p>Parcourt les paires clé et valeur de la plus ancienne à la plus récente pour un export ordonné.</p><pre><code>lruMap[Symbol.iterator]()

Paramètres
  Aucun

Retour
EntryIterator</code></pre><strong>Exemple d’appel</strong><pre><code>lruMap[Symbol.iterator]()</code></pre></details><h3 id="class-point" tabindex="-1"><code>Point</code> <a class="header-anchor" href="#class-point" aria-label="Permalink to &quot;\`Point\` {#class-point}&quot;">​</a></h3><details class="api-symbol"><summary><code>Point</code> · Classe</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>Point implements IPoint
x: number;
y: number;</code></pre></details><details class="api-symbol"><summary><code>new Point</code> · Constructeur</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>new Point(x, y)

Paramètres
  x: number
  y: number

Retour
Point</code></pre><strong>Exemple d’appel</strong><pre><code>const pointer = new Point(24, 16)</code></pre></details><h3 id="class-rect" tabindex="-1"><code>Rect</code> <a class="header-anchor" href="#class-rect" aria-label="Permalink to &quot;\`Rect\` {#class-rect}&quot;">​</a></h3><details class="api-symbol"><summary><code>Rect</code> · Classe</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>Rect implements IRect
x: number;
y: number;
width: number;
height: number;
get left(): number;
get right(): number;
get top(): number;
get bottom(): number;</code></pre></details><details class="api-symbol"><summary><code>new Rect</code> · Constructeur</summary><p><a href="#usage-1">Calculer une zone de dépôt</a></p><pre><code>new Rect(x, y, width, height)

Paramètres
  x: number
  y: number
  width: number
  height: number

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>const rect = new Rect(0, 0, 120, 40)</code></pre></details><h3 id="class-subscribable" tabindex="-1"><code>Subscribable</code> <a class="header-anchor" href="#class-subscribable" aria-label="Permalink to &quot;\`Subscribable\` {#class-subscribable}&quot;">​</a></h3><details class="api-symbol"><summary><code>Subscribable</code> · Classe</summary><pre><code>Subscribable</code></pre></details><details class="api-symbol"><summary><code>subscribable.dispatch</code> · Méthode</summary><p>Transmet un événement du designer aux abonnés avec le contexte courant.</p><pre><code>subscribable.dispatch&lt;T extends ExtendsType = any&gt;(event, context?)

Paramètres
  event: T
  context?: any

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>subscribable.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>subscribable.subscribe</code> · Méthode</summary><p>Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.</p><pre><code>subscribable.subscribe(subscriber)

Paramètres
  subscriber: ISubscriber

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>subscribable.subscribe(event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>subscribable.unsubscribe</code> · Méthode</summary><p>Retire un abonnement avec l’identifiant obtenu à l’inscription.</p><pre><code>subscribable.unsubscribe(id?)

Paramètres
  id?: number | string | (() =&gt; void)

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>subscribable.unsubscribe(subscriptionId)</code></pre></details>`,143)])])}const h=n(r,[["render",o]]);export{m as __pageData,h as default};
