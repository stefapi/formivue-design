import{_ as e,o as t,c as a,a2 as o}from"./chunks/framework.Bkl9zdtf.js";const d=JSON.parse('{"title":"@formivue-design/formivue-transformer","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-transformer"},"relativePath":"guide/api/formivue-transformer.md","filePath":"guide/api/[pkg].md"}'),s={name:"guide/api/formivue-transformer.md"};function i(r,n,m,c,u,p){return t(),a("div",null,[...n[0]||(n[0]=[o(`<h1 id="formivue-design-formivue-transformer" tabindex="-1">@formivue-design/formivue-transformer <a class="header-anchor" href="#formivue-design-formivue-transformer" aria-label="Permalink to &quot;@formivue-design/formivue-transformer&quot;">​</a></h1><p>Convert the tree with <code>transformToSchema</code> or <code>transformToFormDocuments</code> and compile documents for Vue.</p><h2 id="usage-1" tabindex="-1">Choose a conversion <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choose a conversion {#usage-1}&quot;">​</a></h2><p><code>transformToSchema</code> looks for a <code>Form</code> root and traverses <code>Field</code> children. It separates layout from schema. Property keys come from the field name or its ID when unnamed. For an empty export check the root name. If one field overwrites another, check their names within the same object.</p><p><code>transformToTreeNode</code> reconstructs nodes from an export. The <code>x-designable-id</code> values recover canvas identity. In an array the first child represents the <code>items</code> template. On a round trip, check the template’s children and the order of the other properties too.</p><p><code>transformToFormDocuments</code> starts with the tree. <code>splitFormSchema</code> starts with an existing export. Both separate presentation, data schema and values. For three existing files, pass their text to <code>parseFormDocuments</code> under <code>ui</code>, <code>dataSchema</code> and <code>data</code>. <code>stringifyFormDocuments</code> does the reverse.</p><h2 id="usage-2" tabindex="-1">Compile or open a session <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Compile or open a session {#usage-2}&quot;">​</a></h2><p><code>compileFormDocuments</code> checks nodes and bindings against the schema. Pass <code>hasComponent</code> to check available names and <code>contracts</code> for specialized components. A missing path, incompatible type and unregistered component require different fixes. Read the diagnostic path and code before changing JSON.</p><p><code>createFormDocument</code> adds values and creates a live session. Pass <code>form</code> to <code>FormProvider</code>, <code>formProps</code> to the layout and <code>schema</code> and <code>scope</code> to <code>SchemaField</code>. To change language, use <code>session.setLocale</code> and read the updated schema. Export validated data before disposing the session.</p><p><code>assertSafeDocumentUi</code> checks rendering metadata on import. An <code>untrusted_rendering</code> error calls for examining the reported property. Keep the default restrictions for external files. The application controlling content provenance owns the <code>trusted</code> decision.</p><h2 id="usage-3" tabindex="-1">Evolve multiple variants <a class="header-anchor" href="#usage-3" aria-label="Permalink to &quot;Evolve multiple variants {#usage-3}&quot;">​</a></h2><p><code>createFormDocumentProject</code> establishes a shared baseline. <code>createFormDocumentVariant</code> returns an updated project, so retain its result. <code>exportFormDocumentVariant</code> materializes the three documents of a named variant. On rename, check nested properties, column bindings and previously entered values in each variant.</p><p><code>createExtensionRegistry</code> collects design components, rendering components, editors and contracts separately. Duplicate names in the same registry cause an error. Add either a specialized family or the bundle containing it. Share that extension choice between import and compilation.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Split a canvas export and seed it with one value. Export the edited documents before releasing the session. <code>splitFormSchema</code> returns <code>ui</code>, <code>dataSchema</code> and <code>data</code>. <code>createFormDocument</code> turns these into a session exposing the form and compiled schema.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  splitFormSchema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createFormDocument,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ISchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/json-schema&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ISchema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  properties: { city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> session</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createFormDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  splitFormSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ schema }, { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">try</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  session.form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(session.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">exportDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">().data)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">finally</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  session.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">dispose</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Create a variant and serialize its three files. The original form keeps its own data.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  splitFormSchema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  assertSafeDocumentUi,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  visitUiNodes,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  generateFormDataSchema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createFormDocumentProject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createFormDocumentVariant,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  exportFormDocumentVariant,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  stringifyFormDocuments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parseFormDocuments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  compileFormDocuments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> docs</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> splitFormSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    schema: {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      properties: { city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Paris&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">assertSafeDocumentUi</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs.ui)</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">visitUiNodes</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs.ui, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">node</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(node.bind))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">generateFormDataSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs.ui))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> project</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createFormDocumentProject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> next</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createFormDocumentVariant</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(project, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> variant</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> exportFormDocumentVariant</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(next, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">variant.data.city </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;Lyon&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> files</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> stringifyFormDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(variant)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> restored</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseFormDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(files)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">compileFormDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(restored).schema, docs.data.city)</span></span></code></pre></div><p><a href="./json-schema.html"><code>@formivue/json-schema</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-formivue-transformer-1" tabindex="-1"><code>@formivue-design/formivue-transformer</code> <a class="header-anchor" href="#formivue-design-formivue-transformer-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-transformer\`&quot;">​</a></h2><details class="api-symbol"><summary><code>assertSafeDocumentCanvas</code> · Function</summary><pre><code>assertSafeDocumentCanvas(canvas, { trusted }?, formName?)

Parameters
  canvas: unknown
  { trusted }?: DocumentTrustOptions
  formName?: string

Returns
void</code></pre></details><details class="api-symbol"><summary><code>assertSafeDocumentUi</code> · Function</summary><p><a href="#usage-2">Compile or open a session</a></p><pre><code>assertSafeDocumentUi(ui, options?)

Parameters
  ui: UiDocument
  options?: DocumentTrustOptions

Returns
void</code></pre><strong>Example call</strong><pre><code>assertSafeDocumentUi(docs.ui)</code></pre></details><details class="api-symbol"><summary><code>canvasReconciliationChoices</code> · Export</summary><pre><code>canvasReconciliationChoices: {
  readonly rename: readonly [&quot;keep&quot;, &quot;follow&quot;];
  readonly added: readonly [&quot;add&quot;, &quot;separate&quot;, &quot;defer&quot;];
  readonly removed: readonly [&quot;detach&quot;, &quot;retain&quot;];
  readonly type: readonly [&quot;retain&quot;, &quot;adopt&quot;];
  readonly incompatible: readonly [&quot;retain&quot;, &quot;adopt&quot;];
}</code></pre></details><details class="api-symbol"><summary><code>chooseCanvasAction</code> · Function</summary><pre><code>chooseCanvasAction(change, path, choices?)

Parameters
  change: CanvasBindingChange
  path: DocumentDataPath
  choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;

Returns
CanvasReconciliationChoice</code></pre></details><details class="api-symbol"><summary><code>compileFormDocuments</code> · Function</summary><p><a href="#usage-2">Compile or open a session</a></p><pre><code>compileFormDocuments({ ui, dataSchema }, { contracts, hasComponent, schemaValidation, locale, trusted }?)

Parameters
  { ui, dataSchema }: Pick&lt;FormDocuments, &#39;ui&#39; | &#39;dataSchema&#39;&gt;
  { contracts, hasComponent, schemaValidation, locale, trusted }?: CompileFormDocumentOptions

Returns
{
  availableLocales: readonly string[];
  locale: string;
  form: JsonObject;
  schema: {
    type: &quot;object&quot;;
    properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
      [key: symbol]: any;
      [key: \`x-\${string}\`]: any;
      [key: \`x-\${number}\`]: any;
      version?: string;
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean;
      writeOnly?: boolean;
      type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
      enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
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
      $ref?: string;
      $namespace?: string;
      definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number;
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
      &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean;
      &quot;x-hidden&quot;?: boolean;
      &quot;x-disabled&quot;?: boolean;
      &quot;x-editable&quot;?: boolean;
      &quot;x-read-only&quot;?: boolean;
      &quot;x-read-pretty&quot;?: boolean;
      &quot;x-compile-omitted&quot;?: string[];
    }&gt;&gt;;
    version?: string | (string &amp; {});
    name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
    title?: any;
    description?: any;
    default?: any;
    readOnly?: boolean | (string &amp; {});
    writeOnly?: boolean | (string &amp; {});
    enum?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
    const?: any;
    multipleOf?: number | (string &amp; {});
    maximum?: number | (string &amp; {});
    exclusiveMaximum?: number | (string &amp; {});
    minimum?: number | (string &amp; {});
    exclusiveMinimum?: number | (string &amp; {});
    maxLength?: number | (string &amp; {});
    minLength?: number | (string &amp; {});
    pattern?: string | RegExp | (string &amp; {});
    maxItems?: number | (string &amp; {});
    minItems?: number | (string &amp; {});
    uniqueItems?: boolean | (string &amp; {});
    maxProperties?: number | (string &amp; {});
    minProperties?: number | (string &amp; {});
    required?: string | boolean | string[] | (string &amp; {});
    format?: string | (string &amp; {});
    $ref?: string | (string &amp; {});
    $namespace?: string | (string &amp; {});
    definitions?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
    items?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
    additionalItems?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
      [key: symbol]: any;
      [key: \`x-\${string}\`]: any;
      [key: \`x-\${number}\`]: any;
      version?: string;
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean;
      writeOnly?: boolean;
      type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
      enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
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
      $ref?: string;
      $namespace?: string;
      definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number;
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
      &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean;
      &quot;x-hidden&quot;?: boolean;
      &quot;x-disabled&quot;?: boolean;
      &quot;x-editable&quot;?: boolean;
      &quot;x-read-only&quot;?: boolean;
      &quot;x-read-pretty&quot;?: boolean;
      &quot;x-compile-omitted&quot;?: string[];
    }&gt;;
    patternProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
    additionalProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
      [key: symbol]: any;
      [key: \`x-\${string}\`]: any;
      [key: \`x-\${number}\`]: any;
      version?: string;
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean;
      writeOnly?: boolean;
      type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
      enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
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
      $ref?: string;
      $namespace?: string;
      definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number;
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
      &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean;
      &quot;x-hidden&quot;?: boolean;
      &quot;x-disabled&quot;?: boolean;
      &quot;x-editable&quot;?: boolean;
      &quot;x-read-only&quot;?: boolean;
      &quot;x-read-pretty&quot;?: boolean;
      &quot;x-compile-omitted&quot;?: string[];
    }&gt;;
    &quot;x-value&quot;?: any;
    &quot;x-index&quot;?: number | (string &amp; {});
    &quot;x-pattern&quot;?: any;
    &quot;x-display&quot;?: any;
    &quot;x-validator&quot;?: any;
    &quot;x-decorator&quot;?: any;
    &quot;x-decorator-props&quot;?: any;
    &quot;x-component&quot;?: any;
    &quot;x-component-props&quot;?: any;
    &quot;x-actions&quot;?: (string &amp; {}) | import(&quot;@formivue/actions&quot;).ActionDocument;
    &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
    &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
    &quot;x-content&quot;?: any;
    &quot;x-data&quot;?: any;
    &quot;x-visible&quot;?: boolean | (string &amp; {});
    &quot;x-hidden&quot;?: boolean | (string &amp; {});
    &quot;x-disabled&quot;?: boolean | (string &amp; {});
    &quot;x-editable&quot;?: boolean | (string &amp; {});
    &quot;x-read-only&quot;?: boolean | (string &amp; {});
    &quot;x-read-pretty&quot;?: boolean | (string &amp; {});
    &quot;x-compile-omitted&quot;?: string[] | (string &amp; {});
  };
  rowKeys: DocumentRowKey[];
  dependencies: DocumentDependency[];
  rowBindings: Map&lt;string, {
    path: readonly (string | null)[];
    columns: Record&lt;string, string[]&gt;;
  }&gt;;
  diagnostics: DocumentIssue[];
  validateBindings(data: JsonObject): DocumentIssue[];
}</code></pre><strong>Example call</strong><pre><code>compileFormDocuments(restored)</code></pre></details><details class="api-symbol"><summary><code>compileFormDocuments.validateBindings</code> · Method</summary><p>Check the current data against compiled field bindings before submission.</p><pre><code>compileFormDocuments.validateBindings(data)

Parameters
  data: JsonObject

Returns
DocumentIssue[]</code></pre><strong>Example call</strong><pre><code>compileFormDocuments.validateBindings(form.values)</code></pre></details><details class="api-symbol"><summary><code>createDocumentContractRegistry</code> · Function</summary><pre><code>createDocumentContractRegistry(extensions?)

Parameters
  extensions?: readonly DocumentContractExtension[]

Returns
DocumentContractRegistry</code></pre><strong>Example call</strong><pre><code>const contracts = createDocumentContractRegistry([advancedDocumentContracts])</code></pre></details><details class="api-symbol"><summary><code>createExtensionRegistry</code> · Function</summary><p>Build an isolated registry in host order. No global installation or mutation of plugins.</p><p><a href="#usage-3">Evolve multiple variants</a></p><pre><code>createExtensionRegistry&lt;M = unknown, D = M, S extends {
  id: string;
} = {
  id: string;
}, E = M&gt;(extensions?)

Parameters
  extensions?: readonly FormivueExtension&lt;M, D, S, E&gt;[]

Returns
{
  materials: Record&lt;string, M&gt;;
  components: Record&lt;string, D&gt;;
  settings: Record&lt;string, E&gt;;
  palette: ExtensionPaletteGroup[];
  sections: S[];
  documentContracts: DocumentContractRegistry;
}</code></pre><strong>Example call</strong><pre><code>const registry = createExtensionRegistry([chartExtension])</code></pre></details><details class="api-symbol"><summary><code>createFormDocument</code> · Function</summary><p><a href="#usage-2">Compile or open a session</a></p><pre><code>createFormDocument(documents, options?)

Parameters
  documents: FormDocuments
  options?: CompileFormDocumentOptions &amp; {
  revision?: number;
}

Returns
{
  form: import(&quot;@formivue/core&quot;).Form&lt;{
    [x: string]: any;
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
    operations: readonly import(&quot;@formivue/json-schema&quot;).JsonPatchOperation[];
  }): {
    revision: number;
    conflicts: string[];
  };
  resolveConflicts(keepDraft: boolean): void;
  dispose(): void;
} &amp; {
  availableLocales: readonly string[];
  locale: string;
  formProps: JsonObject;
  schema: {
    type: &quot;object&quot;;
    properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
      [key: symbol]: any;
      [key: \`x-\${string}\`]: any;
      [key: \`x-\${number}\`]: any;
      version?: string;
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean;
      writeOnly?: boolean;
      type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
      enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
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
      $ref?: string;
      $namespace?: string;
      definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number;
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
      &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean;
      &quot;x-hidden&quot;?: boolean;
      &quot;x-disabled&quot;?: boolean;
      &quot;x-editable&quot;?: boolean;
      &quot;x-read-only&quot;?: boolean;
      &quot;x-read-pretty&quot;?: boolean;
      &quot;x-compile-omitted&quot;?: string[];
    }&gt;&gt;;
    version?: string | (string &amp; {});
    name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
    title?: any;
    description?: any;
    default?: any;
    readOnly?: boolean | (string &amp; {});
    writeOnly?: boolean | (string &amp; {});
    enum?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
    const?: any;
    multipleOf?: number | (string &amp; {});
    maximum?: number | (string &amp; {});
    exclusiveMaximum?: number | (string &amp; {});
    minimum?: number | (string &amp; {});
    exclusiveMinimum?: number | (string &amp; {});
    maxLength?: number | (string &amp; {});
    minLength?: number | (string &amp; {});
    pattern?: string | RegExp | (string &amp; {});
    maxItems?: number | (string &amp; {});
    minItems?: number | (string &amp; {});
    uniqueItems?: boolean | (string &amp; {});
    maxProperties?: number | (string &amp; {});
    minProperties?: number | (string &amp; {});
    required?: string | boolean | string[] | (string &amp; {});
    format?: string | (string &amp; {});
    $ref?: string | (string &amp; {});
    $namespace?: string | (string &amp; {});
    definitions?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
    items?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
    additionalItems?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
      [key: symbol]: any;
      [key: \`x-\${string}\`]: any;
      [key: \`x-\${number}\`]: any;
      version?: string;
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean;
      writeOnly?: boolean;
      type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
      enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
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
      $ref?: string;
      $namespace?: string;
      definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number;
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
      &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean;
      &quot;x-hidden&quot;?: boolean;
      &quot;x-disabled&quot;?: boolean;
      &quot;x-editable&quot;?: boolean;
      &quot;x-read-only&quot;?: boolean;
      &quot;x-read-pretty&quot;?: boolean;
      &quot;x-compile-omitted&quot;?: string[];
    }&gt;;
    patternProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
    additionalProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
      [key: symbol]: any;
      [key: \`x-\${string}\`]: any;
      [key: \`x-\${number}\`]: any;
      version?: string;
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean;
      writeOnly?: boolean;
      type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
      enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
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
      $ref?: string;
      $namespace?: string;
      definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number;
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
      &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean;
      &quot;x-hidden&quot;?: boolean;
      &quot;x-disabled&quot;?: boolean;
      &quot;x-editable&quot;?: boolean;
      &quot;x-read-only&quot;?: boolean;
      &quot;x-read-pretty&quot;?: boolean;
      &quot;x-compile-omitted&quot;?: string[];
    }&gt;;
    &quot;x-value&quot;?: any;
    &quot;x-index&quot;?: number | (string &amp; {});
    &quot;x-pattern&quot;?: any;
    &quot;x-display&quot;?: any;
    &quot;x-validator&quot;?: any;
    &quot;x-decorator&quot;?: any;
    &quot;x-decorator-props&quot;?: any;
    &quot;x-component&quot;?: any;
    &quot;x-component-props&quot;?: any;
    &quot;x-actions&quot;?: (string &amp; {}) | import(&quot;@formivue/actions&quot;).ActionDocument;
    &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
    &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
    &quot;x-content&quot;?: any;
    &quot;x-data&quot;?: any;
    &quot;x-visible&quot;?: boolean | (string &amp; {});
    &quot;x-hidden&quot;?: boolean | (string &amp; {});
    &quot;x-disabled&quot;?: boolean | (string &amp; {});
    &quot;x-editable&quot;?: boolean | (string &amp; {});
    &quot;x-read-only&quot;?: boolean | (string &amp; {});
    &quot;x-read-pretty&quot;?: boolean | (string &amp; {});
    &quot;x-compile-omitted&quot;?: string[] | (string &amp; {});
  };
  diagnostics: DocumentIssue[];
  setLocale(locale?: string): void;
  exportDocuments(): FormDocuments;
}</code></pre><strong>Example call</strong><pre><code>const session = createFormDocument(
  splitFormSchema({ schema }, { city: &#39;Lyon&#39; }),
)</code></pre></details><details class="api-symbol"><summary><code>createFormDocumentProject</code> · Function</summary><p><a href="#usage-3">Evolve multiple variants</a></p><pre><code>createFormDocumentProject(source, options?)

Parameters
  source: UiDocument | FormDocuments
  options?: ProjectOptions

Returns
FormDocumentProject</code></pre><strong>Example call</strong><pre><code>const project = createFormDocumentProject(docs)</code></pre></details><details class="api-symbol"><summary><code>createFormDocumentVariant</code> · Function</summary><p><a href="#usage-3">Evolve multiple variants</a></p><pre><code>createFormDocumentVariant(project, name, from?)

Parameters
  project: FormDocumentProject
  name: string
  from?: string

Returns
FormDocumentProject</code></pre><strong>Example call</strong><pre><code>const next = createFormDocumentVariant(project, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>createTranslationEditor</code> · Function</summary><p>Local edits only. Never persist a resolved label from a fallback or a reference.</p><pre><code>createTranslationEditor&lt;T extends TranslationTarget&gt;(target, options?)

Parameters
  target: T
  options?: TranslationEditorOptions

Returns
TranslationEditor&lt;T[&#39;kind&#39;]&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-translation-editor.spec.ts#L61">Test excerpt</a></strong><pre><code>const editor = createTranslationEditor(
    { kind: &#39;ui&#39;, node: original, property: &#39;props.placeholder&#39; },
    { i18n },
  )</code></pre></details><details class="api-symbol"><summary><code>createTranslationPreviews</code> · Function</summary><p>Index the schema once for the whole matrix. Match constants without coercion.</p><pre><code>createTranslationPreviews(options)

Parameters
  options: TranslationEditorOptions

Returns
{
  forBinding: (binding?: TranslationModel[&quot;binding&quot;], rows?: TranslationModel[&quot;rows&quot;]) =&gt; {
    branch: (node: DataSchema) =&gt; Record&lt;string, unknown&gt;;
    preview: (target: TranslationTarget) =&gt; (rows?: readonly {
      locale: string;
      mode: TranslationEdit[&quot;mode&quot;];
      text?: string;
    }[]) =&gt; TranslationOrigin[];
  };
  branch: (node: DataSchema) =&gt; Record&lt;string, unknown&gt;;
  preview: (target: TranslationTarget) =&gt; (rows?: readonly {
    locale: string;
    mode: TranslationEdit[&quot;mode&quot;];
    text?: string;
  }[]) =&gt; TranslationOrigin[];
}</code></pre></details><details class="api-symbol"><summary><code>translationPreviews.forBinding</code> · Method</summary><p>Compute preview information for a binding with its repeated row context.</p><pre><code>translationPreviews.forBinding(binding?, rows?)

Parameters
  binding?: TranslationModel[&quot;binding&quot;]
  rows?: TranslationModel[&quot;rows&quot;]

Returns
{
    branch: (node: DataSchema) =&gt; Record&lt;string, unknown&gt;;
    preview: (target: TranslationTarget) =&gt; (rows?: readonly {
      locale: string;
      mode: TranslationEdit[&quot;mode&quot;];
      text?: string;
    }[]) =&gt; TranslationOrigin[];
  }</code></pre><strong>Example call</strong><pre><code>translationPreviews.forBinding(binding, rows)</code></pre></details><details class="api-symbol"><summary><code>translationPreviews.branch</code> · Method</summary><p>Inspect translation targets under a selected subtree.</p><pre><code>translationPreviews.branch(node)

Parameters
  node: DataSchema

Returns
Record&lt;string, unknown&gt;</code></pre><strong>Example call</strong><pre><code>translationPreviews.branch(node)</code></pre></details><details class="api-symbol"><summary><code>translationPreviews.preview</code> · Method</summary><p>Render a translation target for review before committing messages.</p><pre><code>translationPreviews.preview(target)

Parameters
  target: TranslationTarget

Returns
(rows?: readonly {
    locale: string;
    mode: TranslationEdit[&quot;mode&quot;];
    text?: string;
  }[]) =&gt; TranslationOrigin[]</code></pre><strong>Example call</strong><pre><code>translationPreviews.preview(target)</code></pre></details><details class="api-symbol"><summary><code>createTranslationReport</code> · Function</summary><p>Inventory only presentation owners. Never inspect data, defaults or arbitrary props.</p><pre><code>createTranslationReport(documents, options?)

Parameters
  documents: Pick&lt;FormDocuments, &#39;ui&#39; | &#39;dataSchema&#39;&gt;
  options?: CompileFormDocumentOptions

Returns
{
  coverage: {
    hidden: number;
    explicit: number;
    inherited: number;
    fallback: number;
    missing: number;
    locale: string;
    total: number;
    covered: number;
  }[];
  records: TranslationRecord[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/translation-report.spec.ts#L49">Test excerpt</a></strong><pre><code>const { records, coverage } = createTranslationReport(docs, { trusted: true })</code></pre></details><details class="api-symbol"><summary><code>defaultCanvasRenameChoice</code> · Function</summary><pre><code>defaultCanvasRenameChoice(path, change)

Parameters
  path: DocumentDataPath
  change: CanvasBindingChange

Returns
CanvasRenameChoice</code></pre></details><details class="api-symbol"><summary><code>exportFormDocumentVariant</code> · Function</summary><p><a href="#usage-3">Evolve multiple variants</a></p><pre><code>exportFormDocumentVariant(project, name, options?)

Parameters
  project: FormDocumentProject
  name: string
  options?: CompileFormDocumentOptions

Returns
FormDocuments</code></pre><strong>Example call</strong><pre><code>const variant = exportFormDocumentVariant(next, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>filterDocumentCanvas</code> · Function</summary><pre><code>filterDocumentCanvas(canvas, options?, formName?)

Parameters
  canvas: ITreeNode
  options?: DocumentTrustOptions
  formName?: string

Returns
ITreeNode</code></pre></details><details class="api-symbol"><summary><code>generateFormDataSchema</code> · Function</summary><p>Derives the schema from the UI&#39;s declared data dependencies.</p><pre><code>generateFormDataSchema(ui, options?)

Parameters
  ui: UiDocument
  options?: CompileFormDocumentOptions

Returns
FormDocuments[&#39;dataSchema&#39;]</code></pre><strong>Example call</strong><pre><code>generateFormDataSchema(docs.ui)</code></pre></details><details class="api-symbol"><summary><code>materializedCanvasPath</code> · Function</summary><pre><code>materializedCanvasPath(change, history)

Parameters
  change: CanvasBindingChange
  history: readonly DocumentPropertyChange[]

Returns
DocumentDataPath</code></pre></details><details class="api-symbol"><summary><code>materializeFormDocumentVariant</code> · Function</summary><p>Resolves a draft variant&#39;s UI without validating its example values.</p><pre><code>materializeFormDocumentVariant(project, name, options?)

Parameters
  project: FormDocumentProject
  name: string
  options?: CompileFormDocumentOptions

Returns
FormDocuments</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L778">Test excerpt</a></strong><pre><code>const historical = materializeFormDocumentVariant(
      restored.project.value,
      &#39;Historical&#39;,
    )</code></pre></details><details class="api-symbol"><summary><code>moveFormDocumentProperty</code> · Function</summary><pre><code>moveFormDocumentProperty(project, name, change, options?)

Parameters
  project: FormDocumentProject
  name: string
  change: DocumentPropertyMove
  options?: CompileFormDocumentOptions

Returns
{
  project: FormDocumentProject;
  impact: {
    from: string;
    to: string;
    componentIds: string[];
    createdObjects: string[];
    dependencies: DocumentDependency[];
  };
}</code></pre></details><details class="api-symbol"><summary><code>parseDocumentBindingExpression</code> · Function</summary><pre><code>parseDocumentBindingExpression(value)

Parameters
  value: string

Returns
string | undefined</code></pre></details><details class="api-symbol"><summary><code>parseFormDocuments</code> · Function</summary><p><a href="#usage-1">Choose a conversion</a></p><pre><code>parseFormDocuments(files, options?)

Parameters
  files: FormDocumentJson
  options?: DocumentTrustOptions

Returns
FormDocuments</code></pre><strong>Example call</strong><pre><code>const restored = parseFormDocuments(files)</code></pre></details><details class="api-symbol"><summary><code>planVariantReconciliation</code> · Function</summary><pre><code>planVariantReconciliation(history, changes, choices?)

Parameters
  history: readonly DocumentPropertyChange[]
  changes: readonly CanvasBindingChange[]
  choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;

Returns
VariantReconciliation</code></pre></details><details class="api-symbol"><summary><code>prepareFormDocumentReconciliation</code> · Function</summary><p>Compare a canvas generation with the canonical UI before adopting it.</p><pre><code>prepareFormDocumentReconciliation(project, documents, options?)

Parameters
  project: FormDocumentProject
  documents: FormDocuments
  options?: CompileFormDocumentOptions

Returns
{
  changes: CanvasBindingChange[];
  migrate: (variant: Pick&lt;FormDocumentVariant, &quot;renames&quot; | &quot;uiOverrides&quot; | &quot;dataSchema&quot; | &quot;data&quot;&gt;, choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;, canonical?: boolean, { restoreMissingSchema, applied }?: {
    restoreMissingSchema?: boolean;
    applied?: Pick&lt;FormDocumentVariant, &quot;dataSchema&quot; | &quot;data&quot; | &quot;renames&quot;&gt;;
  }) =&gt; {
    ui: UiDocument;
    uiOverrides: CanvasNodeOverride[];
    renames: readonly DocumentPropertyChange[];
    dataChanges: Pick&lt;FormDocuments, &quot;dataSchema&quot; | &quot;data&quot;&gt;;
  };
  resolve(choices?: Readonly&lt;Record&lt;string, Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;&gt;&gt;): {
    project: FormDocumentProject;
    diagnostics: {
      variant: string;
      issues: readonly DocumentIssue[];
    }[];
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L675">Test excerpt</a></strong><pre><code>prepareFormDocumentReconciliation(project, canvas)</code></pre></details><details class="api-symbol"><summary><code>prepareFormDocumentReconciliation.migrate</code> · Method</summary><p>Apply reviewed path decisions to a data variant during schema migration.</p><pre><code>prepareFormDocumentReconciliation.migrate(variant, choices?, canonical?, { restoreMissingSchema, applied }?)

Parameters
  variant: Pick&lt;FormDocumentVariant, &quot;renames&quot; | &quot;uiOverrides&quot; | &quot;dataSchema&quot; | &quot;data&quot;&gt;
  choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;
  canonical?: boolean
  { restoreMissingSchema, applied }?: {
    restoreMissingSchema?: boolean;
    applied?: Pick&lt;FormDocumentVariant, &quot;dataSchema&quot; | &quot;data&quot; | &quot;renames&quot;&gt;;
  }

Returns
{
    ui: UiDocument;
    uiOverrides: CanvasNodeOverride[];
    renames: readonly DocumentPropertyChange[];
    dataChanges: Pick&lt;FormDocuments, &quot;dataSchema&quot; | &quot;data&quot;&gt;;
  }</code></pre><strong>Example call</strong><pre><code>prepareFormDocumentReconciliation.migrate(variant, choices)</code></pre></details><details class="api-symbol"><summary><code>prepareFormDocumentReconciliation.resolve</code> · Method</summary><p>Resolve pending mapping decisions before accepting the reconciled documents.</p><pre><code>prepareFormDocumentReconciliation.resolve(choices?)

Parameters
  choices?: Readonly&lt;Record&lt;string, Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;&gt;&gt;

Returns
{
    project: FormDocumentProject;
    diagnostics: {
      variant: string;
      issues: readonly DocumentIssue[];
    }[];
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L675">Test excerpt</a></strong><pre><code>const result = prepareFormDocumentReconciliation(project, canvas).resolve()</code></pre></details><details class="api-symbol"><summary><code>reconcileFormDocumentProject</code> · Function</summary><p>Rechecks the saved variants against the next canvas export before adopting it.</p><pre><code>reconcileFormDocumentProject(project, documents, options?)

Parameters
  project: FormDocumentProject
  documents: FormDocuments
  options?: CompileFormDocumentOptions

Returns
{
  project: FormDocumentProject;
  diagnostics: {
    variant: string;
    issues: readonly DocumentIssue[];
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>reconcileVariantData</code> · Function</summary><pre><code>reconcileVariantData(draft, plan)

Parameters
  draft: FormDocuments[&#39;data&#39;]
  plan: VariantReconciliation

Returns
import(&quot;@formivue/json-schema&quot;).JsonObject</code></pre></details><details class="api-symbol"><summary><code>reconcileVariantSchema</code> · Function</summary><pre><code>reconcileVariantSchema(draft, plan)

Parameters
  draft: FormDocuments[&#39;dataSchema&#39;]
  plan: VariantReconciliation

Returns
{
  [keyword: string]: unknown;
  &#39;x-i18n&#39;?: import(&quot;@formivue/json-schema&quot;).DocumentTranslations&lt;import(&quot;@formivue/json-schema&quot;).DataText&gt;;
  type?: string | string[];
  properties?: Record&lt;string, DataSchema&gt;;
  items?: DataSchema;
  prefixItems?: DataSchema[];
  required?: string[];
  $ref?: string;
  allOf?: DataSchema[];
  anyOf?: DataSchema[];
  oneOf?: DataSchema[];
}</code></pre></details><details class="api-symbol"><summary><code>refreshDocumentFields</code> · Function</summary><pre><code>refreshDocumentFields(form, before, after)

Parameters
  form: Form
  before: ISchema
  after: ISchema

Returns
void</code></pre></details><details class="api-symbol"><summary><code>renameFormDocumentProperty</code> · Function</summary><p>Prepares a validated project and report without mutating the input project or its sessions.</p><pre><code>renameFormDocumentProperty(project, name, { path, key }, options?)

Parameters
  project: FormDocumentProject
  name: string
  { path, key }: DocumentPropertyRename
  options?: CompileFormDocumentOptions

Returns
{
  project: FormDocumentProject;
  impact: {
    from: string;
    to: string;
    componentIds: string[];
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L625">Test excerpt</a></strong><pre><code>renameFormDocumentProperty(
    project,
    &#39;uk&#39;,
    { path: [&#39;city&#39;], key: &#39;town&#39; },
    { locale: &#39;en&#39; },
  )</code></pre></details><details class="api-symbol"><summary><code>replaceCanvasUiTranslations</code> · Function</summary><p>Replace the view layer only, preserving the original locale spelling and model texts.</p><pre><code>replaceCanvasUiTranslations(translations, updated?)

Parameters
  translations: unknown
  updated?: UiTranslations

Returns
Record&lt;string, {
  field?: import(&quot;@formivue/json-schema&quot;).DataText;
  props?: Partial&lt;Record&lt;keyof typeof uiTextShape.props, string&gt;&gt;;
} &amp; import(&quot;@formivue/json-schema&quot;).DataText&gt;</code></pre></details><details class="api-symbol"><summary><code>splitCanvasTranslations</code> · Function</summary><pre><code>splitCanvasTranslations(translations?, isVoid?)

Parameters
  translations?: unknown
  isVoid?: boolean

Returns
{
  model: import(&quot;@formivue/json-schema&quot;).DocumentTranslations&lt;import(&quot;@formivue/json-schema&quot;).DataText&gt;;
  ui: UiTranslations;
}</code></pre></details><details class="api-symbol"><summary><code>splitFormSchema</code> · Function</summary><p><a href="#usage-1">Choose a conversion</a></p><pre><code>splitFormSchema(legacy, values?, { contracts }?)

Parameters
  legacy: IFormivueSchema
  values?: JsonObject
  { contracts }?: DocumentContractOptions

Returns
FormDocuments</code></pre><strong>Example call</strong><pre><code>const docs = splitFormSchema(
  {
    schema: {
      type: &#39;object&#39;,
      properties: { city: { type: &#39;string&#39;, &#39;x-component&#39;: &#39;Input&#39; } },
    },
  },
  { city: &#39;Paris&#39; },
)</code></pre></details><details class="api-symbol"><summary><code>stringifyFormDocuments</code> · Function</summary><p><a href="#usage-1">Choose a conversion</a></p><pre><code>stringifyFormDocuments({ ui, dataSchema, data })

Parameters
  { ui, dataSchema, data }: FormDocuments

Returns
FormDocumentJson</code></pre><strong>Example call</strong><pre><code>const files = stringifyFormDocuments(variant)</code></pre></details><details class="api-symbol"><summary><code>transformToFormDocuments</code> · Function</summary><p><a href="#usage-1">Choose a conversion</a></p><pre><code>transformToFormDocuments(tree, values?, options?)

Parameters
  tree: ITreeNode
  values?: JsonObject
  options?: DocumentContractOptions

Returns
FormDocuments</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L617">Test excerpt</a></strong><pre><code>const docs = transformToFormDocuments(tree, { city: &#39;Paris&#39; })</code></pre></details><details class="api-symbol"><summary><code>transformToSchema</code> · Function</summary><p><a href="#usage-1">Choose a conversion</a></p><pre><code>transformToSchema(node, options?)

Parameters
  node: ITreeNode
  options?: ITransformerOptions

Returns
IFormivueSchema</code></pre><strong>Example call</strong><pre><code>transformToSchema(canvas)</code></pre></details><details class="api-symbol"><summary><code>transformToTreeNode</code> · Function</summary><p><a href="#usage-1">Choose a conversion</a></p><pre><code>transformToTreeNode(formivue?, options?)

Parameters
  formivue?: IFormivueSchema
  options?: ITransformerOptions

Returns
ITreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-trust.spec.ts#L139">Test excerpt</a></strong><pre><code>const tree = transformToTreeNode(exported, {
    designableFormName: &#39;CustomForm&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>translationPreview</code> · Function</summary><p>Prepare once per dialog. Apply draft rows before resolving any fallback.</p><pre><code>translationPreview(target, options)

Parameters
  target: TranslationTarget
  options: TranslationEditorOptions

Returns
(rows?: readonly {
  locale: string;
  mode: TranslationEdit[&quot;mode&quot;];
  text?: string;
}[]) =&gt; TranslationOrigin[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-translation-editor.spec.ts#L240">Test excerpt</a></strong><pre><code>const preview = translationPreview(target, options)</code></pre></details><details class="api-symbol"><summary><code>translationProperties</code> · Function</summary><p>Enumerates legal annotation paths, not the material&#39;s supported settings.</p><pre><code>translationProperties&lt;K extends keyof Owners&gt;(kind)

Parameters
  kind: K

Returns
Extract&lt;TranslationTarget, {
  kind: K;
}&gt;[&quot;property&quot;][]</code></pre></details><details class="api-symbol"><summary><code>uiTextShape</code> · Export</summary><pre><code>uiTextShape: {
  readonly field: {
    readonly title: true;
    readonly description: true;
  };
  readonly props: {
    readonly placeholder: true;
    readonly label: true;
    readonly &#39;aria-label&#39;: true;
    readonly tooltip: true;
    readonly help: true;
    readonly text: true;
    readonly title: true;
    readonly description: true;
  };
}</code></pre></details><details class="api-symbol"><summary><code>visitUiNodes</code> · Function</summary><pre><code>visitUiNodes(ui, visit)

Parameters
  ui: UiDocument
  visit: (node: UiDocumentNode, scope: DocumentDataPath, path: DocumentDataPath, parent?: UiDocumentNode) =&gt; void

Returns
void</code></pre><strong>Example call</strong><pre><code>visitUiNodes(docs.ui, (node) =&gt; console.log(node.bind))</code></pre></details>`,68)])])}const h=e(s,[["render",i]]);export{d as __pageData,h as default};
