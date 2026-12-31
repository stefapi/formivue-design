import{_ as n,o as s,c as t,a2 as o}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/connectors","description":"","frontmatter":{},"headers":[],"params":{"pkg":"connectors"},"relativePath":"guide/api/connectors.md","filePath":"guide/api/[pkg].md"}'),a={name:"guide/api/connectors.md"};function r(i,e,c,d,l,p){return s(),t("div",null,[...e[0]||(e[0]=[o(`<h1 id="formivue-connectors" tabindex="-1">@formivue/connectors <a class="header-anchor" href="#formivue-connectors" aria-label="Permalink to &quot;@formivue/connectors&quot;">​</a></h1><p>Build a request with <code>connectorRequest</code>, send it through the host transport and map the response with <code>mapConnectorResponse</code>.</p><h2 id="usage-1" tabindex="-1">Choose the right level of testing <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choose the right level of testing {#usage-1}&quot;">​</a></h2><p><code>previewConnectorRequest</code> builds a preview without invoking the transport. Check the URL, field-derived parameters and missing secrets. <code>inspectConnector</code> calls the transport when secrets are available and returns diagnostics including HTTP status. This inspector handles empty 204 or 205 responses without reading JSON.</p><p><code>testConnector</code> sends a request without requiring output configuration and returns <code>status</code> and <code>data</code>. <code>executeConnector</code> also validates the output and maps the response. Both functions expect a successful HTTP response with JSON content. If the network test succeeds but execution fails, inspect the output paths.</p><h2 id="usage-2" tabindex="-1">Bind the response to the form <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Bind the response to the form {#usage-2}&quot;">​</a></h2><p><code>mapConnectorResponse</code> lets you test a local sample. For a response containing <code>result.cities</code>, point <code>output.path</code> at that array and supply the label and value keys of each row. In the <code>options</code> branch, update the field’s choices. In the <code>value</code> branch, write the scalar to <code>output.field</code>.</p><p><code>createConnectorSecrets</code> holds values in memory for one session. Its key includes the ID, method, URL, header name and scheme. Changing the URL can therefore make a secret unavailable. Pass <code>connectorSecrets.resolve</code> to the operation and use <code>connectorSecrets.clear</code> when leaving the project.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Map a sample HTTP response without making a network request. Only the scalar branch writes to the form. <code>output.path</code> selects the response value and <code>output.field</code> identifies the destination. For a choice list, use the <code>options</code> branch to populate the field’s data source.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { mapConnectorResponse, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RestConnector } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/connectors&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> source</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RestConnector</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;lookup&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  method: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;GET&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  url: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;/api/city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parameters: [],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  output: { kind: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;value&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, field: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, path: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;result.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> mapped</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> mapConnectorResponse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(source, { result: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (mapped.kind </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">===</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;value&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(source.output.field, mapped.value)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-connectors-1" tabindex="-1"><code>@formivue/connectors</code> <a class="header-anchor" href="#formivue-connectors-1" aria-label="Permalink to &quot;\`@formivue/connectors\`&quot;">​</a></h2><details class="api-symbol"><summary><code>bodyComparisons</code> · Export</summary><pre><code>bodyComparisons: readonly [&quot;eq&quot;, &quot;ne&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;]</code></pre></details><details class="api-symbol"><summary><code>bodyMime</code> · Export</summary><pre><code>bodyMime: {
  readonly text: &quot;text/plain&quot;;
  readonly xml: &quot;application/xml&quot;;
  readonly urlencoded: &quot;application/x-www-form-urlencoded&quot;;
  readonly multipart: &quot;multipart/form-data&quot;;
}</code></pre></details><details class="api-symbol"><summary><code>bodyOperations</code> · Export</summary><pre><code>bodyOperations: readonly [&quot;add&quot;, &quot;subtract&quot;, &quot;multiply&quot;, &quot;divide&quot;]</code></pre></details><details class="api-symbol"><summary><code>connectorInputPaths</code> · Function</summary><pre><code>connectorInputPaths(request)

Parameters
  request: Pick&lt;ConnectorRequest, &#39;parameters&#39; | &#39;body&#39;&gt;

Returns
string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L67">Test excerpt</a></strong><pre><code>connectorInputPaths(item)</code></pre></details><details class="api-symbol"><summary><code>connectorListPaths</code> · Function</summary><pre><code>connectorListPaths(body)

Parameters
  body: ConnectorBody

Returns
string[]</code></pre></details><details class="api-symbol"><summary><code>connectorReactionSource</code> · Function</summary><pre><code>connectorReactionSource(connector, transport, resolve?)

Parameters
  connector: RestConnector
  transport: ConnectorTransport
  resolve?: ResolveHeader

Returns
{
  id: string;
  method: &quot;GET&quot; | &quot;POST&quot;;
  output: {
    field: string;
    path: string;
    kind: &quot;value&quot;;
  } | {
    field: string;
    path: string;
    kind: &quot;options&quot;;
    label: string;
    value: string;
  };
  inputs: string[];
  execute(read: (path: string) =&gt; unknown, signal: AbortSignal): Promise&lt;ConnectorResult&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>connectorReactionSource.execute</code> · Method</summary><p>Resolve inputs through the supplied reader and forward cancellation to the request.</p><pre><code>connectorReactionSource.execute(read, signal)

Parameters
  read: (path: string) =&gt; unknown
  signal: AbortSignal

Returns
Promise&lt;ConnectorResult&gt;</code></pre><strong>Example call</strong><pre><code>connectorReactionSource.execute(read, controller.signal)</code></pre></details><details class="api-symbol"><summary><code>connectorRequest</code> · Function</summary><pre><code>connectorRequest(connector, read, resolve?)

Parameters
  connector: RestConnector
  read: (field: string) =&gt; unknown
  resolve?: ResolveHeader

Returns
{
  url: string;
  init: RequestInit;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L65">Test excerpt</a></strong><pre><code>const { url, init } = connectorRequest(item, read, resolve)</code></pre></details><details class="api-symbol"><summary><code>createConnectorReader</code> · Function</summary><p>Resolve scoped body variables exclusively from data exposed by the host.</p><pre><code>createConnectorReader(read, scope)

Parameters
  read: (field: string) =&gt; unknown
  scope: {
  context?: Record&lt;string, unknown&gt;;
  steps?: Record&lt;string, unknown&gt;;
}

Returns
(key: string) =&gt; unknown</code></pre></details><details class="api-symbol"><summary><code>createConnectorSecrets</code> · Function</summary><p><a href="#usage-2">Bind the response to the form</a></p><pre><code>createConnectorSecrets()

Parameters
  None

Returns
{
  resolve: ResolveHeader;
  set: (c: ConnectorRequest, h: SecretHeader, value: string) =&gt; void;
  clear: () =&gt; void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/connectors.spec.ts#L119">Test excerpt</a></strong><pre><code>const secrets = createConnectorSecrets()</code></pre></details><details class="api-symbol"><summary><code>connectorSecrets.resolve</code> · Method</summary><p>Look up the runtime secret for one header when constructing the request.</p><p><a href="#usage-2">Bind the response to the form</a></p><pre><code>connectorSecrets.resolve(connector, header)

Parameters
  connector: ConnectorRequest
  header: SecretHeader

Returns
string | undefined</code></pre><strong>Example call</strong><pre><code>connectorSecrets.resolve(connector, header)</code></pre></details><details class="api-symbol"><summary><code>connectorSecrets.set</code> · Method</summary><p>Associate a runtime value with a connector header. Keep credentials outside saved JSON.</p><pre><code>connectorSecrets.set(c, h, value)

Parameters
  c: ConnectorRequest
  h: SecretHeader
  value: string

Returns
void</code></pre><strong>Example call</strong><pre><code>connectorSecrets.set(connector, header, token)</code></pre></details><details class="api-symbol"><summary><code>connectorSecrets.clear</code> · Method</summary><p>Remove cached header values when ending the user session.</p><p><a href="#usage-2">Bind the response to the form</a></p><pre><code>connectorSecrets.clear()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>connectorSecrets.clear()</code></pre></details><details class="api-symbol"><summary><code>executeConnector</code> · Function</summary><p><a href="#usage-1">Choose the right level of testing</a></p><pre><code>executeConnector(connector, read, transport, signal?, resolve?, parameters?)

Parameters
  connector: RestConnector
  read: (field: string) =&gt; unknown
  transport: ConnectorTransport
  signal?: AbortSignal
  resolve?: ResolveHeader
  parameters?: Readonly&lt;Record&lt;string, ConnectorScalar&gt;&gt;

Returns
Promise&lt;ConnectorResult&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L243">Test excerpt</a></strong><pre><code>await executeConnector(connector, read, send)</code></pre></details><details class="api-symbol"><summary><code>inspectConnector</code> · Function</summary><p><a href="#usage-1">Choose the right level of testing</a></p><pre><code>inspectConnector(item, read, transport, signal?, resolve?)

Parameters
  item: ConnectorRequest
  read: (path: string) =&gt; unknown
  transport: ConnectorTransport
  signal?: AbortSignal
  resolve?: ResolveHeader

Returns
Promise&lt;ConnectorInspection&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/formats.spec.ts#L100">Test excerpt</a></strong><pre><code>const report = await inspectConnector(item, read, send)</code></pre></details><details class="api-symbol"><summary><code>mapConnectorResponse</code> · Function</summary><p><a href="#usage-2">Bind the response to the form</a></p><pre><code>mapConnectorResponse(connector, response)

Parameters
  connector: RestConnector
  response: unknown

Returns
ConnectorResult</code></pre><strong>Example call</strong><pre><code>const mapped = mapConnectorResponse(source, { result: { city: &#39;Tours&#39; } })</code></pre></details><details class="api-symbol"><summary><code>previewConnectorRequest</code> · Function</summary><p><a href="#usage-1">Choose the right level of testing</a></p><pre><code>previewConnectorRequest(item, read, resolve?)

Parameters
  item: ConnectorRequest
  read: (path: string) =&gt; unknown
  resolve?: ResolveHeader

Returns
ConnectorPreview</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/formats.spec.ts#L35">Test excerpt</a></strong><pre><code>previewConnectorRequest(xml, read)</code></pre></details><details class="api-symbol"><summary><code>requiresSecret</code> · Function</summary><pre><code>requiresSecret(name)

Parameters
  name: string

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>resolveConnectorBody</code> · Function</summary><pre><code>resolveConnectorBody(body, read)

Parameters
  body: ConnectorJsonBody
  read: (field: string) =&gt; unknown

Returns
ConnectorJson

resolveConnectorBody(body, read)

Parameters
  body: ConnectorFormatBody
  read: (field: string) =&gt; unknown

Returns
string | FormData

resolveConnectorBody(body, read)

Parameters
  body: ConnectorBody
  read: (field: string) =&gt; unknown

Returns
ConnectorJson | FormData</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L90">Test excerpt</a></strong><pre><code>const result = resolveConnectorBody(
    { kind: &#39;json&#39;, value: amount },
    () =&gt; rows,
  )</code></pre></details><details class="api-symbol"><summary><code>testConnector</code> · Function</summary><p><a href="#usage-1">Choose the right level of testing</a></p><pre><code>testConnector(connector, read, transport, signal?, resolve?)

Parameters
  connector: ConnectorRequest
  read: (field: string) =&gt; unknown
  transport: ConnectorTransport
  signal?: AbortSignal
  resolve?: ResolveHeader

Returns
Promise&lt;{
  status: number;
  data: unknown;
}&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L242">Test excerpt</a></strong><pre><code>await testConnector(connector, read, send)</code></pre></details><details class="api-symbol"><summary><code>validateConnector</code> · Function</summary><pre><code>validateConnector(input)

Parameters
  input: unknown

Returns
asserts input is RestConnector</code></pre></details><details class="api-symbol"><summary><code>validateConnectorBody</code> · Function</summary><pre><code>validateConnectorBody(body)

Parameters
  body: unknown

Returns
asserts body is ConnectorBody</code></pre></details><details class="api-symbol"><summary><code>validateConnectorDocument</code> · Function</summary><pre><code>validateConnectorDocument(input)

Parameters
  input: unknown

Returns
asserts input is ConnectorDocument</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L56">Test excerpt</a></strong><pre><code>validateConnectorDocument(restored)</code></pre></details>`,37)])])}const m=n(a,[["render",r]]);export{u as __pageData,m as default};
