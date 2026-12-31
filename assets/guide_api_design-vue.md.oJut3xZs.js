import{_ as s,o,c as t,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/vue","description":"","frontmatter":{},"headers":[],"params":{"pkg":"design-vue"},"relativePath":"guide/api/design-vue.md","filePath":"guide/api/[pkg].md"}'),r={name:"guide/api/design-vue.md"};function a(i,e,d,c,p,l){return o(),t("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-design-vue" tabindex="-1">@formivue-design/vue <a class="header-anchor" href="#formivue-design-vue" aria-label="Permalink to &quot;@formivue-design/vue&quot;">​</a></h1><p>Connect panels and widgets to the designer engine.</p><h2 id="usage-1" tabindex="-1">Mount panels in the right context <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Mount panels in the right context {#usage-1}&quot;">​</a></h2><p><code>Designer</code> provides the engine to descendants. Place workspaces under this provider and the canvas inside the intended workspace. <code>useDesigner</code> returns the shared engine. <code>useWorkspace</code> identifies the current document and <code>useOperation</code> exposes its tree and selection. Call these functions during <code>setup</code> when injection is available.</p><p><code>ComponentTreeWidget</code> resolves canvas components from the supplied registry. An item visible in the palette but blank after dropping may be absent from this registry. Verify the design component key, then separately check its rendering key in <code>Materials</code>.</p><h2 id="usage-2" tabindex="-1">Distinguish selection from rendering <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Distinguish selection from rendering {#usage-2}&quot;">​</a></h2><p><code>useTreeNode</code> identifies the node being rendered. <code>useSelectedNode</code> concerns the user’s selection. Use the former in a canvas component and the latter in a settings panel. Handle an empty selection on opening. For a whole-document export button, start with <code>useTree</code>.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Inside a Designer workspace, read the current tree during setup and export it only on click. <code>useTree(workspaceId?)</code> returns the workspace’s root TreeNode. Pass an explicit identifier to export a particular workspace.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { defineComponent, h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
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
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-vue-1" tabindex="-1"><code>@formivue-design/vue</code> <a class="header-anchor" href="#formivue-design-vue-1" aria-label="Permalink to &quot;\`@formivue-design/vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>AuxToolWidget</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>ComponentTreeWidget</code> · Vue component</summary><p><a href="#usage-1">Mount panels in the right context</a></p><pre><code>props {
  style?: ObjectConstructor
  className?: string
  components: IDesignerComponents
}</code></pre></details><details class="api-symbol"><summary><code>CompositePanel</code> · Vue component</summary><pre><code>props {
  direction?: &#39;left&#39; | &#39;right&#39;;
  showNavTitle?: boolean;
  defaultOpen?: boolean;
  defaultPinning?: boolean;
  defaultActiveKey?: number;
  activeKey?: number | string;
  onChange?: (activeKey: number | string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>Designer</code> · Vue component</summary><p><a href="#usage-1">Mount panels in the right context</a></p><pre><code>props {
  engine: Engine
  prefixCls?: string
  theme?: string
  variables?: ObjectConstructor
  position?: string
}</code></pre></details><details class="api-symbol"><summary><code>DesignerComponentsContext</code> · Export</summary><pre><code>DesignerComponentsContext: InjectionKey&lt;IDesignerComponents&gt;</code></pre></details><details class="api-symbol"><summary><code>DesignerEngineContext</code> · Export</summary><pre><code>DesignerEngineContext: InjectionKey&lt;Engine&gt;</code></pre></details><details class="api-symbol"><summary><code>DesignerLayoutContext</code> · Export</summary><pre><code>DesignerLayoutContext: InjectionKey&lt;IDesignerLayoutContext&gt;</code></pre></details><details class="api-symbol"><summary><code>DesignerToolsWidget</code> · Vue component</summary><pre><code>props {
  className?: string
  style?: ObjectConstructor
  use?: DesignerToolsType[]
}</code></pre></details><details class="api-symbol"><summary><code>DroppableWidget</code> · Vue component</summary><pre><code>props {
  node?: TreeNode
  actions?: INodeActionsWidgetActionProps[]
  placeholder?: boolean
  height?: number
  style?: StyleValue
  className?: string
  hasChildren?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>EmptyWidget</code> · Vue component</summary><pre><code>props {
  dragTipsDirection?: &quot;left&quot; | &quot;right&quot;
}</code></pre></details><details class="api-symbol"><summary><code>GhostWidget</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>HistoryWidget</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>IconWidget</code> · Export</summary><pre><code>IconWidget: typeof IconWidgetInternal &amp; {
  Provider: typeof Provider;
  ShadowSVG: typeof ShadowSVG;
}</code></pre></details><details class="api-symbol"><summary><code>Layout</code> · Vue component</summary><pre><code>props {
  prefixCls?: string
  theme?: string
  position?: string
  variables?: ObjectConstructor
}</code></pre></details><details class="api-symbol"><summary><code>MobileSimulator</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>NodeActionsWidget</code> · Export</summary><pre><code>NodeActionsWidget: typeof NodeActionsWidgetInternal &amp; {
  Action: typeof NodeAction;
}</code></pre></details><details class="api-symbol"><summary><code>NodePathWidget</code> · Vue component</summary><pre><code>props {
  workspaceId?: string
  maxItems?: number
}</code></pre></details><details class="api-symbol"><summary><code>NodeTitleWidget</code> · Vue component</summary><pre><code>props {
  node: TreeNode
}</code></pre></details><details class="api-symbol"><summary><code>OutlineTreeWidget</code> · Vue component</summary><pre><code>props {
  className?: string
  style?: ObjectConstructor
  onClose?: () =&gt; void
  renderTitle?: (node: TreeNode) =&gt; any
  renderActions?: (node: TreeNode) =&gt; any
}</code></pre></details><details class="api-symbol"><summary><code>PCSimulator</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>ResourceWidget</code> · Vue component</summary><pre><code>props {
  title?: (StringConstructor | ObjectConstructor)[]
  sources?: IResourceLike[]
  className?: string
  defaultExpand?: boolean
  columns?: 2 | 3
  doubleClick?: boolean
  onActivate?: (resource: IResource) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>ResponsiveSimulator</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>SelectionToolsKey</code> · Export</summary><pre><code>SelectionToolsKey: InjectionKey&lt;(node: TreeNode) =&gt; VNodeChild&gt;</code></pre></details><details class="api-symbol"><summary><code>SettingsPanel</code> · Vue component</summary><pre><code>props {
  title?: (StringConstructor | ObjectConstructor)[]
  extra?: any
}</code></pre></details><details class="api-symbol"><summary><code>Simulator</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>StudioPanel</code> · Vue component</summary><pre><code>props {
  prefixCls?: string
  theme?: string
  position?: string
  logo?: any
  actions?: any
}</code></pre></details><details class="api-symbol"><summary><code>TextWidget</code> · Vue component</summary><pre><code>props {
  componentName?: string
  sourceName?: string
  token?: any
  defaultMessage?: any
}</code></pre></details><details class="api-symbol"><summary><code>ToolbarPanel</code> · Vue component</summary><pre><code>props {
  style?: ObjectConstructor
  flexable?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>TreeNodeContext</code> · Export</summary><pre><code>TreeNodeContext: InjectionKey&lt;TreeNode&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeNodeWidget</code> · Vue component</summary><pre><code>props {
  node: TreeNode;
  children?: any;
}</code></pre></details><details class="api-symbol"><summary><code>useComponents</code> · Function</summary><pre><code>useComponents()

Parameters
  None

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L216">Test excerpt</a></strong><pre><code>useComponents()</code></pre></details><details class="api-symbol"><summary><code>useCurrentNode</code> · Function</summary><pre><code>useCurrentNode(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L279">Test excerpt</a></strong><pre><code>useCurrentNode()</code></pre></details><details class="api-symbol"><summary><code>useCursor</code> · Function</summary><pre><code>useCursor()

Parameters
  None

Returns
import(&quot;@formivue-design/core&quot;).Cursor</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L200">Test excerpt</a></strong><pre><code>useCursor()</code></pre></details><details class="api-symbol"><summary><code>useDesigner</code> · Function</summary><p><a href="#usage-1">Mount panels in the right context</a></p><pre><code>useDesigner(effects?)

Parameters
  effects?: IEffects

Returns
Engine</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L58">Test excerpt</a></strong><pre><code>useDesigner()</code></pre></details><details class="api-symbol"><summary><code>useHistory</code> · Function</summary><pre><code>useHistory(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).History&lt;import(&quot;@formivue-design/core&quot;).Workspace&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L157">Test excerpt</a></strong><pre><code>useHistory()</code></pre></details><details class="api-symbol"><summary><code>useHover</code> · Function</summary><pre><code>useHover(workspaceId?)

Parameters
  workspaceId?: string

Returns
{
  node: import(&quot;@formivue-design/core&quot;).TreeNode;
  operation: import(&quot;@formivue-design/core&quot;).Operation;
  setHover(node?: import(&quot;@formivue-design/core&quot;).TreeNode): void;
  clear(): void;
  trigger(): any;
  makeObservable(): void;
}</code></pre></details><details class="api-symbol"><summary><code>useHover.setHover</code> · Method</summary><p>Mark the pointer target for highlighting independently of selection.</p><pre><code>useHover.setHover(node?)

Parameters
  node?: import(&quot;@formivue-design/core&quot;).TreeNode

Returns
void</code></pre><strong>Example call</strong><pre><code>useHover.setHover(node)</code></pre></details><details class="api-symbol"><summary><code>useHover.clear</code> · Method</summary><p>Remove the highlight when the pointer leaves the canvas.</p><pre><code>useHover.clear()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>useHover.clear()</code></pre></details><details class="api-symbol"><summary><code>useHover.trigger</code> · Method</summary><p>Notify observers after a change of hover target.</p><pre><code>useHover.trigger()

Parameters
  None

Returns
any</code></pre><strong>Example call</strong><pre><code>useHover.trigger()</code></pre></details><details class="api-symbol"><summary><code>useHover.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>useHover.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>useHover.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>useLayout</code> · Function</summary><pre><code>useLayout()

Parameters
  None

Returns
IDesignerLayoutContext</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L101">Test excerpt</a></strong><pre><code>useLayout()</code></pre></details><details class="api-symbol"><summary><code>useMoveHelper</code> · Function</summary><pre><code>useMoveHelper(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).MoveHelper</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L159">Test excerpt</a></strong><pre><code>useMoveHelper()</code></pre></details><details class="api-symbol"><summary><code>useNodeIdProps</code> · Function</summary><pre><code>useNodeIdProps(node?)

Parameters
  node?: TreeNode

Returns
{
  [x: string]: string;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L236">Test excerpt</a></strong><pre><code>useNodeIdProps()</code></pre></details><details class="api-symbol"><summary><code>useOperation</code> · Function</summary><p><a href="#usage-1">Mount panels in the right context</a></p><pre><code>useOperation(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).Operation</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L154">Test excerpt</a></strong><pre><code>useOperation()</code></pre></details><details class="api-symbol"><summary><code>useOutline</code> · Function</summary><pre><code>useOutline(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).Viewport</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L156">Test excerpt</a></strong><pre><code>useOutline()</code></pre></details><details class="api-symbol"><summary><code>usePosition</code> · Function</summary><pre><code>usePosition()

Parameters
  None

Returns
&quot;fixed&quot; | &quot;absolute&quot; | &quot;relative&quot;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L104">Test excerpt</a></strong><pre><code>usePosition()</code></pre></details><details class="api-symbol"><summary><code>usePrefix</code> · Function</summary><pre><code>usePrefix(after?)

Parameters
  after?: string

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L102">Test excerpt</a></strong><pre><code>usePrefix(&#39;viewport&#39;)</code></pre></details><details class="api-symbol"><summary><code>useRegistry</code> · Function</summary><pre><code>useRegistry()

Parameters
  None

Returns
IDesignerRegistry</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L135">Test excerpt</a></strong><pre><code>useRegistry()</code></pre></details><details class="api-symbol"><summary><code>useScreen</code> · Function</summary><pre><code>useScreen()

Parameters
  None

Returns
import(&quot;@formivue-design/core&quot;).Screen</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L200">Test excerpt</a></strong><pre><code>useScreen()</code></pre></details><details class="api-symbol"><summary><code>useSelected</code> · Function</summary><pre><code>useSelected(workspaceId?)

Parameters
  workspaceId?: string

Returns
string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L279">Test excerpt</a></strong><pre><code>useSelected()</code></pre></details><details class="api-symbol"><summary><code>useSelectedNode</code> · Function</summary><p><a href="#usage-2">Distinguish selection from rendering</a></p><pre><code>useSelectedNode(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L279">Test excerpt</a></strong><pre><code>useSelectedNode()</code></pre></details><details class="api-symbol"><summary><code>useSelection</code> · Function</summary><pre><code>useSelection(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).Selection</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L158">Test excerpt</a></strong><pre><code>useSelection()</code></pre></details><details class="api-symbol"><summary><code>useTheme</code> · Function</summary><pre><code>useTheme()

Parameters
  None

Returns
&quot;dark&quot; | &quot;light&quot; | (string &amp; {})</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L103">Test excerpt</a></strong><pre><code>useTheme()</code></pre></details><details class="api-symbol"><summary><code>useTransformHelper</code> · Function</summary><pre><code>useTransformHelper(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).TransformHelper</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L160">Test excerpt</a></strong><pre><code>useTransformHelper()</code></pre></details><details class="api-symbol"><summary><code>useTree</code> · Function</summary><p><a href="#usage-2">Distinguish selection from rendering</a></p><pre><code>useTree(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong>Example call</strong><pre><code>const tree = useTree()</code></pre></details><details class="api-symbol"><summary><code>useTreeNode</code> · Function</summary><p><a href="#usage-2">Distinguish selection from rendering</a></p><pre><code>useTreeNode()

Parameters
  None

Returns
import(&quot;@formivue-design/core&quot;).TreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L216">Test excerpt</a></strong><pre><code>useTreeNode()</code></pre></details><details class="api-symbol"><summary><code>useValidNodeOffsetRect</code> · Function</summary><pre><code>useValidNodeOffsetRect(node?)

Parameters
  node?: TreeNode | (() =&gt; TreeNode)

Returns
ShallowRef&lt;IRect, IRect&gt;</code></pre></details><details class="api-symbol"><summary><code>useViewport</code> · Function</summary><pre><code>useViewport(workspaceId?)

Parameters
  workspaceId?: string

Returns
import(&quot;@formivue-design/core&quot;).Viewport</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L155">Test excerpt</a></strong><pre><code>useViewport()</code></pre></details><details class="api-symbol"><summary><code>useWorkbench</code> · Function</summary><pre><code>useWorkbench()

Parameters
  None

Returns
import(&quot;@formivue-design/core&quot;).Workbench</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L200">Test excerpt</a></strong><pre><code>useWorkbench()</code></pre></details><details class="api-symbol"><summary><code>useWorkspace</code> · Function</summary><p><a href="#usage-1">Mount panels in the right context</a></p><pre><code>useWorkspace(id?)

Parameters
  id?: string

Returns
Workspace</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L152">Test excerpt</a></strong><pre><code>useWorkspace()</code></pre></details><details class="api-symbol"><summary><code>ViewPanel</code> · Vue component</summary><pre><code>props {
  type: WorkbenchTypes
  scrollable?: boolean
  dragTipsDirection?: &quot;left&quot; | &quot;right&quot;
}</code></pre></details><details class="api-symbol"><summary><code>Viewport</code> · Vue component</summary><pre><code>props {
  placeholder?: any
  dragTipsDirection?: &quot;left&quot; | &quot;right&quot;
}</code></pre></details><details class="api-symbol"><summary><code>ViewportPanel</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>ViewToolsWidget</code> · Vue component</summary><pre><code>props {
  use?: WorkbenchTypes[]
  style?: ObjectConstructor
  className?: string
}</code></pre></details><details class="api-symbol"><summary><code>Workbench</code> · Vue component</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>Workspace</code> · Vue component</summary><pre><code>props {
  id?: string
  title?: string
  description?: string
}</code></pre></details><details class="api-symbol"><summary><code>WorkspaceContext</code> · Export</summary><pre><code>WorkspaceContext: InjectionKey&lt;IWorkspaceContext&gt;</code></pre></details><details class="api-symbol"><summary><code>WorkspacePanel</code> · Vue component</summary><pre><code>props: {}</code></pre></details>`,81)])])}const g=s(r,[["render",a]]);export{u as __pageData,g as default};
