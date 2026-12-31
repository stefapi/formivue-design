import{_ as a,o as s,c as t,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const h=JSON.parse('{"title":"@formivue/json-schema","description":"","frontmatter":{},"headers":[],"params":{"pkg":"json-schema"},"relativePath":"guide/api/json-schema.md","filePath":"guide/api/[pkg].md"}'),o={name:"guide/api/json-schema.md"};function r(i,e,c,l,p,d){return s(),t("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-json-schema" tabindex="-1">@formivue/json-schema <a class="header-anchor" href="#formivue-json-schema" aria-label="Permalink to &quot;@formivue/json-schema&quot;">​</a></h1><p>Convert schema properties to field props with <code>Schema</code> and manage data with <code>createDataDocument</code>.</p><h2 id="usage-1" tabindex="-1">From schema to field model <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;From schema to field model {#usage-1}&quot;">​</a></h2><p><code>Schema</code> wraps nested properties as navigable nodes. Use <code>schema.addProperty</code> to add a named field and <code>schema.setItems</code> to define a list item template. <code>schema.mapProperties</code> visits children in rendering order. Its callback receives the child schema, key and index. Use the key to locate data even after reordering.</p><p><code>schema.toFieldProps</code> prepares model configuration for the engine. <code>schema.toJSON</code> produces a representation for storage. With <code>false</code>, serialization omits nested schemas, useful when copying one node. Keep recursion enabled when saving the complete form. Save user-entered values separately.</p><h2 id="usage-2" tabindex="-1">Drafts, valid data and conflicts <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Drafts, valid data and conflicts {#usage-2}&quot;">​</a></h2><p><code>createDataDocument</code> distinguishes the draft in <code>form.values</code> from publishable data. <code>dataDocument.exportData</code> attempts to publish the draft and returns a copy. With errors or conflicts, that copy can still contain the last valid version. Check <code>issues</code> and <code>conflicts</code> after export before confirming a save.</p><p><code>dataDocument.replaceData</code> accepts a strictly newer revision. <code>dataDocument.applyPatch</code> also requires <code>baseRevision</code> to match the current revision. If a client at revision 7 receives a patch based on 6, fetch a consistent version instead of renumbering the patch. Patches target the remote baseline.</p><p><code>dataDocument.resolveConflicts</code> affects all conflicts. With <code>true</code>, the session keeps the draft and attempts to republish it. With <code>false</code>, it restores the baseline. Show both versions before making this choice. Call <code>dataDocument.dispose</code> when abandoning the session to unsubscribe and unmount the form.</p><p><code>jsonPointer</code> encodes segments as a JSON Pointer. A literal key <code>a/b</code> becomes <code>/a~1b</code>. <code>pointerSegments</code> reverses this operation and <code>valueAt</code> reads the decoded segments. Build patch paths with these functions to preserve keys containing a slash.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Read the field title from a schema and use the same schema with the Vue registry. The constructor wraps nested properties as <code>Schema</code> objects. Mount Fields under <code>FormProvider</code>. A component key must exist in the registry supplied to <code>createSchemaField</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Schema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/json-schema&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Schema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  properties: {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(schema.properties?.city.title)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ components: Materials })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Fields</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SchemaField, { schema })</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Build a field in a schema, then change the data through a JSON Pointer. The schema and the values are separate objects.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  Schema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  applyJsonPatch,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  copyJson,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  jsonPointer,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  pointerSegments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  valueAt,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isJsonObject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/json-schema&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Schema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">mapProperties</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">((</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">field</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">key</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [key, field.title]))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> saved</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toJSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isSchemaInstance</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(schema), saved.properties)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> data</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> copyJson</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> path</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> jsonPointer</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">([</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">])</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> updated</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> applyJsonPatch</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(data, [{ op: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;replace&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, path, value: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }])</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isJsonObject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(updated)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">valueAt</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(updated, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">pointerSegments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path))) </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// Tours</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">removeProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-json-schema-1" tabindex="-1"><code>@formivue/json-schema</code> <a class="header-anchor" href="#formivue-json-schema-1" aria-label="Permalink to &quot;\`@formivue/json-schema\`&quot;">​</a></h2><details class="api-symbol"><summary><code>actionTypes</code> · Export</summary><pre><code>actionTypes: Readonly&lt;{
  readonly visible: &quot;boolean&quot;;
  readonly hidden: &quot;boolean&quot;;
  readonly required: &quot;boolean&quot;;
  readonly title: &quot;string&quot;;
  readonly description: &quot;string&quot;;
  readonly display: &quot;string&quot;;
  readonly pattern: &quot;string&quot;;
  readonly value: &quot;unknown&quot;;
  readonly initialValue: &quot;unknown&quot;;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>applyJsonPatch</code> · Function</summary><pre><code>applyJsonPatch(data, operations)

Parameters
  data: JsonValue
  operations: readonly JsonPatchOperation[]

Returns
JsonValue</code></pre><strong>Example call</strong><pre><code>const updated = applyJsonPatch(data, [{ op: &#39;replace&#39;, path, value: &#39;Tours&#39; }])</code></pre></details><details class="api-symbol"><summary><code>compileDataValidator</code> · Function</summary><pre><code>compileDataValidator(schema, { resources, format, includeConstantValues, includeValidationDetails }?)

Parameters
  schema: JsonDataSchema
  { resources, format, includeConstantValues, includeValidationDetails }?: DataSchemaValidationOptions

Returns
(value: unknown) =&gt; DocumentIssue[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/document-data.spec.ts#L31">Test excerpt</a></strong><pre><code>compileDataValidator({ format: &#39;date&#39; }, { format: &#39;annotate&#39; })</code></pre></details><details class="api-symbol"><summary><code>compileDeclarativeReactions</code> · Function</summary><pre><code>compileDeclarativeReactions(input)

Parameters
  input: unknown

Returns
{
  id: string;
  target: Reference;
  triggers: (&quot;onFieldInit&quot; | &quot;onFieldMount&quot; | &quot;onFieldUnmount&quot; | &quot;onFieldValueChange&quot; | &quot;onFieldInputValueChange&quot; | &quot;onFieldInitialValueChange&quot; | &quot;onFieldValidateStart&quot; | &quot;onFieldValidateEnd&quot; | &quot;onFieldValidateFailed&quot; | &quot;onFieldValidateSuccess&quot; | &quot;observe&quot;)[];
  request: {
    connector: string;
    mode: &quot;auto&quot; | &quot;manual&quot;;
    debounceMs: number;
  };
  matches: (read: Reader) =&gt; boolean;
  evaluate(read: Reader, trace?: (branch: &quot;fulfill&quot; | &quot;otherwise&quot;) =&gt; void): Partial&lt;Record&lt;&quot;title&quot; | &quot;description&quot; | &quot;pattern&quot; | &quot;required&quot; | &quot;hidden&quot; | &quot;visible&quot; | &quot;display&quot; | &quot;value&quot; | &quot;initialValue&quot;, Scalar&gt;&gt;;
}[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L102">Test excerpt</a></strong><pre><code>compileDeclarativeReactions({ version: 1, entries: [entry] })</code></pre></details><details class="api-symbol"><summary><code>copyJson</code> · Function</summary><pre><code>copyJson(value, omitUndefined?)

Parameters
  value: unknown
  omitUndefined?: boolean

Returns
JsonValue</code></pre><strong>Example call</strong><pre><code>const data = copyJson({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>createDataDocument</code> · Function</summary><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>createDataDocument(options)

Parameters
  options: DataDocumentOptions

Returns
{
  form: Form&lt;{
    [x: string]: /*elided*/ any;
  }&gt;;
  scope: {
    $document: {
      read(pointer: string, base?: string[], columns?: Record&lt;string, string[]&gt;): JsonValue;
    };
  };
  readonly revision: number;
  readonly conflicts: string[];
  readonly issues: DocumentIssue[];
  exportData(): JsonObject;
  validateDraft: () =&gt; JsonObject;
  replaceData: (data: unknown, nextRevision?: number) =&gt; {
    revision: number;
    conflicts: string[];
  };
  applyPatch(update: {
    baseRevision: number;
    revision: number;
    operations: readonly JsonPatchOperation[];
  }): {
    revision: number;
    conflicts: string[];
  };
  resolveConflicts(keepDraft: boolean): void;
  dispose(): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/document-data.spec.ts#L44">Test excerpt</a></strong><pre><code>const session = createDataDocument({
    schema: { type: &#39;object&#39; },
    data,
    rowKeys: [{ path: [&#39;lines&#39;], key: &#39;id&#39; }],
  })</code></pre></details><details class="api-symbol"><summary><code>dataDocument.exportData</code> · Method</summary><p>Read published data. Check validation and conflicts before assuming the latest draft was accepted.</p><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>dataDocument.exportData()

Parameters
  None

Returns
JsonObject</code></pre><strong>Example call</strong><pre><code>dataDocument.exportData()</code></pre></details><details class="api-symbol"><summary><code>dataDocument.validateDraft</code> · Method</summary><p>Return a validated copy of the draft without publishing it. Invalid data throws DocumentValidationError.</p><pre><code>dataDocument.validateDraft()

Parameters
  None

Returns
JsonObject</code></pre><strong>Example call</strong><pre><code>dataDocument.validateDraft()</code></pre></details><details class="api-symbol"><summary><code>dataDocument.replaceData</code> · Method</summary><p>Supply a complete newer revision from the server and inspect any conflicts.</p><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>dataDocument.replaceData(data, nextRevision?)

Parameters
  data: unknown
  nextRevision?: number

Returns
{
    revision: number;
    conflicts: string[];
  }</code></pre><strong>Example call</strong><pre><code>dataDocument.replaceData(serverData, 12)</code></pre></details><details class="api-symbol"><summary><code>dataDocument.applyPatch</code> · Method</summary><p>Apply an incremental update against its stated base revision.</p><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>dataDocument.applyPatch(update)

Parameters
  update: {
    baseRevision: number;
    revision: number;
    operations: readonly JsonPatchOperation[];
  }

Returns
{
    revision: number;
    conflicts: string[];
  }</code></pre><strong>Example call</strong><pre><code>dataDocument.applyPatch({ baseRevision: 12, revision: 13, operations: [{ op: &#39;replace&#39;, path: &#39;/city&#39;, value: &#39;Lyon&#39; }] })</code></pre></details><details class="api-symbol"><summary><code>dataDocument.resolveConflicts</code> · Method</summary><p>Keep the local draft with true or restore the baseline with false.</p><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>dataDocument.resolveConflicts(keepDraft)

Parameters
  keepDraft: boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>dataDocument.resolveConflicts(true)</code></pre></details><details class="api-symbol"><summary><code>dataDocument.dispose</code> · Method</summary><p>Stop synchronizing the session after saving pending edits.</p><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>dataDocument.dispose()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>dataDocument.dispose()</code></pre></details><details class="api-symbol"><summary><code>createDocumentI18n</code> · Function</summary><p>Resolve per locale, then per layer (UI before data). No global language state.</p><pre><code>createDocumentI18n(config?, requested?)

Parameters
  config?: DocumentI18nConfig
  requested?: string

Returns
{
  availableLocales: readonly string[];
  locales: readonly string[];
  resolveWithOrigin: (...layers: (LocalizedText | undefined)[]) =&gt; {
    text: string;
    locale: string;
    layer: number;
  };
  resolve(source: string | undefined, ...layers: (LocalizedText | undefined)[]): string | undefined;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L61">Test excerpt</a></strong><pre><code>const resolver = createDocumentI18n(docs.ui.i18n, &#39;en-AU&#39;)</code></pre></details><details class="api-symbol"><summary><code>documentI18n.resolveWithOrigin</code> · Method</summary><p>Resolve a localized value together with its source to diagnose fallback behavior.</p><pre><code>documentI18n.resolveWithOrigin(...layers)

Parameters
  ...layers: (LocalizedText | undefined)[]

Returns
{
    text: string;
    locale: string;
    layer: number;
  }</code></pre><strong>Example call</strong><pre><code>documentI18n.resolveWithOrigin(localLayer, fallbackLayer)</code></pre></details><details class="api-symbol"><summary><code>documentI18n.resolve</code> · Method</summary><p>Resolve display text from translation layers with the source as fallback.</p><pre><code>documentI18n.resolve(source, ...layers)

Parameters
  source: string | undefined
  ...layers: (LocalizedText | undefined)[]

Returns
string | undefined</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L67">Test excerpt</a></strong><pre><code>resolver.resolve(&#39;Ville&#39;, ui[&#39;field.title&#39;], data.title)</code></pre></details><details class="api-symbol"><summary><code>createReactionSources</code> · Function</summary><pre><code>createReactionSources(form, sources, notify?)

Parameters
  form: Form
  sources: readonly ReactionSource[]
  notify?: Listener

Returns
{
  run: (id: string) =&gt; void;
  cancel: (id: string) =&gt; void;
  dispose: () =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>reactionSources.run</code> · Method</summary><p>Start the named source to refresh dependent choices.</p><pre><code>reactionSources.run(id)

Parameters
  id: string

Returns
void</code></pre><strong>Example call</strong><pre><code>reactionSources.run(&#39;cities&#39;)</code></pre></details><details class="api-symbol"><summary><code>reactionSources.cancel</code> · Method</summary><p>Cancel a pending source when its input changes before completion.</p><pre><code>reactionSources.cancel(id)

Parameters
  id: string

Returns
void</code></pre><strong>Example call</strong><pre><code>reactionSources.cancel(&#39;cities&#39;)</code></pre></details><details class="api-symbol"><summary><code>reactionSources.dispose</code> · Method</summary><p>Release all active sources when discarding the form session.</p><pre><code>reactionSources.dispose()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>reactionSources.dispose()</code></pre></details><details class="api-symbol"><summary><code>dataSchemaChildren</code> · Export</summary><pre><code>dataSchemaChildren: readonly [&quot;items&quot;, &quot;contains&quot;, &quot;unevaluatedItems&quot;, &quot;additionalProperties&quot;, &quot;propertyNames&quot;, &quot;unevaluatedProperties&quot;, &quot;not&quot;, &quot;if&quot;, &quot;then&quot;, &quot;else&quot;, &quot;contentSchema&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaLists</code> · Export</summary><pre><code>dataSchemaLists: readonly [&quot;prefixItems&quot;, &quot;allOf&quot;, &quot;anyOf&quot;, &quot;oneOf&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaLocations</code> · Function</summary><pre><code>dataSchemaLocations(schema, path?)

Parameters
  schema: unknown
  path?: string[]

Returns
Generator&lt;string[]&gt;</code></pre></details><details class="api-symbol"><summary><code>dataSchemaMaps</code> · Export</summary><pre><code>dataSchemaMaps: readonly [&quot;properties&quot;, &quot;patternProperties&quot;, &quot;dependentSchemas&quot;, &quot;$defs&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaResources</code> · Function</summary><p>Index explicit resources and anchors without fetching documents.</p><pre><code>dataSchemaResources(root, additional?)

Parameters
  root: JsonDataSchema
  additional?: DataSchemaRegistry

Returns
{
  resolve: (origin: object, reference: unknown) =&gt; DataSchemaLocation | undefined;
  absolute: (origin: object, reference: string) =&gt; string;
  locations: WeakMap&lt;object, DataSchemaLocation&gt;;
  dynamic: Map&lt;string, Map&lt;string, DataSchemaLocation&gt;&gt;;
  translations: WeakMap&lt;object, Readonly&lt;Partial&lt;Record&lt;string, Readonly&lt;Record&lt;string, string&gt;&gt;&gt;&gt;&gt;&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>dataSchemaResources.resolve</code> · Method</summary><p>Look up the referenced schema relative to its originating resource.</p><pre><code>dataSchemaResources.resolve(origin, reference)

Parameters
  origin: object
  reference: unknown

Returns
DataSchemaLocation | undefined</code></pre><strong>Example call</strong><pre><code>dataSchemaResources.resolve(origin, &#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>dataSchemaResources.absolute</code> · Method</summary><p>Compute the absolute reference before comparing links from different origins.</p><pre><code>dataSchemaResources.absolute(origin, reference)

Parameters
  origin: object
  reference: string

Returns
string</code></pre><strong>Example call</strong><pre><code>dataSchemaResources.absolute(origin, &#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>dataTextShape</code> · Export</summary><pre><code>dataTextShape: {
  readonly title: true;
  readonly description: true;
}</code></pre></details><details class="api-symbol"><summary><code>isJsonObject</code> · Function</summary><pre><code>isJsonObject(value)

Parameters
  value: unknown

Returns
value is JsonObject</code></pre><strong>Example call</strong><pre><code>isJsonObject(updated)</code></pre></details><details class="api-symbol"><summary><code>isReactionId</code> · Function</summary><pre><code>isReactionId(value)

Parameters
  value: unknown

Returns
value is string</code></pre></details><details class="api-symbol"><summary><code>jsonPointer</code> · Function</summary><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>jsonPointer(segments)

Parameters
  segments: readonly (string | number)[]

Returns
string</code></pre><strong>Example call</strong><pre><code>const path = jsonPointer([&#39;city&#39;])</code></pre></details><details class="api-symbol"><summary><code>parseActionDocument</code> · Function</summary><p>Structural validation only. Never resolves references or invokes a handler.</p><pre><code>parseActionDocument(input)

Parameters
  input: unknown

Returns
ActionDocument</code></pre><strong>Example call</strong><pre><code>const document = parseActionDocument({
  version: 1,
  events: { click: [{ id: &#39;check&#39;, type: &#39;form.validate&#39; }] },
})</code></pre></details><details class="api-symbol"><summary><code>pointerSegments</code> · Function</summary><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>pointerSegments(pointer)

Parameters
  pointer: string

Returns
string[]</code></pre><strong>Example call</strong><pre><code>pointerSegments(path)</code></pre></details><details class="api-symbol"><summary><code>projectDocumentRows</code> · Function</summary><p>Adapt a row source to consumers whose column keys are flat.</p><pre><code>projectDocumentRows(value, columns)

Parameters
  value: unknown
  columns: Readonly&lt;Record&lt;string, readonly string[]&gt;&gt;

Returns
unknown</code></pre></details><details class="api-symbol"><summary><code>reactionEffects</code> · Export</summary><pre><code>reactionEffects: readonly [&quot;onFieldInit&quot;, &quot;onFieldMount&quot;, &quot;onFieldUnmount&quot;, &quot;onFieldValueChange&quot;, &quot;onFieldInputValueChange&quot;, &quot;onFieldInitialValueChange&quot;, &quot;onFieldValidateStart&quot;, &quot;onFieldValidateEnd&quot;, &quot;onFieldValidateFailed&quot;, &quot;onFieldValidateSuccess&quot;]</code></pre></details><details class="api-symbol"><summary><code>reactionPath</code> · Function</summary><pre><code>reactionPath(parts, ref)

Parameters
  parts: readonly (string | number)[]
  ref: Reference

Returns
string</code></pre></details><details class="api-symbol"><summary><code>reactionTriggers</code> · Function</summary><pre><code>reactionTriggers({ target, effects, mode })

Parameters
  { target, effects, mode }: Pick&lt;ReactionEntry, &#39;target&#39; | &#39;effects&#39; | &#39;mode&#39;&gt;

Returns
readonly (ReactionEffect | &#39;observe&#39;)[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L26">Test excerpt</a></strong><pre><code>reactionTriggers({})</code></pre></details><details class="api-symbol"><summary><code>readDocumentI18n</code> · Function</summary><pre><code>readDocumentI18n(value)

Parameters
  value: unknown

Returns
DocumentI18nConfig</code></pre></details><details class="api-symbol"><summary><code>readDocumentTranslations</code> · Function</summary><p>Validate all languages, then index by presentation property, e.g. &quot;field.title&quot;.</p><pre><code>readDocumentTranslations(value, shape?, path?)

Parameters
  value: unknown
  shape?: TranslationShape
  path?: Path

Returns
Readonly&lt;Partial&lt;Record&lt;string, LocalizedText&gt;&gt;&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L62">Test excerpt</a></strong><pre><code>const ui = readDocumentTranslations(docs.ui.nodes[0][&#39;x-i18n&#39;], uiTextShape)</code></pre></details><details class="api-symbol"><summary><code>registerReactionActions</code> · Function</summary><pre><code>registerReactionActions(registry, form, allow?)

Parameters
  registry: ActionRegistry
  form: Form
  allow?: (field: string, id: string, target: ActionTarget) =&gt; boolean

Returns
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>relocateActions</code> · Function</summary><p>A null owner denotes a form library, which has no unique calling row.</p><pre><code>relocateActions(input, owner, locations, fallback?, page?)

Parameters
  input: unknown
  owner: ReactionRelocation | null
  locations: readonly ReactionRelocation[]
  fallback?: Parameters&lt;typeof relocatePath&gt;[4]
  page?: {
  from: string;
  to: string;
  ambiguous: boolean;
}

Returns
import(&quot;@formivue/actions&quot;).ActionDocument | import(&quot;@formivue/actions&quot;).ActionLibrary</code></pre></details><details class="api-symbol"><summary><code>relocateReactions</code> · Function</summary><p>Resolve references against both snapshots, before committing any edits.</p><pre><code>relocateReactions(input, owner, locations, fallback?)

Parameters
  input: unknown
  owner: ReactionRelocation
  locations: readonly ReactionRelocation[]
  fallback?: {
  from: Path;
  to: Path;
}

Returns
DeclarativeReactions | undefined</code></pre></details><details class="api-symbol"><summary><code>setReactionContext</code> · Function</summary><p>Replace the complete projection, clearing omitted paths in the same batch.</p><pre><code>setReactionContext(form, values?)

Parameters
  form: Form
  values?: Readonly&lt;Record&lt;string, Scalar&gt;&gt;

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L349">Test excerpt</a></strong><pre><code>setReactionContext(form, {
    &#39;$context.user.name&#39;: &#39;Ada&#39;,
    &#39;$steps.price.value.total&#39;: 15,
  })</code></pre></details><details class="api-symbol"><summary><code>simulateReactions</code> · Function</summary><pre><code>simulateReactions(fields, sample?, event?, rules?)

Parameters
  fields: readonly ReactionField[]
  sample?: ReactionSample
  event?: ReactionEffect | &#39;observe&#39;
  rules?: readonly ReactionWriter[]

Returns
{
  trace: ReactionTrace[];
  diagnostics: ReactionDiagnostic[];
  values: Record&lt;string, unknown&gt;;
  properties: {
    [k: string]: unknown;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-simulation.spec.ts#L50">Test excerpt</a></strong><pre><code>const report = simulateReactions(fields, sample)</code></pre></details><details class="api-symbol"><summary><code>valueAt</code> · Function</summary><p><a href="#usage-2">Drafts, valid data and conflicts</a></p><pre><code>valueAt(value, path)

Parameters
  value: unknown
  path: readonly string[]

Returns
unknown</code></pre><strong>Example call</strong><pre><code>valueAt(updated, pointerSegments(path))</code></pre></details><h3 id="class-actiondocumenterror" tabindex="-1"><code>ActionDocumentError</code> <a class="header-anchor" href="#class-actiondocumenterror" aria-label="Permalink to &quot;\`ActionDocumentError\` {#class-actiondocumenterror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ActionDocumentError</code> · Class</summary><pre><code>ActionDocumentError extends Error
readonly code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;;
readonly path: string;</code></pre></details><details class="api-symbol"><summary><code>new ActionDocumentError</code> · Constructor</summary><pre><code>new ActionDocumentError(code, path)

Parameters
  code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;
  path: string

Returns
ActionDocumentError</code></pre></details><h3 id="class-documentvalidationerror" tabindex="-1"><code>DocumentValidationError</code> <a class="header-anchor" href="#class-documentvalidationerror" aria-label="Permalink to &quot;\`DocumentValidationError\` {#class-documentvalidationerror}&quot;">​</a></h3><details class="api-symbol"><summary><code>DocumentValidationError</code> · Class</summary><pre><code>DocumentValidationError extends Error
readonly issues: readonly DocumentIssue[];</code></pre></details><details class="api-symbol"><summary><code>new DocumentValidationError</code> · Constructor</summary><pre><code>new DocumentValidationError(issues)

Parameters
  issues: readonly DocumentIssue[]

Returns
DocumentValidationError</code></pre></details><h3 id="class-schema" tabindex="-1"><code>Schema</code> <a class="header-anchor" href="#class-schema" aria-label="Permalink to &quot;\`Schema\` {#class-schema}&quot;">​</a></h3><details class="api-symbol"><summary><code>Schema</code> · Class</summary><p><a href="#usage-1">From schema to field model</a></p><pre><code>Schema implements ISchema
parent?: Schema;
root?: Schema;
name?: SchemaKey;
title?: Message;
description?: Message;
default?: any;
readOnly?: boolean;
writeOnly?: boolean;
type?: SchemaTypes;
enum?: SchemaEnum&lt;Message&gt;;
const?: any;
multipleOf?: number;
maximum?: number;
exclusiveMaximum?: number;
minimum?: number;
exclusiveMinimum?: number;
maxLength?: number;
minLength?: number;
pattern?: string | RegExp;
maxItems?: number;
minItems?: number;
uniqueItems?: boolean;
maxProperties?: number;
minProperties?: number;
required?: string[] | boolean | string;
format?: string;
definitions?: Record&lt;string, Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;&gt;;
properties?: Record&lt;string, Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;&gt;;
items?: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt; | Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;[];
additionalItems?: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;;
patternProperties?: Record&lt;string, Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;&gt;;
additionalProperties?: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;;
[&#39;x-index&#39;]?: number;
[&#39;x-pattern&#39;]?: Pattern;
[&#39;x-display&#39;]?: Display;
[&#39;x-validator&#39;]?: Validator;
[&#39;x-decorator&#39;]?: Decorator;
[&#39;x-decorator-props&#39;]?: DecoratorProps;
[&#39;x-component&#39;]?: Component;
[&#39;x-component-props&#39;]?: ComponentProps;
[&#39;x-actions&#39;]?: import(&#39;@formivue/actions&#39;).ActionDocument;
[&#39;x-declarative-reactions&#39;]?: DeclarativeReactions;
[&#39;x-reactions&#39;]?: SchemaReaction&lt;ReactionField&gt;[];
[&#39;x-content&#39;]?: any;
[&#39;x-data&#39;]?: any;
[&#39;x-visible&#39;]?: boolean;
[&#39;x-hidden&#39;]?: boolean;
[&#39;x-disabled&#39;]?: boolean;
[&#39;x-editable&#39;]?: boolean;
[&#39;x-read-only&#39;]?: boolean;
[&#39;x-read-pretty&#39;]?: boolean;
[&#39;x-compile-omitted&#39;]?: string[];
[&#39;x-slot-node&#39;]?: Slot;
_isJSONSchemaObject: boolean;
version: string;</code></pre></details><details class="api-symbol"><summary><code>new Schema</code> · Constructor</summary><p><a href="#usage-1">From schema to field model</a></p><pre><code>new Schema(json, parent?)

Parameters
  json: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;
  parent?: Schema

Returns
Schema</code></pre><strong>Example call</strong><pre><code>const schema = new Schema({ type: &#39;object&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.addProperty</code> · Method</summary><p>Attach a named property and return the new child schema for further edits.</p><p><a href="#usage-1">From schema to field model</a></p><pre><code>schema.addProperty(key, schema)

Parameters
  key: SchemaKey
  schema: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Example call</strong><pre><code>schema.addProperty(&#39;city&#39;, { type: &#39;string&#39;, title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.removeProperty</code> · Method</summary><p>Detach a named child and return the removed schema for reuse.</p><pre><code>schema.removeProperty(key)

Parameters
  key: SchemaKey

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Example call</strong><pre><code>schema.removeProperty(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.setProperties</code> · Method</summary><p>Build named child nodes with this schema as their parent.</p><pre><code>schema.setProperties(properties)

Parameters
  properties: SchemaProperties&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
this</code></pre><strong>Example call</strong><pre><code>schema.setProperties({ city: { type: &#39;string&#39; } })</code></pre></details><details class="api-symbol"><summary><code>schema.addPatternProperty</code> · Method</summary><p>Describe dynamic keys by pattern. The example covers keys starting with code_.</p><pre><code>schema.addPatternProperty(key, schema)

Parameters
  key: SchemaKey
  schema: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Example call</strong><pre><code>schema.addPatternProperty(&#39;^code_&#39;, { type: &#39;string&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.removePatternProperty</code> · Method</summary><p>Remove a pattern by its original expression rather than a matching field name.</p><pre><code>schema.removePatternProperty(key)

Parameters
  key: SchemaKey

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L238">Test excerpt</a></strong><pre><code>schema.removePatternProperty(&#39;^[a-zA-Z0-9]*$&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.setPatternProperties</code> · Method</summary><p>Configure several key patterns at once using their expressions as keys.</p><pre><code>schema.setPatternProperties(properties)

Parameters
  properties: SchemaProperties&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
this</code></pre><strong>Example call</strong><pre><code>schema.setPatternProperties({ &#39;^code_&#39;: { type: &#39;string&#39; } })</code></pre></details><details class="api-symbol"><summary><code>schema.setAdditionalProperties</code> · Method</summary><p>Describe object properties outside the explicitly named entries.</p><pre><code>schema.setAdditionalProperties(properties)

Parameters
  properties: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L200">Test excerpt</a></strong><pre><code>schema.setAdditionalProperties({
    type: &#39;string&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>schema.setItems</code> · Method</summary><p>Define the schema used for array entries. The actual rows belong in form values.</p><p><a href="#usage-1">From schema to field model</a></p><pre><code>schema.setItems(schema)

Parameters
  schema: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt; | ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;[]

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt; | Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;[]</code></pre><strong>Example call</strong><pre><code>schema.setItems({ type: &#39;string&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.setAdditionalItems</code> · Method</summary><p>Describe extra array entries beyond the positions defined by a tuple.</p><pre><code>schema.setAdditionalItems(items)

Parameters
  items: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Example call</strong><pre><code>schema.setAdditionalItems({ type: &#39;number&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.findDefinitions</code> · Method</summary><p>Look up a reusable definition from a reference before building its field.</p><pre><code>schema.findDefinitions(ref)

Parameters
  ref: string

Returns
any</code></pre><strong>Example call</strong><pre><code>schema.findDefinitions(&#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.mapProperties</code> · Method</summary><p>Visit each property in display order. The callback receives the child schema, its key and its position.</p><p><a href="#usage-1">From schema to field model</a></p><pre><code>schema.mapProperties&lt;T&gt;(callback?)

Parameters
  callback?: (schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; T

Returns
T[]</code></pre><strong>Example call</strong><pre><code>schema.mapProperties((field, key) =&gt; [key, field.title])</code></pre></details><details class="api-symbol"><summary><code>schema.mapPatternProperties</code> · Method</summary><p>Collect one result for each pattern declaration, independently of current answers.</p><pre><code>schema.mapPatternProperties&lt;T&gt;(callback?)

Parameters
  callback?: (schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; T

Returns
T[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L224">Test excerpt</a></strong><pre><code>schema.mapPatternProperties((schema, key) =&gt; key)</code></pre></details><details class="api-symbol"><summary><code>schema.reduceProperties</code> · Method</summary><p>Accumulate a result across child schemas. Start with zero to count declarations.</p><pre><code>schema.reduceProperties&lt;P, R&gt;(callback?, predicate?)

Parameters
  callback?: (buffer: P, schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; R
  predicate?: P

Returns
R</code></pre><strong>Example call</strong><pre><code>schema.reduceProperties((count, child) =&gt; count + 1, 0)</code></pre></details><details class="api-symbol"><summary><code>schema.reducePatternProperties</code> · Method</summary><p>Accumulate a result across child schemas. Start with zero to count declarations.</p><pre><code>schema.reducePatternProperties&lt;P, R&gt;(callback?, predicate?)

Parameters
  callback?: (buffer: P, schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; R
  predicate?: P

Returns
R</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L228">Test excerpt</a></strong><pre><code>schema.reducePatternProperties(
      (buf, schema, key) =&gt; buf.concat(&#39;_&#39; + key),
      [],
    )</code></pre></details><details class="api-symbol"><summary><code>schema.compile</code> · Method</summary><p>Resolve expressions against the supplied scope before producing field options.</p><pre><code>schema.compile(scope?)

Parameters
  scope?: any

Returns
Schema&lt;any, any, any, any, any, any, any, any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/actions.spec.ts#L16">Test excerpt</a></strong><pre><code>schema.compile({ save })</code></pre></details><details class="api-symbol"><summary><code>schema.fromJSON</code> · Method</summary><p>Load a plain definition into the node and rebuild nested schemas.</p><pre><code>schema.fromJSON(json)

Parameters
  json: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Returns
Schema&lt;any, any, any, any, any, any, any, any, any&gt;</code></pre><strong>Example call</strong><pre><code>schema.fromJSON({ type: &#39;string&#39;, title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.toJSON</code> · Method</summary><p>Export a plain schema for serialization. Pass false to omit nested schemas.</p><p><a href="#usage-1">From schema to field model</a></p><pre><code>schema.toJSON(recursion?)

Parameters
  recursion?: boolean

Returns
ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;</code></pre><strong>Example call</strong><pre><code>const saved = schema.toJSON()</code></pre></details><details class="api-symbol"><summary><code>schema.toFieldProps</code> · Method</summary><p>Convert the node into field creation options for the core model.</p><p><a href="#usage-1">From schema to field model</a></p><pre><code>schema.toFieldProps(options?)

Parameters
  options?: ISchemaTransformerOptions

Returns
IFieldFactoryProps&lt;any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/actions.spec.ts#L18">Test excerpt</a></strong><pre><code>schema.toFieldProps()</code></pre></details><details class="api-symbol"><summary><code>Schema.getOrderProperties</code> · Static method</summary><p>Read children in display order before constructing the view.</p><pre><code>Schema.getOrderProperties(schema?, propertiesName?)

Parameters
  schema?: ISchema
  propertiesName?: keyof ISchema

Returns
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L250">Test excerpt</a></strong><pre><code>Schema.getOrderProperties()</code></pre></details><details class="api-symbol"><summary><code>Schema.compile</code> · Static method</summary><p>Evaluate expressions throughout a structure with the supplied scope.</p><pre><code>Schema.compile(expression, scope?)

Parameters
  expression: any
  scope?: any

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L248">Test excerpt</a></strong><pre><code>Schema.compile({ aa: &#39;{{123}}&#39; })</code></pre></details><details class="api-symbol"><summary><code>Schema.shallowCompile</code> · Static method</summary><p>Compile the current level while leaving nested structures for later processing.</p><pre><code>Schema.shallowCompile(expression, scope?)

Parameters
  expression: any
  scope?: any

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L249">Test excerpt</a></strong><pre><code>Schema.shallowCompile(&#39;{{123}}&#39;)</code></pre></details><details class="api-symbol"><summary><code>Schema.isSchemaInstance</code> · Static method</summary><p>Check whether a received definition is already a schema before wrapping it.</p><pre><code>Schema.isSchemaInstance(value)

Parameters
  value: any

Returns
value is Schema</code></pre><strong>Example call</strong><pre><code>Schema.isSchemaInstance(schema)</code></pre></details><details class="api-symbol"><summary><code>Schema.registerCompiler</code> · Static method</summary><p>Install the shared expression compiler before creating schemas that rely on it.</p><pre><code>Schema.registerCompiler(compiler)

Parameters
  compiler: (expression: string, scope: any) =&gt; any

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.registerCompiler(compileExpression)</code></pre></details><details class="api-symbol"><summary><code>Schema.registerPatches</code> · Static method</summary><p>Register a transformation for incoming schemas. Install it once during startup.</p><pre><code>Schema.registerPatches(...args)

Parameters
  ...args: SchemaPatch[]

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.registerPatches(normalizeLegacyLabels)</code></pre></details><details class="api-symbol"><summary><code>Schema.registerVoidComponents</code> · Static method</summary><p>Identify layout components whose nodes carry no answer of their own.</p><pre><code>Schema.registerVoidComponents(components)

Parameters
  components: string[]

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.registerVoidComponents([&#39;Panel&#39;])</code></pre></details><details class="api-symbol"><summary><code>Schema.registerTypeDefaultComponents</code> · Static method</summary><p>Associate a schema type with a default renderer available in the registry.</p><pre><code>Schema.registerTypeDefaultComponents(maps)

Parameters
  maps: Record&lt;string, string&gt;

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.registerTypeDefaultComponents({ string: &#39;Input&#39; })</code></pre></details><details class="api-symbol"><summary><code>Schema.registerPolyfills</code> · Static method</summary><p>Store a compatibility patch under a version for later activation.</p><pre><code>Schema.registerPolyfills(version, patch)

Parameters
  version: string
  patch: SchemaPatch

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.registerPolyfills(&#39;1.0&#39;, migrateLabels)</code></pre></details><details class="api-symbol"><summary><code>Schema.enablePolyfills</code> · Static method</summary><p>Activate previously registered migrations for the requested versions.</p><pre><code>Schema.enablePolyfills(versions?)

Parameters
  versions?: string[]

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.enablePolyfills([&#39;1.0&#39;])</code></pre></details><details class="api-symbol"><summary><code>Schema.silent</code> · Static method</summary><p>Control compiler error reporting globally. Restore the previous policy after a temporary change.</p><pre><code>Schema.silent(value?)

Parameters
  value?: boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>Schema.silent(true)</code></pre></details>`,101)])])}const u=a(o,[["render",r]]);export{h as __pageData,u as default};
