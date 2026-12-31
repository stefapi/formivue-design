import{_ as s,o as i,c as a,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/action-builder","description":"","frontmatter":{},"headers":[],"params":{"pkg":"action-builder"},"relativePath":"guide/api/action-builder.md","filePath":"guide/api/[pkg].md"}'),t={name:"guide/api/action-builder.md"};function o(r,e,l,d,c,p){return i(),a("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-design-action-builder" tabindex="-1">@formivue-design/action-builder <a class="header-anchor" href="#formivue-design-action-builder" aria-label="Permalink to &quot;@formivue-design/action-builder&quot;">​</a></h1><p>Edit nested button sequences with <code>ActionBuilder</code>.</p><h2 id="usage-1" tabindex="-1">Edit a button sequence <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Edit a button sequence {#usage-1}&quot;">​</a></h2><p><code>ActionBuilder</code> takes the event document in <code>document</code> and available targets in <code>fields</code>. A form-wide validation command can work with an empty list. A command that writes to <code>city</code> needs the host to expose that path. If a target is missing, check the catalog derived from the active canvas.</p><p><code>createActionSession</code> lets you manipulate the structure independently of the panel. Refresh the session after field changes to detect stale references. Preserve the IDs of steps whose results feed later steps. Reordering can put a read before its producer.</p><h2 id="usage-2" tabindex="-1">Save a shared library <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Save a shared library {#usage-2}&quot;">​</a></h2><p><code>GlobalActionManager</code> groups reusable actions. When <code>apply</code> supplies both a document and a library, save them together so every call resolves on reopening. Keep previous versions on <code>cancel</code>. The <code>@formivue/actions</code> engine subsequently runs the sequence with host-registered services.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Open the editor with a reset command. An empty field list is sufficient for a form-wide operation. <code>apply</code> supplies the edited action document and optionally a shared library. Handle <code>cancel</code> to close the editor without saving.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ActionBuilder } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/action-builder&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ActionDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/actions&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> document</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ActionDocument</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  events: { click: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;clear&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;form.reset&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ResetEditor</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(ActionBuilder, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    document,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    fields: [],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    locale: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    onApply</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">next</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ActionDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(next.events),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span></code></pre></div><p><a href="./actions.html"><code>@formivue/actions</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-action-builder-1" tabindex="-1"><code>@formivue-design/action-builder</code> <a class="header-anchor" href="#formivue-design-action-builder-1" aria-label="Permalink to &quot;\`@formivue-design/action-builder\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ActionBuilder</code> · Vue component</summary><p><a href="#usage-1">Edit a button sequence</a></p><pre><code>props {
  inline?: boolean
  usages?: readonly GlobalActionUsage[]
  createGlobal?: boolean
  initialEdit?: StepEdit
  initialAction?: Kind
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  document: ActionDocument
  fields: simpleActions.Target[]
  locale?: string
  conflict?: boolean
  globals?: readonly GlobalAction[]
  shared?: boolean
  excludesCallers?: boolean
  host?: readonly HostActionChoice[]
  workflow?: readonly simpleActions.ApprovalChoice[] | null
  pages?: readonly simpleActions.RuleChoice[]
  rules?: readonly simpleActions.RuleChoice[]
  connectors?: readonly simpleActions.ConnectorChoice[]
  sources?: readonly VariableSource[]
}
Events {
  apply: (doc: ActionDocument, library?: ActionLibrary) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>createActionSession</code> · Function</summary><p><a href="#usage-1">Edit a button sequence</a></p><pre><code>createActionSession(input, context)

Parameters
  input: ActionDocument
  context: Context

Returns
{
  readonly root: import(&quot;@formivue-design/structure-editor&quot;).StructureNode&lt;unknown&gt;;
  readonly draft: StructureDraft&lt;Value&gt;;
  readonly valid: boolean;
  readonly document: ActionDocument;
  dispatch: (command: Command) =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  };
  add: (parentId: string, kind: Kind, globalId?: string) =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  };
  refresh: () =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/action-builder/src/__tests__/actions.spec.ts#L40">Test excerpt</a></strong><pre><code>const s = createActionSession(nested, context)</code></pre></details><details class="api-symbol"><summary><code>actionSession.dispatch</code> · Method</summary><p>Apply an editor command to the active draft. Check diagnostics before publishing.</p><pre><code>actionSession.dispatch(command)

Parameters
  command: Command

Returns
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  }</code></pre><strong>Example call</strong><pre><code>actionSession.dispatch(editCommand)</code></pre></details><details class="api-symbol"><summary><code>actionSession.add</code> · Method</summary><p>Insert a step under its parent. Supply a global ID when referencing a shared action.</p><pre><code>actionSession.add(parentId, kind, globalId?)

Parameters
  parentId: string
  kind: Kind
  globalId?: string

Returns
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  }</code></pre><strong>Example call</strong><pre><code>actionSession.add(parentId, actionKind)</code></pre></details><details class="api-symbol"><summary><code>actionSession.refresh</code> · Method</summary><p>Synchronize the editor with its source after an external change.</p><pre><code>actionSession.refresh()

Parameters
  None

Returns
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong>Example call</strong><pre><code>actionSession.refresh()</code></pre></details><details class="api-symbol"><summary><code>GlobalActionManager</code> · Vue component</summary><p><a href="#usage-2">Save a shared library</a></p><pre><code>props {
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  focusId?: string
  conflict?: boolean
  library: ActionLibrary
  context: Context
  usages: readonly GlobalActionUsage[]
}
Events {
  editing: (value: boolean) =&gt; boolean;
  apply: (library: ActionLibrary) =&gt; boolean;
  navigate: (id: string) =&gt; boolean;
}</code></pre></details><h2 id="formivue-design-action-builder-styles-css" tabindex="-1"><code>@formivue-design/action-builder/styles.css</code> <a class="header-anchor" href="#formivue-design-action-builder-styles-css" aria-label="Permalink to &quot;\`@formivue-design/action-builder/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/action-builder/styles.css&quot;</code></p>`,21)])])}const k=s(t,[["render",o]]);export{u as __pageData,k as default};
