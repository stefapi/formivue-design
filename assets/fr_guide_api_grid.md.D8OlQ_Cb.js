import{_ as e,o as i,c as n,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/grid","description":"","frontmatter":{},"headers":[],"params":{"pkg":"grid"},"relativePath":"fr/guide/api/grid.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/grid.md"};function l(r,s,o,p,d,h){return i(),n("div",null,[...s[0]||(s[0]=[a(`<h1 id="formivue-grid" tabindex="-1">@formivue/grid <a class="header-anchor" href="#formivue-grid" aria-label="Permalink to &quot;@formivue/grid&quot;">​</a></h1><p>Calculer les <a href="./../utilities.html">colonnes de la grille</a> selon la largeur disponible.</p><h2 id="usage-1" tabindex="-1">Mesurer un conteneur réel <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Mesurer un conteneur réel {#usage-1}&quot;">​</a></h2><p><code>Grid</code> calcule une disposition à partir de la largeur du conteneur et de ses enfants directs. Instanciez la grille avec les contraintes de colonnes puis appelez <code>grid.connect</code> une fois l’élément monté. Tant que la largeur est nulle, <code>templateColumns</code> est une chaîne vide. Si un onglet démarre masqué, contrôlez la mesure après son ouverture.</p><p><code>columnGap</code> consomme une partie de la largeur disponible entre deux colonnes. À 620 pixels, trois colonnes de 200 pixels avec deux espacements de 16 exigent 632 pixels. Si la grille passe à deux colonnes, vérifiez d’abord les espacements puis les contraintes <code>minWidth</code>, <code>maxColumns</code> et les valeurs actives pour le seuil courant.</p><h2 id="usage-2" tabindex="-1">Consommer les mesures <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Consommer les mesures {#usage-2}&quot;">​</a></h2><p><code>onInitialized</code> concerne la première disposition. Utilisez <code>onDigest</code> pour relire les colonnes après recalcul. Si vous gérez le DOM, appliquez <code>grid.templateColumns</code> à la propriété CSS correspondante et gardez les espacements cohérents. Conservez la fonction renvoyée par la connexion pour libérer les observateurs quand le conteneur change.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Connectez un élément Vue monté et libérez l’observateur de taille au démontage. Le rappel reçoit la grille mise à jour. <code>minWidth</code> et <code>columnGap</code> sont exprimés en pixels. <code>connect(element)</code> renvoie une fonction de déconnexion pour cet élément.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { onMounted, onUnmounted, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> Ref } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Grid } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/grid&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> useColumns</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">container</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Ref</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">HTMLElement</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> grid</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Grid</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">HTMLElement</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    minWidth: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">200</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    columnGap: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">12</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    onDigest</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">g</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(g.width),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  let</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> disconnect</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">|</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> undefined</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  onMounted</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (container.value) disconnect </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> grid.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">connect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(container.value)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  onUnmounted</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> disconnect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">?.())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> grid</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-grid-1" tabindex="-1"><code>@formivue/grid</code> <a class="header-anchor" href="#formivue-grid-1" aria-label="Permalink to &quot;\`@formivue/grid\`&quot;">​</a></h2><h3 id="class-grid" tabindex="-1"><code>Grid</code> <a class="header-anchor" href="#class-grid" aria-label="Permalink to &quot;\`Grid\` {#class-grid}&quot;">​</a></h3><details class="api-symbol"><summary><code>Grid</code> · Classe</summary><p><a href="#usage-1">Mesurer un conteneur réel</a></p><pre><code>Grid
options: IGridOptions;
width: number;
height: number;
container: Container;
children: GridNode[];
childTotalColumns: number;
shadowChildTotalColumns: number;
childOriginTotalColumns: number;
shadowChildOriginTotalColumns: number;
ready: boolean;
set breakpoints(breakpoints: number[]);
get breakpoints(): number[];
get breakpoint(): number;
set maxWidth(maxWidth: number);
get maxWidth(): number;
set minWidth(minWidth: number);
get minWidth(): number;
set maxColumns(maxColumns: number);
get maxColumns(): number;
set maxRows(maxRows: number);
get maxRows(): number;
set minColumns(minColumns: number);
get minColumns(): number;
set rowGap(rowGap: number);
get rowGap(): number;
set columnGap(columnGap: number);
get columnGap(): number;
set colWrap(colWrap: boolean);
get colWrap(): boolean;
get columns(): number;
get rows(): number;
get shadowRows(): number;
get templateColumns(): string;
get gap(): string;
get childSize(): number;
get fullnessLastColumn(): boolean;</code></pre></details><details class="api-symbol"><summary><code>new Grid</code> · Constructeur</summary><p><a href="#usage-1">Mesurer un conteneur réel</a></p><pre><code>new Grid(options?)

Paramètres
  options?: IGridOptions

Retour
Grid</code></pre><strong>Exemple d’appel</strong><pre><code>const grid = new Grid&lt;HTMLElement&gt;({
    minWidth: 200,
    columnGap: 12,
    onDigest: (g) =&gt; console.log(g.width),
  })</code></pre></details><details class="api-symbol"><summary><code>grid.connect</code> · Méthode</summary><p>Appelez cette méthode après le montage du conteneur. Exécutez la fonction de nettoyage renvoyée lors du démontage.</p><p><a href="#usage-1">Mesurer un conteneur réel</a></p><pre><code>grid.connect(container)

Paramètres
  container: Container

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>grid.connect(container.value)</code></pre></details><details class="api-symbol"><summary><code>Grid.id</code> · Méthode statique</summary><p>Déduit un identifiant des options de disposition pour comparer des configurations de grille.</p><pre><code>Grid.id(options?)

Paramètres
  options?: IGridOptions

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>Grid.id({ minWidth: 200 })</code></pre></details>`,18)])])}const c=e(t,[["render",l]]);export{u as __pageData,c as default};
