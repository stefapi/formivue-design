import{_ as s,o,c as t,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/vue","description":"","frontmatter":{},"headers":[],"params":{"pkg":"design-vue"},"relativePath":"fr/guide/api/design-vue.md","filePath":"fr/guide/api/[pkg].md"}'),a={name:"fr/guide/api/design-vue.md"};function n(i,e,d,p,c,u){return o(),t("div",null,[...e[0]||(e[0]=[r(`<h1 id="formivue-design-vue" tabindex="-1">@formivue-design/vue <a class="header-anchor" href="#formivue-design-vue" aria-label="Permalink to &quot;@formivue-design/vue&quot;">​</a></h1><p>Relier les panneaux et widgets au moteur du designer.</p><h2 id="usage-1" tabindex="-1">Monter les panneaux dans le bon contexte <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Monter les panneaux dans le bon contexte {#usage-1}&quot;">​</a></h2><p><code>Designer</code> fournit le moteur aux descendants. Placez les espaces sous ce fournisseur et le canevas dans l’espace concerné. <code>useDesigner</code> renvoie le moteur partagé. <code>useWorkspace</code> identifie le document courant et <code>useOperation</code> donne accès à son arbre et à sa sélection. Appelez ces fonctions dans <code>setup</code>, lorsque l’injection est disponible.</p><p><code>ComponentTreeWidget</code> résout les composants du canevas à partir du registre fourni. Un élément visible dans la palette mais vide lors du dépôt peut manquer dans ce registre. Vérifiez la clé du composant de conception, puis contrôlez séparément la clé du composant de rendu dans <code>Materials</code>.</p><h2 id="usage-2" tabindex="-1">Distinguer sélection et rendu <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Distinguer sélection et rendu {#usage-2}&quot;">​</a></h2><p><code>useTreeNode</code> désigne le nœud en cours de rendu. <code>useSelectedNode</code> concerne la sélection de l’utilisateur. Utilisez le premier dans un composant du canevas et le second dans un panneau de propriétés. Prévoyez l’absence de sélection à l’ouverture. Pour un bouton d’export de tout le document, partez de <code>useTree</code>.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Dans un espace Designer, récupérez l’arbre courant dans setup et exportez-le au clic. <code>useTree(workspaceId?)</code> renvoie le TreeNode racine de l’espace. Passez un identifiant explicite pour exporter un espace précis.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { defineComponent, h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { useTree } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { transformToSchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> ExportButton</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> defineComponent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  setup</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">() {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> tree</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> useTree</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">        &#39;button&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">onClick</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">transformToSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(tree)) },</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">        &#39;JSON&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      )</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-vue-1" tabindex="-1"><code>@formivue-design/vue</code> <a class="header-anchor" href="#formivue-design-vue-1" aria-label="Permalink to &quot;\`@formivue-design/vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>AuxToolWidget</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>ComponentTreeWidget</code> · Composant Vue</summary><p><a href="#usage-1">Monter les panneaux dans le bon contexte</a></p><pre><code>props {
  style?: ObjectConstructor
  className?: string
  components: IDesignerComponents
}</code></pre></details><details class="api-symbol"><summary><code>CompositePanel</code> · Composant Vue</summary><pre><code>props {
  direction?: &#39;left&#39; | &#39;right&#39;;
  showNavTitle?: boolean;
  defaultOpen?: boolean;
  defaultPinning?: boolean;
  defaultActiveKey?: number;
  activeKey?: number | string;
  onChange?: (activeKey: number | string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>Designer</code> · Composant Vue</summary><p><a href="#usage-1">Monter les panneaux dans le bon contexte</a></p><pre><code>props {
  engine: Engine
  prefixCls?: string
  theme?: string
  variables?: ObjectConstructor
  position?: string
}</code></pre></details><details class="api-symbol"><summary><code>DesignerComponentsContext</code> · Export</summary><pre><code>DesignerComponentsContext: InjectionKey&lt;IDesignerComponents&gt;</code></pre></details><details class="api-symbol"><summary><code>DesignerEngineContext</code> · Export</summary><pre><code>DesignerEngineContext: InjectionKey&lt;Engine&gt;</code></pre></details><details class="api-symbol"><summary><code>DesignerLayoutContext</code> · Export</summary><pre><code>DesignerLayoutContext: InjectionKey&lt;IDesignerLayoutContext&gt;</code></pre></details><details class="api-symbol"><summary><code>DesignerToolsWidget</code> · Composant Vue</summary><pre><code>props {
  className?: string
  style?: ObjectConstructor
  use?: DesignerToolsType[]
}</code></pre></details><details class="api-symbol"><summary><code>DroppableWidget</code> · Composant Vue</summary><pre><code>props {
  node?: TreeNode
  actions?: INodeActionsWidgetActionProps[]
  placeholder?: boolean
  height?: number
  style?: StyleValue
  className?: string
  hasChildren?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>EmptyWidget</code> · Composant Vue</summary><pre><code>props {
  dragTipsDirection?: &quot;left&quot; | &quot;right&quot;
}</code></pre></details><details class="api-symbol"><summary><code>GhostWidget</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>HistoryWidget</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>IconWidget</code> · Export</summary><pre><code>IconWidget: typeof IconWidgetInternal &amp; {
  Provider: typeof Provider;
  ShadowSVG: typeof ShadowSVG;
}</code></pre></details><details class="api-symbol"><summary><code>Layout</code> · Composant Vue</summary><pre><code>props {
  prefixCls?: string
  theme?: string
  position?: string
  variables?: ObjectConstructor
}</code></pre></details><details class="api-symbol"><summary><code>MobileSimulator</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>NodeActionsWidget</code> · Export</summary><pre><code>NodeActionsWidget: typeof NodeActionsWidgetInternal &amp; {
  Action: typeof NodeAction;
}</code></pre></details><details class="api-symbol"><summary><code>NodePathWidget</code> · Composant Vue</summary><pre><code>props {
  workspaceId?: string
  maxItems?: number
}</code></pre></details><details class="api-symbol"><summary><code>NodeTitleWidget</code> · Composant Vue</summary><pre><code>props {
  node: TreeNode
}</code></pre></details><details class="api-symbol"><summary><code>OutlineTreeWidget</code> · Composant Vue</summary><pre><code>props {
  className?: string
  style?: ObjectConstructor
  onClose?: () =&gt; void
  renderTitle?: (node: TreeNode) =&gt; any
  renderActions?: (node: TreeNode) =&gt; any
}</code></pre></details><details class="api-symbol"><summary><code>PCSimulator</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>ResourceWidget</code> · Composant Vue</summary><pre><code>props {
  title?: (StringConstructor | ObjectConstructor)[]
  sources?: IResourceLike[]
  className?: string
  defaultExpand?: boolean
  columns?: 2 | 3
  doubleClick?: boolean
  onActivate?: (resource: IResource) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>ResponsiveSimulator</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>SelectionToolsKey</code> · Export</summary><pre><code>SelectionToolsKey: InjectionKey&lt;(node: TreeNode) =&gt; VNodeChild&gt;</code></pre></details><details class="api-symbol"><summary><code>SettingsPanel</code> · Composant Vue</summary><pre><code>props {
  title?: (StringConstructor | ObjectConstructor)[]
  extra?: any
}</code></pre></details><details class="api-symbol"><summary><code>Simulator</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>StudioPanel</code> · Composant Vue</summary><pre><code>props {
  prefixCls?: string
  theme?: string
  position?: string
  logo?: any
  actions?: any
}</code></pre></details><details class="api-symbol"><summary><code>TextWidget</code> · Composant Vue</summary><pre><code>props {
  componentName?: string
  sourceName?: string
  token?: any
  defaultMessage?: any
}</code></pre></details><details class="api-symbol"><summary><code>ToolbarPanel</code> · Composant Vue</summary><pre><code>props {
  style?: ObjectConstructor
  flexable?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>TreeNodeContext</code> · Export</summary><pre><code>TreeNodeContext: InjectionKey&lt;TreeNode&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeNodeWidget</code> · Composant Vue</summary><pre><code>props {
  node: TreeNode;
  children?: any;
}</code></pre></details><details class="api-symbol"><summary><code>useComponents</code> · Fonction</summary><pre><code>useComponents()

Paramètres
  Aucun

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L216">Extrait du test</a></strong><pre><code>useComponents()</code></pre></details><details class="api-symbol"><summary><code>useCurrentNode</code> · Fonction</summary><pre><code>useCurrentNode(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L279">Extrait du test</a></strong><pre><code>useCurrentNode()</code></pre></details><details class="api-symbol"><summary><code>useCursor</code> · Fonction</summary><pre><code>useCursor()

Paramètres
  Aucun

Retour
import(&quot;@formivue-design/core&quot;).Cursor</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L200">Extrait du test</a></strong><pre><code>useCursor()</code></pre></details><details class="api-symbol"><summary><code>useDesigner</code> · Fonction</summary><p><a href="#usage-1">Monter les panneaux dans le bon contexte</a></p><pre><code>useDesigner(effects?)

Paramètres
  effects?: IEffects

Retour
Engine</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L58">Extrait du test</a></strong><pre><code>useDesigner()</code></pre></details><details class="api-symbol"><summary><code>useHistory</code> · Fonction</summary><pre><code>useHistory(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).History&lt;import(&quot;@formivue-design/core&quot;).Workspace&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L157">Extrait du test</a></strong><pre><code>useHistory()</code></pre></details><details class="api-symbol"><summary><code>useHover</code> · Fonction</summary><pre><code>useHover(workspaceId?)

Paramètres
  workspaceId?: string

Retour
{
  node: import(&quot;@formivue-design/core&quot;).TreeNode;
  operation: import(&quot;@formivue-design/core&quot;).Operation;
  setHover(node?: import(&quot;@formivue-design/core&quot;).TreeNode): void;
  clear(): void;
  trigger(): any;
  makeObservable(): void;
}</code></pre></details><details class="api-symbol"><summary><code>useHover.setHover</code> · Méthode</summary><p>Désigne la cible à surligner sous le pointeur indépendamment de la sélection.</p><pre><code>useHover.setHover(node?)

Paramètres
  node?: import(&quot;@formivue-design/core&quot;).TreeNode

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useHover.setHover(node)</code></pre></details><details class="api-symbol"><summary><code>useHover.clear</code> · Méthode</summary><p>Retire le surlignage quand le pointeur quitte le canevas.</p><pre><code>useHover.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useHover.clear()</code></pre></details><details class="api-symbol"><summary><code>useHover.trigger</code> · Méthode</summary><p>Avertit les observateurs après un changement de cible survolée.</p><pre><code>useHover.trigger()

Paramètres
  Aucun

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>useHover.trigger()</code></pre></details><details class="api-symbol"><summary><code>useHover.makeObservable</code> · Méthode</summary><p>Installe le suivi réactif à la construction. Réutilisez l’instance initialisée entre les rendus.</p><pre><code>useHover.makeObservable()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useHover.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>useLayout</code> · Fonction</summary><pre><code>useLayout()

Paramètres
  Aucun

Retour
IDesignerLayoutContext</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L101">Extrait du test</a></strong><pre><code>useLayout()</code></pre></details><details class="api-symbol"><summary><code>useMoveHelper</code> · Fonction</summary><pre><code>useMoveHelper(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).MoveHelper</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L159">Extrait du test</a></strong><pre><code>useMoveHelper()</code></pre></details><details class="api-symbol"><summary><code>useNodeIdProps</code> · Fonction</summary><pre><code>useNodeIdProps(node?)

Paramètres
  node?: TreeNode

Retour
{
  [x: string]: string;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L236">Extrait du test</a></strong><pre><code>useNodeIdProps()</code></pre></details><details class="api-symbol"><summary><code>useOperation</code> · Fonction</summary><p><a href="#usage-1">Monter les panneaux dans le bon contexte</a></p><pre><code>useOperation(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).Operation</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L154">Extrait du test</a></strong><pre><code>useOperation()</code></pre></details><details class="api-symbol"><summary><code>useOutline</code> · Fonction</summary><pre><code>useOutline(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).Viewport</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L156">Extrait du test</a></strong><pre><code>useOutline()</code></pre></details><details class="api-symbol"><summary><code>usePosition</code> · Fonction</summary><pre><code>usePosition()

Paramètres
  Aucun

Retour
&quot;fixed&quot; | &quot;absolute&quot; | &quot;relative&quot;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L104">Extrait du test</a></strong><pre><code>usePosition()</code></pre></details><details class="api-symbol"><summary><code>usePrefix</code> · Fonction</summary><pre><code>usePrefix(after?)

Paramètres
  after?: string

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L102">Extrait du test</a></strong><pre><code>usePrefix(&#39;viewport&#39;)</code></pre></details><details class="api-symbol"><summary><code>useRegistry</code> · Fonction</summary><pre><code>useRegistry()

Paramètres
  Aucun

Retour
IDesignerRegistry</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L135">Extrait du test</a></strong><pre><code>useRegistry()</code></pre></details><details class="api-symbol"><summary><code>useScreen</code> · Fonction</summary><pre><code>useScreen()

Paramètres
  Aucun

Retour
import(&quot;@formivue-design/core&quot;).Screen</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L200">Extrait du test</a></strong><pre><code>useScreen()</code></pre></details><details class="api-symbol"><summary><code>useSelected</code> · Fonction</summary><pre><code>useSelected(workspaceId?)

Paramètres
  workspaceId?: string

Retour
string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L279">Extrait du test</a></strong><pre><code>useSelected()</code></pre></details><details class="api-symbol"><summary><code>useSelectedNode</code> · Fonction</summary><p><a href="#usage-2">Distinguer sélection et rendu</a></p><pre><code>useSelectedNode(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L279">Extrait du test</a></strong><pre><code>useSelectedNode()</code></pre></details><details class="api-symbol"><summary><code>useSelection</code> · Fonction</summary><pre><code>useSelection(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).Selection</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L158">Extrait du test</a></strong><pre><code>useSelection()</code></pre></details><details class="api-symbol"><summary><code>useTheme</code> · Fonction</summary><pre><code>useTheme()

Paramètres
  Aucun

Retour
&quot;dark&quot; | &quot;light&quot; | (string &amp; {})</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L103">Extrait du test</a></strong><pre><code>useTheme()</code></pre></details><details class="api-symbol"><summary><code>useTransformHelper</code> · Fonction</summary><pre><code>useTransformHelper(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).TransformHelper</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L160">Extrait du test</a></strong><pre><code>useTransformHelper()</code></pre></details><details class="api-symbol"><summary><code>useTree</code> · Fonction</summary><p><a href="#usage-2">Distinguer sélection et rendu</a></p><pre><code>useTree(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong>Exemple d’appel</strong><pre><code>const tree = useTree()</code></pre></details><details class="api-symbol"><summary><code>useTreeNode</code> · Fonction</summary><p><a href="#usage-2">Distinguer sélection et rendu</a></p><pre><code>useTreeNode()

Paramètres
  Aucun

Retour
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L216">Extrait du test</a></strong><pre><code>useTreeNode()</code></pre></details><details class="api-symbol"><summary><code>useValidNodeOffsetRect</code> · Fonction</summary><pre><code>useValidNodeOffsetRect(node?)

Paramètres
  node?: TreeNode | (() =&gt; TreeNode)

Retour
ShallowRef&lt;IRect, IRect&gt;</code></pre></details><details class="api-symbol"><summary><code>useViewport</code> · Fonction</summary><pre><code>useViewport(workspaceId?)

Paramètres
  workspaceId?: string

Retour
import(&quot;@formivue-design/core&quot;).Viewport</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L155">Extrait du test</a></strong><pre><code>useViewport()</code></pre></details><details class="api-symbol"><summary><code>useWorkbench</code> · Fonction</summary><pre><code>useWorkbench()

Paramètres
  Aucun

Retour
import(&quot;@formivue-design/core&quot;).Workbench</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L200">Extrait du test</a></strong><pre><code>useWorkbench()</code></pre></details><details class="api-symbol"><summary><code>useWorkspace</code> · Fonction</summary><p><a href="#usage-1">Monter les panneaux dans le bon contexte</a></p><pre><code>useWorkspace(id?)

Paramètres
  id?: string

Retour
Workspace</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L152">Extrait du test</a></strong><pre><code>useWorkspace()</code></pre></details><details class="api-symbol"><summary><code>ViewPanel</code> · Composant Vue</summary><pre><code>props {
  type: WorkbenchTypes
  scrollable?: boolean
  dragTipsDirection?: &quot;left&quot; | &quot;right&quot;
}</code></pre></details><details class="api-symbol"><summary><code>Viewport</code> · Composant Vue</summary><pre><code>props {
  placeholder?: any
  dragTipsDirection?: &quot;left&quot; | &quot;right&quot;
}</code></pre></details><details class="api-symbol"><summary><code>ViewportPanel</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>ViewToolsWidget</code> · Composant Vue</summary><pre><code>props {
  use?: WorkbenchTypes[]
  style?: ObjectConstructor
  className?: string
}</code></pre></details><details class="api-symbol"><summary><code>Workbench</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>Workspace</code> · Composant Vue</summary><pre><code>props {
  id?: string
  title?: string
  description?: string
}</code></pre></details><details class="api-symbol"><summary><code>WorkspaceContext</code> · Export</summary><pre><code>WorkspaceContext: InjectionKey&lt;IWorkspaceContext&gt;</code></pre></details><details class="api-symbol"><summary><code>WorkspacePanel</code> · Composant Vue</summary><pre><code>props: {}</code></pre></details>`,81)])])}const g=s(a,[["render",n]]);export{m as __pageData,g as default};
