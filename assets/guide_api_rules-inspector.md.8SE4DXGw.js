import{_ as s,o as a,c as r,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue/rules-inspector","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rules-inspector"},"relativePath":"guide/api/rules-inspector.md","filePath":"guide/api/[pkg].md"}'),n={name:"guide/api/rules-inspector.md"};function i(o,e,c,l,d,p){return a(),r("div",null,[...e[0]||(e[0]=[t(`<h1 id="formivue-rules-inspector" tabindex="-1">@formivue/rules-inspector <a class="header-anchor" href="#formivue-rules-inspector" aria-label="Permalink to &quot;@formivue/rules-inspector&quot;">​</a></h1><p>Collect rule traces in memory with <code>createRuleInspector</code> for debugging.</p><h2 id="usage-1" tabindex="-1">Read a trace in context <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Read a trace in context {#usage-1}&quot;">​</a></h2><p><code>createRuleInspector</code> takes a positive integer limit, defaulting to 50. Connect <code>ruleInspector.onTrace</code> to the engine’s <code>onTrace</code> option before starting. History puts the latest pass first. It counts passes, each of which can contain several rule evaluations.</p><p><code>current</code> represents current results by rule and row. A field mount may concern a single row while a full pass replaces the current view. To explain why a delivery field became required, locate the row, inspect the condition read and compare it with the action recorded in that pass.</p><h2 id="usage-2" tabindex="-1">Isolate two runs <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Isolate two runs {#usage-2}&quot;">​</a></h2><p><code>ruleInspector.clearHistory</code> removes past passes but retains current results. <code>ruleInspector.reset</code> clears both. Use the former to inspect the next click and the latter to change projects. The function returned by <code>ruleInspector.subscribe</code> removes the UI listener. Stop the engine too if the scenario owns its instance.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Pass the inspector callback to the engine. Supply a rule document to inspect the last ten evaluations without storing them remotely. <code>limit</code> is a positive integer, defaulting to 50. <code>history[0]</code> is the latest trace. <code>subscribe(listener)</code> returns an unsubscribe function.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createRuleInspector } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules-inspector&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createRuleEngine, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RuleDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> inspect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> inspector</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createRuleInspector</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ limit: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ form, rules, onTrace: inspector.onTrace }).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">evaluate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> inspector.history</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./rules.html"><code>@formivue/rules</code></a> · <a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-rules-inspector-1" tabindex="-1"><code>@formivue/rules-inspector</code> <a class="header-anchor" href="#formivue-rules-inspector-1" aria-label="Permalink to &quot;\`@formivue/rules-inspector\`&quot;">​</a></h2><details class="api-symbol"><summary><code>awaitScenarioRequests</code> · Function</summary><pre><code>awaitScenarioRequests(wait, ms, signal?)

Parameters
  wait: RequestWaiter | undefined
  ms: number
  signal?: AbortSignal

Returns
Promise&lt;ScenarioOutput&gt;</code></pre></details><details class="api-symbol"><summary><code>createRuleInspector</code> · Function</summary><p><a href="#usage-1">Read a trace in context</a></p><pre><code>createRuleInspector({ limit }?)

Parameters
  { limit }?: {
  limit?: number;
}

Returns
{
  onTrace: (trace: RuleTrace) =&gt; void;
  readonly history: readonly Inspection[];
  readonly current: RuleEvaluation[];
  subscribe(listener: () =&gt; void): () =&gt; void;
  clearHistory(): void;
  reset(): void;
}</code></pre><strong>Example call</strong><pre><code>const inspector = createRuleInspector({ limit: 10 })</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.onTrace</code> · Method</summary><p>Feed a rule execution trace into the inspector for later analysis.</p><p><a href="#usage-1">Read a trace in context</a></p><pre><code>ruleInspector.onTrace(trace)

Parameters
  trace: RuleTrace

Returns
void</code></pre><strong>Example call</strong><pre><code>ruleInspector.onTrace(trace)</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.subscribe</code> · Method</summary><p>Refresh a panel when inspector state changes. Release the listener on unmount.</p><p><a href="#usage-2">Isolate two runs</a></p><pre><code>ruleInspector.subscribe(listener)

Parameters
  listener: () =&gt; void

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>ruleInspector.subscribe(() =&gt; refreshPanel())</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.clearHistory</code> · Method</summary><p>Remove recorded events before starting a fresh diagnostic run.</p><p><a href="#usage-2">Isolate two runs</a></p><pre><code>ruleInspector.clearHistory()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>ruleInspector.clearHistory()</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.reset</code> · Method</summary><p>Reset inspector state when switching scenarios.</p><p><a href="#usage-2">Isolate two runs</a></p><pre><code>ruleInspector.reset()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>ruleInspector.reset()</code></pre></details><details class="api-symbol"><summary><code>createScenarioRequestCheck</code> · Function</summary><pre><code>createScenarioRequestCheck(expected, baseURL)

Parameters
  expected: ScenarioRequestExpectations
  baseURL: string

Returns
{
  observe(method: string, address: string, details?: ScenarioRequestDetails): void;
  result(): ScenarioRequestResult;
}</code></pre></details><details class="api-symbol"><summary><code>scenarioRequestCheck.observe</code> · Method</summary><p>Record a request for comparison with the scenario’s expectations.</p><pre><code>scenarioRequestCheck.observe(method, address, details?)

Parameters
  method: string
  address: string
  details?: ScenarioRequestDetails

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/src/__tests__/request-differences.spec.ts#L25">Test excerpt</a></strong><pre><code>check.observe(&#39;POST&#39;, &#39;/save&#39;, {
      body: [{ id: 2 }, { id: 1, qty, password: &#39;secret&#39; }],
    })</code></pre></details><details class="api-symbol"><summary><code>scenarioRequestCheck.result</code> · Method</summary><p>Read the request check after pending scenario requests finish.</p><pre><code>scenarioRequestCheck.result()

Parameters
  None

Returns
ScenarioRequestResult</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/src/__tests__/request-differences.spec.ts#L32">Test excerpt</a></strong><pre><code>check.result()</code></pre></details><details class="api-symbol"><summary><code>createScenarioRequestResolver</code> · Function</summary><pre><code>createScenarioRequestResolver(mocks, baseURL)

Parameters
  mocks: ScenarioRequestMock[]
  baseURL: string

Returns
(method: string, path: string) =&gt; ScenarioRequestMock</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/src/__tests__/scenarios.spec.ts#L328">Test excerpt</a></strong><pre><code>const next = createScenarioRequestResolver(mocks, base)</code></pre></details><details class="api-symbol"><summary><code>MAX_SCENARIO_DELAY_MS</code> · Export</summary><pre><code>MAX_SCENARIO_DELAY_MS = 2147483647</code></pre></details><details class="api-symbol"><summary><code>remapRequestArrayOverrides</code> · Function</summary><pre><code>remapRequestArrayOverrides(before, after, overrides)

Parameters
  before: unknown
  after: unknown
  overrides: Overrides

Returns
Overrides</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/src/__tests__/request-array-edits.spec.ts#L39">Test excerpt</a></strong><pre><code>remapRequestArrayOverrides(before, after, options)</code></pre></details><details class="api-symbol"><summary><code>reorderRequestArrayOverrides</code> · Function</summary><pre><code>reorderRequestArrayOverrides(overrides, path, indices)

Parameters
  overrides: Overrides
  path: string
  indices: readonly (number | null)[]

Returns
Overrides</code></pre></details><details class="api-symbol"><summary><code>replayRuleScenarios</code> · Function</summary><pre><code>replayRuleScenarios(scenarios, open, signal?)

Parameters
  scenarios: RuleScenario[]
  open: (input: RuleScenario[&#39;input&#39;], requestMocks?: ScenarioRequestMock[], expectedRequests?: ScenarioRequestExpectations) =&gt; ScenarioSession | Promise&lt;ScenarioSession&gt;
  signal?: AbortSignal

Returns
Promise&lt;ScenarioResult[]&gt;</code></pre></details><details class="api-symbol"><summary><code>requestArrayAt</code> · Function</summary><pre><code>requestArrayAt(body, path)

Parameters
  body: unknown
  path: string

Returns
unknown[]</code></pre></details><details class="api-symbol"><summary><code>requestArrayKeyFields</code> · Function</summary><pre><code>requestArrayKeyFields(rows)

Parameters
  rows: unknown[]

Returns
string[]

requestArrayKeyFields(rows, nested)

Parameters
  rows: unknown[]
  nested: true

Returns
ScenarioIdentityField[]</code></pre></details><details class="api-symbol"><summary><code>requestArrayPaths</code> · Function</summary><pre><code>requestArrayPaths(body)

Parameters
  body: unknown

Returns
string[]</code></pre></details><details class="api-symbol"><summary><code>runRuleScenarios</code> · Function</summary><pre><code>runRuleScenarios(scenarios, simulate, signal?)

Parameters
  scenarios: RuleScenario[]
  simulate: (input: RuleScenario[&#39;input&#39;]) =&gt; ScenarioOutput | Promise&lt;ScenarioOutput&gt;
  signal?: AbortSignal

Returns
Promise&lt;ScenarioResult[]&gt;</code></pre></details><details class="api-symbol"><summary><code>SCENARIO_EXHAUSTION_MODES</code> · Export</summary><pre><code>SCENARIO_EXHAUSTION_MODES: readonly [&quot;repeatLast&quot;, &quot;restart&quot;, &quot;error&quot;]</code></pre></details><details class="api-symbol"><summary><code>SCENARIO_HTTP_METHODS</code> · Export</summary><pre><code>SCENARIO_HTTP_METHODS: readonly [&quot;GET&quot;, &quot;POST&quot;, &quot;PUT&quot;, &quot;PATCH&quot;, &quot;DELETE&quot;, &quot;HEAD&quot;, &quot;OPTIONS&quot;]</code></pre></details><details class="api-symbol"><summary><code>scenarioRouteKey</code> · Function</summary><pre><code>scenarioRouteKey(method, path, baseURL)

Parameters
  method: string
  path: string
  baseURL: string

Returns
string</code></pre></details><details class="api-symbol"><summary><code>validateRequestExpectations</code> · Function</summary><pre><code>validateRequestExpectations(value)

Parameters
  value: unknown

Returns
asserts value is ScenarioRequestExpectations</code></pre></details><details class="api-symbol"><summary><code>validateRequestMocks</code> · Function</summary><pre><code>validateRequestMocks(value, baseURL?)

Parameters
  value: unknown
  baseURL?: string

Returns
asserts value is ScenarioRequestMock[]</code></pre></details><details class="api-symbol"><summary><code>validateRuleScenarios</code> · Function</summary><pre><code>validateRuleScenarios(value)

Parameters
  value: unknown

Returns
asserts value is RuleScenario[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/src/__tests__/scenarios.spec.ts#L305">Test excerpt</a></strong><pre><code>validateRuleScenarios(JSON.parse(JSON.stringify([saved])))</code></pre></details><details class="api-symbol"><summary><code>validDuplicateKeys</code> · Function</summary><pre><code>validDuplicateKeys(value)

Parameters
  value: unknown

Returns
value is NonNullable&lt;ScenarioArrayOverride[&#39;duplicateKeys&#39;]&gt;</code></pre></details><details class="api-symbol"><summary><code>validRequestArrayKey</code> · Function</summary><pre><code>validRequestArrayKey(rows, key)

Parameters
  rows: unknown[]
  key: unknown

Returns
key is ScenarioIdentityKey</code></pre></details>`,39)])])}const h=s(n,[["render",i]]);export{m as __pageData,h as default};
