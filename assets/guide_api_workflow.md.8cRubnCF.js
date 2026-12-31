import{_ as e,o as i,c as a,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue/workflow","description":"","frontmatter":{},"headers":[],"params":{"pkg":"workflow"},"relativePath":"guide/api/workflow.md","filePath":"guide/api/[pkg].md"}'),n={name:"guide/api/workflow.md"};function o(r,s,l,p,h,k){return i(),a("div",null,[...s[0]||(s[0]=[t(`<h1 id="formivue-workflow" tabindex="-1">@formivue/workflow <a class="header-anchor" href="#formivue-workflow" aria-label="Permalink to &quot;@formivue/workflow&quot;">​</a></h1><p>Instantiate an approval process with <code>createWorkflow</code> and resume a snapshot with <code>restoreWorkflow</code>.</p><h2 id="usage-1" tabindex="-1">Separate definition from execution <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Separate definition from execution {#usage-1}&quot;">​</a></h2><p><code>validateWorkflowDocument</code> checks the definition. A 1.0 sequence follows steps in order. A 2.0 graph selects a transition by event and condition. <code>toWorkflowGraph</code> provides a common representation for display. <code>createWorkflow</code> creates one request’s state. Use a separate instance per case even when the definition is shared.</p><p><code>workflow.submit</code> takes the requester ID and request values. For <code>workflow.decide</code>, pass the active step ID, decision and actor with roles. A step that is no longer active or a missing role raises an exception. After a refusal, read the current state before offering another action.</p><h2 id="usage-2" tabindex="-1">Pause and resume <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Pause and resume {#usage-2}&quot;">​</a></h2><p><code>workflow.runAutomatic</code> delegates a rule or connector step to the host executor. Use its reference to select the operation and forward the cancellation signal. The result contains state and values. Persist both if the step enriched the case data.</p><p><code>workflow.snapshot</code> produces a workflow snapshot. <code>restoreWorkflow</code> accepts an expected definition as its second argument and rejects mismatched snapshots. When deploying a new workflow version, retain the definition used for active requests or plan an explicit migration.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Validate the JSON received from the editor before creating an approval instance. The role identifies who may review the request. <code>submit(actor, values)</code> takes the requester ID and form data. It returns the new state, here <code>pending</code>. Persist <code>snapshot()</code> to resume with <code>restoreWorkflow</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createWorkflow, validateWorkflowDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/workflow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> openWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">input</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  validateWorkflowDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(input)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(input)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> workflow</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> openWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Travel&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  steps: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, role: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;manager&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> state</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> workflow.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">submit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;alice&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, form.values)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(state.status)</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Save a pending request, restore it, then record the manager’s decision on the review step.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createWorkflow,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  restoreWorkflow,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validateWorkflowSnapshot,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/workflow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> workflow</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Travel&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  steps: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, role: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;manager&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">workflow.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">submit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;alice&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> saved</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringify</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(workflow.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">snapshot</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> snapshot</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(saved)</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validateWorkflowSnapshot</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(snapshot)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> restored</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> restoreWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(snapshot)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> result</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> restored.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">decide</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;approve&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;sam&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  roles: [</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;manager&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(result.status)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-workflow-1" tabindex="-1"><code>@formivue/workflow</code> <a class="header-anchor" href="#formivue-workflow-1" aria-label="Permalink to &quot;\`@formivue/workflow\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createWorkflow</code> · Function</summary><p>One in-memory instance. Supply authenticated actors and validated form values.</p><p><a href="#usage-1">Separate definition from execution</a></p><pre><code>createWorkflow(document)

Parameters
  document: WorkflowDocument

Returns
{
  readonly publication: WorkflowPublication | undefined;
  snapshot(): WorkflowSnapshot;
  readonly state: WorkflowState;
  submit: (actor: string, values?: object) =&gt; WorkflowState;
  decide: (stepId: string, decision: WorkflowDecision, actor: WorkflowActor, comment?: string) =&gt; WorkflowState;
  runAutomatic: (input: Record&lt;string, unknown&gt;, execute: WorkflowExecutor, options?: AutomaticOptions) =&gt; Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;;
}</code></pre><strong>Example call</strong><pre><code>const workflow = createWorkflow({
  name: &#39;Travel&#39;,
  version: &#39;1.0&#39;,
  steps: [{ id: &#39;review&#39;, name: &#39;Review&#39;, role: &#39;manager&#39; }],
})</code></pre></details><details class="api-symbol"><summary><code>workflow.snapshot</code> · Method</summary><p>Serialize the result for storage. Use restoreWorkflow with the saved snapshot to resume the request.</p><p><a href="#usage-2">Pause and resume</a></p><pre><code>workflow.snapshot()

Parameters
  None

Returns
WorkflowSnapshot</code></pre><strong>Example call</strong><pre><code>workflow.snapshot()</code></pre></details><details class="api-symbol"><summary><code>workflow.submit</code> · Method</summary><p>Pass the requester identifier and current values. Save the new state before asking for a decision.</p><p><a href="#usage-1">Separate definition from execution</a></p><pre><code>workflow.submit(actor, values?)

Parameters
  actor: string
  values?: object

Returns
WorkflowState</code></pre><strong>Example call</strong><pre><code>workflow.submit(&#39;alice&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>workflow.decide</code> · Method</summary><p>Record a decision on the pending step with an actor authorized for its role.</p><p><a href="#usage-1">Separate definition from execution</a></p><pre><code>workflow.decide(stepId, decision, actor, comment?)

Parameters
  stepId: string
  decision: WorkflowDecision
  actor: WorkflowActor
  comment?: string

Returns
WorkflowState</code></pre><strong>Example call</strong><pre><code>workflow.decide(&#39;review&#39;, &#39;approve&#39;, { id: &#39;sam&#39;, roles: [&#39;manager&#39;] })</code></pre></details><details class="api-symbol"><summary><code>workflow.runAutomatic</code> · Method</summary><p>Provide an executor for automatic steps and await completion before taking a snapshot.</p><p><a href="#usage-2">Pause and resume</a></p><pre><code>workflow.runAutomatic(input, execute, options?)

Parameters
  input: Record&lt;string, unknown&gt;
  execute: WorkflowExecutor
  options?: AutomaticOptions

Returns
Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;</code></pre><strong>Example call</strong><pre><code>workflow.runAutomatic(input, executeStep)</code></pre></details><details class="api-symbol"><summary><code>registerWorkflowActions</code> · Function</summary><pre><code>registerWorkflowActions(registry, host)

Parameters
  registry: ActionRegistry
  host: WorkflowActionHost

Returns
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>restoreWorkflow</code> · Function</summary><p><a href="#usage-2">Pause and resume</a></p><pre><code>restoreWorkflow(input, expectedDocument?)

Parameters
  input: unknown
  expectedDocument?: WorkflowDocument

Returns
{
  readonly publication: WorkflowPublication | undefined;
  snapshot(): WorkflowSnapshot;
  readonly state: WorkflowState;
  submit: (actor: string, values?: object) =&gt; WorkflowState;
  decide: (stepId: string, decision: WorkflowDecision, actor: WorkflowActor, comment?: string) =&gt; WorkflowState;
  runAutomatic: (input: Record&lt;string, unknown&gt;, execute: WorkflowExecutor, options?: AutomaticOptions) =&gt; Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;;
}</code></pre><strong>Example call</strong><pre><code>const restored = restoreWorkflow(snapshot)</code></pre></details><details class="api-symbol"><summary><code>restored.snapshot</code> · Method</summary><p>Capture workflow progress for persistence and subsequent restoration.</p><pre><code>restored.snapshot()

Parameters
  None

Returns
WorkflowSnapshot</code></pre><strong>Example call</strong><pre><code>restored.snapshot()</code></pre></details><details class="api-symbol"><summary><code>restored.submit</code> · Method</summary><p>Submit the actor’s answers to begin review. Check the returned status before advancing.</p><pre><code>restored.submit(actor, values?)

Parameters
  actor: string
  values?: object

Returns
WorkflowState</code></pre><strong>Example call</strong><pre><code>restored.submit(&#39;alice&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>restored.decide</code> · Method</summary><p>Record a decision on the pending step with an actor authorized for its role.</p><pre><code>restored.decide(stepId, decision, actor, comment?)

Parameters
  stepId: string
  decision: WorkflowDecision
  actor: WorkflowActor
  comment?: string

Returns
WorkflowState</code></pre><strong>Example call</strong><pre><code>const result = restored.decide(&#39;review&#39;, &#39;approve&#39;, {
  id: &#39;sam&#39;,
  roles: [&#39;manager&#39;],
})</code></pre></details><details class="api-symbol"><summary><code>restored.runAutomatic</code> · Method</summary><p>Provide an executor for automatic steps and await completion before taking a snapshot.</p><pre><code>restored.runAutomatic(input, execute, options?)

Parameters
  input: Record&lt;string, unknown&gt;
  execute: WorkflowExecutor
  options?: AutomaticOptions

Returns
Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;</code></pre><strong>Example call</strong><pre><code>restored.runAutomatic(input, executeStep)</code></pre></details><details class="api-symbol"><summary><code>toWorkflowGraph</code> · Function</summary><p><a href="#usage-1">Separate definition from execution</a></p><pre><code>toWorkflowGraph(doc)

Parameters
  doc: SequentialWorkflow

Returns
WorkflowGraph</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/workflow-builder/src/__tests__/entries.spec.ts#L19">Test excerpt</a></strong><pre><code>const graph = toWorkflowGraph(doc)</code></pre></details><details class="api-symbol"><summary><code>validateWorkflowDocument</code> · Function</summary><p><a href="#usage-1">Separate definition from execution</a></p><pre><code>validateWorkflowDocument(input)

Parameters
  input: unknown

Returns
asserts input is WorkflowDocument</code></pre><strong>Example call</strong><pre><code>validateWorkflowDocument(input)</code></pre></details><details class="api-symbol"><summary><code>validateWorkflowSnapshot</code> · Function</summary><pre><code>validateWorkflowSnapshot(input)

Parameters
  input: unknown

Returns
asserts input is WorkflowSnapshot</code></pre><strong>Example call</strong><pre><code>validateWorkflowSnapshot(snapshot)</code></pre></details><details class="api-symbol"><summary><code>workflowOperators</code> · Export</summary><pre><code>workflowOperators: readonly [&quot;eq&quot;, &quot;neq&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;, &quot;contains&quot;, &quot;empty&quot;]</code></pre></details><h2 id="formivue-workflow-document" tabindex="-1"><code>@formivue/workflow/document</code> <a class="header-anchor" href="#formivue-workflow-document" aria-label="Permalink to &quot;\`@formivue/workflow/document\`&quot;">​</a></h2><p>Also exported above — <code>toWorkflowGraph</code>, <code>validateWorkflowDocument</code>, <code>workflowOperators</code></p>`,34)])])}const u=e(n,[["render",o]]);export{c as __pageData,u as default};
