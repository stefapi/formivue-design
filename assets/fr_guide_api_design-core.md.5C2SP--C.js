import{_ as o,o as t,c as s,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/core","description":"","frontmatter":{},"headers":[],"params":{"pkg":"design-core"},"relativePath":"fr/guide/api/design-core.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/design-core.md"};function a(d,e,i,p,l,c){return t(),s("div",null,[...e[0]||(e[0]=[r(`<h1 id="formivue-design-core" tabindex="-1">@formivue-design/core <a class="header-anchor" href="#formivue-design-core" aria-label="Permalink to &quot;@formivue-design/core&quot;">​</a></h1><p>Gérer l’arbre du canevas, la sélection et les opérations d’édition.</p><h2 id="usage-1" tabindex="-1">Organiser une session de conception <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Organiser une session de conception {#usage-1}&quot;">​</a></h2><p><code>createDesigner</code> construit un moteur avec les pilotes, effets et raccourcis du designer. Gardez cette instance pendant la session. Si plusieurs documents coexistent, identifiez d’abord l’espace de travail concerné. <code>engine.getCurrentTree</code> lit l’espace actif au moment de l’appel. Pour une sauvegarde différée, capturez le bon arbre avant un changement d’onglet.</p><p><code>TreeNode</code> sépare l’identité stable <code>id</code>, la nature du nœud <code>componentName</code> et ses réglages <code>props</code>. Deux champs peuvent afficher « Ville » sans partager d’identifiant. Utilisez <code>treeNode.findById</code> pour retrouver la sélection après un déplacement. Le nom métier porté par <code>props.name</code> détermine la clé d’export d’un champ.</p><h2 id="usage-2" tabindex="-1">Modifier puis sauvegarder <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Modifier puis sauvegarder {#usage-2}&quot;">​</a></h2><p><code>treeNode.append</code> ajoute des enfants au conteneur. <code>treeNode.insertBefore</code> et <code>treeNode.insertAfter</code> positionnent des frères par rapport au nœud courant. Vérifiez que le conteneur accepte le composant puis modifiez ses réglages avec <code>treeNode.setProps</code>. Pour dupliquer un champ, attribuez à la copie une nouvelle identité et un nom distinct parmi ses frères.</p><p><code>treeNode.serialize</code> conserve la structure d’édition. Pour retrouver aussi la sélection et l’historique, gérez ces éléments au niveau de l’espace de travail. Pour livrer un formulaire, passez l’arbre à <code>transformToSchema</code>. Pour conserver variantes et brouillons, utilisez l’archive de <code>@formivue-design/data-model</code>.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Sérialisez l’espace actif avant de le sauvegarder. Le transformateur extrait la mise en page et les champs de l’arbre. <code>createDesigner(options)</code> renvoie un Engine. Appelez l’exemple après le montage de l’espace. Il produit une chaîne JSON pour le canevas seul.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createDesigner } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { transformToSchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> engine</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createDesigner</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> saveCanvas</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">() {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringify</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">transformToSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getCurrentTree</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Retrouver un champ grâce à son identifiant stable, changer son libellé et enregistrer le nouvel arbre du canevas.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { TreeNode } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> root</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TreeNode</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  componentName: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Form&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  children: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      componentName: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Field&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      props: { name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      componentName: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Field&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      props: { name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> root.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">findById</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">city.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setProps</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getAfter</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(), city.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getParents</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(), root.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isMyChild</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">root.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">eachChildren</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">((</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">child</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(child.props?.name)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> saved</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> root.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">serialize</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> copy</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TreeNode</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ componentName: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Form&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">copy.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">from</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(saved)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(copy.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">findById</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).props?.title)</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-core-1" tabindex="-1"><code>@formivue-design/core</code> <a class="header-anchor" href="#formivue-design-core-1" aria-label="Permalink to &quot;\`@formivue-design/core\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ClosestPosition</code> · Export</summary><pre><code>enum ClosestPosition {
  Before = &quot;BEFORE&quot;,
  ForbidBefore = &quot;FORBID_BEFORE&quot;,
  After = &quot;After&quot;,
  ForbidAfter = &quot;FORBID_AFTER&quot;,
  Upper = &quot;UPPER&quot;,
  ForbidUpper = &quot;FORBID_UPPER&quot;,
  Under = &quot;UNDER&quot;,
  ForbidUnder = &quot;FORBID_UNDER&quot;,
  Inner = &quot;INNER&quot;,
  ForbidInner = &quot;FORBID_INNER&quot;,
  InnerAfter = &quot;INNER_AFTER&quot;,
  ForbidInnerAfter = &quot;FORBID_INNER_AFTER&quot;,
  InnerBefore = &quot;INNER_BEFORE&quot;,
  ForbidInnerBefore = &quot;FORBID_INNER_BEFORE&quot;,
  Forbid = &quot;FORBID&quot;
}</code></pre></details><details class="api-symbol"><summary><code>createBehavior</code> · Fonction</summary><pre><code>createBehavior(...behaviors)

Paramètres
  ...behaviors: Array&lt;IBehaviorCreator | IBehaviorCreator[]&gt;

Retour
IBehavior[]</code></pre></details><details class="api-symbol"><summary><code>createDesigner</code> · Fonction</summary><p><a href="#usage-1">Organiser une session de conception</a></p><pre><code>createDesigner(props?)

Paramètres
  props?: IEngineProps&lt;Engine&gt;

Retour
Engine</code></pre><strong>Exemple d’appel</strong><pre><code>const engine = createDesigner()</code></pre></details><details class="api-symbol"><summary><code>createLocales</code> · Fonction</summary><pre><code>createLocales(...packages)

Paramètres
  ...packages: IDesignerLocales[]

Retour
{}</code></pre></details><details class="api-symbol"><summary><code>createResource</code> · Fonction</summary><pre><code>createResource(...sources)

Paramètres
  ...sources: IResourceCreator[]

Retour
IResource[]</code></pre></details><details class="api-symbol"><summary><code>CursorDragType</code> · Export</summary><pre><code>enum CursorDragType {
  Move = &quot;MOVE&quot;,
  Resize = &quot;RESIZE&quot;,
  Rotate = &quot;ROTATE&quot;,
  Scale = &quot;SCALE&quot;,
  Translate = &quot;TRANSLATE&quot;,
  Round = &quot;ROUND&quot;
}</code></pre></details><details class="api-symbol"><summary><code>CursorStatus</code> · Export</summary><pre><code>enum CursorStatus {
  Normal = &quot;NORMAL&quot;,
  DragStart = &quot;DRAG_START&quot;,
  Dragging = &quot;DRAGGING&quot;,
  DragStop = &quot;DRAG_STOP&quot;
}</code></pre></details><details class="api-symbol"><summary><code>CursorType</code> · Export</summary><pre><code>enum CursorType {
  Normal = &quot;NORMAL&quot;,
  Selection = &quot;SELECTION&quot;,
  Sketch = &quot;SKETCH&quot;
}</code></pre></details><details class="api-symbol"><summary><code>GlobalRegistry</code> · Export</summary><pre><code>GlobalRegistry: IDesignerRegistry</code></pre></details><details class="api-symbol"><summary><code>isBehavior</code> · Fonction</summary><pre><code>isBehavior(val)

Paramètres
  val: any

Retour
val is IBehavior</code></pre></details><details class="api-symbol"><summary><code>isBehaviorHost</code> · Fonction</summary><pre><code>isBehaviorHost(val)

Paramètres
  val: any

Retour
val is IBehaviorHost</code></pre></details><details class="api-symbol"><summary><code>isBehaviorList</code> · Fonction</summary><pre><code>isBehaviorList(val)

Paramètres
  val: any

Retour
val is IBehavior[]</code></pre></details><details class="api-symbol"><summary><code>isResource</code> · Fonction</summary><pre><code>isResource(val)

Paramètres
  val: any

Retour
val is IResource</code></pre></details><details class="api-symbol"><summary><code>isResourceHost</code> · Fonction</summary><pre><code>isResourceHost(val)

Paramètres
  val: any

Retour
val is IResourceHost</code></pre></details><details class="api-symbol"><summary><code>isResourceList</code> · Fonction</summary><pre><code>isResourceList(val)

Paramètres
  val: any

Retour
val is IResource[]</code></pre></details><details class="api-symbol"><summary><code>KeyCode</code> · Export</summary><pre><code>enum KeyCode {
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
}</code></pre></details><details class="api-symbol"><summary><code>ScreenStatus</code> · Export</summary><pre><code>enum ScreenStatus {
  Normal = &quot;Normal&quot;,
  Resizing = &quot;Resizing&quot;,
  Zooming = &quot;Zooming&quot;
}</code></pre></details><details class="api-symbol"><summary><code>ScreenType</code> · Export</summary><pre><code>enum ScreenType {
  PC = &quot;PC&quot;,
  Responsive = &quot;Responsive&quot;,
  Mobile = &quot;Mobile&quot;,
  Sketch = &quot;Sketch&quot;
}</code></pre></details><h3 id="class-addworkspaceevent" tabindex="-1"><code>AddWorkspaceEvent</code> <a class="header-anchor" href="#class-addworkspaceevent" aria-label="Permalink to &quot;\`AddWorkspaceEvent\` {#class-addworkspaceevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>AddWorkspaceEvent</code> · Classe</summary><pre><code>AddWorkspaceEvent extends AbstractWorkspaceEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new AddWorkspaceEvent</code> · Constructeur</summary><pre><code>new AddWorkspaceEvent(data)

Paramètres
  data: Workspace

Retour
AddWorkspaceEvent</code></pre></details><h3 id="class-appendnodeevent" tabindex="-1"><code>AppendNodeEvent</code> <a class="header-anchor" href="#class-appendnodeevent" aria-label="Permalink to &quot;\`AppendNodeEvent\` {#class-appendnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>AppendNodeEvent</code> · Classe</summary><pre><code>AppendNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new AppendNodeEvent</code> · Constructeur</summary><pre><code>new AppendNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
AppendNodeEvent</code></pre></details><h3 id="class-clonenodeevent" tabindex="-1"><code>CloneNodeEvent</code> <a class="header-anchor" href="#class-clonenodeevent" aria-label="Permalink to &quot;\`CloneNodeEvent\` {#class-clonenodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>CloneNodeEvent</code> · Classe</summary><pre><code>CloneNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new CloneNodeEvent</code> · Constructeur</summary><pre><code>new CloneNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
CloneNodeEvent</code></pre></details><h3 id="class-cursor" tabindex="-1"><code>Cursor</code> <a class="header-anchor" href="#class-cursor" aria-label="Permalink to &quot;\`Cursor\` {#class-cursor}&quot;">​</a></h3><details class="api-symbol"><summary><code>Cursor</code> · Classe</summary><pre><code>Cursor
engine: Engine;
type: CursorType | string;
dragType: CursorDragType | string;
status: CursorStatus;
position: ICursorPosition;
dragStartPosition: ICursorPosition;
dragEndPosition: ICursorPosition;
dragAtomDelta: ICursorPosition;
dragStartToCurrentDelta: ICursorPosition;
dragStartToEndDelta: ICursorPosition;
view: Window;
get speed(): number;</code></pre></details><details class="api-symbol"><summary><code>new Cursor</code> · Constructeur</summary><pre><code>new Cursor(engine)

Paramètres
  engine: Engine

Retour
Cursor</code></pre></details><details class="api-symbol"><summary><code>cursor.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>cursor.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cursor.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>cursor.setStatus</code> · Méthode</summary><p>Active le glissement pour suivre aussi le déplacement depuis le départ.</p><pre><code>cursor.setStatus(status)

Paramètres
  status: CursorStatus

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L438">Extrait du test</a></strong><pre><code>engine.cursor.setStatus(CursorStatus.Dragging)</code></pre></details><details class="api-symbol"><summary><code>cursor.setType</code> · Méthode</summary><p>Change le mode d’interaction pour sélectionner les éléments du canevas.</p><pre><code>cursor.setType(type)

Paramètres
  type: CursorType | string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cursor.setType(CursorType.Selection)</code></pre></details><details class="api-symbol"><summary><code>cursor.setDragType</code> · Méthode</summary><p>Identifie le geste actif pour distinguer le redimensionnement du déplacement.</p><pre><code>cursor.setDragType(type)

Paramètres
  type: CursorDragType | string

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L439">Extrait du test</a></strong><pre><code>engine.cursor.setDragType(CursorDragType.Move)</code></pre></details><details class="api-symbol"><summary><code>cursor.setStyle</code> · Méthode</summary><p>Applique un curseur CSS aux fenêtres des espaces de travail pendant une interaction.</p><pre><code>cursor.setStyle(style)

Paramètres
  style: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cursor.setStyle(&#39;crosshair&#39;)</code></pre></details><details class="api-symbol"><summary><code>cursor.setPosition</code> · Méthode</summary><p>Enregistre les coordonnées et recalcule le déplacement depuis la dernière mise à jour.</p><pre><code>cursor.setPosition(position?)

Paramètres
  position?: ICursorPosition

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cursor.setPosition(pointerPosition)</code></pre></details><details class="api-symbol"><summary><code>cursor.setDragStartPosition</code> · Méthode</summary><p>Mémorise le point de départ avant de calculer les écarts.</p><pre><code>cursor.setDragStartPosition(position?)

Paramètres
  position?: ICursorPosition

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cursor.setDragStartPosition(pointerPosition)</code></pre></details><details class="api-symbol"><summary><code>cursor.setDragEndPosition</code> · Méthode</summary><p>Enregistre le point de relâchement avant de réinitialiser le glissement.</p><pre><code>cursor.setDragEndPosition(position?)

Paramètres
  position?: ICursorPosition

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>cursor.setDragEndPosition(pointerPosition)</code></pre></details><h3 id="class-dragmoveevent" tabindex="-1"><code>DragMoveEvent</code> <a class="header-anchor" href="#class-dragmoveevent" aria-label="Permalink to &quot;\`DragMoveEvent\` {#class-dragmoveevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragMoveEvent</code> · Classe</summary><pre><code>DragMoveEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragMoveEvent</code> · Constructeur</summary><pre><code>new DragMoveEvent(data)

Paramètres
  data: ICursorEventOriginData

Retour
DragMoveEvent</code></pre></details><details class="api-symbol"><summary><code>dragMoveEvent.transformCoordinates</code> · Méthode</summary><p>Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.</p><pre><code>dragMoveEvent.transformCoordinates()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>dragMoveEvent.transformCoordinates()</code></pre></details><h3 id="class-dragnodeevent" tabindex="-1"><code>DragNodeEvent</code> <a class="header-anchor" href="#class-dragnodeevent" aria-label="Permalink to &quot;\`DragNodeEvent\` {#class-dragnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragNodeEvent</code> · Classe</summary><pre><code>DragNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragNodeEvent</code> · Constructeur</summary><pre><code>new DragNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
DragNodeEvent</code></pre></details><h3 id="class-dragstartevent" tabindex="-1"><code>DragStartEvent</code> <a class="header-anchor" href="#class-dragstartevent" aria-label="Permalink to &quot;\`DragStartEvent\` {#class-dragstartevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragStartEvent</code> · Classe</summary><pre><code>DragStartEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragStartEvent</code> · Constructeur</summary><pre><code>new DragStartEvent(data)

Paramètres
  data: ICursorEventOriginData

Retour
DragStartEvent</code></pre></details><details class="api-symbol"><summary><code>dragStartEvent.transformCoordinates</code> · Méthode</summary><p>Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.</p><pre><code>dragStartEvent.transformCoordinates()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>dragStartEvent.transformCoordinates()</code></pre></details><h3 id="class-dragstopevent" tabindex="-1"><code>DragStopEvent</code> <a class="header-anchor" href="#class-dragstopevent" aria-label="Permalink to &quot;\`DragStopEvent\` {#class-dragstopevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragStopEvent</code> · Classe</summary><pre><code>DragStopEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragStopEvent</code> · Constructeur</summary><pre><code>new DragStopEvent(data)

Paramètres
  data: ICursorEventOriginData

Retour
DragStopEvent</code></pre></details><details class="api-symbol"><summary><code>dragStopEvent.transformCoordinates</code> · Méthode</summary><p>Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.</p><pre><code>dragStopEvent.transformCoordinates()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>dragStopEvent.transformCoordinates()</code></pre></details><h3 id="class-dropnodeevent" tabindex="-1"><code>DropNodeEvent</code> <a class="header-anchor" href="#class-dropnodeevent" aria-label="Permalink to &quot;\`DropNodeEvent\` {#class-dropnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DropNodeEvent</code> · Classe</summary><pre><code>DropNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DropNodeEvent</code> · Constructeur</summary><pre><code>new DropNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
DropNodeEvent</code></pre></details><h3 id="class-engine" tabindex="-1"><code>Engine</code> <a class="header-anchor" href="#class-engine" aria-label="Permalink to &quot;\`Engine\` {#class-engine}&quot;">​</a></h3><details class="api-symbol"><summary><code>Engine</code> · Classe</summary><p>Designer engine</p><pre><code>Engine extends Event
id: string;
props: IEngineProps&lt;Engine&gt;;
cursor: Cursor;
workbench: Workbench;
keyboard: Keyboard;
screen: Screen;
static defaultProps: IEngineProps&lt;Engine&gt;;</code></pre></details><details class="api-symbol"><summary><code>new Engine</code> · Constructeur</summary><pre><code>new Engine(props)

Paramètres
  props: IEngineProps&lt;Engine&gt;

Retour
Engine</code></pre></details><details class="api-symbol"><summary><code>engine.init</code> · Méthode</summary><p>Prépare les services du moteur à la création avant montage du designer.</p><pre><code>engine.init()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>engine.init()</code></pre></details><details class="api-symbol"><summary><code>engine.setCurrentTree</code> · Méthode</summary><p>Charge l’arbre de l’espace actif. Sauvegardez les modifications en attente au préalable.</p><pre><code>engine.setCurrentTree(tree?)

Paramètres
  tree?: ITreeNode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>engine.setCurrentTree(savedTree)</code></pre></details><details class="api-symbol"><summary><code>engine.getCurrentTree</code> · Méthode</summary><p>Lit la racine du canevas actif. Passez-la à transformToSchema pour exporter la mise en page courante.</p><p><a href="#usage-1">Organiser une session de conception</a></p><pre><code>engine.getCurrentTree()

Paramètres
  Aucun

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>engine.getCurrentTree()</code></pre></details><details class="api-symbol"><summary><code>engine.getAllSelectedNodes</code> · Méthode</summary><p>Rassemble les modèles sélectionnés avant une opération groupée.</p><pre><code>engine.getAllSelectedNodes()

Paramètres
  Aucun

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>engine.getAllSelectedNodes()</code></pre></details><details class="api-symbol"><summary><code>engine.findNodeById</code> · Méthode</summary><p>Recherche un modèle par identifiant du designer indépendamment du chemin de données.</p><pre><code>engine.findNodeById(id)

Paramètres
  id: string

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>engine.findNodeById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>engine.findMovingNodes</code> · Méthode</summary><p>Rassemble les nœuds du glissement courant pour vérifier un dépôt.</p><pre><code>engine.findMovingNodes()

Paramètres
  Aucun

Retour
TreeNode[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/studio.spec.ts#L286">Extrait du test</a></strong><pre><code>engine.findMovingNodes()</code></pre></details><details class="api-symbol"><summary><code>engine.createNode</code> · Méthode</summary><p>Construit un modèle lié au moteur. Ajoutez-le à un conteneur pour l’afficher.</p><pre><code>engine.createNode(node, parent?)

Paramètres
  node: ITreeNode
  parent?: TreeNode

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>engine.createNode({ componentName: &#39;Input&#39; })</code></pre></details><details class="api-symbol"><summary><code>engine.mount</code> · Méthode</summary><p>Active le cycle de vie du designer une fois l’hôte prêt. Prévoyez un appel à unmount.</p><pre><code>engine.mount()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>engine.mount()</code></pre></details><details class="api-symbol"><summary><code>engine.unmount</code> · Méthode</summary><p>Termine le cycle de vie à la fermeture de l’éditeur. Exportez d’abord l’arbre.</p><pre><code>engine.unmount()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/action-buttons.spec.ts#L111">Extrait du test</a></strong><pre><code>engine.unmount()</code></pre></details><details class="api-symbol"><summary><code>engine.subscribeTo</code> · Méthode</summary><p>Filtre les notifications par classe d’événement avant d’exécuter l’écouteur.</p><pre><code>engine.subscribeTo&lt;T extends CustomEventClass&gt;(type, subscriber)

Paramètres
  type: T
  subscriber: ISubscriber&lt;InstanceType&lt;T&gt;&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>engine.subscribeTo(MouseClickEvent, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>engine.subscribeWith</code> · Méthode</summary><p>Écoute un événement par son type textuel. Utilisez le type exact publié par le pilote.</p><pre><code>engine.subscribeWith&lt;T extends ICustomEvent = ICustomEvent&gt;(type, subscriber)

Paramètres
  type: string | string[]
  subscriber: ISubscriber&lt;T&gt;

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>engine.subscribeWith(&#39;mouse:click&#39;, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>engine.attachEvents</code> · Méthode</summary><p>Relie les pilotes d’événements au conteneur et à sa fenêtre après montage.</p><pre><code>engine.attachEvents(container, contentWindow?, context?)

Paramètres
  container: EventContainer
  contentWindow?: Window
  context?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>engine.attachEvents(container, window)</code></pre></details><details class="api-symbol"><summary><code>engine.detachEvents</code> · Méthode</summary><p>Détache les pilotes de ce conteneur avant de remplacer son DOM.</p><pre><code>engine.detachEvents(container?)

Paramètres
  container?: EventContainer

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>engine.detachEvents(container)</code></pre></details><details class="api-symbol"><summary><code>engine.dispatch</code> · Méthode</summary><p>Transmet un événement du designer aux abonnés avec le contexte courant.</p><pre><code>engine.dispatch&lt;T extends ExtendsType = any&gt;(event, context?)

Paramètres
  event: T
  context?: any

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>engine.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>engine.subscribe</code> · Méthode</summary><p>Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.</p><pre><code>engine.subscribe(subscriber)

Paramètres
  subscriber: ISubscriber

Retour
Unsubscribe</code></pre><strong>Exemple d’appel</strong><pre><code>engine.subscribe(event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>engine.unsubscribe</code> · Méthode</summary><p>Retire un abonnement avec l’identifiant obtenu à l’inscription.</p><pre><code>engine.unsubscribe(id?)

Paramètres
  id?: number | string | (() =&gt; void)

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>engine.unsubscribe(subscriptionId)</code></pre></details><h3 id="class-fromnodeevent" tabindex="-1"><code>FromNodeEvent</code> <a class="header-anchor" href="#class-fromnodeevent" aria-label="Permalink to &quot;\`FromNodeEvent\` {#class-fromnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>FromNodeEvent</code> · Classe</summary><pre><code>FromNodeEvent implements ICustomEvent
type: string;
data: IFromNodeEventData;
context: IEngineContext;</code></pre></details><details class="api-symbol"><summary><code>new FromNodeEvent</code> · Constructeur</summary><pre><code>new FromNodeEvent(data)

Paramètres
  data: IFromNodeEventData

Retour
FromNodeEvent</code></pre></details><h3 id="class-history" tabindex="-1"><code>History</code> <a class="header-anchor" href="#class-history" aria-label="Permalink to &quot;\`History\` {#class-history}&quot;">​</a></h3><details class="api-symbol"><summary><code>History</code> · Classe</summary><pre><code>History
context: ISerializable;
props: IHistoryProps&lt;HistoryItem&lt;T&gt;&gt;;
current: number;
history: HistoryItem&lt;T&gt;[];
updateTimer: any;
maxSize: number;
locking: boolean;
get allowUndo(): boolean;
get allowRedo(): boolean;</code></pre></details><details class="api-symbol"><summary><code>new History</code> · Constructeur</summary><pre><code>new History(context, props?)

Paramètres
  context: T
  props?: IHistoryProps&lt;HistoryItem&lt;T&gt;&gt;

Retour
History</code></pre></details><details class="api-symbol"><summary><code>history.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>history.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>history.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>history.list</code> · Méthode</summary><p>Lit les instantanés disponibles pour construire un menu de navigation.</p><pre><code>history.list()

Paramètres
  Aucun

Retour
HistoryItem&lt;T&gt;[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/studio.spec.ts#L326">Extrait du test</a></strong><pre><code>history.list()</code></pre></details><details class="api-symbol"><summary><code>history.push</code> · Méthode</summary><p>Enregistre l’état courant comme étape d’annulation nommée après modification.</p><pre><code>history.push(type?)

Paramètres
  type?: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>history.push(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>history.guardNavigation</code> · Méthode</summary><p>Installe un contrôle des changements en attente avant navigation dans l’historique.</p><pre><code>history.guardNavigation(guard)

Paramètres
  guard: (from: number, to: number) =&gt; boolean

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>history.guardNavigation(confirmNavigation)</code></pre></details><details class="api-symbol"><summary><code>history.redo</code> · Méthode</summary><p>Avance à l’état enregistré suivant après une annulation.</p><pre><code>history.redo()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L156">Extrait du test</a></strong><pre><code>history.redo()</code></pre></details><details class="api-symbol"><summary><code>history.undo</code> · Méthode</summary><p>Restaure l’instantané précédent si disponible. Redo permet de revenir au suivant.</p><pre><code>history.undo()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L153">Extrait du test</a></strong><pre><code>history.undo()</code></pre></details><details class="api-symbol"><summary><code>history.goTo</code> · Méthode</summary><p>Demande un instantané par indice dans l’ordre renvoyé par list.</p><pre><code>history.goTo(index)

Paramètres
  index: number

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-sync.spec.ts#L93">Extrait du test</a></strong><pre><code>history.goTo(start + 2)</code></pre></details><details class="api-symbol"><summary><code>history.clear</code> · Méthode</summary><p>Efface les entrées de l’historique lors du passage à un autre projet.</p><pre><code>history.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>history.clear()</code></pre></details><h3 id="class-historygotoevent" tabindex="-1"><code>HistoryGotoEvent</code> <a class="header-anchor" href="#class-historygotoevent" aria-label="Permalink to &quot;\`HistoryGotoEvent\` {#class-historygotoevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryGotoEvent</code> · Classe</summary><pre><code>HistoryGotoEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryGotoEvent</code> · Constructeur</summary><pre><code>new HistoryGotoEvent(data)

Paramètres
  data: any

Retour
HistoryGotoEvent</code></pre></details><h3 id="class-historypushevent" tabindex="-1"><code>HistoryPushEvent</code> <a class="header-anchor" href="#class-historypushevent" aria-label="Permalink to &quot;\`HistoryPushEvent\` {#class-historypushevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryPushEvent</code> · Classe</summary><pre><code>HistoryPushEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryPushEvent</code> · Constructeur</summary><pre><code>new HistoryPushEvent(data)

Paramètres
  data: any

Retour
HistoryPushEvent</code></pre></details><h3 id="class-historyredoevent" tabindex="-1"><code>HistoryRedoEvent</code> <a class="header-anchor" href="#class-historyredoevent" aria-label="Permalink to &quot;\`HistoryRedoEvent\` {#class-historyredoevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryRedoEvent</code> · Classe</summary><pre><code>HistoryRedoEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryRedoEvent</code> · Constructeur</summary><pre><code>new HistoryRedoEvent(data)

Paramètres
  data: any

Retour
HistoryRedoEvent</code></pre></details><h3 id="class-historyundoevent" tabindex="-1"><code>HistoryUndoEvent</code> <a class="header-anchor" href="#class-historyundoevent" aria-label="Permalink to &quot;\`HistoryUndoEvent\` {#class-historyundoevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryUndoEvent</code> · Classe</summary><pre><code>HistoryUndoEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryUndoEvent</code> · Constructeur</summary><pre><code>new HistoryUndoEvent(data)

Paramètres
  data: any

Retour
HistoryUndoEvent</code></pre></details><h3 id="class-hovernodeevent" tabindex="-1"><code>HoverNodeEvent</code> <a class="header-anchor" href="#class-hovernodeevent" aria-label="Permalink to &quot;\`HoverNodeEvent\` {#class-hovernodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HoverNodeEvent</code> · Classe</summary><pre><code>HoverNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HoverNodeEvent</code> · Constructeur</summary><pre><code>new HoverNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
HoverNodeEvent</code></pre></details><h3 id="class-insertafterevent" tabindex="-1"><code>InsertAfterEvent</code> <a class="header-anchor" href="#class-insertafterevent" aria-label="Permalink to &quot;\`InsertAfterEvent\` {#class-insertafterevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>InsertAfterEvent</code> · Classe</summary><pre><code>InsertAfterEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new InsertAfterEvent</code> · Constructeur</summary><pre><code>new InsertAfterEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
InsertAfterEvent</code></pre></details><h3 id="class-insertbeforeevent" tabindex="-1"><code>InsertBeforeEvent</code> <a class="header-anchor" href="#class-insertbeforeevent" aria-label="Permalink to &quot;\`InsertBeforeEvent\` {#class-insertbeforeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>InsertBeforeEvent</code> · Classe</summary><pre><code>InsertBeforeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new InsertBeforeEvent</code> · Constructeur</summary><pre><code>new InsertBeforeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
InsertBeforeEvent</code></pre></details><h3 id="class-insertchildrenevent" tabindex="-1"><code>InsertChildrenEvent</code> <a class="header-anchor" href="#class-insertchildrenevent" aria-label="Permalink to &quot;\`InsertChildrenEvent\` {#class-insertchildrenevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>InsertChildrenEvent</code> · Classe</summary><pre><code>InsertChildrenEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new InsertChildrenEvent</code> · Constructeur</summary><pre><code>new InsertChildrenEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
InsertChildrenEvent</code></pre></details><h3 id="class-keyboard" tabindex="-1"><code>Keyboard</code> <a class="header-anchor" href="#class-keyboard" aria-label="Permalink to &quot;\`Keyboard\` {#class-keyboard}&quot;">​</a></h3><details class="api-symbol"><summary><code>Keyboard</code> · Classe</summary><pre><code>Keyboard
engine: Engine;
shortcuts: Shortcut[];
sequence: KeyCode[];
keyDown: KeyCode;
modifiers: {};
requestTimer: any;</code></pre></details><details class="api-symbol"><summary><code>new Keyboard</code> · Constructeur</summary><pre><code>new Keyboard(engine?)

Paramètres
  engine?: Engine

Retour
Keyboard</code></pre></details><details class="api-symbol"><summary><code>keyboard.matchCodes</code> · Méthode</summary><p>Compare les touches actives aux raccourcis dans le contexte de travail courant.</p><pre><code>keyboard.matchCodes(context)

Paramètres
  context: IEngineContext

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.matchCodes(eventContext)</code></pre></details><details class="api-symbol"><summary><code>keyboard.preventCodes</code> · Méthode</summary><p>Vérifie si les raccourcis actifs nécessitent de bloquer le comportement du navigateur.</p><pre><code>keyboard.preventCodes()

Paramètres
  Aucun

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.preventCodes()</code></pre></details><details class="api-symbol"><summary><code>keyboard.includes</code> · Méthode</summary><p>Teste l’état enregistré de la touche avant de traiter une répétition.</p><pre><code>keyboard.includes(key)

Paramètres
  key: KeyCode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.includes(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.excludes</code> · Méthode</summary><p>Vérifie l’absence d’une touche avant de traiter un geste simple.</p><pre><code>keyboard.excludes(key)

Paramètres
  key: KeyCode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.excludes(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.addKeyCode</code> · Méthode</summary><p>Enregistre une touche enfoncée jusqu’à son relâchement.</p><pre><code>keyboard.addKeyCode(key)

Paramètres
  key: KeyCode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.addKeyCode(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.removeKeyCode</code> · Méthode</summary><p>Retire une touche relâchée de la combinaison active.</p><pre><code>keyboard.removeKeyCode(key)

Paramètres
  key: KeyCode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.removeKeyCode(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.isModifier</code> · Méthode</summary><p>Identifie les modificateurs avant de comparer la touche principale.</p><pre><code>keyboard.isModifier(code)

Paramètres
  code: KeyCode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.isModifier(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.handleModifiers</code> · Méthode</summary><p>Synchronise les modificateurs avec l’événement clavier reçu.</p><pre><code>keyboard.handleModifiers(event)

Paramètres
  event: AbstractKeyboardEvent

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.handleModifiers(keyEvent)</code></pre></details><details class="api-symbol"><summary><code>keyboard.handleKeyboard</code> · Méthode</summary><p>Traite un événement clavier avec les raccourcis de l’espace indiqué.</p><pre><code>keyboard.handleKeyboard(event, context)

Paramètres
  event: AbstractKeyboardEvent
  context: IEngineContext

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.handleKeyboard(keyEvent, eventContext)</code></pre></details><details class="api-symbol"><summary><code>keyboard.isKeyDown</code> · Méthode</summary><p>Teste l’état enregistré de la touche avant de traiter une répétition.</p><pre><code>keyboard.isKeyDown(code)

Paramètres
  code: KeyCode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.isKeyDown(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.requestClean</code> · Méthode</summary><p>Programme le nettoyage des touches pour éviter une combinaison persistante.</p><pre><code>keyboard.requestClean(duration?)

Paramètres
  duration?: number

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.requestClean(250)</code></pre></details><details class="api-symbol"><summary><code>keyboard.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>keyboard.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyboard.makeObservable()</code></pre></details><h3 id="class-keydownevent" tabindex="-1"><code>KeyDownEvent</code> <a class="header-anchor" href="#class-keydownevent" aria-label="Permalink to &quot;\`KeyDownEvent\` {#class-keydownevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>KeyDownEvent</code> · Classe</summary><pre><code>KeyDownEvent extends AbstractKeyboardEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new KeyDownEvent</code> · Constructeur</summary><pre><code>new KeyDownEvent(e)

Paramètres
  e: KeyboardEvent

Retour
KeyDownEvent</code></pre></details><details class="api-symbol"><summary><code>keyDownEvent.preventDefault</code> · Méthode</summary><p>Bloque l’action native du navigateur quand l’éditeur traite la touche.</p><pre><code>keyDownEvent.preventDefault()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyDownEvent.preventDefault()</code></pre></details><details class="api-symbol"><summary><code>keyDownEvent.stopPropagation</code> · Méthode</summary><p>Arrête la propagation aux ancêtres. Annulez séparément l’action par défaut si nécessaire.</p><pre><code>keyDownEvent.stopPropagation()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyDownEvent.stopPropagation()</code></pre></details><h3 id="class-keyupevent" tabindex="-1"><code>KeyUpEvent</code> <a class="header-anchor" href="#class-keyupevent" aria-label="Permalink to &quot;\`KeyUpEvent\` {#class-keyupevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>KeyUpEvent</code> · Classe</summary><pre><code>KeyUpEvent extends AbstractKeyboardEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new KeyUpEvent</code> · Constructeur</summary><pre><code>new KeyUpEvent(e)

Paramètres
  e: KeyboardEvent

Retour
KeyUpEvent</code></pre></details><details class="api-symbol"><summary><code>keyUpEvent.preventDefault</code> · Méthode</summary><p>Bloque l’action native du navigateur quand l’éditeur traite la touche.</p><pre><code>keyUpEvent.preventDefault()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyUpEvent.preventDefault()</code></pre></details><details class="api-symbol"><summary><code>keyUpEvent.stopPropagation</code> · Méthode</summary><p>Arrête la propagation aux ancêtres. Annulez séparément l’action par défaut si nécessaire.</p><pre><code>keyUpEvent.stopPropagation()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>keyUpEvent.stopPropagation()</code></pre></details><h3 id="class-mouseclickevent" tabindex="-1"><code>MouseClickEvent</code> <a class="header-anchor" href="#class-mouseclickevent" aria-label="Permalink to &quot;\`MouseClickEvent\` {#class-mouseclickevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>MouseClickEvent</code> · Classe</summary><pre><code>MouseClickEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new MouseClickEvent</code> · Constructeur</summary><pre><code>new MouseClickEvent(data)

Paramètres
  data: ICursorEventOriginData

Retour
MouseClickEvent</code></pre></details><details class="api-symbol"><summary><code>mouseClickEvent.transformCoordinates</code> · Méthode</summary><p>Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.</p><pre><code>mouseClickEvent.transformCoordinates()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>mouseClickEvent.transformCoordinates()</code></pre></details><h3 id="class-mousedoubleclickevent" tabindex="-1"><code>MouseDoubleClickEvent</code> <a class="header-anchor" href="#class-mousedoubleclickevent" aria-label="Permalink to &quot;\`MouseDoubleClickEvent\` {#class-mousedoubleclickevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>MouseDoubleClickEvent</code> · Classe</summary><pre><code>MouseDoubleClickEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new MouseDoubleClickEvent</code> · Constructeur</summary><pre><code>new MouseDoubleClickEvent(data)

Paramètres
  data: ICursorEventOriginData

Retour
MouseDoubleClickEvent</code></pre></details><details class="api-symbol"><summary><code>mouseDoubleClickEvent.transformCoordinates</code> · Méthode</summary><p>Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.</p><pre><code>mouseDoubleClickEvent.transformCoordinates()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>mouseDoubleClickEvent.transformCoordinates()</code></pre></details><h3 id="class-mousemoveevent" tabindex="-1"><code>MouseMoveEvent</code> <a class="header-anchor" href="#class-mousemoveevent" aria-label="Permalink to &quot;\`MouseMoveEvent\` {#class-mousemoveevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>MouseMoveEvent</code> · Classe</summary><pre><code>MouseMoveEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new MouseMoveEvent</code> · Constructeur</summary><pre><code>new MouseMoveEvent(data)

Paramètres
  data: ICursorEventOriginData

Retour
MouseMoveEvent</code></pre></details><details class="api-symbol"><summary><code>mouseMoveEvent.transformCoordinates</code> · Méthode</summary><p>Normalise les coordonnées du pointeur avant comparaison avec les rectangles du canevas.</p><pre><code>mouseMoveEvent.transformCoordinates()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>mouseMoveEvent.transformCoordinates()</code></pre></details><h3 id="class-movehelper" tabindex="-1"><code>MoveHelper</code> <a class="header-anchor" href="#class-movehelper" aria-label="Permalink to &quot;\`MoveHelper\` {#class-movehelper}&quot;">​</a></h3><details class="api-symbol"><summary><code>MoveHelper</code> · Classe</summary><pre><code>MoveHelper
operation: Operation;
rootNode: TreeNode;
dragNodes: TreeNode[];
touchNode: TreeNode;
closestNode: TreeNode;
activeViewport: Viewport;
viewportClosestRect: Rect;
outlineClosestRect: Rect;
viewportClosestOffsetRect: Rect;
outlineClosestOffsetRect: Rect;
viewportClosestDirection: ClosestPosition;
outlineClosestDirection: ClosestPosition;
dragging: boolean;
get cursor(): Cursor;
get viewport(): Viewport;
get outline(): Viewport;
get hasDragNodes(): boolean;
get closestDirection(): ClosestPosition;</code></pre></details><details class="api-symbol"><summary><code>new MoveHelper</code> · Constructeur</summary><pre><code>new MoveHelper(props)

Paramètres
  props: IMoveHelperProps

Retour
MoveHelper</code></pre></details><details class="api-symbol"><summary><code>moveHelper.getClosestLayout</code> · Méthode</summary><p>Lit la disposition du conteneur candidat avant de placer l’indicateur de dépôt.</p><pre><code>moveHelper.getClosestLayout(viewport)

Paramètres
  viewport: Viewport

Retour
&quot;vertical&quot; | &quot;horizontal&quot;</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.getClosestLayout(viewport)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestPosition</code> · Méthode</summary><p>Détermine le côté d’insertion à partir du pointeur et de la géométrie cible.</p><pre><code>moveHelper.calcClosestPosition(point, viewport)

Paramètres
  point: IPoint
  viewport: Viewport

Retour
ClosestPosition</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.calcClosestPosition(point, viewport)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestNode</code> · Méthode</summary><p>Recherche la cible de dépôt proche du pointeur dans la vue indiquée.</p><pre><code>moveHelper.calcClosestNode(point, viewport)

Paramètres
  point: IPoint
  viewport: Viewport

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.calcClosestNode(point, viewport)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestRect</code> · Méthode</summary><p>Calcule le rectangle d’insertion du côté choisi en coordonnées écran.</p><pre><code>moveHelper.calcClosestRect(viewport, closestDirection)

Paramètres
  viewport: Viewport
  closestDirection: ClosestPosition

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.calcClosestRect(viewport, direction)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestOffsetRect</code> · Méthode</summary><p>Calcule le rectangle d’insertion local pour une surcouche dans le canevas.</p><pre><code>moveHelper.calcClosestOffsetRect(viewport, closestDirection)

Paramètres
  viewport: Viewport
  closestDirection: ClosestPosition

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.calcClosestOffsetRect(viewport, direction)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragStart</code> · Méthode</summary><p>Capture la géométrie de départ avant de traiter les déplacements.</p><pre><code>moveHelper.dragStart(props)

Paramètres
  props: IMoveHelperDragStartProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L437">Extrait du test</a></strong><pre><code>ws.operation.moveHelper.dragStart({ dragNodes: [field] })</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragMove</code> · Méthode</summary><p>Actualise la cible de dépôt quand le pointeur change de conteneur.</p><pre><code>moveHelper.dragMove(props)

Paramètres
  props: IMoveHelperDragMoveProps

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.dragMove(dragOptions)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragDrop</code> · Méthode</summary><p>Traite le relâchement sur la cible avant de terminer le glissement.</p><pre><code>moveHelper.dragDrop(props)

Paramètres
  props: IMoveHelperDragDropProps

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.dragDrop(dropOptions)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragEnd</code> · Méthode</summary><p>Termine le geste et libère l’état temporaire après la dernière mise à jour.</p><pre><code>moveHelper.dragEnd()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L454">Extrait du test</a></strong><pre><code>ws.operation.moveHelper.dragEnd()</code></pre></details><details class="api-symbol"><summary><code>moveHelper.trigger</code> · Méthode</summary><p>Diffuse l’événement de glissement aux écouteurs du designer.</p><pre><code>moveHelper.trigger(event)

Paramètres
  event: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.trigger(dragEvent)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>moveHelper.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>moveHelper.makeObservable()</code></pre></details><h3 id="class-operation" tabindex="-1"><code>Operation</code> <a class="header-anchor" href="#class-operation" aria-label="Permalink to &quot;\`Operation\` {#class-operation}&quot;">​</a></h3><details class="api-symbol"><summary><code>Operation</code> · Classe</summary><pre><code>Operation
workspace: Workspace;
engine: Engine;
tree: TreeNode;
selection: Selection;
hover: Hover;
transformHelper: TransformHelper;
moveHelper: MoveHelper;
requests: {
    snapshot: any;
  };</code></pre></details><details class="api-symbol"><summary><code>new Operation</code> · Constructeur</summary><pre><code>new Operation(workspace)

Paramètres
  workspace: Workspace

Retour
Operation</code></pre></details><details class="api-symbol"><summary><code>operation.dispatch</code> · Méthode</summary><p>Transmet un événement du designer aux abonnés avec le contexte courant.</p><pre><code>operation.dispatch&lt;T = any&gt;(event, callback?)

Paramètres
  event: ICustomEvent
  callback?: () =&gt; T

Retour
T | undefined</code></pre><strong>Exemple d’appel</strong><pre><code>operation.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>operation.snapshotNow</code> · Méthode</summary><p>Enregistre immédiatement l’opération avant qu’une autre modification change son état.</p><pre><code>operation.snapshotNow(type)

Paramètres
  type: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>operation.snapshotNow(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>operation.snapshot</code> · Méthode</summary><p>Demande une entrée d’historique pour la modification. Utilisez snapshotNow sur l’opération pour une capture immédiate.</p><pre><code>operation.snapshot(type?)

Paramètres
  type?: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>operation.snapshot(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>operation.from</code> · Méthode</summary><p>Restaure la représentation sérialisée dans le modèle courant avant de reprendre les modifications.</p><pre><code>operation.from(operation?)

Paramètres
  operation?: IOperation

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>operation.from(savedState)</code></pre></details><details class="api-symbol"><summary><code>operation.serialize</code> · Méthode</summary><p>Extrait une description réutilisable avec from. Sauvegardez-la avant de remplacer le modèle.</p><pre><code>operation.serialize()

Paramètres
  Aucun

Retour
IOperation</code></pre><strong>Exemple d’appel</strong><pre><code>operation.serialize()</code></pre></details><h3 id="class-prependnodeevent" tabindex="-1"><code>PrependNodeEvent</code> <a class="header-anchor" href="#class-prependnodeevent" aria-label="Permalink to &quot;\`PrependNodeEvent\` {#class-prependnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>PrependNodeEvent</code> · Classe</summary><pre><code>PrependNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new PrependNodeEvent</code> · Constructeur</summary><pre><code>new PrependNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
PrependNodeEvent</code></pre></details><h3 id="class-removenodeevent" tabindex="-1"><code>RemoveNodeEvent</code> <a class="header-anchor" href="#class-removenodeevent" aria-label="Permalink to &quot;\`RemoveNodeEvent\` {#class-removenodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>RemoveNodeEvent</code> · Classe</summary><pre><code>RemoveNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new RemoveNodeEvent</code> · Constructeur</summary><pre><code>new RemoveNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
RemoveNodeEvent</code></pre></details><h3 id="class-removeworkspaceevent" tabindex="-1"><code>RemoveWorkspaceEvent</code> <a class="header-anchor" href="#class-removeworkspaceevent" aria-label="Permalink to &quot;\`RemoveWorkspaceEvent\` {#class-removeworkspaceevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>RemoveWorkspaceEvent</code> · Classe</summary><pre><code>RemoveWorkspaceEvent extends AbstractWorkspaceEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new RemoveWorkspaceEvent</code> · Constructeur</summary><pre><code>new RemoveWorkspaceEvent(data)

Paramètres
  data: Workspace

Retour
RemoveWorkspaceEvent</code></pre></details><h3 id="class-screen" tabindex="-1"><code>Screen</code> <a class="header-anchor" href="#class-screen" aria-label="Permalink to &quot;\`Screen\` {#class-screen}&quot;">​</a></h3><details class="api-symbol"><summary><code>Screen</code> · Classe</summary><pre><code>Screen
type: ScreenType;
scale: number;
width: number | string;
height: number | string;
engine: Engine;
background: string;
flip: boolean;
status: ScreenStatus;</code></pre></details><details class="api-symbol"><summary><code>new Screen</code> · Constructeur</summary><pre><code>new Screen(engine)

Paramètres
  engine: Engine

Retour
Screen</code></pre></details><details class="api-symbol"><summary><code>screen.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>screen.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>screen.setStatus</code> · Méthode</summary><p>Signale un redimensionnement aux outils qui observent l’aperçu.</p><pre><code>screen.setStatus(status)

Paramètres
  status: ScreenStatus

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.setStatus(ScreenStatus.Resizing)</code></pre></details><details class="api-symbol"><summary><code>screen.setType</code> · Méthode</summary><p>Change le mode de l’aperçu. Réglez séparément les dimensions si nécessaire.</p><pre><code>screen.setType(type)

Paramètres
  type: ScreenType

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.setType(ScreenType.Mobile)</code></pre></details><details class="api-symbol"><summary><code>screen.setScale</code> · Méthode</summary><p>Règle le facteur de zoom. La valeur un rétablit l’échelle initiale.</p><pre><code>screen.setScale(scale)

Paramètres
  scale: number

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.setScale(0.75)</code></pre></details><details class="api-symbol"><summary><code>screen.setSize</code> · Méthode</summary><p>Fixe la largeur et la hauteur pour simuler un appareil précis.</p><pre><code>screen.setSize(width?, height?)

Paramètres
  width?: number | string
  height?: number | string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.setSize(375, 812)</code></pre></details><details class="api-symbol"><summary><code>screen.resetSize</code> · Méthode</summary><p>Rétablit les dimensions par défaut après un aperçu à taille fixe.</p><pre><code>screen.resetSize()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.resetSize()</code></pre></details><details class="api-symbol"><summary><code>screen.setBackground</code> · Méthode</summary><p>Modifie le fond de l’aperçu pour vérifier le contraste autour du formulaire.</p><pre><code>screen.setBackground(background)

Paramètres
  background: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.setBackground(&#39;#ffffff&#39;)</code></pre></details><details class="api-symbol"><summary><code>screen.setFlip</code> · Méthode</summary><p>Modifie l’indicateur d’orientation de l’aperçu.</p><pre><code>screen.setFlip(flip)

Paramètres
  flip: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>screen.setFlip(true)</code></pre></details><h3 id="class-selection" tabindex="-1"><code>Selection</code> <a class="header-anchor" href="#class-selection" aria-label="Permalink to &quot;\`Selection\` {#class-selection}&quot;">​</a></h3><details class="api-symbol"><summary><code>Selection</code> · Classe</summary><pre><code>Selection
operation: Operation;
selected: string[];
indexes: Record&lt;string, boolean&gt;;
get selectedNodes(): TreeNode[];
get first(): string;
get last(): string;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new Selection</code> · Constructeur</summary><pre><code>new Selection(props?)

Paramètres
  props?: ISelection

Retour
Selection</code></pre></details><details class="api-symbol"><summary><code>selection.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>selection.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>selection.trigger</code> · Méthode</summary><p>Prévient les observateurs après modification des identifiants sélectionnés.</p><pre><code>selection.trigger(type?)

Paramètres
  type?: typeof SelectNodeEvent

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>selection.trigger()</code></pre></details><details class="api-symbol"><summary><code>selection.select</code> · Méthode</summary><p>Remplace la sélection par un seul nœud identifié par sa clé.</p><pre><code>selection.select(id)

Paramètres
  id: string | TreeNode

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L132">Extrait du test</a></strong><pre><code>selection.select(fields[1])</code></pre></details><details class="api-symbol"><summary><code>selection.safeSelect</code> · Méthode</summary><p>Sélectionne le nœud fourni. Un candidat absent laisse la sélection intacte.</p><pre><code>selection.safeSelect(id)

Paramètres
  id: string | TreeNode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.safeSelect(candidate)</code></pre></details><details class="api-symbol"><summary><code>selection.mapIds</code> · Méthode</summary><p>Convertit les nœuds en identifiants avant une sélection groupée.</p><pre><code>selection.mapIds(ids)

Paramètres
  ids: any

Retour
any[]</code></pre><strong>Exemple d’appel</strong><pre><code>selection.mapIds([first, second])</code></pre></details><details class="api-symbol"><summary><code>selection.batchSelect</code> · Méthode</summary><p>Remplace la sélection courante par le groupe fourni.</p><pre><code>selection.batchSelect(ids)

Paramètres
  ids: string[] | TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.batchSelect([&#39;billing&#39;, &#39;shipping&#39;])</code></pre></details><details class="api-symbol"><summary><code>selection.batchSafeSelect</code> · Méthode</summary><p>Remplace la sélection uniquement si la liste contient au moins un candidat.</p><pre><code>selection.batchSafeSelect(ids)

Paramètres
  ids: string[] | TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.batchSafeSelect(candidates)</code></pre></details><details class="api-symbol"><summary><code>selection.add</code> · Méthode</summary><p>Étend la sélection en conservant les nœuds déjà retenus.</p><pre><code>selection.add(...ids)

Paramètres
  ...ids: string[] | TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.add(&#39;shipping&#39;)</code></pre></details><details class="api-symbol"><summary><code>selection.crossAddTo</code> · Méthode</summary><p>Étend une plage vers un voisin ou désélectionne une cible déjà retenue.</p><pre><code>selection.crossAddTo(node)

Paramètres
  node: TreeNode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.crossAddTo(node)</code></pre></details><details class="api-symbol"><summary><code>selection.remove</code> · Méthode</summary><p>Désélectionne un identifiant en laissant le modèle dans l’arbre.</p><pre><code>selection.remove(...ids)

Paramètres
  ...ids: string[] | TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.remove(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>selection.has</code> · Méthode</summary><p>Teste l’appartenance à la sélection avant d’activer une action de la barre d’outils.</p><pre><code>selection.has(...ids)

Paramètres
  ...ids: string[] | TreeNode[]

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>selection.has(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>selection.clear</code> · Méthode</summary><p>Vide la sélection en conservant le document.</p><pre><code>selection.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>selection.clear()</code></pre></details><h3 id="class-selectnodeevent" tabindex="-1"><code>SelectNodeEvent</code> <a class="header-anchor" href="#class-selectnodeevent" aria-label="Permalink to &quot;\`SelectNodeEvent\` {#class-selectnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>SelectNodeEvent</code> · Classe</summary><pre><code>SelectNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new SelectNodeEvent</code> · Constructeur</summary><pre><code>new SelectNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
SelectNodeEvent</code></pre></details><h3 id="class-shortcut" tabindex="-1"><code>Shortcut</code> <a class="header-anchor" href="#class-shortcut" aria-label="Permalink to &quot;\`Shortcut\` {#class-shortcut}&quot;">​</a></h3><details class="api-symbol"><summary><code>Shortcut</code> · Classe</summary><pre><code>Shortcut
codes: KeyCode[][];</code></pre></details><details class="api-symbol"><summary><code>shortcut.handler</code> · Méthode</summary><p>Exécute le raccourci avec le contexte actif après correspondance.</p><pre><code>shortcut.handler(context)

Paramètres
  context: IEngineContext

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>shortcut.handler(eventContext)</code></pre></details><details class="api-symbol"><summary><code>shortcut.matcher</code> · Méthode</summary><p>Teste une combinaison candidate avec le comparateur du raccourci.</p><pre><code>shortcut.matcher(codes)

Paramètres
  codes: KeyCode[]

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>shortcut.matcher(pressedCodes)</code></pre></details><details class="api-symbol"><summary><code>new Shortcut</code> · Constructeur</summary><pre><code>new Shortcut(props)

Paramètres
  props: IShortcutProps

Retour
Shortcut</code></pre></details><details class="api-symbol"><summary><code>shortcut.parseCodes</code> · Méthode</summary><p>Normalise la définition du raccourci avant comparaison des touches.</p><pre><code>shortcut.parseCodes(codes)

Paramètres
  codes: Array&lt;KeyCode | KeyCode[]&gt;

Retour
KeyCode[][]</code></pre><strong>Exemple d’appel</strong><pre><code>shortcut.parseCodes(shortcutCodes)</code></pre></details><details class="api-symbol"><summary><code>shortcut.preventCodes</code> · Méthode</summary><p>Vérifie si ces touches doivent bloquer le traitement natif.</p><pre><code>shortcut.preventCodes(codes)

Paramètres
  codes: KeyCode[]

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>shortcut.preventCodes(pressedCodes)</code></pre></details><details class="api-symbol"><summary><code>shortcut.matched</code> · Méthode</summary><p>Transmet une correspondance positive et le contexte à la logique du raccourci.</p><pre><code>shortcut.matched(matched, context)

Paramètres
  matched: boolean
  context: IEngineContext

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>shortcut.matched(true, eventContext)</code></pre></details><details class="api-symbol"><summary><code>shortcut.match</code> · Méthode</summary><p>Résout une combinaison dans le contexte actif et traite la correspondance.</p><pre><code>shortcut.match(codes, context)

Paramètres
  codes: KeyCode[]
  context: IEngineContext

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>shortcut.match(pressedCodes, eventContext)</code></pre></details><details class="api-symbol"><summary><code>Shortcut.matchCode</code> · Méthode statique</summary><p>Compare une touche au code attendu par le raccourci.</p><pre><code>Shortcut.matchCode(code1, code2)

Paramètres
  code1: KeyCode
  code2: KeyCode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>Shortcut.matchCode(pressedCode, expectedCode)</code></pre></details><details class="api-symbol"><summary><code>Shortcut.sortCodes</code> · Méthode statique</summary><p>Normalise l’ordre des touches pour comparer des combinaisons équivalentes.</p><pre><code>Shortcut.sortCodes(codes)

Paramètres
  codes: KeyCode[]

Retour
KeyCode[]</code></pre><strong>Exemple d’appel</strong><pre><code>Shortcut.sortCodes(pressedCodes)</code></pre></details><h3 id="class-switchworkspaceevent" tabindex="-1"><code>SwitchWorkspaceEvent</code> <a class="header-anchor" href="#class-switchworkspaceevent" aria-label="Permalink to &quot;\`SwitchWorkspaceEvent\` {#class-switchworkspaceevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>SwitchWorkspaceEvent</code> · Classe</summary><pre><code>SwitchWorkspaceEvent extends AbstractWorkspaceEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new SwitchWorkspaceEvent</code> · Constructeur</summary><pre><code>new SwitchWorkspaceEvent(data)

Paramètres
  data: Workspace

Retour
SwitchWorkspaceEvent</code></pre></details><h3 id="class-transformhelper" tabindex="-1"><code>TransformHelper</code> <a class="header-anchor" href="#class-transformhelper" aria-label="Permalink to &quot;\`TransformHelper\` {#class-transformhelper}&quot;">​</a></h3><details class="api-symbol"><summary><code>TransformHelper</code> · Classe</summary><pre><code>TransformHelper
operation: Operation;
type: TransformHelperType;
direction: ResizeDirection;
dragNodes: TreeNode[];
rulerSnapLines: SnapLine[];
aroundSnapLines: SnapLine[];
aroundSpaceBlocks: AroundSpaceBlock;
viewportRectsStore: Record&lt;string, Rect&gt;;
dragStartTranslateStore: Record&lt;string, IPoint&gt;;
dragStartSizeStore: Record&lt;string, ISize&gt;;
draggingNodesRect: Rect;
cacheDragNodesReact: Rect;
dragStartNodesRect: IRect;
snapping: boolean;
dragging: boolean;
snapped: boolean;
get tree(): TreeNode;
get cursor(): Cursor;
get viewport(): Viewport;
get deltaX(): number;
get deltaY(): number;
get cursorPosition(): {
    x: number;
    y: number;
  };
get cursorDragNodesRect(): Rect;
get cursorDragNodesEdgeLines(): import(&quot;@formivue-design/shared&quot;).IRectEdgeLines;
get dragNodesRect(): Rect;
get dragNodesEdgeLines(): import(&quot;@formivue-design/shared&quot;).IRectEdgeLines;
get cursorOffset(): Point;
get dragStartCursor(): {
    x: number;
    y: number;
  };
get dragStartCursorOffset(): Point;
get closestSnapLines(): SnapLine[];
get closestSpaceBlocks(): SpaceBlock[];
get thresholdSnapLines(): SnapLine[];
get thresholdSpaceBlocks(): SpaceBlock[];
get measurerSpaceBlocks(): SpaceBlock[];
static threshold: number;</code></pre></details><details class="api-symbol"><summary><code>new TransformHelper</code> · Constructeur</summary><pre><code>new TransformHelper(props)

Paramètres
  props: ITransformHelperProps

Retour
TransformHelper</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcBaseTranslate</code> · Méthode</summary><p>Calcule la géométrie de référence avant d’appliquer les écarts au nœud.</p><pre><code>transformHelper.calcBaseTranslate(node)

Paramètres
  node: TreeNode

Retour
{
    x: number;
    y: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcBaseTranslate(node)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcBaseResize</code> · Méthode</summary><p>Calcule la géométrie de référence avant d’appliquer les écarts au nœud.</p><pre><code>transformHelper.calcBaseResize(node)

Paramètres
  node: TreeNode

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcBaseResize(node)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcDragStartStore</code> · Méthode</summary><p>Mémorise les mesures initiales des nœuds sélectionnés pour un geste groupé.</p><pre><code>transformHelper.calcDragStartStore(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcDragStartStore(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcRulerSnapLines</code> · Méthode</summary><p>Calcule les alignements possibles avec les guides des règles pour la zone déplacée.</p><pre><code>transformHelper.calcRulerSnapLines(dragNodesRect)

Paramètres
  dragNodesRect: IRect

Retour
SnapLine[]</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcRulerSnapLines(dragRect)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcAroundSnapLines</code> · Méthode</summary><p>Compare la zone déplacée aux nœuds voisins pour trouver les guides d’alignement.</p><pre><code>transformHelper.calcAroundSnapLines(dragNodesRect)

Paramètres
  dragNodesRect: Rect

Retour
SnapLine[]</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcAroundSnapLines(dragRect)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcAroundSpaceBlocks</code> · Méthode</summary><p>Mesure les intervalles voisins pour afficher les espacements pendant le déplacement.</p><pre><code>transformHelper.calcAroundSpaceBlocks(dragNodesRect)

Paramètres
  dragNodesRect: IRect

Retour
AroundSpaceBlock</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcAroundSpaceBlocks(dragRect)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcViewportNodes</code> · Méthode</summary><p>Rassemble les candidats visibles avant de calculer alignements et espacements.</p><pre><code>transformHelper.calcViewportNodes()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.calcViewportNodes()</code></pre></details><details class="api-symbol"><summary><code>transformHelper.getNodeRect</code> · Méthode</summary><p>Lit les limites du nœud utilisées dans les calculs de transformation.</p><pre><code>transformHelper.getNodeRect(node)

Paramètres
  node: TreeNode

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.getNodeRect(node)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.eachViewportNodes</code> · Méthode</summary><p>Parcourt les candidats de la vue pour un calcul d’alignement personnalisé.</p><pre><code>transformHelper.eachViewportNodes(visitor)

Paramètres
  visitor: (node: TreeNode, rect: Rect) =&gt; void

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.eachViewportNodes(node =&gt; console.log(node))</code></pre></details><details class="api-symbol"><summary><code>transformHelper.translate</code> · Méthode</summary><p>Applique le déplacement via un rappel qui adapte les écarts aux propriétés du composant.</p><pre><code>transformHelper.translate(node, handler)

Paramètres
  node: TreeNode
  handler: (translate: IPoint) =&gt; void

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.translate(node, applyTranslation)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.resize</code> · Méthode</summary><p>Transmet le redimensionnement à un rappel qui actualise les dimensions du composant.</p><pre><code>transformHelper.resize(node, handler)

Paramètres
  node: TreeNode
  handler: (resize: IRect) =&gt; void

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.resize(node, applySize)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.findRulerSnapLine</code> · Méthode</summary><p>Recherche un guide de règle par identifiant avant modification.</p><pre><code>transformHelper.findRulerSnapLine(id)

Paramètres
  id: string

Retour
SnapLine</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.findRulerSnapLine(&#39;guide-1&#39;)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.addRulerSnapLine</code> · Méthode</summary><p>Ajoute un guide d’alignement pour les gestes suivants.</p><pre><code>transformHelper.addRulerSnapLine(line)

Paramètres
  line: ISnapLine

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.addRulerSnapLine(guide)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.removeRulerSnapLine</code> · Méthode</summary><p>Retire un guide par identifiant pour les gestes suivants.</p><pre><code>transformHelper.removeRulerSnapLine(id)

Paramètres
  id: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.removeRulerSnapLine(&#39;guide-1&#39;)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.dragStart</code> · Méthode</summary><p>Capture la géométrie de départ avant de traiter les déplacements.</p><pre><code>transformHelper.dragStart(props)

Paramètres
  props: ITransformHelperDragStartProps

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.dragStart(dragOptions)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.dragMove</code> · Méthode</summary><p>Actualise la transformation selon le curseur courant et la géométrie initiale.</p><pre><code>transformHelper.dragMove()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.dragMove()</code></pre></details><details class="api-symbol"><summary><code>transformHelper.dragEnd</code> · Méthode</summary><p>Termine le geste et libère l’état temporaire après la dernière mise à jour.</p><pre><code>transformHelper.dragEnd()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.dragEnd()</code></pre></details><details class="api-symbol"><summary><code>transformHelper.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>transformHelper.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>transformHelper.makeObservable()</code></pre></details><h3 id="class-treenode" tabindex="-1"><code>TreeNode</code> <a class="header-anchor" href="#class-treenode" aria-label="Permalink to &quot;\`TreeNode\` {#class-treenode}&quot;">​</a></h3><details class="api-symbol"><summary><code>TreeNode</code> · Classe</summary><p><a href="#usage-1">Organiser une session de conception</a></p><pre><code>TreeNode
parent: TreeNode;
root: TreeNode;
rootOperation: Operation;
id: string;
depth: number;
hidden: boolean;
componentName: string;
sourceName: string;
props: ITreeNode[&#39;props&#39;];
children: TreeNode[];
isSelfSourceNode: boolean;
get designerProps(): IDesignerProps;
get designerLocales(): IDesignerLocales;
get previous(): TreeNode;
get next(): TreeNode;
get siblings(): TreeNode[];
get index(): number;
get descendants(): TreeNode[];
get isRoot(): boolean;
get isInOperation(): boolean;
get lastChild(): TreeNode;
get firstChild(): TreeNode;
get isSourceNode(): boolean;
get operation(): Operation;
get viewport(): Viewport;
get outline(): Viewport;
get moveLayout(): &quot;vertical&quot; | &quot;horizontal&quot;;</code></pre></details><details class="api-symbol"><summary><code>new TreeNode</code> · Constructeur</summary><p><a href="#usage-1">Organiser une session de conception</a></p><pre><code>new TreeNode(node?, parent?)

Paramètres
  node?: ITreeNode
  parent?: TreeNode

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>const root = new TreeNode({
  componentName: &#39;Form&#39;,
  children: [
    {
      componentName: &#39;Field&#39;,
      id: &#39;destination&#39;,
      props: { name: &#39;city&#39;, type: &#39;string&#39; },
    },
    {
      componentName: &#39;Field&#39;,
      id: &#39;country&#39;,
      props: { name: &#39;country&#39;, type: &#39;string&#39; },
    },
  ],
})</code></pre></details><details class="api-symbol"><summary><code>treeNode.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>treeNode.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getElement</code> · Méthode</summary><p>Repère l’élément rendu dans la zone active. Attendez le montage avant de le mesurer.</p><pre><code>treeNode.getElement(area?)

Paramètres
  area?: &#39;viewport&#39; | &#39;outline&#39;

Retour
HTMLElement</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getElement()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getValidElement</code> · Méthode</summary><p>Résout la cible DOM utilisable quand un nœud de disposition n’a pas de rendu direct.</p><pre><code>treeNode.getValidElement(area?)

Paramètres
  area?: &#39;viewport&#39; | &#39;outline&#39;

Retour
Element</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getValidElement()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getElementRect</code> · Méthode</summary><p>Mesure les limites du rendu pour les comparer aux coordonnées du pointeur.</p><pre><code>treeNode.getElementRect(area?)

Paramètres
  area?: &#39;viewport&#39; | &#39;outline&#39;

Retour
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getElementRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getValidElementRect</code> · Méthode</summary><p>Mesure les limites du rendu pour les comparer aux coordonnées du pointeur.</p><pre><code>treeNode.getValidElementRect(area?)

Paramètres
  area?: &#39;viewport&#39; | &#39;outline&#39;

Retour
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getValidElementRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getElementOffsetRect</code> · Méthode</summary><p>Lit les limites locales pour dessiner une surcouche relative au canevas.</p><pre><code>treeNode.getElementOffsetRect(area?)

Paramètres
  area?: &#39;viewport&#39; | &#39;outline&#39;

Retour
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getElementOffsetRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getValidElementOffsetRect</code> · Méthode</summary><p>Lit les limites locales pour dessiner une surcouche relative au canevas.</p><pre><code>treeNode.getValidElementOffsetRect(area?)

Paramètres
  area?: &#39;viewport&#39; | &#39;outline&#39;

Retour
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getValidElementOffsetRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getPrevious</code> · Méthode</summary><p>Lit le voisin précédent. Vérifiez le cas de la première position.</p><pre><code>treeNode.getPrevious(step?)

Paramètres
  step?: number

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getPrevious(1)</code></pre></details><details class="api-symbol"><summary><code>treeNode.getAfter</code> · Méthode</summary><p>Lit le voisin suivant. Vérifiez le résultat en fin de liste.</p><pre><code>treeNode.getAfter(step?)

Paramètres
  step?: number

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>city.getAfter()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getSibling</code> · Méthode</summary><p>Recherche un voisin par indice dans le même parent.</p><pre><code>treeNode.getSibling(index?)

Paramètres
  index?: number

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getSibling(0)</code></pre></details><details class="api-symbol"><summary><code>treeNode.getParents</code> · Méthode</summary><p>Rassemble les ancêtres du parent direct jusqu’à la racine.</p><pre><code>treeNode.getParents(node?)

Paramètres
  node?: TreeNode

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>city.getParents()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getParentByDepth</code> · Méthode</summary><p>Remonte vers un ancêtre à une profondeur absolue. Zéro cible la racine.</p><pre><code>treeNode.getParentByDepth(depth?)

Paramètres
  depth?: number

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getParentByDepth(0)</code></pre></details><details class="api-symbol"><summary><code>treeNode.getMessage</code> · Méthode</summary><p>Résout une clé de traduction avec les langues du nœud dans le designer.</p><pre><code>treeNode.getMessage(token)

Paramètres
  token: string

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.getMessage(&#39;title&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyAncestor</code> · Méthode</summary><p>Teste un ancêtre éloigné. Le parent direct et le nœud lui-même sont exclus.</p><pre><code>treeNode.isMyAncestor(node)

Paramètres
  node: TreeNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.isMyAncestor(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyParent</code> · Méthode</summary><p>Vérifie uniquement le lien de parenté direct avant d’insérer un voisin.</p><pre><code>treeNode.isMyParent(node)

Paramètres
  node: TreeNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.isMyParent(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyParents</code> · Méthode</summary><p>Teste tous les ancêtres en incluant le parent direct et en excluant le nœud courant.</p><pre><code>treeNode.isMyParents(node)

Paramètres
  node: TreeNode

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/core/src/__tests__/treenode.spec.ts#L38">Extrait du test</a></strong><pre><code>child.isMyParents(root)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyChild</code> · Méthode</summary><p>Teste l’appartenance au niveau immédiatement inférieur.</p><pre><code>treeNode.isMyChild(node)

Paramètres
  node: TreeNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>root.isMyChild(city)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyChildren</code> · Méthode</summary><p>Teste les descendants à toute profondeur, enfants directs compris.</p><pre><code>treeNode.isMyChildren(node)

Paramètres
  node: TreeNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.isMyChildren(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.takeSnapshot</code> · Méthode</summary><p>Demande une entrée d’historique pour la modification. Utilisez snapshotNow sur l’opération pour une capture immédiate.</p><pre><code>treeNode.takeSnapshot(type?)

Paramètres
  type?: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.takeSnapshot(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.triggerMutation</code> · Méthode</summary><p>Transmet la mutation à l’opération pour associer les écouteurs à la modification.</p><pre><code>treeNode.triggerMutation&lt;T&gt;(event, callback?, defaults?)

Paramètres
  event: any
  callback?: () =&gt; T
  defaults?: T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.triggerMutation(mutationEvent, applyEdit)</code></pre></details><details class="api-symbol"><summary><code>treeNode.find</code> · Méthode</summary><p>Renvoie la première correspondance en testant le nœud courant avant ses descendants.</p><pre><code>treeNode.find(finder)

Paramètres
  finder: INodeFinder

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.find(n =&gt; n.componentName === &#39;Input&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.findAll</code> · Méthode</summary><p>Rassemble les modèles correspondants pour une modification groupée de la branche.</p><pre><code>treeNode.findAll(finder)

Paramètres
  finder: INodeFinder

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.findAll(n =&gt; n.componentName === &#39;Input&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.distanceTo</code> · Méthode</summary><p>Compare la proximité relative. La distance entre arbres différents est infinie.</p><pre><code>treeNode.distanceTo(node)

Paramètres
  node: TreeNode

Retour
number</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.distanceTo(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.crossSiblings</code> · Méthode</summary><p>Construit une plage de voisins. Des parents différents donnent un tableau vide.</p><pre><code>treeNode.crossSiblings(node)

Paramètres
  node: TreeNode

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.crossSiblings(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowSibling</code> · Méthode</summary><p>Vérifie si les candidats peuvent être insérés à côté du nœud avant d’afficher la zone de dépôt.</p><pre><code>treeNode.allowSibling(nodes)

Paramètres
  nodes: TreeNode[]

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowSibling([inputNode])</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowDrop</code> · Méthode</summary><p>Vérifie si ce nœud peut rejoindre le parent proposé avant de le déplacer.</p><pre><code>treeNode.allowDrop(parent)

Paramètres
  parent: TreeNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowDrop(container)</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowAppend</code> · Méthode</summary><p>Vérifie un groupe selon les contraintes du conteneur avant ajout des enfants.</p><pre><code>treeNode.allowAppend(nodes)

Paramètres
  nodes: TreeNode[]

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowAppend([inputNode])</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowClone</code> · Méthode</summary><p>Vérifie si le nœud autorise la duplication avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowClone()

Paramètres
  Aucun

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowClone()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowDrag</code> · Méthode</summary><p>Vérifie si le nœud autorise le glissement avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowDrag()

Paramètres
  Aucun

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowDrag()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowResize</code> · Méthode</summary><p>Vérifie si le nœud autorise le redimensionnement avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowResize()

Paramètres
  Aucun

Retour
false | Array&lt;&#39;x&#39; | &#39;y&#39;&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowResize()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowRotate</code> · Méthode</summary><p>Vérifie si le nœud autorise la rotation avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowRotate()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowRotate()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowRound</code> · Méthode</summary><p>Vérifie si le nœud autorise l’arrondi des angles avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowRound()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowRound()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowScale</code> · Méthode</summary><p>Vérifie si le nœud autorise la mise à l’échelle avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowScale()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowScale()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowTranslate</code> · Méthode</summary><p>Vérifie si le nœud autorise la translation avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowTranslate()

Paramètres
  Aucun

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowTranslate()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowDelete</code> · Méthode</summary><p>Vérifie si le nœud autorise la suppression avant activation de l’outil. Le test laisse l’arbre intact.</p><pre><code>treeNode.allowDelete()

Paramètres
  Aucun

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.allowDelete()</code></pre></details><details class="api-symbol"><summary><code>treeNode.findById</code> · Méthode</summary><p>Résout un identifiant dans l’arbre courant avant de modifier un nœud.</p><p><a href="#usage-1">Organiser une session de conception</a></p><pre><code>treeNode.findById(id)

Paramètres
  id: string

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>const city = root.findById(&#39;destination&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.contains</code> · Méthode</summary><p>Teste l’appartenance à la branche avant déplacement pour éviter une imbrication circulaire.</p><pre><code>treeNode.contains(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.contains(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.eachTree</code> · Méthode</summary><p>Parcourt la branche avec sa racine pour un inventaire complet.</p><pre><code>treeNode.eachTree(callback?)

Paramètres
  callback?: (node: TreeNode) =&gt; void | boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.eachTree(n =&gt; console.log(n.id))</code></pre></details><details class="api-symbol"><summary><code>treeNode.eachChildren</code> · Méthode</summary><p>Parcourt les enfants en partant sous le nœud courant.</p><pre><code>treeNode.eachChildren(callback?)

Paramètres
  callback?: (node: TreeNode) =&gt; void | boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>root.eachChildren((child) =&gt; {
  console.log(child.props?.name)
})</code></pre></details><details class="api-symbol"><summary><code>treeNode.resetNodesParent</code> · Méthode</summary><p>Rétablit les liens de parenté après restructuration. Préférez les méthodes d’insertion pour les modifications courantes.</p><pre><code>treeNode.resetNodesParent(nodes, parent)

Paramètres
  nodes: TreeNode[]
  parent: TreeNode

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.resetNodesParent([inputNode], container)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setProps</code> · Méthode</summary><p>Actualise les propriétés du composant sur le modèle pour refléter la modification dans le canevas.</p><p><a href="#usage-2">Modifier puis sauvegarder</a></p><pre><code>treeNode.setProps(props?)

Paramètres
  props?: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>city.setProps({ title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>treeNode.notifyFieldRename</code> · Méthode</summary><p>Fournit l’ancien nom pour que les liaisons dépendantes réagissent au renommage.</p><pre><code>treeNode.notifyFieldRename(previousName?)

Paramètres
  previousName?: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.notifyFieldRename(&#39;oldCity&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setComponentName</code> · Méthode</summary><p>Change l’identifiant du composant. Vérifiez la présence du remplaçant dans le registre.</p><pre><code>treeNode.setComponentName(componentName)

Paramètres
  componentName: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.setComponentName(&#39;Input&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.prepend</code> · Méthode</summary><p>Insère avant les enfants existants et décale leurs indices.</p><pre><code>treeNode.prepend(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.prepend(inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.append</code> · Méthode</summary><p>Ajoute un enfant en dernière position. Vérifiez allowAppend avant un dépôt utilisateur.</p><p><a href="#usage-2">Modifier puis sauvegarder</a></p><pre><code>treeNode.append(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L122">Extrait du test</a></strong><pre><code>tree.append(root)</code></pre></details><details class="api-symbol"><summary><code>treeNode.wrap</code> · Méthode</summary><p>Entoure le nœud courant pour introduire un conteneur de disposition.</p><pre><code>treeNode.wrap(wrapper)

Paramètres
  wrapper: TreeNode

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.wrap(panel)</code></pre></details><details class="api-symbol"><summary><code>treeNode.insertAfter</code> · Méthode</summary><p>Insère juste après ce nœud sous le même parent.</p><p><a href="#usage-2">Modifier puis sauvegarder</a></p><pre><code>treeNode.insertAfter(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.insertAfter(inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.insertBefore</code> · Méthode</summary><p>Insère juste avant ce nœud sous le même parent.</p><p><a href="#usage-2">Modifier puis sauvegarder</a></p><pre><code>treeNode.insertBefore(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.insertBefore(inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.insertChildren</code> · Méthode</summary><p>Insère en deuxième position en conservant les autres enfants.</p><pre><code>treeNode.insertChildren(start, ...nodes)

Paramètres
  start: number
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.insertChildren(1, inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setChildren</code> · Méthode</summary><p>Remplace la liste des enfants dans l’ordre des arguments. Incluez tous les nœuds à conserver.</p><pre><code>treeNode.setChildren(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.setChildren(titleNode, inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setNodeChildren</code> · Méthode</summary><p>Remplace la liste des enfants dans l’ordre des arguments. Incluez tous les nœuds à conserver.</p><pre><code>treeNode.setNodeChildren(...nodes)

Paramètres
  ...nodes: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.setNodeChildren(titleNode, inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.remove</code> · Méthode</summary><p>Détache le nœud du parent. Sérialisez-le avant si vous devez le restaurer.</p><pre><code>treeNode.remove()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.remove()</code></pre></details><details class="api-symbol"><summary><code>treeNode.clone</code> · Méthode</summary><p>Crée un modèle distinct pour duplication avant insertion de la copie.</p><pre><code>treeNode.clone(parent?)

Paramètres
  parent?: TreeNode

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>treeNode.clone()</code></pre></details><details class="api-symbol"><summary><code>treeNode.from</code> · Méthode</summary><p>Restaure la représentation sérialisée dans le modèle courant avant de reprendre les modifications.</p><pre><code>treeNode.from(node?)

Paramètres
  node?: ITreeNode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>copy.from(saved)</code></pre></details><details class="api-symbol"><summary><code>treeNode.serialize</code> · Méthode</summary><p>Renvoie une description de l’arbre à passer à from() pour rouvrir le canevas.</p><p><a href="#usage-2">Modifier puis sauvegarder</a></p><pre><code>treeNode.serialize()

Paramètres
  Aucun

Retour
ITreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>const saved = root.serialize()</code></pre></details><details class="api-symbol"><summary><code>TreeNode.create</code> · Méthode statique</summary><p>Construit un modèle à partir d’une description avec un parent facultatif.</p><pre><code>TreeNode.create(node, parent?)

Paramètres
  node: ITreeNode
  parent?: TreeNode

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.create({ componentName: &#39;Input&#39; })</code></pre></details><details class="api-symbol"><summary><code>TreeNode.findById</code> · Méthode statique</summary><p>Recherche un nœud enregistré par identifiant. Vérifiez son appartenance à l’arbre actif.</p><pre><code>TreeNode.findById(id)

Paramètres
  id: string

Retour
TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.findById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.remove</code> · Méthode statique</summary><p>Supprime un groupe en tenant compte des sélections imbriquées.</p><pre><code>TreeNode.remove(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.remove(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.sort</code> · Méthode statique</summary><p>Ordonne les nœuds selon leur position dans l’arbre avant insertion groupée.</p><pre><code>TreeNode.sort(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.sort(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.clone</code> · Méthode statique</summary><p>Duplique les modèles sélectionnés avant insertion à destination.</p><pre><code>TreeNode.clone(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.clone(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterResizable</code> · Méthode statique</summary><p>Garde les nœuds qui autorisent le redimensionnement. Utilisez le groupe renvoyé pour le geste.</p><pre><code>TreeNode.filterResizable(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterResizable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterRotatable</code> · Méthode statique</summary><p>Garde les nœuds qui autorisent la rotation. Utilisez le groupe renvoyé pour le geste.</p><pre><code>TreeNode.filterRotatable(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterRotatable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterScalable</code> · Méthode statique</summary><p>Garde les nœuds qui autorisent la mise à l’échelle. Utilisez le groupe renvoyé pour le geste.</p><pre><code>TreeNode.filterScalable(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterScalable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterRoundable</code> · Méthode statique</summary><p>Garde les nœuds qui autorisent l’arrondi des angles. Utilisez le groupe renvoyé pour le geste.</p><pre><code>TreeNode.filterRoundable(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterRoundable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterTranslatable</code> · Méthode statique</summary><p>Garde les nœuds qui autorisent la translation. Utilisez le groupe renvoyé pour le geste.</p><pre><code>TreeNode.filterTranslatable(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
TreeNode[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterTranslatable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterDraggable</code> · Méthode statique</summary><p>Garde les nœuds qui autorisent le glissement. Utilisez le groupe renvoyé pour le geste.</p><pre><code>TreeNode.filterDraggable(nodes?)

Paramètres
  nodes?: TreeNode[]

Retour
any[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterDraggable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterDroppable</code> · Méthode statique</summary><p>Conserve uniquement les nœuds admissibles dans la destination proposée.</p><pre><code>TreeNode.filterDroppable(nodes, parent)

Paramètres
  nodes: TreeNode[]
  parent: TreeNode

Retour
any[]</code></pre><strong>Exemple d’appel</strong><pre><code>TreeNode.filterDroppable(selectedNodes, container)</code></pre></details><h3 id="class-unselectnodeevent" tabindex="-1"><code>UnSelectNodeEvent</code> <a class="header-anchor" href="#class-unselectnodeevent" aria-label="Permalink to &quot;\`UnSelectNodeEvent\` {#class-unselectnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>UnSelectNodeEvent</code> · Classe</summary><pre><code>UnSelectNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new UnSelectNodeEvent</code> · Constructeur</summary><pre><code>new UnSelectNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
UnSelectNodeEvent</code></pre></details><h3 id="class-updatechildrenevent" tabindex="-1"><code>UpdateChildrenEvent</code> <a class="header-anchor" href="#class-updatechildrenevent" aria-label="Permalink to &quot;\`UpdateChildrenEvent\` {#class-updatechildrenevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>UpdateChildrenEvent</code> · Classe</summary><pre><code>UpdateChildrenEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new UpdateChildrenEvent</code> · Constructeur</summary><pre><code>new UpdateChildrenEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
UpdateChildrenEvent</code></pre></details><h3 id="class-updatenodepropsevent" tabindex="-1"><code>UpdateNodePropsEvent</code> <a class="header-anchor" href="#class-updatenodepropsevent" aria-label="Permalink to &quot;\`UpdateNodePropsEvent\` {#class-updatenodepropsevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>UpdateNodePropsEvent</code> · Classe</summary><pre><code>UpdateNodePropsEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new UpdateNodePropsEvent</code> · Constructeur</summary><pre><code>new UpdateNodePropsEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
UpdateNodePropsEvent</code></pre></details><h3 id="class-viewport" tabindex="-1"><code>Viewport</code> <a class="header-anchor" href="#class-viewport" aria-label="Permalink to &quot;\`Viewport\` {#class-viewport}&quot;">​</a></h3><details class="api-symbol"><summary><code>Viewport</code> · Classe</summary><p>Viewport model</p><pre><code>Viewport
workspace: Workspace;
engine: Engine;
contentWindow: Window;
viewportElement: HTMLElement;
dragStartSnapshot: IViewportData;
scrollX: number;
scrollY: number;
width: number;
height: number;
mounted: boolean;
attachRequest: number | null;
nodeIdAttrName: string;
moveSensitive: boolean;
moveInsertionType: IViewportMoveInsertionType;
nodeElementsStore: Record&lt;string, HTMLElement[]&gt;;
get isScrollLeft(): boolean;
get isScrollTop(): boolean;
get isScrollRight(): boolean;
get isScrollBottom(): boolean;
get viewportRoot(): HTMLElement;
get isMaster(): boolean;
get isIframe(): boolean;
get scrollContainer(): HTMLElement | Window;
get rect(): DOMRect;
get innerRect(): Rect;
get offsetX(): number;
get offsetY(): number;
get scale(): number;
get dragScrollXDelta(): number;
get dragScrollYDelta(): number;</code></pre></details><details class="api-symbol"><summary><code>new Viewport</code> · Constructeur</summary><pre><code>new Viewport(props)

Paramètres
  props: IViewportProps

Retour
Viewport</code></pre></details><details class="api-symbol"><summary><code>viewport.cacheElements</code> · Méthode</summary><p>Indexe les éléments rendus pour accélérer les recherches pendant un geste.</p><pre><code>viewport.cacheElements()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.cacheElements()</code></pre></details><details class="api-symbol"><summary><code>viewport.clearCache</code> · Méthode</summary><p>Invalide les éléments mémorisés après modification du DOM.</p><pre><code>viewport.clearCache()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.clearCache()</code></pre></details><details class="api-symbol"><summary><code>viewport.getCurrentData</code> · Méthode</summary><p>Lit les mesures courantes à comparer à la capture de début du glissement.</p><pre><code>viewport.getCurrentData()

Paramètres
  Aucun

Retour
IViewportData</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getCurrentData()</code></pre></details><details class="api-symbol"><summary><code>viewport.takeDragStartSnapshot</code> · Méthode</summary><p>Mémorise la géométrie avant le défilement ou le déplacement du pointeur.</p><pre><code>viewport.takeDragStartSnapshot()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.takeDragStartSnapshot()</code></pre></details><details class="api-symbol"><summary><code>viewport.digestViewport</code> · Méthode</summary><p>Recalcule les mesures après modification de la disposition.</p><pre><code>viewport.digestViewport()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.digestViewport()</code></pre></details><details class="api-symbol"><summary><code>viewport.elementFromPoint</code> · Méthode</summary><p>Identifie l’élément sous le pointeur avant de rechercher son nœud.</p><pre><code>viewport.elementFromPoint(point)

Paramètres
  point: IPoint

Retour
Element</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.elementFromPoint(point)</code></pre></details><details class="api-symbol"><summary><code>viewport.matchViewport</code> · Méthode</summary><p>Identifie la vue correspondant à la cible dans un éditeur à plusieurs canevas.</p><pre><code>viewport.matchViewport(target)

Paramètres
  target: HTMLElement | Element | Window | Document | EventTarget

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.matchViewport(event.target)</code></pre></details><details class="api-symbol"><summary><code>viewport.attachEvents</code> · Méthode</summary><p>Active les écouteurs une fois le conteneur disponible.</p><pre><code>viewport.attachEvents()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.attachEvents()</code></pre></details><details class="api-symbol"><summary><code>viewport.detachEvents</code> · Méthode</summary><p>Retire les écouteurs avant de changer de conteneur.</p><pre><code>viewport.detachEvents()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.detachEvents()</code></pre></details><details class="api-symbol"><summary><code>viewport.onMount</code> · Méthode</summary><p>Relie la vue au conteneur monté et à sa fenêtre.</p><pre><code>viewport.onMount(element, contentWindow)

Paramètres
  element: HTMLElement
  contentWindow: Window

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.onMount(container, window)</code></pre></details><details class="api-symbol"><summary><code>viewport.onUnmount</code> · Méthode</summary><p>Libère les liaisons de la vue avant retrait du conteneur.</p><pre><code>viewport.onUnmount()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>viewport.isPointInViewport</code> · Méthode</summary><p>Teste les limites avant de chercher une cible. Ajustez la sensibilité près des bords.</p><pre><code>viewport.isPointInViewport(point, sensitive?)

Paramètres
  point: IPoint
  sensitive?: boolean

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.isPointInViewport(point)</code></pre></details><details class="api-symbol"><summary><code>viewport.isRectInViewport</code> · Méthode</summary><p>Teste le rectangle écran par rapport à la vue avant affichage des poignées.</p><pre><code>viewport.isRectInViewport(rect)

Paramètres
  rect: IRect

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.isRectInViewport(rect)</code></pre></details><details class="api-symbol"><summary><code>viewport.isPointInViewportArea</code> · Méthode</summary><p>Teste les limites avant de chercher une cible. Ajustez la sensibilité près des bords.</p><pre><code>viewport.isPointInViewportArea(point, sensitive?)

Paramètres
  point: IPoint
  sensitive?: boolean

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.isPointInViewportArea(point)</code></pre></details><details class="api-symbol"><summary><code>viewport.isOffsetPointInViewport</code> · Méthode</summary><p>Teste un point relatif au canevas après conversion des coordonnées.</p><pre><code>viewport.isOffsetPointInViewport(point, sensitive?)

Paramètres
  point: IPoint
  sensitive?: boolean

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.isOffsetPointInViewport(localPoint)</code></pre></details><details class="api-symbol"><summary><code>viewport.isOffsetRectInViewport</code> · Méthode</summary><p>Teste des limites locales sans appliquer deux fois le décalage.</p><pre><code>viewport.isOffsetRectInViewport(rect)

Paramètres
  rect: IRect

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.isOffsetRectInViewport(localRect)</code></pre></details><details class="api-symbol"><summary><code>viewport.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>viewport.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>viewport.findElementById</code> · Méthode</summary><p>Recherche après montage un élément par identifiant de nœud.</p><pre><code>viewport.findElementById(id)

Paramètres
  id: string

Retour
HTMLElement</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.findElementById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.findElementsById</code> · Méthode</summary><p>Rassemble toutes les occurrences DOM quand un nœud se répète.</p><pre><code>viewport.findElementsById(id)

Paramètres
  id: string

Retour
HTMLElement[]</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.findElementsById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.containsElement</code> · Méthode</summary><p>Vérifie l’appartenance au DOM avant de mesurer un élément issu d’une autre fenêtre.</p><pre><code>viewport.containsElement(element)

Paramètres
  element: HTMLElement | Element | EventTarget

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.containsElement(element)</code></pre></details><details class="api-symbol"><summary><code>viewport.getOffsetPoint</code> · Méthode</summary><p>Convertit la position globale du pointeur en coordonnées locales du canevas.</p><pre><code>viewport.getOffsetPoint(topPoint)

Paramètres
  topPoint: IPoint

Retour
{
    x: number;
    y: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getOffsetPoint(pointerPosition)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementRect</code> · Méthode</summary><p>Mesure l’élément DOM en coordonnées écran pour détecter les cibles.</p><pre><code>viewport.getElementRect(element)

Paramètres
  element: HTMLElement | Element

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getElementRect(element)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementRectById</code> · Méthode</summary><p>Localise et mesure un nœud rendu par identifiant en coordonnées écran.</p><pre><code>viewport.getElementRectById(id)

Paramètres
  id: string

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getElementRectById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementOffsetRect</code> · Méthode</summary><p>Mesure l’élément DOM relativement au canevas pour placer une surcouche.</p><pre><code>viewport.getElementOffsetRect(element)

Paramètres
  element: HTMLElement | Element

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getElementOffsetRect(element)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementOffsetRectById</code> · Méthode</summary><p>Lit les limites par identifiant en coordonnées locales.</p><pre><code>viewport.getElementOffsetRectById(id)

Paramètres
  id: string

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getElementOffsetRectById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeElement</code> · Méthode</summary><p>Résout un élément rendu utilisable avant calcul de la géométrie du nœud.</p><pre><code>viewport.getValidNodeElement(node)

Paramètres
  node: TreeNode

Retour
Element</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getValidNodeElement(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getChildrenRect</code> · Méthode</summary><p>Mesure la zone couverte par les enfants rendus pour encadrer un conteneur.</p><pre><code>viewport.getChildrenRect(node)

Paramètres
  node: TreeNode

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getChildrenRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getChildrenOffsetRect</code> · Méthode</summary><p>Calcule les limites réunies des enfants relativement au canevas.</p><pre><code>viewport.getChildrenOffsetRect(node)

Paramètres
  node: TreeNode

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getChildrenOffsetRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeRect</code> · Méthode</summary><p>Détermine les limites écran utilisables avant de placer les poignées de sélection.</p><pre><code>viewport.getValidNodeRect(node)

Paramètres
  node: TreeNode

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getValidNodeRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeOffsetRect</code> · Méthode</summary><p>Détermine les limites locales utilisables pour une surcouche dans la vue.</p><pre><code>viewport.getValidNodeOffsetRect(node)

Paramètres
  node: TreeNode

Retour
Rect</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getValidNodeOffsetRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeLayout</code> · Méthode</summary><p>Détermine la disposition rendue avant de choisir l’axe d’insertion.</p><pre><code>viewport.getValidNodeLayout(node)

Paramètres
  node: TreeNode

Retour
&quot;vertical&quot; | &quot;horizontal&quot;</code></pre><strong>Exemple d’appel</strong><pre><code>viewport.getValidNodeLayout(node)</code></pre></details><h3 id="class-viewportresizeevent" tabindex="-1"><code>ViewportResizeEvent</code> <a class="header-anchor" href="#class-viewportresizeevent" aria-label="Permalink to &quot;\`ViewportResizeEvent\` {#class-viewportresizeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>ViewportResizeEvent</code> · Classe</summary><pre><code>ViewportResizeEvent extends AbstractViewportEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new ViewportResizeEvent</code> · Constructeur</summary><pre><code>new ViewportResizeEvent(data)

Paramètres
  data: IViewportEventData

Retour
ViewportResizeEvent</code></pre></details><h3 id="class-viewportscrollevent" tabindex="-1"><code>ViewportScrollEvent</code> <a class="header-anchor" href="#class-viewportscrollevent" aria-label="Permalink to &quot;\`ViewportScrollEvent\` {#class-viewportscrollevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>ViewportScrollEvent</code> · Classe</summary><pre><code>ViewportScrollEvent extends AbstractViewportEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new ViewportScrollEvent</code> · Constructeur</summary><pre><code>new ViewportScrollEvent(data)

Paramètres
  data: IViewportEventData

Retour
ViewportScrollEvent</code></pre></details><h3 id="class-workbench" tabindex="-1"><code>Workbench</code> <a class="header-anchor" href="#class-workbench" aria-label="Permalink to &quot;\`Workbench\` {#class-workbench}&quot;">​</a></h3><details class="api-symbol"><summary><code>Workbench</code> · Classe</summary><pre><code>Workbench
workspaces: Workspace[];
currentWorkspace: Workspace;
activeWorkspace: Workspace;
engine: Engine;
type: WorkbenchTypes;</code></pre></details><details class="api-symbol"><summary><code>new Workbench</code> · Constructeur</summary><pre><code>new Workbench(engine)

Paramètres
  engine: Engine

Retour
Workbench</code></pre></details><details class="api-symbol"><summary><code>workbench.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>workbench.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>workbench.getEventContext</code> · Méthode</summary><p>Rassemble le contexte pour envoyer un événement au bon espace de travail.</p><pre><code>workbench.getEventContext()

Paramètres
  Aucun

Retour
IEngineContext</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.getEventContext()</code></pre></details><details class="api-symbol"><summary><code>workbench.switchWorkspace</code> · Méthode</summary><p>Active un espace existant par identifiant avant modification de son arbre.</p><pre><code>workbench.switchWorkspace(id)

Paramètres
  id: string

Retour
Workspace</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.switchWorkspace(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.setActiveWorkspace</code> · Méthode</summary><p>Désigne une instance existante comme cible courante des modifications.</p><pre><code>workbench.setActiveWorkspace(workspace)

Paramètres
  workspace: Workspace

Retour
Workspace</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.setActiveWorkspace(workspace)</code></pre></details><details class="api-symbol"><summary><code>workbench.setWorkbenchType</code> · Méthode</summary><p>Change le mode de présentation sans reconstruire le projet.</p><pre><code>workbench.setWorkbenchType(type)

Paramètres
  type: WorkbenchTypes

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.setWorkbenchType(mode)</code></pre></details><details class="api-symbol"><summary><code>workbench.addWorkspace</code> · Méthode</summary><p>Crée un espace avec un identifiant stable pour les navigations suivantes.</p><pre><code>workbench.addWorkspace(props)

Paramètres
  props: IWorkspaceProps

Retour
Workspace</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.addWorkspace({ id: &#39;billing&#39; })</code></pre></details><details class="api-symbol"><summary><code>workbench.removeWorkspace</code> · Méthode</summary><p>Retire un espace par identifiant. Exportez les changements au préalable.</p><pre><code>workbench.removeWorkspace(id)

Paramètres
  id: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.removeWorkspace(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.ensureWorkspace</code> · Méthode</summary><p>Obtient un espace en le créant si nécessaire à l’initialisation.</p><pre><code>workbench.ensureWorkspace(props?)

Paramètres
  props?: IWorkspaceProps

Retour
Workspace</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L115">Extrait du test</a></strong><pre><code>engine.workbench.ensureWorkspace()</code></pre></details><details class="api-symbol"><summary><code>workbench.findWorkspaceById</code> · Méthode</summary><p>Recherche un espace sans l’activer.</p><pre><code>workbench.findWorkspaceById(id)

Paramètres
  id: string

Retour
Workspace</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L180">Extrait du test</a></strong><pre><code>const ws = engine.workbench.findWorkspaceById(&#39;index&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.findWorkspaceIndexById</code> · Méthode</summary><p>Recherche la position d’un espace pour naviguer entre onglets.</p><pre><code>workbench.findWorkspaceIndexById(id)

Paramètres
  id: string

Retour
number</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.findWorkspaceIndexById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.mapWorkspace</code> · Méthode</summary><p>Collecte un résultat par espace pour construire une liste d’onglets.</p><pre><code>workbench.mapWorkspace&lt;T&gt;(callbackFn)

Paramètres
  callbackFn: (value: Workspace, index: number) =&gt; T

Retour
T[]</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.mapWorkspace(w =&gt; w.id)</code></pre></details><details class="api-symbol"><summary><code>workbench.eachWorkspace</code> · Méthode</summary><p>Parcourt les espaces pour exécuter une action sans construire de tableau de résultats.</p><pre><code>workbench.eachWorkspace&lt;T&gt;(callbackFn)

Paramètres
  callbackFn: (value: Workspace, index: number) =&gt; T

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workbench.eachWorkspace(w =&gt; console.log(w.id))</code></pre></details><h3 id="class-workspace" tabindex="-1"><code>Workspace</code> <a class="header-anchor" href="#class-workspace" aria-label="Permalink to &quot;\`Workspace\` {#class-workspace}&quot;">​</a></h3><details class="api-symbol"><summary><code>Workspace</code> · Classe</summary><pre><code>Workspace
id: string;
title: string;
description: string;
engine: Engine;
viewport: Viewport;
outline: Viewport;
operation: Operation;
history: History&lt;Workspace&gt;;
props: IWorkspaceProps;</code></pre></details><details class="api-symbol"><summary><code>new Workspace</code> · Constructeur</summary><pre><code>new Workspace(engine, props)

Paramètres
  engine: Engine
  props: IWorkspaceProps

Retour
Workspace</code></pre></details><details class="api-symbol"><summary><code>workspace.getEventContext</code> · Méthode</summary><p>Rassemble le contexte pour envoyer un événement au bon espace de travail.</p><pre><code>workspace.getEventContext()

Paramètres
  Aucun

Retour
IEngineContext</code></pre><strong>Exemple d’appel</strong><pre><code>workspace.getEventContext()</code></pre></details><details class="api-symbol"><summary><code>workspace.attachEvents</code> · Méthode</summary><p>Relie les pilotes d’événements au conteneur et à sa fenêtre après montage.</p><pre><code>workspace.attachEvents(container, contentWindow)

Paramètres
  container: EventContainer
  contentWindow: Window

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workspace.attachEvents(container, window)</code></pre></details><details class="api-symbol"><summary><code>workspace.detachEvents</code> · Méthode</summary><p>Détache les pilotes de ce conteneur avant de remplacer son DOM.</p><pre><code>workspace.detachEvents(container)

Paramètres
  container: EventContainer

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workspace.detachEvents(container)</code></pre></details><details class="api-symbol"><summary><code>workspace.dispatch</code> · Méthode</summary><p>Transmet un événement du designer aux abonnés avec le contexte courant.</p><pre><code>workspace.dispatch(event)

Paramètres
  event: ICustomEvent

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>workspace.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>workspace.serialize</code> · Méthode</summary><p>Extrait une description réutilisable avec from. Sauvegardez-la avant de remplacer le modèle.</p><pre><code>workspace.serialize()

Paramètres
  Aucun

Retour
IWorkspace</code></pre><strong>Exemple d’appel</strong><pre><code>workspace.serialize()</code></pre></details><details class="api-symbol"><summary><code>workspace.from</code> · Méthode</summary><p>Restaure la représentation sérialisée dans le modèle courant avant de reprendre les modifications.</p><pre><code>workspace.from(workspace?)

Paramètres
  workspace?: IWorkspace

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>workspace.from(savedState)</code></pre></details><h3 id="class-wrapnodeevent" tabindex="-1"><code>WrapNodeEvent</code> <a class="header-anchor" href="#class-wrapnodeevent" aria-label="Permalink to &quot;\`WrapNodeEvent\` {#class-wrapnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>WrapNodeEvent</code> · Classe</summary><pre><code>WrapNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new WrapNodeEvent</code> · Constructeur</summary><pre><code>new WrapNodeEvent(data)

Paramètres
  data: IMutationNodeEventData

Retour
WrapNodeEvent</code></pre></details>`,408)])])}const y=o(n,[["render",a]]);export{u as __pageData,y as default};
