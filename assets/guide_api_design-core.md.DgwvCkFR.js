import{_ as t,o,c as s,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/core","description":"","frontmatter":{},"headers":[],"params":{"pkg":"design-core"},"relativePath":"guide/api/design-core.md","filePath":"guide/api/[pkg].md"}'),n={name:"guide/api/design-core.md"};function a(d,e,i,c,l,p){return o(),s("div",null,[...e[0]||(e[0]=[r(`<h1 id="formivue-design-core" tabindex="-1">@formivue-design/core <a class="header-anchor" href="#formivue-design-core" aria-label="Permalink to &quot;@formivue-design/core&quot;">​</a></h1><p>Manage the canvas tree, selection and editing operations.</p><h2 id="usage-1" tabindex="-1">Organize a design session <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Organize a design session {#usage-1}&quot;">​</a></h2><p><code>createDesigner</code> builds an engine with the designer’s drivers, effects and shortcuts. Keep that instance for the session. With several documents open, identify the intended workspace first. <code>engine.getCurrentTree</code> reads the active workspace at call time. For a deferred save, capture the intended tree before switching tabs.</p><p><code>TreeNode</code> separates stable identity <code>id</code>, node kind <code>componentName</code> and settings <code>props</code>. Two fields may display “City” without sharing an ID. Use <code>treeNode.findById</code> to recover a selection after a move. The business name in <code>props.name</code> determines a field’s export key.</p><h2 id="usage-2" tabindex="-1">Edit and save <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Edit and save {#usage-2}&quot;">​</a></h2><p><code>treeNode.append</code> adds children to a container. <code>treeNode.insertBefore</code> and <code>treeNode.insertAfter</code> position siblings relative to the current node. Check that the container accepts the component, then edit settings with <code>treeNode.setProps</code>. Give a duplicate field a new identity and a name distinct from its siblings.</p><p><code>treeNode.serialize</code> preserves the editable structure. Manage selection and history separately at workspace level if you need to restore them. Pass the tree to <code>transformToSchema</code> to deliver a form. For variants and drafts, use the archive from <code>@formivue-design/data-model</code>.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Serialize the active workspace before saving it. The transformer extracts layout and fields from the tree. <code>createDesigner(options)</code> returns an Engine. Call the example after mounting the workspace. Its result is a JSON string for the canvas only.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createDesigner } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { transformToSchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> engine</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createDesigner</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> saveCanvas</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">() {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringify</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">transformToSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getCurrentTree</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Locate a field by its stable identifier, change its label and save a new canvas tree.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { TreeNode } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/core&#39;</span></span>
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
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(copy.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">findById</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).props?.title)</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-core-1" tabindex="-1"><code>@formivue-design/core</code> <a class="header-anchor" href="#formivue-design-core-1" aria-label="Permalink to &quot;\`@formivue-design/core\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ClosestPosition</code> · Export</summary><pre><code>enum ClosestPosition {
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
}</code></pre></details><details class="api-symbol"><summary><code>createBehavior</code> · Function</summary><pre><code>createBehavior(...behaviors)

Parameters
  ...behaviors: Array&lt;IBehaviorCreator | IBehaviorCreator[]&gt;

Returns
IBehavior[]</code></pre></details><details class="api-symbol"><summary><code>createDesigner</code> · Function</summary><p><a href="#usage-1">Organize a design session</a></p><pre><code>createDesigner(props?)

Parameters
  props?: IEngineProps&lt;Engine&gt;

Returns
Engine</code></pre><strong>Example call</strong><pre><code>const engine = createDesigner()</code></pre></details><details class="api-symbol"><summary><code>createLocales</code> · Function</summary><pre><code>createLocales(...packages)

Parameters
  ...packages: IDesignerLocales[]

Returns
{}</code></pre></details><details class="api-symbol"><summary><code>createResource</code> · Function</summary><pre><code>createResource(...sources)

Parameters
  ...sources: IResourceCreator[]

Returns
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
}</code></pre></details><details class="api-symbol"><summary><code>GlobalRegistry</code> · Export</summary><pre><code>GlobalRegistry: IDesignerRegistry</code></pre></details><details class="api-symbol"><summary><code>isBehavior</code> · Function</summary><pre><code>isBehavior(val)

Parameters
  val: any

Returns
val is IBehavior</code></pre></details><details class="api-symbol"><summary><code>isBehaviorHost</code> · Function</summary><pre><code>isBehaviorHost(val)

Parameters
  val: any

Returns
val is IBehaviorHost</code></pre></details><details class="api-symbol"><summary><code>isBehaviorList</code> · Function</summary><pre><code>isBehaviorList(val)

Parameters
  val: any

Returns
val is IBehavior[]</code></pre></details><details class="api-symbol"><summary><code>isResource</code> · Function</summary><pre><code>isResource(val)

Parameters
  val: any

Returns
val is IResource</code></pre></details><details class="api-symbol"><summary><code>isResourceHost</code> · Function</summary><pre><code>isResourceHost(val)

Parameters
  val: any

Returns
val is IResourceHost</code></pre></details><details class="api-symbol"><summary><code>isResourceList</code> · Function</summary><pre><code>isResourceList(val)

Parameters
  val: any

Returns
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
}</code></pre></details><h3 id="class-addworkspaceevent" tabindex="-1"><code>AddWorkspaceEvent</code> <a class="header-anchor" href="#class-addworkspaceevent" aria-label="Permalink to &quot;\`AddWorkspaceEvent\` {#class-addworkspaceevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>AddWorkspaceEvent</code> · Class</summary><pre><code>AddWorkspaceEvent extends AbstractWorkspaceEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new AddWorkspaceEvent</code> · Constructor</summary><pre><code>new AddWorkspaceEvent(data)

Parameters
  data: Workspace

Returns
AddWorkspaceEvent</code></pre></details><h3 id="class-appendnodeevent" tabindex="-1"><code>AppendNodeEvent</code> <a class="header-anchor" href="#class-appendnodeevent" aria-label="Permalink to &quot;\`AppendNodeEvent\` {#class-appendnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>AppendNodeEvent</code> · Class</summary><pre><code>AppendNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new AppendNodeEvent</code> · Constructor</summary><pre><code>new AppendNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
AppendNodeEvent</code></pre></details><h3 id="class-clonenodeevent" tabindex="-1"><code>CloneNodeEvent</code> <a class="header-anchor" href="#class-clonenodeevent" aria-label="Permalink to &quot;\`CloneNodeEvent\` {#class-clonenodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>CloneNodeEvent</code> · Class</summary><pre><code>CloneNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new CloneNodeEvent</code> · Constructor</summary><pre><code>new CloneNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
CloneNodeEvent</code></pre></details><h3 id="class-cursor" tabindex="-1"><code>Cursor</code> <a class="header-anchor" href="#class-cursor" aria-label="Permalink to &quot;\`Cursor\` {#class-cursor}&quot;">​</a></h3><details class="api-symbol"><summary><code>Cursor</code> · Class</summary><pre><code>Cursor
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
get speed(): number;</code></pre></details><details class="api-symbol"><summary><code>new Cursor</code> · Constructor</summary><pre><code>new Cursor(engine)

Parameters
  engine: Engine

Returns
Cursor</code></pre></details><details class="api-symbol"><summary><code>cursor.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>cursor.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>cursor.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>cursor.setStatus</code> · Method</summary><p>Enter the dragging phase so position updates also track displacement from the start.</p><pre><code>cursor.setStatus(status)

Parameters
  status: CursorStatus

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L438">Test excerpt</a></strong><pre><code>engine.cursor.setStatus(CursorStatus.Dragging)</code></pre></details><details class="api-symbol"><summary><code>cursor.setType</code> · Method</summary><p>Switch the interaction mode for selecting canvas elements.</p><pre><code>cursor.setType(type)

Parameters
  type: CursorType | string

Returns
void</code></pre><strong>Example call</strong><pre><code>cursor.setType(CursorType.Selection)</code></pre></details><details class="api-symbol"><summary><code>cursor.setDragType</code> · Method</summary><p>Identify the active gesture so tools distinguish resizing from movement.</p><pre><code>cursor.setDragType(type)

Parameters
  type: CursorDragType | string

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L439">Test excerpt</a></strong><pre><code>engine.cursor.setDragType(CursorDragType.Move)</code></pre></details><details class="api-symbol"><summary><code>cursor.setStyle</code> · Method</summary><p>Apply a CSS cursor across workspace windows during a tool interaction.</p><pre><code>cursor.setStyle(style)

Parameters
  style: string

Returns
void</code></pre><strong>Example call</strong><pre><code>cursor.setStyle(&#39;crosshair&#39;)</code></pre></details><details class="api-symbol"><summary><code>cursor.setPosition</code> · Method</summary><p>Record the pointer coordinates and recalculate movement since the last update.</p><pre><code>cursor.setPosition(position?)

Parameters
  position?: ICursorPosition

Returns
void</code></pre><strong>Example call</strong><pre><code>cursor.setPosition(pointerPosition)</code></pre></details><details class="api-symbol"><summary><code>cursor.setDragStartPosition</code> · Method</summary><p>Capture the origin before computing drag deltas.</p><pre><code>cursor.setDragStartPosition(position?)

Parameters
  position?: ICursorPosition

Returns
void</code></pre><strong>Example call</strong><pre><code>cursor.setDragStartPosition(pointerPosition)</code></pre></details><details class="api-symbol"><summary><code>cursor.setDragEndPosition</code> · Method</summary><p>Record the release position before clearing drag state.</p><pre><code>cursor.setDragEndPosition(position?)

Parameters
  position?: ICursorPosition

Returns
void</code></pre><strong>Example call</strong><pre><code>cursor.setDragEndPosition(pointerPosition)</code></pre></details><h3 id="class-dragmoveevent" tabindex="-1"><code>DragMoveEvent</code> <a class="header-anchor" href="#class-dragmoveevent" aria-label="Permalink to &quot;\`DragMoveEvent\` {#class-dragmoveevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragMoveEvent</code> · Class</summary><pre><code>DragMoveEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragMoveEvent</code> · Constructor</summary><pre><code>new DragMoveEvent(data)

Parameters
  data: ICursorEventOriginData

Returns
DragMoveEvent</code></pre></details><details class="api-symbol"><summary><code>dragMoveEvent.transformCoordinates</code> · Method</summary><p>Normalize pointer coordinates before comparing the event with canvas rectangles.</p><pre><code>dragMoveEvent.transformCoordinates()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>dragMoveEvent.transformCoordinates()</code></pre></details><h3 id="class-dragnodeevent" tabindex="-1"><code>DragNodeEvent</code> <a class="header-anchor" href="#class-dragnodeevent" aria-label="Permalink to &quot;\`DragNodeEvent\` {#class-dragnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragNodeEvent</code> · Class</summary><pre><code>DragNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragNodeEvent</code> · Constructor</summary><pre><code>new DragNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
DragNodeEvent</code></pre></details><h3 id="class-dragstartevent" tabindex="-1"><code>DragStartEvent</code> <a class="header-anchor" href="#class-dragstartevent" aria-label="Permalink to &quot;\`DragStartEvent\` {#class-dragstartevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragStartEvent</code> · Class</summary><pre><code>DragStartEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragStartEvent</code> · Constructor</summary><pre><code>new DragStartEvent(data)

Parameters
  data: ICursorEventOriginData

Returns
DragStartEvent</code></pre></details><details class="api-symbol"><summary><code>dragStartEvent.transformCoordinates</code> · Method</summary><p>Normalize pointer coordinates before comparing the event with canvas rectangles.</p><pre><code>dragStartEvent.transformCoordinates()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>dragStartEvent.transformCoordinates()</code></pre></details><h3 id="class-dragstopevent" tabindex="-1"><code>DragStopEvent</code> <a class="header-anchor" href="#class-dragstopevent" aria-label="Permalink to &quot;\`DragStopEvent\` {#class-dragstopevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DragStopEvent</code> · Class</summary><pre><code>DragStopEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DragStopEvent</code> · Constructor</summary><pre><code>new DragStopEvent(data)

Parameters
  data: ICursorEventOriginData

Returns
DragStopEvent</code></pre></details><details class="api-symbol"><summary><code>dragStopEvent.transformCoordinates</code> · Method</summary><p>Normalize pointer coordinates before comparing the event with canvas rectangles.</p><pre><code>dragStopEvent.transformCoordinates()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>dragStopEvent.transformCoordinates()</code></pre></details><h3 id="class-dropnodeevent" tabindex="-1"><code>DropNodeEvent</code> <a class="header-anchor" href="#class-dropnodeevent" aria-label="Permalink to &quot;\`DropNodeEvent\` {#class-dropnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>DropNodeEvent</code> · Class</summary><pre><code>DropNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new DropNodeEvent</code> · Constructor</summary><pre><code>new DropNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
DropNodeEvent</code></pre></details><h3 id="class-engine" tabindex="-1"><code>Engine</code> <a class="header-anchor" href="#class-engine" aria-label="Permalink to &quot;\`Engine\` {#class-engine}&quot;">​</a></h3><details class="api-symbol"><summary><code>Engine</code> · Class</summary><p>Designer engine</p><pre><code>Engine extends Event
id: string;
props: IEngineProps&lt;Engine&gt;;
cursor: Cursor;
workbench: Workbench;
keyboard: Keyboard;
screen: Screen;
static defaultProps: IEngineProps&lt;Engine&gt;;</code></pre></details><details class="api-symbol"><summary><code>new Engine</code> · Constructor</summary><pre><code>new Engine(props)

Parameters
  props: IEngineProps&lt;Engine&gt;

Returns
Engine</code></pre></details><details class="api-symbol"><summary><code>engine.init</code> · Method</summary><p>Prepare the engine services during creation, before mounting the designer.</p><pre><code>engine.init()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>engine.init()</code></pre></details><details class="api-symbol"><summary><code>engine.setCurrentTree</code> · Method</summary><p>Load the tree for the active workspace. Save pending edits first.</p><pre><code>engine.setCurrentTree(tree?)

Parameters
  tree?: ITreeNode

Returns
void</code></pre><strong>Example call</strong><pre><code>engine.setCurrentTree(savedTree)</code></pre></details><details class="api-symbol"><summary><code>engine.getCurrentTree</code> · Method</summary><p>Read the active canvas root. Pass it to transformToSchema to export the current layout.</p><p><a href="#usage-1">Organize a design session</a></p><pre><code>engine.getCurrentTree()

Parameters
  None

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>engine.getCurrentTree()</code></pre></details><details class="api-symbol"><summary><code>engine.getAllSelectedNodes</code> · Method</summary><p>Collect the selected models before running a bulk operation.</p><pre><code>engine.getAllSelectedNodes()

Parameters
  None

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>engine.getAllSelectedNodes()</code></pre></details><details class="api-symbol"><summary><code>engine.findNodeById</code> · Method</summary><p>Look up a model by designer identifier, independently of its data path.</p><pre><code>engine.findNodeById(id)

Parameters
  id: string

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>engine.findNodeById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>engine.findMovingNodes</code> · Method</summary><p>Collect the nodes participating in the current drag for a drop check.</p><pre><code>engine.findMovingNodes()

Parameters
  None

Returns
TreeNode[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/studio.spec.ts#L286">Test excerpt</a></strong><pre><code>engine.findMovingNodes()</code></pre></details><details class="api-symbol"><summary><code>engine.createNode</code> · Method</summary><p>Construct a model bound to this engine. Append it to a container to display it.</p><pre><code>engine.createNode(node, parent?)

Parameters
  node: ITreeNode
  parent?: TreeNode

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>engine.createNode({ componentName: &#39;Input&#39; })</code></pre></details><details class="api-symbol"><summary><code>engine.mount</code> · Method</summary><p>Activate the designer lifecycle once the host is ready. Pair with unmount.</p><pre><code>engine.mount()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>engine.mount()</code></pre></details><details class="api-symbol"><summary><code>engine.unmount</code> · Method</summary><p>Release the engine lifecycle when closing the editor. Export the tree first.</p><pre><code>engine.unmount()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/action-buttons.spec.ts#L111">Test excerpt</a></strong><pre><code>engine.unmount()</code></pre></details><details class="api-symbol"><summary><code>engine.subscribeTo</code> · Method</summary><p>Filter notifications by event class before running the listener.</p><pre><code>engine.subscribeTo&lt;T extends CustomEventClass&gt;(type, subscriber)

Parameters
  type: T
  subscriber: ISubscriber&lt;InstanceType&lt;T&gt;&gt;

Returns
Unsubscribe</code></pre><strong>Example call</strong><pre><code>engine.subscribeTo(MouseClickEvent, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>engine.subscribeWith</code> · Method</summary><p>Subscribe by event type string. Use the exact type published by the driver.</p><pre><code>engine.subscribeWith&lt;T extends ICustomEvent = ICustomEvent&gt;(type, subscriber)

Parameters
  type: string | string[]
  subscriber: ISubscriber&lt;T&gt;

Returns
Unsubscribe</code></pre><strong>Example call</strong><pre><code>engine.subscribeWith(&#39;mouse:click&#39;, event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>engine.attachEvents</code> · Method</summary><p>Connect the event drivers to the host and its window after mounting.</p><pre><code>engine.attachEvents(container, contentWindow?, context?)

Parameters
  container: EventContainer
  contentWindow?: Window
  context?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>engine.attachEvents(container, window)</code></pre></details><details class="api-symbol"><summary><code>engine.detachEvents</code> · Method</summary><p>Release the drivers attached to this container before replacing its DOM.</p><pre><code>engine.detachEvents(container?)

Parameters
  container?: EventContainer

Returns
any</code></pre><strong>Example call</strong><pre><code>engine.detachEvents(container)</code></pre></details><details class="api-symbol"><summary><code>engine.dispatch</code> · Method</summary><p>Forward a constructed editor event to subscribers through the current event context.</p><pre><code>engine.dispatch&lt;T extends ExtendsType = any&gt;(event, context?)

Parameters
  event: T
  context?: any

Returns
boolean</code></pre><strong>Example call</strong><pre><code>engine.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>engine.subscribe</code> · Method</summary><p>Listen for subsequent notifications. Retain the subscription handle for cleanup.</p><pre><code>engine.subscribe(subscriber)

Parameters
  subscriber: ISubscriber

Returns
Unsubscribe</code></pre><strong>Example call</strong><pre><code>engine.subscribe(event =&gt; console.log(event))</code></pre></details><details class="api-symbol"><summary><code>engine.unsubscribe</code> · Method</summary><p>Remove one subscription with the identifier obtained at registration.</p><pre><code>engine.unsubscribe(id?)

Parameters
  id?: number | string | (() =&gt; void)

Returns
void</code></pre><strong>Example call</strong><pre><code>engine.unsubscribe(subscriptionId)</code></pre></details><h3 id="class-fromnodeevent" tabindex="-1"><code>FromNodeEvent</code> <a class="header-anchor" href="#class-fromnodeevent" aria-label="Permalink to &quot;\`FromNodeEvent\` {#class-fromnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>FromNodeEvent</code> · Class</summary><pre><code>FromNodeEvent implements ICustomEvent
type: string;
data: IFromNodeEventData;
context: IEngineContext;</code></pre></details><details class="api-symbol"><summary><code>new FromNodeEvent</code> · Constructor</summary><pre><code>new FromNodeEvent(data)

Parameters
  data: IFromNodeEventData

Returns
FromNodeEvent</code></pre></details><h3 id="class-history" tabindex="-1"><code>History</code> <a class="header-anchor" href="#class-history" aria-label="Permalink to &quot;\`History\` {#class-history}&quot;">​</a></h3><details class="api-symbol"><summary><code>History</code> · Class</summary><pre><code>History
context: ISerializable;
props: IHistoryProps&lt;HistoryItem&lt;T&gt;&gt;;
current: number;
history: HistoryItem&lt;T&gt;[];
updateTimer: any;
maxSize: number;
locking: boolean;
get allowUndo(): boolean;
get allowRedo(): boolean;</code></pre></details><details class="api-symbol"><summary><code>new History</code> · Constructor</summary><pre><code>new History(context, props?)

Parameters
  context: T
  props?: IHistoryProps&lt;HistoryItem&lt;T&gt;&gt;

Returns
History</code></pre></details><details class="api-symbol"><summary><code>history.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>history.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>history.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>history.list</code> · Method</summary><p>Read the available snapshots to populate a navigation menu.</p><pre><code>history.list()

Parameters
  None

Returns
HistoryItem&lt;T&gt;[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/studio.spec.ts#L326">Test excerpt</a></strong><pre><code>history.list()</code></pre></details><details class="api-symbol"><summary><code>history.push</code> · Method</summary><p>Record the current state as a named undo step after an edit.</p><pre><code>history.push(type?)

Parameters
  type?: string

Returns
void</code></pre><strong>Example call</strong><pre><code>history.push(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>history.guardNavigation</code> · Method</summary><p>Install a guard to check pending changes before history navigation.</p><pre><code>history.guardNavigation(guard)

Parameters
  guard: (from: number, to: number) =&gt; boolean

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>history.guardNavigation(confirmNavigation)</code></pre></details><details class="api-symbol"><summary><code>history.redo</code> · Method</summary><p>Advance to the next recorded state after an undo.</p><pre><code>history.redo()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L156">Test excerpt</a></strong><pre><code>history.redo()</code></pre></details><details class="api-symbol"><summary><code>history.undo</code> · Method</summary><p>Restore the previous snapshot when available. Redo can revisit the later snapshot.</p><pre><code>history.undo()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L153">Test excerpt</a></strong><pre><code>history.undo()</code></pre></details><details class="api-symbol"><summary><code>history.goTo</code> · Method</summary><p>Request a specific snapshot by index using the order returned by list.</p><pre><code>history.goTo(index)

Parameters
  index: number

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-sync.spec.ts#L93">Test excerpt</a></strong><pre><code>history.goTo(start + 2)</code></pre></details><details class="api-symbol"><summary><code>history.clear</code> · Method</summary><p>Discard history entries when switching to an unrelated project.</p><pre><code>history.clear()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>history.clear()</code></pre></details><h3 id="class-historygotoevent" tabindex="-1"><code>HistoryGotoEvent</code> <a class="header-anchor" href="#class-historygotoevent" aria-label="Permalink to &quot;\`HistoryGotoEvent\` {#class-historygotoevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryGotoEvent</code> · Class</summary><pre><code>HistoryGotoEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryGotoEvent</code> · Constructor</summary><pre><code>new HistoryGotoEvent(data)

Parameters
  data: any

Returns
HistoryGotoEvent</code></pre></details><h3 id="class-historypushevent" tabindex="-1"><code>HistoryPushEvent</code> <a class="header-anchor" href="#class-historypushevent" aria-label="Permalink to &quot;\`HistoryPushEvent\` {#class-historypushevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryPushEvent</code> · Class</summary><pre><code>HistoryPushEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryPushEvent</code> · Constructor</summary><pre><code>new HistoryPushEvent(data)

Parameters
  data: any

Returns
HistoryPushEvent</code></pre></details><h3 id="class-historyredoevent" tabindex="-1"><code>HistoryRedoEvent</code> <a class="header-anchor" href="#class-historyredoevent" aria-label="Permalink to &quot;\`HistoryRedoEvent\` {#class-historyredoevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryRedoEvent</code> · Class</summary><pre><code>HistoryRedoEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryRedoEvent</code> · Constructor</summary><pre><code>new HistoryRedoEvent(data)

Parameters
  data: any

Returns
HistoryRedoEvent</code></pre></details><h3 id="class-historyundoevent" tabindex="-1"><code>HistoryUndoEvent</code> <a class="header-anchor" href="#class-historyundoevent" aria-label="Permalink to &quot;\`HistoryUndoEvent\` {#class-historyundoevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HistoryUndoEvent</code> · Class</summary><pre><code>HistoryUndoEvent extends AbstractHistoryEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HistoryUndoEvent</code> · Constructor</summary><pre><code>new HistoryUndoEvent(data)

Parameters
  data: any

Returns
HistoryUndoEvent</code></pre></details><h3 id="class-hovernodeevent" tabindex="-1"><code>HoverNodeEvent</code> <a class="header-anchor" href="#class-hovernodeevent" aria-label="Permalink to &quot;\`HoverNodeEvent\` {#class-hovernodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>HoverNodeEvent</code> · Class</summary><pre><code>HoverNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new HoverNodeEvent</code> · Constructor</summary><pre><code>new HoverNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
HoverNodeEvent</code></pre></details><h3 id="class-insertafterevent" tabindex="-1"><code>InsertAfterEvent</code> <a class="header-anchor" href="#class-insertafterevent" aria-label="Permalink to &quot;\`InsertAfterEvent\` {#class-insertafterevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>InsertAfterEvent</code> · Class</summary><pre><code>InsertAfterEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new InsertAfterEvent</code> · Constructor</summary><pre><code>new InsertAfterEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
InsertAfterEvent</code></pre></details><h3 id="class-insertbeforeevent" tabindex="-1"><code>InsertBeforeEvent</code> <a class="header-anchor" href="#class-insertbeforeevent" aria-label="Permalink to &quot;\`InsertBeforeEvent\` {#class-insertbeforeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>InsertBeforeEvent</code> · Class</summary><pre><code>InsertBeforeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new InsertBeforeEvent</code> · Constructor</summary><pre><code>new InsertBeforeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
InsertBeforeEvent</code></pre></details><h3 id="class-insertchildrenevent" tabindex="-1"><code>InsertChildrenEvent</code> <a class="header-anchor" href="#class-insertchildrenevent" aria-label="Permalink to &quot;\`InsertChildrenEvent\` {#class-insertchildrenevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>InsertChildrenEvent</code> · Class</summary><pre><code>InsertChildrenEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new InsertChildrenEvent</code> · Constructor</summary><pre><code>new InsertChildrenEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
InsertChildrenEvent</code></pre></details><h3 id="class-keyboard" tabindex="-1"><code>Keyboard</code> <a class="header-anchor" href="#class-keyboard" aria-label="Permalink to &quot;\`Keyboard\` {#class-keyboard}&quot;">​</a></h3><details class="api-symbol"><summary><code>Keyboard</code> · Class</summary><pre><code>Keyboard
engine: Engine;
shortcuts: Shortcut[];
sequence: KeyCode[];
keyDown: KeyCode;
modifiers: {};
requestTimer: any;</code></pre></details><details class="api-symbol"><summary><code>new Keyboard</code> · Constructor</summary><pre><code>new Keyboard(engine?)

Parameters
  engine?: Engine

Returns
Keyboard</code></pre></details><details class="api-symbol"><summary><code>keyboard.matchCodes</code> · Method</summary><p>Compare active keys with shortcuts in the current workspace context.</p><pre><code>keyboard.matchCodes(context)

Parameters
  context: IEngineContext

Returns
boolean</code></pre><strong>Example call</strong><pre><code>keyboard.matchCodes(eventContext)</code></pre></details><details class="api-symbol"><summary><code>keyboard.preventCodes</code> · Method</summary><p>Check whether active shortcuts require suppressing browser defaults.</p><pre><code>keyboard.preventCodes()

Parameters
  None

Returns
boolean</code></pre><strong>Example call</strong><pre><code>keyboard.preventCodes()</code></pre></details><details class="api-symbol"><summary><code>keyboard.includes</code> · Method</summary><p>Test the tracked key state before acting on a repeated keyboard event.</p><pre><code>keyboard.includes(key)

Parameters
  key: KeyCode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>keyboard.includes(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.excludes</code> · Method</summary><p>Check that a key is absent before handling an unmodified gesture.</p><pre><code>keyboard.excludes(key)

Parameters
  key: KeyCode

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.excludes(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.addKeyCode</code> · Method</summary><p>Record a pressed key until the matching release.</p><pre><code>keyboard.addKeyCode(key)

Parameters
  key: KeyCode

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.addKeyCode(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.removeKeyCode</code> · Method</summary><p>Remove a released key from the active combination.</p><pre><code>keyboard.removeKeyCode(key)

Parameters
  key: KeyCode

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.removeKeyCode(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.isModifier</code> · Method</summary><p>Identify modifier keys before matching the main shortcut key.</p><pre><code>keyboard.isModifier(code)

Parameters
  code: KeyCode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>keyboard.isModifier(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.handleModifiers</code> · Method</summary><p>Synchronize modifier flags with the incoming keyboard event.</p><pre><code>keyboard.handleModifiers(event)

Parameters
  event: AbstractKeyboardEvent

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.handleModifiers(keyEvent)</code></pre></details><details class="api-symbol"><summary><code>keyboard.handleKeyboard</code> · Method</summary><p>Process a key event against shortcuts for the supplied workspace.</p><pre><code>keyboard.handleKeyboard(event, context)

Parameters
  event: AbstractKeyboardEvent
  context: IEngineContext

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.handleKeyboard(keyEvent, eventContext)</code></pre></details><details class="api-symbol"><summary><code>keyboard.isKeyDown</code> · Method</summary><p>Test the tracked key state before acting on a repeated keyboard event.</p><pre><code>keyboard.isKeyDown(code)

Parameters
  code: KeyCode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>keyboard.isKeyDown(keyCode)</code></pre></details><details class="api-symbol"><summary><code>keyboard.requestClean</code> · Method</summary><p>Schedule cleanup of tracked keys to avoid keeping a stale combination.</p><pre><code>keyboard.requestClean(duration?)

Parameters
  duration?: number

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.requestClean(250)</code></pre></details><details class="api-symbol"><summary><code>keyboard.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>keyboard.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>keyboard.makeObservable()</code></pre></details><h3 id="class-keydownevent" tabindex="-1"><code>KeyDownEvent</code> <a class="header-anchor" href="#class-keydownevent" aria-label="Permalink to &quot;\`KeyDownEvent\` {#class-keydownevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>KeyDownEvent</code> · Class</summary><pre><code>KeyDownEvent extends AbstractKeyboardEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new KeyDownEvent</code> · Constructor</summary><pre><code>new KeyDownEvent(e)

Parameters
  e: KeyboardEvent

Returns
KeyDownEvent</code></pre></details><details class="api-symbol"><summary><code>keyDownEvent.preventDefault</code> · Method</summary><p>Suppress the native browser action when the editor handles the key.</p><pre><code>keyDownEvent.preventDefault()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>keyDownEvent.preventDefault()</code></pre></details><details class="api-symbol"><summary><code>keyDownEvent.stopPropagation</code> · Method</summary><p>Stop propagation to ancestors. Cancel the default action separately if needed.</p><pre><code>keyDownEvent.stopPropagation()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>keyDownEvent.stopPropagation()</code></pre></details><h3 id="class-keyupevent" tabindex="-1"><code>KeyUpEvent</code> <a class="header-anchor" href="#class-keyupevent" aria-label="Permalink to &quot;\`KeyUpEvent\` {#class-keyupevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>KeyUpEvent</code> · Class</summary><pre><code>KeyUpEvent extends AbstractKeyboardEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new KeyUpEvent</code> · Constructor</summary><pre><code>new KeyUpEvent(e)

Parameters
  e: KeyboardEvent

Returns
KeyUpEvent</code></pre></details><details class="api-symbol"><summary><code>keyUpEvent.preventDefault</code> · Method</summary><p>Suppress the native browser action when the editor handles the key.</p><pre><code>keyUpEvent.preventDefault()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>keyUpEvent.preventDefault()</code></pre></details><details class="api-symbol"><summary><code>keyUpEvent.stopPropagation</code> · Method</summary><p>Stop propagation to ancestors. Cancel the default action separately if needed.</p><pre><code>keyUpEvent.stopPropagation()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>keyUpEvent.stopPropagation()</code></pre></details><h3 id="class-mouseclickevent" tabindex="-1"><code>MouseClickEvent</code> <a class="header-anchor" href="#class-mouseclickevent" aria-label="Permalink to &quot;\`MouseClickEvent\` {#class-mouseclickevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>MouseClickEvent</code> · Class</summary><pre><code>MouseClickEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new MouseClickEvent</code> · Constructor</summary><pre><code>new MouseClickEvent(data)

Parameters
  data: ICursorEventOriginData

Returns
MouseClickEvent</code></pre></details><details class="api-symbol"><summary><code>mouseClickEvent.transformCoordinates</code> · Method</summary><p>Normalize pointer coordinates before comparing the event with canvas rectangles.</p><pre><code>mouseClickEvent.transformCoordinates()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>mouseClickEvent.transformCoordinates()</code></pre></details><h3 id="class-mousedoubleclickevent" tabindex="-1"><code>MouseDoubleClickEvent</code> <a class="header-anchor" href="#class-mousedoubleclickevent" aria-label="Permalink to &quot;\`MouseDoubleClickEvent\` {#class-mousedoubleclickevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>MouseDoubleClickEvent</code> · Class</summary><pre><code>MouseDoubleClickEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new MouseDoubleClickEvent</code> · Constructor</summary><pre><code>new MouseDoubleClickEvent(data)

Parameters
  data: ICursorEventOriginData

Returns
MouseDoubleClickEvent</code></pre></details><details class="api-symbol"><summary><code>mouseDoubleClickEvent.transformCoordinates</code> · Method</summary><p>Normalize pointer coordinates before comparing the event with canvas rectangles.</p><pre><code>mouseDoubleClickEvent.transformCoordinates()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>mouseDoubleClickEvent.transformCoordinates()</code></pre></details><h3 id="class-mousemoveevent" tabindex="-1"><code>MouseMoveEvent</code> <a class="header-anchor" href="#class-mousemoveevent" aria-label="Permalink to &quot;\`MouseMoveEvent\` {#class-mousemoveevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>MouseMoveEvent</code> · Class</summary><pre><code>MouseMoveEvent extends AbstractCursorEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new MouseMoveEvent</code> · Constructor</summary><pre><code>new MouseMoveEvent(data)

Parameters
  data: ICursorEventOriginData

Returns
MouseMoveEvent</code></pre></details><details class="api-symbol"><summary><code>mouseMoveEvent.transformCoordinates</code> · Method</summary><p>Normalize pointer coordinates before comparing the event with canvas rectangles.</p><pre><code>mouseMoveEvent.transformCoordinates()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>mouseMoveEvent.transformCoordinates()</code></pre></details><h3 id="class-movehelper" tabindex="-1"><code>MoveHelper</code> <a class="header-anchor" href="#class-movehelper" aria-label="Permalink to &quot;\`MoveHelper\` {#class-movehelper}&quot;">​</a></h3><details class="api-symbol"><summary><code>MoveHelper</code> · Class</summary><pre><code>MoveHelper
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
get closestDirection(): ClosestPosition;</code></pre></details><details class="api-symbol"><summary><code>new MoveHelper</code> · Constructor</summary><pre><code>new MoveHelper(props)

Parameters
  props: IMoveHelperProps

Returns
MoveHelper</code></pre></details><details class="api-symbol"><summary><code>moveHelper.getClosestLayout</code> · Method</summary><p>Read the candidate container layout before positioning a drop indicator.</p><pre><code>moveHelper.getClosestLayout(viewport)

Parameters
  viewport: Viewport

Returns
&quot;vertical&quot; | &quot;horizontal&quot;</code></pre><strong>Example call</strong><pre><code>moveHelper.getClosestLayout(viewport)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestPosition</code> · Method</summary><p>Determine the insertion side from the pointer position and target geometry.</p><pre><code>moveHelper.calcClosestPosition(point, viewport)

Parameters
  point: IPoint
  viewport: Viewport

Returns
ClosestPosition</code></pre><strong>Example call</strong><pre><code>moveHelper.calcClosestPosition(point, viewport)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestNode</code> · Method</summary><p>Find the drop candidate near the pointer in the supplied viewport.</p><pre><code>moveHelper.calcClosestNode(point, viewport)

Parameters
  point: IPoint
  viewport: Viewport

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>moveHelper.calcClosestNode(point, viewport)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestRect</code> · Method</summary><p>Compute the insertion rectangle for the selected side in screen coordinates.</p><pre><code>moveHelper.calcClosestRect(viewport, closestDirection)

Parameters
  viewport: Viewport
  closestDirection: ClosestPosition

Returns
Rect</code></pre><strong>Example call</strong><pre><code>moveHelper.calcClosestRect(viewport, direction)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.calcClosestOffsetRect</code> · Method</summary><p>Compute the local insertion rectangle for an overlay inside the canvas.</p><pre><code>moveHelper.calcClosestOffsetRect(viewport, closestDirection)

Parameters
  viewport: Viewport
  closestDirection: ClosestPosition

Returns
Rect</code></pre><strong>Example call</strong><pre><code>moveHelper.calcClosestOffsetRect(viewport, direction)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragStart</code> · Method</summary><p>Capture starting geometry before processing pointer updates.</p><pre><code>moveHelper.dragStart(props)

Parameters
  props: IMoveHelperDragStartProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L437">Test excerpt</a></strong><pre><code>ws.operation.moveHelper.dragStart({ dragNodes: [field] })</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragMove</code> · Method</summary><p>Refresh the drop candidate as the pointer crosses containers.</p><pre><code>moveHelper.dragMove(props)

Parameters
  props: IMoveHelperDragMoveProps

Returns
void</code></pre><strong>Example call</strong><pre><code>moveHelper.dragMove(dragOptions)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragDrop</code> · Method</summary><p>Handle release over the candidate before ending the drag session.</p><pre><code>moveHelper.dragDrop(props)

Parameters
  props: IMoveHelperDragDropProps

Returns
void</code></pre><strong>Example call</strong><pre><code>moveHelper.dragDrop(dropOptions)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.dragEnd</code> · Method</summary><p>Finish the gesture and release temporary drag state after the last update.</p><pre><code>moveHelper.dragEnd()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/widgets.spec.ts#L454">Test excerpt</a></strong><pre><code>ws.operation.moveHelper.dragEnd()</code></pre></details><details class="api-symbol"><summary><code>moveHelper.trigger</code> · Method</summary><p>Publish the current drag event to editor listeners.</p><pre><code>moveHelper.trigger(event)

Parameters
  event: any

Returns
any</code></pre><strong>Example call</strong><pre><code>moveHelper.trigger(dragEvent)</code></pre></details><details class="api-symbol"><summary><code>moveHelper.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>moveHelper.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>moveHelper.makeObservable()</code></pre></details><h3 id="class-operation" tabindex="-1"><code>Operation</code> <a class="header-anchor" href="#class-operation" aria-label="Permalink to &quot;\`Operation\` {#class-operation}&quot;">​</a></h3><details class="api-symbol"><summary><code>Operation</code> · Class</summary><pre><code>Operation
workspace: Workspace;
engine: Engine;
tree: TreeNode;
selection: Selection;
hover: Hover;
transformHelper: TransformHelper;
moveHelper: MoveHelper;
requests: {
    snapshot: any;
  };</code></pre></details><details class="api-symbol"><summary><code>new Operation</code> · Constructor</summary><pre><code>new Operation(workspace)

Parameters
  workspace: Workspace

Returns
Operation</code></pre></details><details class="api-symbol"><summary><code>operation.dispatch</code> · Method</summary><p>Forward a constructed editor event to subscribers through the current event context.</p><pre><code>operation.dispatch&lt;T = any&gt;(event, callback?)

Parameters
  event: ICustomEvent
  callback?: () =&gt; T

Returns
T | undefined</code></pre><strong>Example call</strong><pre><code>operation.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>operation.snapshotNow</code> · Method</summary><p>Record the operation immediately before another edit changes its state.</p><pre><code>operation.snapshotNow(type)

Parameters
  type: string

Returns
void</code></pre><strong>Example call</strong><pre><code>operation.snapshotNow(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>operation.snapshot</code> · Method</summary><p>Request a history entry for the current edit. Use snapshotNow on the operation for immediate capture.</p><pre><code>operation.snapshot(type?)

Parameters
  type?: string

Returns
void</code></pre><strong>Example call</strong><pre><code>operation.snapshot(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>operation.from</code> · Method</summary><p>Restore the serialized representation into the current model before resuming edits.</p><pre><code>operation.from(operation?)

Parameters
  operation?: IOperation

Returns
void</code></pre><strong>Example call</strong><pre><code>operation.from(savedState)</code></pre></details><details class="api-symbol"><summary><code>operation.serialize</code> · Method</summary><p>Extract a portable description for restoration with from. Save it before replacing the model.</p><pre><code>operation.serialize()

Parameters
  None

Returns
IOperation</code></pre><strong>Example call</strong><pre><code>operation.serialize()</code></pre></details><h3 id="class-prependnodeevent" tabindex="-1"><code>PrependNodeEvent</code> <a class="header-anchor" href="#class-prependnodeevent" aria-label="Permalink to &quot;\`PrependNodeEvent\` {#class-prependnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>PrependNodeEvent</code> · Class</summary><pre><code>PrependNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new PrependNodeEvent</code> · Constructor</summary><pre><code>new PrependNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
PrependNodeEvent</code></pre></details><h3 id="class-removenodeevent" tabindex="-1"><code>RemoveNodeEvent</code> <a class="header-anchor" href="#class-removenodeevent" aria-label="Permalink to &quot;\`RemoveNodeEvent\` {#class-removenodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>RemoveNodeEvent</code> · Class</summary><pre><code>RemoveNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new RemoveNodeEvent</code> · Constructor</summary><pre><code>new RemoveNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
RemoveNodeEvent</code></pre></details><h3 id="class-removeworkspaceevent" tabindex="-1"><code>RemoveWorkspaceEvent</code> <a class="header-anchor" href="#class-removeworkspaceevent" aria-label="Permalink to &quot;\`RemoveWorkspaceEvent\` {#class-removeworkspaceevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>RemoveWorkspaceEvent</code> · Class</summary><pre><code>RemoveWorkspaceEvent extends AbstractWorkspaceEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new RemoveWorkspaceEvent</code> · Constructor</summary><pre><code>new RemoveWorkspaceEvent(data)

Parameters
  data: Workspace

Returns
RemoveWorkspaceEvent</code></pre></details><h3 id="class-screen" tabindex="-1"><code>Screen</code> <a class="header-anchor" href="#class-screen" aria-label="Permalink to &quot;\`Screen\` {#class-screen}&quot;">​</a></h3><details class="api-symbol"><summary><code>Screen</code> · Class</summary><pre><code>Screen
type: ScreenType;
scale: number;
width: number | string;
height: number | string;
engine: Engine;
background: string;
flip: boolean;
status: ScreenStatus;</code></pre></details><details class="api-symbol"><summary><code>new Screen</code> · Constructor</summary><pre><code>new Screen(engine)

Parameters
  engine: Engine

Returns
Screen</code></pre></details><details class="api-symbol"><summary><code>screen.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>screen.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>screen.setStatus</code> · Method</summary><p>Expose an ongoing resize to tools observing the preview.</p><pre><code>screen.setStatus(status)

Parameters
  status: ScreenStatus

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.setStatus(ScreenStatus.Resizing)</code></pre></details><details class="api-symbol"><summary><code>screen.setType</code> · Method</summary><p>Switch the preview device mode. Set dimensions separately when needed.</p><pre><code>screen.setType(type)

Parameters
  type: ScreenType

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.setType(ScreenType.Mobile)</code></pre></details><details class="api-symbol"><summary><code>screen.setScale</code> · Method</summary><p>Set preview zoom as a factor. One restores the original scale.</p><pre><code>screen.setScale(scale)

Parameters
  scale: number

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.setScale(0.75)</code></pre></details><details class="api-symbol"><summary><code>screen.setSize</code> · Method</summary><p>Set preview width and height to test a specific device.</p><pre><code>screen.setSize(width?, height?)

Parameters
  width?: number | string
  height?: number | string

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.setSize(375, 812)</code></pre></details><details class="api-symbol"><summary><code>screen.resetSize</code> · Method</summary><p>Restore default dimensions after a fixed-size preview.</p><pre><code>screen.resetSize()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.resetSize()</code></pre></details><details class="api-symbol"><summary><code>screen.setBackground</code> · Method</summary><p>Change the preview background to check contrast around the form.</p><pre><code>screen.setBackground(background)

Parameters
  background: string

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.setBackground(&#39;#ffffff&#39;)</code></pre></details><details class="api-symbol"><summary><code>screen.setFlip</code> · Method</summary><p>Change the orientation flag used by the preview.</p><pre><code>screen.setFlip(flip)

Parameters
  flip: boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>screen.setFlip(true)</code></pre></details><h3 id="class-selection" tabindex="-1"><code>Selection</code> <a class="header-anchor" href="#class-selection" aria-label="Permalink to &quot;\`Selection\` {#class-selection}&quot;">​</a></h3><details class="api-symbol"><summary><code>Selection</code> · Class</summary><pre><code>Selection
operation: Operation;
selected: string[];
indexes: Record&lt;string, boolean&gt;;
get selectedNodes(): TreeNode[];
get first(): string;
get last(): string;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new Selection</code> · Constructor</summary><pre><code>new Selection(props?)

Parameters
  props?: ISelection

Returns
Selection</code></pre></details><details class="api-symbol"><summary><code>selection.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>selection.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>selection.trigger</code> · Method</summary><p>Notify selection observers after updating the selected identifiers.</p><pre><code>selection.trigger(type?)

Parameters
  type?: typeof SelectNodeEvent

Returns
any</code></pre><strong>Example call</strong><pre><code>selection.trigger()</code></pre></details><details class="api-symbol"><summary><code>selection.select</code> · Method</summary><p>Replace the selection with one node addressed by ID.</p><pre><code>selection.select(id)

Parameters
  id: string | TreeNode

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L132">Test excerpt</a></strong><pre><code>selection.select(fields[1])</code></pre></details><details class="api-symbol"><summary><code>selection.safeSelect</code> · Method</summary><p>Select a node when supplied. An absent candidate leaves the selection unchanged.</p><pre><code>selection.safeSelect(id)

Parameters
  id: string | TreeNode

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.safeSelect(candidate)</code></pre></details><details class="api-symbol"><summary><code>selection.mapIds</code> · Method</summary><p>Normalize nodes to identifiers before a grouped selection.</p><pre><code>selection.mapIds(ids)

Parameters
  ids: any

Returns
any[]</code></pre><strong>Example call</strong><pre><code>selection.mapIds([first, second])</code></pre></details><details class="api-symbol"><summary><code>selection.batchSelect</code> · Method</summary><p>Replace the current selection with the supplied group.</p><pre><code>selection.batchSelect(ids)

Parameters
  ids: string[] | TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.batchSelect([&#39;billing&#39;, &#39;shipping&#39;])</code></pre></details><details class="api-symbol"><summary><code>selection.batchSafeSelect</code> · Method</summary><p>Replace the selection only if the candidate list contains at least one entry.</p><pre><code>selection.batchSafeSelect(ids)

Parameters
  ids: string[] | TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.batchSafeSelect(candidates)</code></pre></details><details class="api-symbol"><summary><code>selection.add</code> · Method</summary><p>Extend the selection without dropping previously selected nodes.</p><pre><code>selection.add(...ids)

Parameters
  ...ids: string[] | TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.add(&#39;shipping&#39;)</code></pre></details><details class="api-symbol"><summary><code>selection.crossAddTo</code> · Method</summary><p>Extend a range toward a sibling or deselect an already selected target.</p><pre><code>selection.crossAddTo(node)

Parameters
  node: TreeNode

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.crossAddTo(node)</code></pre></details><details class="api-symbol"><summary><code>selection.remove</code> · Method</summary><p>Deselect one identifier while leaving the model in the tree.</p><pre><code>selection.remove(...ids)

Parameters
  ...ids: string[] | TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.remove(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>selection.has</code> · Method</summary><p>Check selection membership before toggling a toolbar action.</p><pre><code>selection.has(...ids)

Parameters
  ...ids: string[] | TreeNode[]

Returns
any</code></pre><strong>Example call</strong><pre><code>selection.has(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>selection.clear</code> · Method</summary><p>Deselect everything while preserving the document.</p><pre><code>selection.clear()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>selection.clear()</code></pre></details><h3 id="class-selectnodeevent" tabindex="-1"><code>SelectNodeEvent</code> <a class="header-anchor" href="#class-selectnodeevent" aria-label="Permalink to &quot;\`SelectNodeEvent\` {#class-selectnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>SelectNodeEvent</code> · Class</summary><pre><code>SelectNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new SelectNodeEvent</code> · Constructor</summary><pre><code>new SelectNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
SelectNodeEvent</code></pre></details><h3 id="class-shortcut" tabindex="-1"><code>Shortcut</code> <a class="header-anchor" href="#class-shortcut" aria-label="Permalink to &quot;\`Shortcut\` {#class-shortcut}&quot;">​</a></h3><details class="api-symbol"><summary><code>Shortcut</code> · Class</summary><pre><code>Shortcut
codes: KeyCode[][];</code></pre></details><details class="api-symbol"><summary><code>shortcut.handler</code> · Method</summary><p>Run the shortcut action with the active editor context after a match.</p><pre><code>shortcut.handler(context)

Parameters
  context: IEngineContext

Returns
void</code></pre><strong>Example call</strong><pre><code>shortcut.handler(eventContext)</code></pre></details><details class="api-symbol"><summary><code>shortcut.matcher</code> · Method</summary><p>Test a candidate key combination using this shortcut’s matcher.</p><pre><code>shortcut.matcher(codes)

Parameters
  codes: KeyCode[]

Returns
boolean</code></pre><strong>Example call</strong><pre><code>shortcut.matcher(pressedCodes)</code></pre></details><details class="api-symbol"><summary><code>new Shortcut</code> · Constructor</summary><pre><code>new Shortcut(props)

Parameters
  props: IShortcutProps

Returns
Shortcut</code></pre></details><details class="api-symbol"><summary><code>shortcut.parseCodes</code> · Method</summary><p>Normalize the shortcut definition before comparing keystrokes.</p><pre><code>shortcut.parseCodes(codes)

Parameters
  codes: Array&lt;KeyCode | KeyCode[]&gt;

Returns
KeyCode[][]</code></pre><strong>Example call</strong><pre><code>shortcut.parseCodes(shortcutCodes)</code></pre></details><details class="api-symbol"><summary><code>shortcut.preventCodes</code> · Method</summary><p>Check whether these keys should suppress native handling.</p><pre><code>shortcut.preventCodes(codes)

Parameters
  codes: KeyCode[]

Returns
boolean</code></pre><strong>Example call</strong><pre><code>shortcut.preventCodes(pressedCodes)</code></pre></details><details class="api-symbol"><summary><code>shortcut.matched</code> · Method</summary><p>Pass a successful match and context to the shortcut’s action logic.</p><pre><code>shortcut.matched(matched, context)

Parameters
  matched: boolean
  context: IEngineContext

Returns
boolean</code></pre><strong>Example call</strong><pre><code>shortcut.matched(true, eventContext)</code></pre></details><details class="api-symbol"><summary><code>shortcut.match</code> · Method</summary><p>Resolve a key combination in the active context and handle a match.</p><pre><code>shortcut.match(codes, context)

Parameters
  codes: KeyCode[]
  context: IEngineContext

Returns
boolean</code></pre><strong>Example call</strong><pre><code>shortcut.match(pressedCodes, eventContext)</code></pre></details><details class="api-symbol"><summary><code>Shortcut.matchCode</code> · Static method</summary><p>Compare a single key against the expected shortcut code.</p><pre><code>Shortcut.matchCode(code1, code2)

Parameters
  code1: KeyCode
  code2: KeyCode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>Shortcut.matchCode(pressedCode, expectedCode)</code></pre></details><details class="api-symbol"><summary><code>Shortcut.sortCodes</code> · Static method</summary><p>Normalize key order so equivalent combinations can be compared.</p><pre><code>Shortcut.sortCodes(codes)

Parameters
  codes: KeyCode[]

Returns
KeyCode[]</code></pre><strong>Example call</strong><pre><code>Shortcut.sortCodes(pressedCodes)</code></pre></details><h3 id="class-switchworkspaceevent" tabindex="-1"><code>SwitchWorkspaceEvent</code> <a class="header-anchor" href="#class-switchworkspaceevent" aria-label="Permalink to &quot;\`SwitchWorkspaceEvent\` {#class-switchworkspaceevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>SwitchWorkspaceEvent</code> · Class</summary><pre><code>SwitchWorkspaceEvent extends AbstractWorkspaceEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new SwitchWorkspaceEvent</code> · Constructor</summary><pre><code>new SwitchWorkspaceEvent(data)

Parameters
  data: Workspace

Returns
SwitchWorkspaceEvent</code></pre></details><h3 id="class-transformhelper" tabindex="-1"><code>TransformHelper</code> <a class="header-anchor" href="#class-transformhelper" aria-label="Permalink to &quot;\`TransformHelper\` {#class-transformhelper}&quot;">​</a></h3><details class="api-symbol"><summary><code>TransformHelper</code> · Class</summary><pre><code>TransformHelper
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
static threshold: number;</code></pre></details><details class="api-symbol"><summary><code>new TransformHelper</code> · Constructor</summary><pre><code>new TransformHelper(props)

Parameters
  props: ITransformHelperProps

Returns
TransformHelper</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcBaseTranslate</code> · Method</summary><p>Compute the reference geometry before applying deltas to this node.</p><pre><code>transformHelper.calcBaseTranslate(node)

Parameters
  node: TreeNode

Returns
{
    x: number;
    y: number;
  }</code></pre><strong>Example call</strong><pre><code>transformHelper.calcBaseTranslate(node)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcBaseResize</code> · Method</summary><p>Compute the reference geometry before applying deltas to this node.</p><pre><code>transformHelper.calcBaseResize(node)

Parameters
  node: TreeNode

Returns
Rect</code></pre><strong>Example call</strong><pre><code>transformHelper.calcBaseResize(node)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcDragStartStore</code> · Method</summary><p>Capture initial measurements for every selected node in a grouped gesture.</p><pre><code>transformHelper.calcDragStartStore(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.calcDragStartStore(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcRulerSnapLines</code> · Method</summary><p>Compute alignment candidates against ruler guides for the dragged bounds.</p><pre><code>transformHelper.calcRulerSnapLines(dragNodesRect)

Parameters
  dragNodesRect: IRect

Returns
SnapLine[]</code></pre><strong>Example call</strong><pre><code>transformHelper.calcRulerSnapLines(dragRect)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcAroundSnapLines</code> · Method</summary><p>Compare dragged bounds with nearby nodes to find alignment guides.</p><pre><code>transformHelper.calcAroundSnapLines(dragNodesRect)

Parameters
  dragNodesRect: Rect

Returns
SnapLine[]</code></pre><strong>Example call</strong><pre><code>transformHelper.calcAroundSnapLines(dragRect)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcAroundSpaceBlocks</code> · Method</summary><p>Measure nearby gaps to display spacing hints during movement.</p><pre><code>transformHelper.calcAroundSpaceBlocks(dragNodesRect)

Parameters
  dragNodesRect: IRect

Returns
AroundSpaceBlock</code></pre><strong>Example call</strong><pre><code>transformHelper.calcAroundSpaceBlocks(dragRect)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.calcViewportNodes</code> · Method</summary><p>Collect visible candidates before computing alignment and spacing.</p><pre><code>transformHelper.calcViewportNodes()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.calcViewportNodes()</code></pre></details><details class="api-symbol"><summary><code>transformHelper.getNodeRect</code> · Method</summary><p>Read the node bounds used for transformation calculations.</p><pre><code>transformHelper.getNodeRect(node)

Parameters
  node: TreeNode

Returns
Rect</code></pre><strong>Example call</strong><pre><code>transformHelper.getNodeRect(node)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.eachViewportNodes</code> · Method</summary><p>Visit candidates in the viewport for a custom alignment pass.</p><pre><code>transformHelper.eachViewportNodes(visitor)

Parameters
  visitor: (node: TreeNode, rect: Rect) =&gt; void

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.eachViewportNodes(node =&gt; console.log(node))</code></pre></details><details class="api-symbol"><summary><code>transformHelper.translate</code> · Method</summary><p>Apply movement through a handler that adapts offsets to component properties.</p><pre><code>transformHelper.translate(node, handler)

Parameters
  node: TreeNode
  handler: (translate: IPoint) =&gt; void

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.translate(node, applyTranslation)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.resize</code> · Method</summary><p>Pass resizing information to a handler that updates component dimensions.</p><pre><code>transformHelper.resize(node, handler)

Parameters
  node: TreeNode
  handler: (resize: IRect) =&gt; void

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.resize(node, applySize)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.findRulerSnapLine</code> · Method</summary><p>Look up a ruler guide by ID before editing it.</p><pre><code>transformHelper.findRulerSnapLine(id)

Parameters
  id: string

Returns
SnapLine</code></pre><strong>Example call</strong><pre><code>transformHelper.findRulerSnapLine(&#39;guide-1&#39;)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.addRulerSnapLine</code> · Method</summary><p>Add a persistent alignment candidate for later gestures.</p><pre><code>transformHelper.addRulerSnapLine(line)

Parameters
  line: ISnapLine

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.addRulerSnapLine(guide)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.removeRulerSnapLine</code> · Method</summary><p>Retire a guide by ID so later gestures ignore it.</p><pre><code>transformHelper.removeRulerSnapLine(id)

Parameters
  id: string

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.removeRulerSnapLine(&#39;guide-1&#39;)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.dragStart</code> · Method</summary><p>Capture starting geometry before processing pointer updates.</p><pre><code>transformHelper.dragStart(props)

Parameters
  props: ITransformHelperDragStartProps

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.dragStart(dragOptions)</code></pre></details><details class="api-symbol"><summary><code>transformHelper.dragMove</code> · Method</summary><p>Refresh the transform from the current cursor and starting geometry.</p><pre><code>transformHelper.dragMove()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.dragMove()</code></pre></details><details class="api-symbol"><summary><code>transformHelper.dragEnd</code> · Method</summary><p>Finish the gesture and release temporary drag state after the last update.</p><pre><code>transformHelper.dragEnd()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.dragEnd()</code></pre></details><details class="api-symbol"><summary><code>transformHelper.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>transformHelper.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>transformHelper.makeObservable()</code></pre></details><h3 id="class-treenode" tabindex="-1"><code>TreeNode</code> <a class="header-anchor" href="#class-treenode" aria-label="Permalink to &quot;\`TreeNode\` {#class-treenode}&quot;">​</a></h3><details class="api-symbol"><summary><code>TreeNode</code> · Class</summary><p><a href="#usage-1">Organize a design session</a></p><pre><code>TreeNode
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
get moveLayout(): &quot;vertical&quot; | &quot;horizontal&quot;;</code></pre></details><details class="api-symbol"><summary><code>new TreeNode</code> · Constructor</summary><p><a href="#usage-1">Organize a design session</a></p><pre><code>new TreeNode(node?, parent?)

Parameters
  node?: ITreeNode
  parent?: TreeNode

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>const root = new TreeNode({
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
})</code></pre></details><details class="api-symbol"><summary><code>treeNode.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>treeNode.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getElement</code> · Method</summary><p>Locate the rendered element in the active area. Wait for mounting before measuring it.</p><pre><code>treeNode.getElement(area?)

Parameters
  area?: &#39;viewport&#39; | &#39;outline&#39;

Returns
HTMLElement</code></pre><strong>Example call</strong><pre><code>treeNode.getElement()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getValidElement</code> · Method</summary><p>Resolve the usable DOM target when a layout node has no direct rendering.</p><pre><code>treeNode.getValidElement(area?)

Parameters
  area?: &#39;viewport&#39; | &#39;outline&#39;

Returns
Element</code></pre><strong>Example call</strong><pre><code>treeNode.getValidElement()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getElementRect</code> · Method</summary><p>Measure the rendered bounds for comparison with pointer coordinates.</p><pre><code>treeNode.getElementRect(area?)

Parameters
  area?: &#39;viewport&#39; | &#39;outline&#39;

Returns
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Example call</strong><pre><code>treeNode.getElementRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getValidElementRect</code> · Method</summary><p>Measure the rendered bounds for comparison with pointer coordinates.</p><pre><code>treeNode.getValidElementRect(area?)

Parameters
  area?: &#39;viewport&#39; | &#39;outline&#39;

Returns
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Example call</strong><pre><code>treeNode.getValidElementRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getElementOffsetRect</code> · Method</summary><p>Read local bounds for drawing an overlay relative to the canvas.</p><pre><code>treeNode.getElementOffsetRect(area?)

Parameters
  area?: &#39;viewport&#39; | &#39;outline&#39;

Returns
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Example call</strong><pre><code>treeNode.getElementOffsetRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getValidElementOffsetRect</code> · Method</summary><p>Read local bounds for drawing an overlay relative to the canvas.</p><pre><code>treeNode.getValidElementOffsetRect(area?)

Parameters
  area?: &#39;viewport&#39; | &#39;outline&#39;

Returns
import(&quot;@formivue-design/shared&quot;).Rect</code></pre><strong>Example call</strong><pre><code>treeNode.getValidElementOffsetRect()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getPrevious</code> · Method</summary><p>Read the preceding sibling. Guard against the first position.</p><pre><code>treeNode.getPrevious(step?)

Parameters
  step?: number

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>treeNode.getPrevious(1)</code></pre></details><details class="api-symbol"><summary><code>treeNode.getAfter</code> · Method</summary><p>Read the next sibling. Check the result at the end of the list.</p><pre><code>treeNode.getAfter(step?)

Parameters
  step?: number

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>city.getAfter()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getSibling</code> · Method</summary><p>Look up a sibling by its index within the same parent.</p><pre><code>treeNode.getSibling(index?)

Parameters
  index?: number

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>treeNode.getSibling(0)</code></pre></details><details class="api-symbol"><summary><code>treeNode.getParents</code> · Method</summary><p>Collect ancestors from the immediate parent up to the root.</p><pre><code>treeNode.getParents(node?)

Parameters
  node?: TreeNode

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>city.getParents()</code></pre></details><details class="api-symbol"><summary><code>treeNode.getParentByDepth</code> · Method</summary><p>Search upward for an ancestor at an absolute depth. Zero targets the root.</p><pre><code>treeNode.getParentByDepth(depth?)

Parameters
  depth?: number

Returns
any</code></pre><strong>Example call</strong><pre><code>treeNode.getParentByDepth(0)</code></pre></details><details class="api-symbol"><summary><code>treeNode.getMessage</code> · Method</summary><p>Resolve a translation token using the node’s designer locales.</p><pre><code>treeNode.getMessage(token)

Parameters
  token: string

Returns
any</code></pre><strong>Example call</strong><pre><code>treeNode.getMessage(&#39;title&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyAncestor</code> · Method</summary><p>Test a more distant ancestor. The immediate parent and the node itself are excluded.</p><pre><code>treeNode.isMyAncestor(node)

Parameters
  node: TreeNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.isMyAncestor(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyParent</code> · Method</summary><p>Check only the direct parent link before inserting a sibling.</p><pre><code>treeNode.isMyParent(node)

Parameters
  node: TreeNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.isMyParent(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyParents</code> · Method</summary><p>Check the whole ancestor chain including the direct parent but excluding self.</p><pre><code>treeNode.isMyParents(node)

Parameters
  node: TreeNode

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/core/src/__tests__/treenode.spec.ts#L38">Test excerpt</a></strong><pre><code>child.isMyParents(root)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyChild</code> · Method</summary><p>Check direct membership one level below this node.</p><pre><code>treeNode.isMyChild(node)

Parameters
  node: TreeNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>root.isMyChild(city)</code></pre></details><details class="api-symbol"><summary><code>treeNode.isMyChildren</code> · Method</summary><p>Test descendants at any depth, including immediate children.</p><pre><code>treeNode.isMyChildren(node)

Parameters
  node: TreeNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.isMyChildren(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.takeSnapshot</code> · Method</summary><p>Request a history entry for the current edit. Use snapshotNow on the operation for immediate capture.</p><pre><code>treeNode.takeSnapshot(type?)

Parameters
  type?: string

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.takeSnapshot(&#39;rename&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.triggerMutation</code> · Method</summary><p>Dispatch a mutation through the operation so listeners can participate in the edit.</p><pre><code>treeNode.triggerMutation&lt;T&gt;(event, callback?, defaults?)

Parameters
  event: any
  callback?: () =&gt; T
  defaults?: T

Returns
T</code></pre><strong>Example call</strong><pre><code>treeNode.triggerMutation(mutationEvent, applyEdit)</code></pre></details><details class="api-symbol"><summary><code>treeNode.find</code> · Method</summary><p>Return the first match, testing the current node before descendants.</p><pre><code>treeNode.find(finder)

Parameters
  finder: INodeFinder

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>treeNode.find(n =&gt; n.componentName === &#39;Input&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.findAll</code> · Method</summary><p>Collect matching models for a bulk update in this branch.</p><pre><code>treeNode.findAll(finder)

Parameters
  finder: INodeFinder

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.findAll(n =&gt; n.componentName === &#39;Input&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.distanceTo</code> · Method</summary><p>Compare relative proximity. Nodes in different trees have infinite distance.</p><pre><code>treeNode.distanceTo(node)

Parameters
  node: TreeNode

Returns
number</code></pre><strong>Example call</strong><pre><code>treeNode.distanceTo(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.crossSiblings</code> · Method</summary><p>Collect a sibling range. Different parents yield an empty array.</p><pre><code>treeNode.crossSiblings(node)

Parameters
  node: TreeNode

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.crossSiblings(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowSibling</code> · Method</summary><p>Check whether candidates may be inserted beside this node before showing the drop zone.</p><pre><code>treeNode.allowSibling(nodes)

Parameters
  nodes: TreeNode[]

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowSibling([inputNode])</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowDrop</code> · Method</summary><p>Check whether this node may enter the proposed parent before moving it.</p><pre><code>treeNode.allowDrop(parent)

Parameters
  parent: TreeNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowDrop(container)</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowAppend</code> · Method</summary><p>Check a group against container restrictions before appending children.</p><pre><code>treeNode.allowAppend(nodes)

Parameters
  nodes: TreeNode[]

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowAppend([inputNode])</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowClone</code> · Method</summary><p>Check whether the node permits duplication before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowClone()

Parameters
  None

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowClone()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowDrag</code> · Method</summary><p>Check whether the node permits dragging before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowDrag()

Parameters
  None

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowDrag()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowResize</code> · Method</summary><p>Check whether the node permits resizing before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowResize()

Parameters
  None

Returns
false | Array&lt;&#39;x&#39; | &#39;y&#39;&gt;</code></pre><strong>Example call</strong><pre><code>treeNode.allowResize()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowRotate</code> · Method</summary><p>Check whether the node permits rotation before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowRotate()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.allowRotate()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowRound</code> · Method</summary><p>Check whether the node permits corner rounding before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowRound()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.allowRound()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowScale</code> · Method</summary><p>Check whether the node permits scaling before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowScale()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.allowScale()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowTranslate</code> · Method</summary><p>Check whether the node permits translation before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowTranslate()

Parameters
  None

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowTranslate()</code></pre></details><details class="api-symbol"><summary><code>treeNode.allowDelete</code> · Method</summary><p>Check whether the node permits deletion before enabling the tool. The check leaves the tree intact.</p><pre><code>treeNode.allowDelete()

Parameters
  None

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.allowDelete()</code></pre></details><details class="api-symbol"><summary><code>treeNode.findById</code> · Method</summary><p>Resolve an identifier in the current tree before mutating a node.</p><p><a href="#usage-1">Organize a design session</a></p><pre><code>treeNode.findById(id)

Parameters
  id: string

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>const city = root.findById(&#39;destination&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.contains</code> · Method</summary><p>Test branch membership before moving a node to avoid circular nesting.</p><pre><code>treeNode.contains(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
boolean</code></pre><strong>Example call</strong><pre><code>treeNode.contains(candidate)</code></pre></details><details class="api-symbol"><summary><code>treeNode.eachTree</code> · Method</summary><p>Traverse the branch including its root for a complete inventory.</p><pre><code>treeNode.eachTree(callback?)

Parameters
  callback?: (node: TreeNode) =&gt; void | boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.eachTree(n =&gt; console.log(n.id))</code></pre></details><details class="api-symbol"><summary><code>treeNode.eachChildren</code> · Method</summary><p>Visit children starting below the current node.</p><pre><code>treeNode.eachChildren(callback?)

Parameters
  callback?: (node: TreeNode) =&gt; void | boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>root.eachChildren((child) =&gt; {
  console.log(child.props?.name)
})</code></pre></details><details class="api-symbol"><summary><code>treeNode.resetNodesParent</code> · Method</summary><p>Restore parent links after restructuring. Prefer insertion methods for ordinary edits.</p><pre><code>treeNode.resetNodesParent(nodes, parent)

Parameters
  nodes: TreeNode[]
  parent: TreeNode

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.resetNodesParent([inputNode], container)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setProps</code> · Method</summary><p>Update component properties on the model so the canvas reflects the edit.</p><p><a href="#usage-2">Edit and save</a></p><pre><code>treeNode.setProps(props?)

Parameters
  props?: any

Returns
void</code></pre><strong>Example call</strong><pre><code>city.setProps({ title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>treeNode.notifyFieldRename</code> · Method</summary><p>Supply the previous name so dependent bindings can react to a rename.</p><pre><code>treeNode.notifyFieldRename(previousName?)

Parameters
  previousName?: string

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.notifyFieldRename(&#39;oldCity&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setComponentName</code> · Method</summary><p>Change the component identifier. Check that the registry supplies the replacement.</p><pre><code>treeNode.setComponentName(componentName)

Parameters
  componentName: string

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.setComponentName(&#39;Input&#39;)</code></pre></details><details class="api-symbol"><summary><code>treeNode.prepend</code> · Method</summary><p>Insert before all existing children, shifting their indices.</p><pre><code>treeNode.prepend(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.prepend(inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.append</code> · Method</summary><p>Add a child after the last existing node. Check allowAppend before a user drop.</p><p><a href="#usage-2">Edit and save</a></p><pre><code>treeNode.append(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L122">Test excerpt</a></strong><pre><code>tree.append(root)</code></pre></details><details class="api-symbol"><summary><code>treeNode.wrap</code> · Method</summary><p>Place a wrapper around the current node to introduce a layout container.</p><pre><code>treeNode.wrap(wrapper)

Parameters
  wrapper: TreeNode

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>treeNode.wrap(panel)</code></pre></details><details class="api-symbol"><summary><code>treeNode.insertAfter</code> · Method</summary><p>Insert immediately after this node under its current parent.</p><p><a href="#usage-2">Edit and save</a></p><pre><code>treeNode.insertAfter(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.insertAfter(inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.insertBefore</code> · Method</summary><p>Insert immediately before this node under its current parent.</p><p><a href="#usage-2">Edit and save</a></p><pre><code>treeNode.insertBefore(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.insertBefore(inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.insertChildren</code> · Method</summary><p>Insert at the second child position while retaining the other children.</p><pre><code>treeNode.insertChildren(start, ...nodes)

Parameters
  start: number
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.insertChildren(1, inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setChildren</code> · Method</summary><p>Replace the child list in argument order. Include all nodes to retain.</p><pre><code>treeNode.setChildren(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.setChildren(titleNode, inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.setNodeChildren</code> · Method</summary><p>Replace the child list in argument order. Include all nodes to retain.</p><pre><code>treeNode.setNodeChildren(...nodes)

Parameters
  ...nodes: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>treeNode.setNodeChildren(titleNode, inputNode)</code></pre></details><details class="api-symbol"><summary><code>treeNode.remove</code> · Method</summary><p>Detach the node from its parent. Serialize first if it must be restored.</p><pre><code>treeNode.remove()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>treeNode.remove()</code></pre></details><details class="api-symbol"><summary><code>treeNode.clone</code> · Method</summary><p>Create a separate model for duplication before inserting the copy.</p><pre><code>treeNode.clone(parent?)

Parameters
  parent?: TreeNode

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>treeNode.clone()</code></pre></details><details class="api-symbol"><summary><code>treeNode.from</code> · Method</summary><p>Restore the serialized representation into the current model before resuming edits.</p><pre><code>treeNode.from(node?)

Parameters
  node?: ITreeNode

Returns
void</code></pre><strong>Example call</strong><pre><code>copy.from(saved)</code></pre></details><details class="api-symbol"><summary><code>treeNode.serialize</code> · Method</summary><p>Return a plain tree description that can be supplied to from() when reopening the canvas.</p><p><a href="#usage-2">Edit and save</a></p><pre><code>treeNode.serialize()

Parameters
  None

Returns
ITreeNode</code></pre><strong>Example call</strong><pre><code>const saved = root.serialize()</code></pre></details><details class="api-symbol"><summary><code>TreeNode.create</code> · Static method</summary><p>Construct a model from a node description with an optional parent.</p><pre><code>TreeNode.create(node, parent?)

Parameters
  node: ITreeNode
  parent?: TreeNode

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>TreeNode.create({ componentName: &#39;Input&#39; })</code></pre></details><details class="api-symbol"><summary><code>TreeNode.findById</code> · Static method</summary><p>Look up a registered node by identifier. Verify membership in the active tree.</p><pre><code>TreeNode.findById(id)

Parameters
  id: string

Returns
TreeNode</code></pre><strong>Example call</strong><pre><code>TreeNode.findById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.remove</code> · Static method</summary><p>Remove a group together so nested selections are handled in one operation.</p><pre><code>TreeNode.remove(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>TreeNode.remove(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.sort</code> · Static method</summary><p>Order selected nodes by tree position before a grouped insertion.</p><pre><code>TreeNode.sort(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>TreeNode.sort(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.clone</code> · Static method</summary><p>Duplicate selected models before inserting them at the destination.</p><pre><code>TreeNode.clone(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
void</code></pre><strong>Example call</strong><pre><code>TreeNode.clone(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterResizable</code> · Static method</summary><p>Keep only nodes that allow resizing. Use the returned group for the gesture.</p><pre><code>TreeNode.filterResizable(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterResizable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterRotatable</code> · Static method</summary><p>Keep only nodes that allow rotation. Use the returned group for the gesture.</p><pre><code>TreeNode.filterRotatable(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterRotatable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterScalable</code> · Static method</summary><p>Keep only nodes that allow scaling. Use the returned group for the gesture.</p><pre><code>TreeNode.filterScalable(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterScalable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterRoundable</code> · Static method</summary><p>Keep only nodes that allow corner rounding. Use the returned group for the gesture.</p><pre><code>TreeNode.filterRoundable(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterRoundable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterTranslatable</code> · Static method</summary><p>Keep only nodes that allow translation. Use the returned group for the gesture.</p><pre><code>TreeNode.filterTranslatable(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
TreeNode[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterTranslatable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterDraggable</code> · Static method</summary><p>Keep only nodes that allow dragging. Use the returned group for the gesture.</p><pre><code>TreeNode.filterDraggable(nodes?)

Parameters
  nodes?: TreeNode[]

Returns
any[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterDraggable(selectedNodes)</code></pre></details><details class="api-symbol"><summary><code>TreeNode.filterDroppable</code> · Static method</summary><p>Retain only nodes eligible for the proposed destination.</p><pre><code>TreeNode.filterDroppable(nodes, parent)

Parameters
  nodes: TreeNode[]
  parent: TreeNode

Returns
any[]</code></pre><strong>Example call</strong><pre><code>TreeNode.filterDroppable(selectedNodes, container)</code></pre></details><h3 id="class-unselectnodeevent" tabindex="-1"><code>UnSelectNodeEvent</code> <a class="header-anchor" href="#class-unselectnodeevent" aria-label="Permalink to &quot;\`UnSelectNodeEvent\` {#class-unselectnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>UnSelectNodeEvent</code> · Class</summary><pre><code>UnSelectNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new UnSelectNodeEvent</code> · Constructor</summary><pre><code>new UnSelectNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
UnSelectNodeEvent</code></pre></details><h3 id="class-updatechildrenevent" tabindex="-1"><code>UpdateChildrenEvent</code> <a class="header-anchor" href="#class-updatechildrenevent" aria-label="Permalink to &quot;\`UpdateChildrenEvent\` {#class-updatechildrenevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>UpdateChildrenEvent</code> · Class</summary><pre><code>UpdateChildrenEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new UpdateChildrenEvent</code> · Constructor</summary><pre><code>new UpdateChildrenEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
UpdateChildrenEvent</code></pre></details><h3 id="class-updatenodepropsevent" tabindex="-1"><code>UpdateNodePropsEvent</code> <a class="header-anchor" href="#class-updatenodepropsevent" aria-label="Permalink to &quot;\`UpdateNodePropsEvent\` {#class-updatenodepropsevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>UpdateNodePropsEvent</code> · Class</summary><pre><code>UpdateNodePropsEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new UpdateNodePropsEvent</code> · Constructor</summary><pre><code>new UpdateNodePropsEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
UpdateNodePropsEvent</code></pre></details><h3 id="class-viewport" tabindex="-1"><code>Viewport</code> <a class="header-anchor" href="#class-viewport" aria-label="Permalink to &quot;\`Viewport\` {#class-viewport}&quot;">​</a></h3><details class="api-symbol"><summary><code>Viewport</code> · Class</summary><p>Viewport model</p><pre><code>Viewport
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
get dragScrollYDelta(): number;</code></pre></details><details class="api-symbol"><summary><code>new Viewport</code> · Constructor</summary><pre><code>new Viewport(props)

Parameters
  props: IViewportProps

Returns
Viewport</code></pre></details><details class="api-symbol"><summary><code>viewport.cacheElements</code> · Method</summary><p>Index rendered elements for repeated lookups during a gesture.</p><pre><code>viewport.cacheElements()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.cacheElements()</code></pre></details><details class="api-symbol"><summary><code>viewport.clearCache</code> · Method</summary><p>Invalidate cached elements after the canvas DOM changes.</p><pre><code>viewport.clearCache()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.clearCache()</code></pre></details><details class="api-symbol"><summary><code>viewport.getCurrentData</code> · Method</summary><p>Read current viewport measurements for comparison with the initial drag snapshot.</p><pre><code>viewport.getCurrentData()

Parameters
  None

Returns
IViewportData</code></pre><strong>Example call</strong><pre><code>viewport.getCurrentData()</code></pre></details><details class="api-symbol"><summary><code>viewport.takeDragStartSnapshot</code> · Method</summary><p>Remember viewport geometry before scrolling or moving the pointer.</p><pre><code>viewport.takeDragStartSnapshot()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.takeDragStartSnapshot()</code></pre></details><details class="api-symbol"><summary><code>viewport.digestViewport</code> · Method</summary><p>Recalculate viewport measurements after a layout change.</p><pre><code>viewport.digestViewport()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.digestViewport()</code></pre></details><details class="api-symbol"><summary><code>viewport.elementFromPoint</code> · Method</summary><p>Resolve the element under a pointer before looking up its node.</p><pre><code>viewport.elementFromPoint(point)

Parameters
  point: IPoint

Returns
Element</code></pre><strong>Example call</strong><pre><code>viewport.elementFromPoint(point)</code></pre></details><details class="api-symbol"><summary><code>viewport.matchViewport</code> · Method</summary><p>Check which viewport owns the event target in a multi-canvas editor.</p><pre><code>viewport.matchViewport(target)

Parameters
  target: HTMLElement | Element | Window | Document | EventTarget

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.matchViewport(event.target)</code></pre></details><details class="api-symbol"><summary><code>viewport.attachEvents</code> · Method</summary><p>Enable listeners once the viewport has a host element.</p><pre><code>viewport.attachEvents()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.attachEvents()</code></pre></details><details class="api-symbol"><summary><code>viewport.detachEvents</code> · Method</summary><p>Remove viewport listeners before switching canvas hosts.</p><pre><code>viewport.detachEvents()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.detachEvents()</code></pre></details><details class="api-symbol"><summary><code>viewport.onMount</code> · Method</summary><p>Bind the viewport to the mounted container and its own window.</p><pre><code>viewport.onMount(element, contentWindow)

Parameters
  element: HTMLElement
  contentWindow: Window

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.onMount(container, window)</code></pre></details><details class="api-symbol"><summary><code>viewport.onUnmount</code> · Method</summary><p>Release viewport bindings before discarding the container.</p><pre><code>viewport.onUnmount()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>viewport.isPointInViewport</code> · Method</summary><p>Check pointer bounds before hit testing. Adjust sensitivity near edges if needed.</p><pre><code>viewport.isPointInViewport(point, sensitive?)

Parameters
  point: IPoint
  sensitive?: boolean

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.isPointInViewport(point)</code></pre></details><details class="api-symbol"><summary><code>viewport.isRectInViewport</code> · Method</summary><p>Test screen bounds against the viewport before displaying handles.</p><pre><code>viewport.isRectInViewport(rect)

Parameters
  rect: IRect

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.isRectInViewport(rect)</code></pre></details><details class="api-symbol"><summary><code>viewport.isPointInViewportArea</code> · Method</summary><p>Check pointer bounds before hit testing. Adjust sensitivity near edges if needed.</p><pre><code>viewport.isPointInViewportArea(point, sensitive?)

Parameters
  point: IPoint
  sensitive?: boolean

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.isPointInViewportArea(point)</code></pre></details><details class="api-symbol"><summary><code>viewport.isOffsetPointInViewport</code> · Method</summary><p>Test a canvas-relative point after converting pointer coordinates.</p><pre><code>viewport.isOffsetPointInViewport(point, sensitive?)

Parameters
  point: IPoint
  sensitive?: boolean

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.isOffsetPointInViewport(localPoint)</code></pre></details><details class="api-symbol"><summary><code>viewport.isOffsetRectInViewport</code> · Method</summary><p>Test local bounds without applying the viewport offset twice.</p><pre><code>viewport.isOffsetRectInViewport(rect)

Parameters
  rect: IRect

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.isOffsetRectInViewport(localRect)</code></pre></details><details class="api-symbol"><summary><code>viewport.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>viewport.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>viewport.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>viewport.findElementById</code> · Method</summary><p>Find a rendered element by designer node ID after mounting.</p><pre><code>viewport.findElementById(id)

Parameters
  id: string

Returns
HTMLElement</code></pre><strong>Example call</strong><pre><code>viewport.findElementById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.findElementsById</code> · Method</summary><p>Collect all DOM occurrences when a node renders repeatedly.</p><pre><code>viewport.findElementsById(id)

Parameters
  id: string

Returns
HTMLElement[]</code></pre><strong>Example call</strong><pre><code>viewport.findElementsById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.containsElement</code> · Method</summary><p>Verify DOM membership before measuring an element from another window.</p><pre><code>viewport.containsElement(element)

Parameters
  element: HTMLElement | Element | EventTarget

Returns
boolean</code></pre><strong>Example call</strong><pre><code>viewport.containsElement(element)</code></pre></details><details class="api-symbol"><summary><code>viewport.getOffsetPoint</code> · Method</summary><p>Convert a top-level pointer position into local canvas coordinates.</p><pre><code>viewport.getOffsetPoint(topPoint)

Parameters
  topPoint: IPoint

Returns
{
    x: number;
    y: number;
  }</code></pre><strong>Example call</strong><pre><code>viewport.getOffsetPoint(pointerPosition)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementRect</code> · Method</summary><p>Measure the DOM element in screen coordinates for hit testing.</p><pre><code>viewport.getElementRect(element)

Parameters
  element: HTMLElement | Element

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getElementRect(element)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementRectById</code> · Method</summary><p>Locate and measure a rendered node by ID in screen coordinates.</p><pre><code>viewport.getElementRectById(id)

Parameters
  id: string

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getElementRectById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementOffsetRect</code> · Method</summary><p>Measure the DOM element relative to the canvas for overlay placement.</p><pre><code>viewport.getElementOffsetRect(element)

Parameters
  element: HTMLElement | Element

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getElementOffsetRect(element)</code></pre></details><details class="api-symbol"><summary><code>viewport.getElementOffsetRectById</code> · Method</summary><p>Read bounds by node ID in local canvas coordinates.</p><pre><code>viewport.getElementOffsetRectById(id)

Parameters
  id: string

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getElementOffsetRectById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeElement</code> · Method</summary><p>Resolve a usable rendered element before computing node geometry.</p><pre><code>viewport.getValidNodeElement(node)

Parameters
  node: TreeNode

Returns
Element</code></pre><strong>Example call</strong><pre><code>viewport.getValidNodeElement(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getChildrenRect</code> · Method</summary><p>Measure the area covered by rendered children for a container overlay.</p><pre><code>viewport.getChildrenRect(node)

Parameters
  node: TreeNode

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getChildrenRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getChildrenOffsetRect</code> · Method</summary><p>Compute combined child bounds relative to the canvas.</p><pre><code>viewport.getChildrenOffsetRect(node)

Parameters
  node: TreeNode

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getChildrenOffsetRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeRect</code> · Method</summary><p>Resolve usable screen bounds before positioning selection handles.</p><pre><code>viewport.getValidNodeRect(node)

Parameters
  node: TreeNode

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getValidNodeRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeOffsetRect</code> · Method</summary><p>Resolve usable local bounds for an overlay inside the viewport.</p><pre><code>viewport.getValidNodeOffsetRect(node)

Parameters
  node: TreeNode

Returns
Rect</code></pre><strong>Example call</strong><pre><code>viewport.getValidNodeOffsetRect(node)</code></pre></details><details class="api-symbol"><summary><code>viewport.getValidNodeLayout</code> · Method</summary><p>Determine the rendered layout before choosing the insertion axis.</p><pre><code>viewport.getValidNodeLayout(node)

Parameters
  node: TreeNode

Returns
&quot;vertical&quot; | &quot;horizontal&quot;</code></pre><strong>Example call</strong><pre><code>viewport.getValidNodeLayout(node)</code></pre></details><h3 id="class-viewportresizeevent" tabindex="-1"><code>ViewportResizeEvent</code> <a class="header-anchor" href="#class-viewportresizeevent" aria-label="Permalink to &quot;\`ViewportResizeEvent\` {#class-viewportresizeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>ViewportResizeEvent</code> · Class</summary><pre><code>ViewportResizeEvent extends AbstractViewportEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new ViewportResizeEvent</code> · Constructor</summary><pre><code>new ViewportResizeEvent(data)

Parameters
  data: IViewportEventData

Returns
ViewportResizeEvent</code></pre></details><h3 id="class-viewportscrollevent" tabindex="-1"><code>ViewportScrollEvent</code> <a class="header-anchor" href="#class-viewportscrollevent" aria-label="Permalink to &quot;\`ViewportScrollEvent\` {#class-viewportscrollevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>ViewportScrollEvent</code> · Class</summary><pre><code>ViewportScrollEvent extends AbstractViewportEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new ViewportScrollEvent</code> · Constructor</summary><pre><code>new ViewportScrollEvent(data)

Parameters
  data: IViewportEventData

Returns
ViewportScrollEvent</code></pre></details><h3 id="class-workbench" tabindex="-1"><code>Workbench</code> <a class="header-anchor" href="#class-workbench" aria-label="Permalink to &quot;\`Workbench\` {#class-workbench}&quot;">​</a></h3><details class="api-symbol"><summary><code>Workbench</code> · Class</summary><pre><code>Workbench
workspaces: Workspace[];
currentWorkspace: Workspace;
activeWorkspace: Workspace;
engine: Engine;
type: WorkbenchTypes;</code></pre></details><details class="api-symbol"><summary><code>new Workbench</code> · Constructor</summary><pre><code>new Workbench(engine)

Parameters
  engine: Engine

Returns
Workbench</code></pre></details><details class="api-symbol"><summary><code>workbench.makeObservable</code> · Method</summary><p>Install reactive tracking during construction. Reuse the initialized instance across renders.</p><pre><code>workbench.makeObservable()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>workbench.makeObservable()</code></pre></details><details class="api-symbol"><summary><code>workbench.getEventContext</code> · Method</summary><p>Collect the editor context to dispatch an event to the correct workspace.</p><pre><code>workbench.getEventContext()

Parameters
  None

Returns
IEngineContext</code></pre><strong>Example call</strong><pre><code>workbench.getEventContext()</code></pre></details><details class="api-symbol"><summary><code>workbench.switchWorkspace</code> · Method</summary><p>Activate an existing workspace by identifier before editing its tree.</p><pre><code>workbench.switchWorkspace(id)

Parameters
  id: string

Returns
Workspace</code></pre><strong>Example call</strong><pre><code>workbench.switchWorkspace(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.setActiveWorkspace</code> · Method</summary><p>Use an existing workspace instance as the current editing target.</p><pre><code>workbench.setActiveWorkspace(workspace)

Parameters
  workspace: Workspace

Returns
Workspace</code></pre><strong>Example call</strong><pre><code>workbench.setActiveWorkspace(workspace)</code></pre></details><details class="api-symbol"><summary><code>workbench.setWorkbenchType</code> · Method</summary><p>Switch the workbench presentation mode without rebuilding the project.</p><pre><code>workbench.setWorkbenchType(type)

Parameters
  type: WorkbenchTypes

Returns
void</code></pre><strong>Example call</strong><pre><code>workbench.setWorkbenchType(mode)</code></pre></details><details class="api-symbol"><summary><code>workbench.addWorkspace</code> · Method</summary><p>Create a workspace with a stable ID for subsequent navigation.</p><pre><code>workbench.addWorkspace(props)

Parameters
  props: IWorkspaceProps

Returns
Workspace</code></pre><strong>Example call</strong><pre><code>workbench.addWorkspace({ id: &#39;billing&#39; })</code></pre></details><details class="api-symbol"><summary><code>workbench.removeWorkspace</code> · Method</summary><p>Remove a workspace by ID. Export pending edits first.</p><pre><code>workbench.removeWorkspace(id)

Parameters
  id: string

Returns
void</code></pre><strong>Example call</strong><pre><code>workbench.removeWorkspace(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.ensureWorkspace</code> · Method</summary><p>Obtain a workspace, creating one when needed during initialization.</p><pre><code>workbench.ensureWorkspace(props?)

Parameters
  props?: IWorkspaceProps

Returns
Workspace</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L115">Test excerpt</a></strong><pre><code>engine.workbench.ensureWorkspace()</code></pre></details><details class="api-symbol"><summary><code>workbench.findWorkspaceById</code> · Method</summary><p>Look up a workspace without activating it.</p><pre><code>workbench.findWorkspaceById(id)

Parameters
  id: string

Returns
Workspace</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue/src/__tests__/hooks.spec.ts#L180">Test excerpt</a></strong><pre><code>const ws = engine.workbench.findWorkspaceById(&#39;index&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.findWorkspaceIndexById</code> · Method</summary><p>Resolve the position of a workspace for tab navigation.</p><pre><code>workbench.findWorkspaceIndexById(id)

Parameters
  id: string

Returns
number</code></pre><strong>Example call</strong><pre><code>workbench.findWorkspaceIndexById(&#39;billing&#39;)</code></pre></details><details class="api-symbol"><summary><code>workbench.mapWorkspace</code> · Method</summary><p>Collect a result per workspace to build a tab list.</p><pre><code>workbench.mapWorkspace&lt;T&gt;(callbackFn)

Parameters
  callbackFn: (value: Workspace, index: number) =&gt; T

Returns
T[]</code></pre><strong>Example call</strong><pre><code>workbench.mapWorkspace(w =&gt; w.id)</code></pre></details><details class="api-symbol"><summary><code>workbench.eachWorkspace</code> · Method</summary><p>Visit each workspace for a side effect without building a result array.</p><pre><code>workbench.eachWorkspace&lt;T&gt;(callbackFn)

Parameters
  callbackFn: (value: Workspace, index: number) =&gt; T

Returns
void</code></pre><strong>Example call</strong><pre><code>workbench.eachWorkspace(w =&gt; console.log(w.id))</code></pre></details><h3 id="class-workspace" tabindex="-1"><code>Workspace</code> <a class="header-anchor" href="#class-workspace" aria-label="Permalink to &quot;\`Workspace\` {#class-workspace}&quot;">​</a></h3><details class="api-symbol"><summary><code>Workspace</code> · Class</summary><pre><code>Workspace
id: string;
title: string;
description: string;
engine: Engine;
viewport: Viewport;
outline: Viewport;
operation: Operation;
history: History&lt;Workspace&gt;;
props: IWorkspaceProps;</code></pre></details><details class="api-symbol"><summary><code>new Workspace</code> · Constructor</summary><pre><code>new Workspace(engine, props)

Parameters
  engine: Engine
  props: IWorkspaceProps

Returns
Workspace</code></pre></details><details class="api-symbol"><summary><code>workspace.getEventContext</code> · Method</summary><p>Collect the editor context to dispatch an event to the correct workspace.</p><pre><code>workspace.getEventContext()

Parameters
  None

Returns
IEngineContext</code></pre><strong>Example call</strong><pre><code>workspace.getEventContext()</code></pre></details><details class="api-symbol"><summary><code>workspace.attachEvents</code> · Method</summary><p>Connect the event drivers to the host and its window after mounting.</p><pre><code>workspace.attachEvents(container, contentWindow)

Parameters
  container: EventContainer
  contentWindow: Window

Returns
void</code></pre><strong>Example call</strong><pre><code>workspace.attachEvents(container, window)</code></pre></details><details class="api-symbol"><summary><code>workspace.detachEvents</code> · Method</summary><p>Release the drivers attached to this container before replacing its DOM.</p><pre><code>workspace.detachEvents(container)

Parameters
  container: EventContainer

Returns
void</code></pre><strong>Example call</strong><pre><code>workspace.detachEvents(container)</code></pre></details><details class="api-symbol"><summary><code>workspace.dispatch</code> · Method</summary><p>Forward a constructed editor event to subscribers through the current event context.</p><pre><code>workspace.dispatch(event)

Parameters
  event: ICustomEvent

Returns
boolean</code></pre><strong>Example call</strong><pre><code>workspace.dispatch(clickEvent)</code></pre></details><details class="api-symbol"><summary><code>workspace.serialize</code> · Method</summary><p>Extract a portable description for restoration with from. Save it before replacing the model.</p><pre><code>workspace.serialize()

Parameters
  None

Returns
IWorkspace</code></pre><strong>Example call</strong><pre><code>workspace.serialize()</code></pre></details><details class="api-symbol"><summary><code>workspace.from</code> · Method</summary><p>Restore the serialized representation into the current model before resuming edits.</p><pre><code>workspace.from(workspace?)

Parameters
  workspace?: IWorkspace

Returns
void</code></pre><strong>Example call</strong><pre><code>workspace.from(savedState)</code></pre></details><h3 id="class-wrapnodeevent" tabindex="-1"><code>WrapNodeEvent</code> <a class="header-anchor" href="#class-wrapnodeevent" aria-label="Permalink to &quot;\`WrapNodeEvent\` {#class-wrapnodeevent}&quot;">​</a></h3><details class="api-symbol"><summary><code>WrapNodeEvent</code> · Class</summary><pre><code>WrapNodeEvent extends AbstractMutationNodeEvent implements ICustomEvent
type: string;</code></pre></details><details class="api-symbol"><summary><code>new WrapNodeEvent</code> · Constructor</summary><pre><code>new WrapNodeEvent(data)

Parameters
  data: IMutationNodeEventData

Returns
WrapNodeEvent</code></pre></details>`,408)])])}const h=t(n,[["render",a]]);export{u as __pageData,h as default};
