import{_ as s,o as a,c as i,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/rule-debugger","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rule-debugger"},"relativePath":"guide/api/rule-debugger.md","filePath":"guide/api/[pkg].md"}'),t={name:"guide/api/rule-debugger.md"};function r(l,e,o,p,d,h){return a(),i("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-design-rule-debugger" tabindex="-1">@formivue-design/rule-debugger <a class="header-anchor" href="#formivue-design-rule-debugger" aria-label="Permalink to &quot;@formivue-design/rule-debugger&quot;">​</a></h1><p>Inspect evaluations in <code>RuleDebugger</code> and test inputs in <code>ScenarioPanel</code>.</p><h2 id="usage-1" tabindex="-1">Connect the panel to an evaluation <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Connect the panel to an evaluation {#usage-1}&quot;">​</a></h2><p><code>RuleDebugger</code> provides <code>onTrace</code> in its default slot. Pass that callback to the engine associated with the form under test. If the panel stays empty, verify that the running instance received the callback and that evaluation occurred after panel mount.</p><p><code>ScenarioPanel</code> distinguishes scenarios from computed results. To reproduce an issue, reduce <code>input</code> to fields involved in the decision and express the expected effect in <code>expected</code>. Replay with a value just across the threshold. This separates comparison errors from target errors.</p><h2 id="usage-2" tabindex="-1">Reproduce an HTTP dependency <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Reproduce an HTTP dependency {#usage-2}&quot;">​</a></h2><p><code>RequestMockEditor</code> prepares mock responses and <code>RequestExpectationEditor</code> specifies expected requests. <code>createHttpRecorder</code> records calls during the run. Compare outgoing requests before inspecting the mock response. A correct final value can hide duplicate calls or an omitted parameter.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Use the default slot to send evaluations to the trace panel. Create the engine on demand to avoid subscriptions during rendering. The default slot receives <code>onTrace</code>. The debugger retains up to <code>limit</code> traces for this mounted panel.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { RuleDebugger } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/rule-debugger&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createRuleEngine,</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RuleDocument,</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RuleTrace,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> debug</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    RuleDebugger,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    { limit: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: ({ </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">onTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">onTrace</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">t</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RuleTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">        h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">          &#39;button&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">          {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">            onClick</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">              createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ form, rules, onTrace }).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">evaluate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">          },</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">          &#39;Test&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        ),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  )</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./rules.html"><code>@formivue/rules</code></a> · <a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-rule-debugger-1" tabindex="-1"><code>@formivue-design/rule-debugger</code> <a class="header-anchor" href="#formivue-design-rule-debugger-1" aria-label="Permalink to &quot;\`@formivue-design/rule-debugger\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createHttpRecorder</code> · Function</summary><p><a href="#usage-2">Reproduce an HTTP dependency</a></p><pre><code>createHttpRecorder(signal)

Parameters
  signal: AbortSignal

Returns
{
  stats: ShallowReactive&lt;{
    pending: number;
    routes: number;
    skipped: number;
    responses: number;
  }&gt;;
  begin: (method: string, address: string) =&gt; {
    skip: () =&gt; void;
    error: () =&gt; void;
    response(response: Response): Promise&lt;void&gt;;
    xhr(xhr: XMLHttpRequest): void;
  };
  snapshot(): ScenarioRequestMock[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/src/__tests__/http-recorder.spec.ts#L6">Test excerpt</a></strong><pre><code>const recorder = createHttpRecorder(lifecycle.signal)</code></pre></details><details class="api-symbol"><summary><code>httpRecorder.begin</code> · Method</summary><p>Start a request trace before sending it so the outcome can be attached.</p><pre><code>httpRecorder.begin(method, address)

Parameters
  method: string
  address: string

Returns
{
    skip: () =&gt; void;
    error: () =&gt; void;
    response(response: Response): Promise&lt;void&gt;;
    xhr(xhr: XMLHttpRequest): void;
  }</code></pre><strong>Example call</strong><pre><code>httpRecorder.begin(&#39;GET&#39;, &#39;/cities&#39;)</code></pre></details><details class="api-symbol"><summary><code>httpRecorder.snapshot</code> · Method</summary><p>Capture recorded requests for display in the debugger.</p><pre><code>httpRecorder.snapshot()

Parameters
  None

Returns
ScenarioRequestMock[]</code></pre><strong>Example call</strong><pre><code>httpRecorder.snapshot()</code></pre></details><details class="api-symbol"><summary><code>createSimulationClients</code> · Function</summary><pre><code>createSimulationClients(adapters, context)

Parameters
  adapters: readonly SimulationHttpAdapter[]
  context: SimulationHttpTransport

Returns
SimulationClients</code></pre></details><details class="api-symbol"><summary><code>editRequestMocks</code> · Function</summary><pre><code>editRequestMocks(mocks?)

Parameters
  mocks?: ScenarioRequestMock[]

Returns
RequestMockDraft</code></pre></details><details class="api-symbol"><summary><code>readRequestExpectations</code> · Function</summary><pre><code>readRequestExpectations(draft, locale?)

Parameters
  draft: RequestExpectationDraft
  locale?: string

Returns
ScenarioRequestExpectations</code></pre></details><details class="api-symbol"><summary><code>readRequestMocks</code> · Function</summary><pre><code>readRequestMocks(rows)

Parameters
  rows: RequestMockDraft

Returns
ScenarioRequestMock[]</code></pre></details><details class="api-symbol"><summary><code>RequestExpectationEditor</code> · Vue component</summary><p><a href="#usage-2">Reproduce an HTTP dependency</a></p><pre><code>props {
  locale?: string
  modelValue?: RequestExpectationDraft
  mocks?: RequestMockDraft
}
Events &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>RequestMockEditor</code> · Vue component</summary><p><a href="#usage-2">Reproduce an HTTP dependency</a></p><pre><code>props {
  modelValue?: Row[]
  locale?: string
}
Events &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>RuleDebugger</code> · Vue component</summary><p><a href="#usage-1">Connect the panel to an evaluation</a></p><pre><code>props {
  locale?: string
  limit?: number
  recording?: boolean
  traceTools?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>ScenarioPanel</code> · Vue component</summary><p><a href="#usage-1">Connect the panel to an evaluation</a></p><pre><code>props {
  scenarios: RuleScenario[]
  results: ScenarioResult[]
  capture?: () =&gt; Omit&lt;RuleScenario, &quot;name&quot;&gt;
  recordedMocks?: () =&gt; RuleScenario[&quot;requestMocks&quot;]
  pendingCaptures?: number
  waitForRequests?: RequestWaiter
  pause?: () =&gt; void
  listen?: (add: (step: ScenarioStep) =&gt; void, failed: (message: string) =&gt; void) =&gt; () =&gt; void
  running?: boolean
  locale?: string
}
Events (&quot;recording&quot; | &quot;change&quot; | &quot;replay&quot; | &quot;stop&quot; | &quot;simulate&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>SimulationClientsKey</code> · Export</summary><pre><code>SimulationClientsKey: InjectionKey&lt;SimulationClients&gt;</code></pre></details><details class="api-symbol"><summary><code>useSimulationClient</code> · Function</summary><pre><code>useSimulationClient&lt;T extends object&gt;(adapter)

Parameters
  adapter: SimulationHttpAdapter&lt;T&gt;

Returns
T | undefined</code></pre></details><h2 id="formivue-design-rule-debugger-styles-css" tabindex="-1"><code>@formivue-design/rule-debugger/styles.css</code> <a class="header-anchor" href="#formivue-design-rule-debugger-styles-css" aria-label="Permalink to &quot;\`@formivue-design/rule-debugger/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/rule-debugger/styles.css&quot;</code></p>`,28)])])}const k=s(t,[["render",r]]);export{u as __pageData,k as default};
