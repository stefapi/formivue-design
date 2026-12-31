import{_ as t,o as r,c as s,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/structure-editor","description":"","frontmatter":{},"headers":[],"params":{"pkg":"structure-editor"},"relativePath":"guide/api/structure-editor.md","filePath":"guide/api/[pkg].md"}'),o={name:"guide/api/structure-editor.md"};function n(i,e,d,c,u,l){return r(),s("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-structure-editor" tabindex="-1">@formivue-design/structure-editor <a class="header-anchor" href="#formivue-design-structure-editor" aria-label="Permalink to &quot;@formivue-design/structure-editor&quot;">​</a></h1><p>Connect a document adapter to the <a href="./../structure-editor.html">tree editor</a>.</p><h2 id="usage-1" tabindex="-1">Apply a command while preserving the last valid document <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Apply a command while preserving the last valid document {#usage-1}&quot;">​</a></h2><p><code>createStructureSession</code> delegates allowed operations, tree reading and validation to the adapter. The panel reads <code>root</code> to display the tree and <code>draft</code> to continue editing. Accessors return copies. Mutating a copy directly does not update the session.</p><p><code>structureSession.dispatch</code> targets an identifier. With <code>valid</code>, the document can be saved. With <code>draft</code>, show issues and keep the last valid <code>document</code>. With <code>rejected</code>, the operation is not applied. Use <code>hasCapability</code> to disable a forbidden command on the selected node in advance.</p><h2 id="usage-2" tabindex="-1">Synchronize another view <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Synchronize another view {#usage-2}&quot;">​</a></h2><p><code>structureSession.refresh</code> rechecks the current draft when available fields change. <code>structureSession.replace</code> installs a new document supplied by another editor. <code>structureSession.discard</code> restores the last valid draft. When switching from text, parse with <code>parseStructureJson</code> and validate the domain format before replacing the tree.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Parse a JSON string and validate its structure as a rule document before handing it to the engine. <code>maxDepth</code> limits nesting. The parser returns <code>unknown</code>, so validate the result against the expected domain format.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { parseStructureJson } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/structure-editor&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { validateRuleDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> doc</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseStructureJson</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;{&quot;version&quot;:&quot;1.0&quot;,&quot;rules&quot;:[]}&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { maxDepth: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">12</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validateRuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(doc)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(doc.rules.</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">length</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./rules.html"><code>@formivue/rules</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-structure-editor-1" tabindex="-1"><code>@formivue-design/structure-editor</code> <a class="header-anchor" href="#formivue-design-structure-editor-1" aria-label="Permalink to &quot;\`@formivue-design/structure-editor\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createStructureSession</code> · Function</summary><p><a href="#usage-1">Apply a command while preserving the last valid document</a></p><pre><code>createStructureSession&lt;D, V, C, T&gt;(adapter, initial, context, options?)

Parameters
  adapter: StructureSessionAdapter&lt;D, V, C, T&gt;
  initial: D
  context: C
  options?: {
  readOnly?: boolean;
}

Returns
{
  readonly root: StructureNode&lt;T&gt;;
  readonly draft: StructureDraft&lt;V&gt;;
  readonly document: D;
  readonly valid: boolean;
  dispatch: (input: StructureCommand&lt;V&gt;) =&gt; Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
  replace(next: D): void;
  refresh(): Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
  discard(): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-schema-editor/src/__tests__/structure.spec.ts#L87">Test excerpt</a></strong><pre><code>const s = createStructureSession(dataSchemaSessionAdapter, original, {})</code></pre></details><details class="api-symbol"><summary><code>structureSession.dispatch</code> · Method</summary><p>Apply an editor command to the active draft. Check diagnostics before publishing.</p><p><a href="#usage-1">Apply a command while preserving the last valid document</a></p><pre><code>structureSession.dispatch(input)

Parameters
  input: StructureCommand&lt;V&gt;

Returns
Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/connector-builder/src/__tests__/structure.spec.ts#L165">Test excerpt</a></strong><pre><code>s.dispatch({ type: &#39;edit&#39;, id: row.id, value: literal })</code></pre></details><details class="api-symbol"><summary><code>structureSession.replace</code> · Method</summary><p>Replace the entire edited structure in one operation after parsing the source.</p><p><a href="#usage-2">Synchronize another view</a></p><pre><code>structureSession.replace(next)

Parameters
  next: D

Returns
void</code></pre><strong>Example call</strong><pre><code>structureSession.replace(editedDocument)</code></pre></details><details class="api-symbol"><summary><code>structureSession.refresh</code> · Method</summary><p>Synchronize the editor with its source after an external change.</p><p><a href="#usage-2">Synchronize another view</a></p><pre><code>structureSession.refresh()

Parameters
  None

Returns
Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L134">Test excerpt</a></strong><pre><code>s.refresh()</code></pre></details><details class="api-symbol"><summary><code>structureSession.discard</code> · Method</summary><p>Abandon pending edits and return to the source state.</p><p><a href="#usage-2">Synchronize another view</a></p><pre><code>structureSession.discard()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L283">Test excerpt</a></strong><pre><code>s.discard()</code></pre></details><details class="api-symbol"><summary><code>createStructureSource</code> · Function</summary><pre><code>createStructureSource&lt;T&gt;(print?)

Parameters
  print?: (document: T) =&gt; string

Returns
{
  readonly last: string;
  write(document: T): string;
  read(source: string, parse: (text: string) =&gt; T): {
    ok: true;
    value: T;
    error: any;
  } | {
    ok: false;
    value: any;
    error: any;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/structure-editor/src/__tests__/source.spec.ts#L7">Test excerpt</a></strong><pre><code>const state = createStructureSource&lt;unknown&gt;()</code></pre></details><details class="api-symbol"><summary><code>structureSource.write</code> · Method</summary><p>Serialize the edited structure for display in the source editor.</p><pre><code>structureSource.write(document)

Parameters
  document: T

Returns
string</code></pre><strong>Example call</strong><pre><code>structureSource.write(editedDocument)</code></pre></details><details class="api-symbol"><summary><code>structureSource.read</code> · Method</summary><p>Parse source text through the supplied reader before replacing the draft.</p><pre><code>structureSource.read(source, parse)

Parameters
  source: string
  parse: (text: string) =&gt; T

Returns
{
    ok: true;
    value: T;
    error: any;
  } | {
    ok: false;
    value: any;
    error: any;
  }</code></pre><strong>Example call</strong><pre><code>structureSource.read(source, JSON.parse)</code></pre></details><details class="api-symbol"><summary><code>createVariableCatalog</code> · Function</summary><pre><code>createVariableCatalog&lt;T extends VariableSource&gt;(sources)

Parameters
  sources: readonly T[]

Returns
{
  resolve: (ref?: VariableReference) =&gt; {
    readonly status: &quot;unset&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;ambiguous&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;missing&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;available&quot;;
    readonly source: T;
  };
  typeOf(ref: VariableReference): &quot;number&quot; | &quot;string&quot; | &quot;boolean&quot; | &quot;null&quot; | &quot;unknown&quot; | undefined;
  search(query: string): T[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/structure-editor/src/__tests__/variables.spec.ts#L27">Test excerpt</a></strong><pre><code>const catalog = createVariableCatalog(sources)</code></pre></details><details class="api-symbol"><summary><code>variableCatalog.resolve</code> · Method</summary><p>Look up a variable descriptor by its stored reference.</p><pre><code>variableCatalog.resolve(ref?)

Parameters
  ref?: VariableReference

Returns
{
    readonly status: &quot;unset&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;ambiguous&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;missing&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;available&quot;;
    readonly source: T;
  }</code></pre><strong>Example call</strong><pre><code>variableCatalog.resolve(reference)</code></pre></details><details class="api-symbol"><summary><code>variableCatalog.typeOf</code> · Method</summary><p>Read the referenced variable’s type before proposing compatible operators.</p><pre><code>variableCatalog.typeOf(ref)

Parameters
  ref: VariableReference

Returns
&quot;number&quot; | &quot;string&quot; | &quot;boolean&quot; | &quot;null&quot; | &quot;unknown&quot; | undefined</code></pre><strong>Example call</strong><pre><code>variableCatalog.typeOf(reference)</code></pre></details><details class="api-symbol"><summary><code>variableCatalog.search</code> · Method</summary><p>Filter variable suggestions using text entered in the picker.</p><pre><code>variableCatalog.search(query)

Parameters
  query: string

Returns
T[]</code></pre><strong>Example call</strong><pre><code>variableCatalog.search(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>hasCapability</code> · Function</summary><p><a href="#usage-1">Apply a command while preserving the last valid document</a></p><pre><code>hasCapability(node, action)

Parameters
  node: StructureNode
  action: StructureCapability

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/connector-builder/src/__tests__/structure.spec.ts#L54">Test excerpt</a></strong><pre><code>hasCapability(source, &#39;changeType&#39;)</code></pre></details><details class="api-symbol"><summary><code>parseStructureJson</code> · Function</summary><p><a href="#usage-2">Synchronize another view</a></p><pre><code>parseStructureJson(source, options?)

Parameters
  source: string
  options?: StructureJsonOptions

Returns
unknown</code></pre><strong>Example call</strong><pre><code>const doc = parseStructureJson(&#39;{&quot;version&quot;:&quot;1.0&quot;,&quot;rules&quot;:[]}&#39;, { maxDepth: 12 })</code></pre></details><details class="api-symbol"><summary><code>projectStructure</code> · Function</summary><p>Materialize a read-only view. A capability describes the source only, not a valid drop target.</p><pre><code>projectStructure&lt;Document, Context, Details&gt;(adapter, document, context, options?)

Parameters
  adapter: StructureAdapter&lt;Document, Context, Details&gt;
  document: Document
  context: Context
  options?: StructureOptions

Returns
StructureNode&lt;Details&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L70">Test excerpt</a></strong><pre><code>projectStructure(reactionAdapter, reaction, context)</code></pre></details><details class="api-symbol"><summary><code>variablePath</code> · Function</summary><pre><code>variablePath({ scope, path })

Parameters
  { scope, path }: VariableReference

Returns
string</code></pre></details><h2 id="formivue-design-structure-editor-variables" tabindex="-1"><code>@formivue-design/structure-editor/variables</code> <a class="header-anchor" href="#formivue-design-structure-editor-variables" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/variables\`&quot;">​</a></h2><p>Also exported above — <code>createVariableCatalog</code>, <code>variablePath</code></p><details class="api-symbol"><summary><code>VariablePicker</code> · Vue component</summary><pre><code>props {
  sources: readonly VariableSource[]
  current?: VariableReference
  locale?: string
  label?: string
}
Events {
  select: (source: VariableSource) =&gt; boolean;
}</code></pre></details><h2 id="formivue-design-structure-editor-variables-css" tabindex="-1"><code>@formivue-design/structure-editor/variables.css</code> <a class="header-anchor" href="#formivue-design-structure-editor-variables-css" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/variables.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/structure-editor/variables.css&quot;</code></p><h2 id="formivue-design-structure-editor-vue" tabindex="-1"><code>@formivue-design/structure-editor/vue</code> <a class="header-anchor" href="#formivue-design-structure-editor-vue" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>StructureSource</code> · Vue component</summary><pre><code>props {
  source: string
  error?: string
  locale?: string
  loadMonaco?: LoadMonaco
  onEdit: (value: string) =&gt; void
  onFormat?: () =&gt; void
  restore?: string
  label?: string
  textClass?: string
  describedBy?: string
  field?: string
  allowEmpty?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>StructureTree</code> · Vue component</summary><pre><code>props {
  root: StructureNode
  selectedId?: string
  filterNode?: (node: StructureNode) =&gt; boolean
  navigationLocked?: boolean
  label?: string
  locale?: string
  readOnly?: boolean
  properties?: boolean
  searchable?: boolean
  dispatch?: (command: TreeCommand) =&gt; TreeResult
}
Events {
  &#39;update:selectedId&#39;: (id: string) =&gt; boolean;
  select: (node: StructureNode) =&gt; boolean;
  command: (command: TreeCommand, result: TreeResult) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor</code> · Function</summary><pre><code>useSourceEditor(props, hooks?)

Parameters
  props: SourceProps
  hooks?: {
  toolbarClass?: string;
  suggest?: (source: string) =&gt; void;
  clear?: () =&gt; void;
}

Returns
{
  render: (toolbar?: VNodeChild, onKeydown?: (event: KeyboardEvent) =&gt; void) =&gt; VNode&lt;RendererNode, RendererElement, {
    [key: string]: any;
  }&gt;[];
  selection: () =&gt; number[];
  replace: (start: number, end: number, value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor.render</code> · Method</summary><p>Build the editor view with optional toolbar and keyboard handling.</p><pre><code>useSourceEditor.render(toolbar?, onKeydown?)

Parameters
  toolbar?: VNodeChild
  onKeydown?: (event: KeyboardEvent) =&gt; void

Returns
VNode&lt;RendererNode, RendererElement, {
    [key: string]: any;
  }&gt;[]</code></pre><strong>Example call</strong><pre><code>useSourceEditor.render()</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor.selection</code> · Method</summary><p>Read the selected text range before inserting a variable.</p><pre><code>useSourceEditor.selection()

Parameters
  None

Returns
number[]</code></pre><strong>Example call</strong><pre><code>useSourceEditor.selection()</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor.replace</code> · Method</summary><p>Replace a source range using character offsets. Equal offsets insert text.</p><pre><code>useSourceEditor.replace(start, end, value)

Parameters
  start: number
  end: number
  value: string

Returns
void</code></pre><strong>Example call</strong><pre><code>useSourceEditor.replace(0, 4, &#39;city&#39;)</code></pre></details><h2 id="formivue-design-structure-editor-styles-css" tabindex="-1"><code>@formivue-design/structure-editor/styles.css</code> <a class="header-anchor" href="#formivue-design-structure-editor-styles-css" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/structure-editor/styles.css&quot;</code></p>`,43)])])}const h=t(o,[["render",n]]);export{m as __pageData,h as default};
