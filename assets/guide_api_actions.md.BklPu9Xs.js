import{_ as n,o as t,c as s,a2 as o}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/actions","description":"","frontmatter":{},"headers":[],"params":{"pkg":"actions"},"relativePath":"guide/api/actions.md","filePath":"guide/api/[pkg].md"}'),a={name:"guide/api/actions.md"};function i(r,e,c,d,l,p){return t(),s("div",null,[...e[0]||(e[0]=[o(`<h1 id="formivue-actions" tabindex="-1">@formivue/actions <a class="header-anchor" href="#formivue-actions" aria-label="Permalink to &quot;@formivue/actions&quot;">​</a></h1><p>Run <a href="./../actions.html">button sequences</a> with the services provided by the host.</p><h2 id="usage-1" tabindex="-1">Prepare the command <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Prepare the command {#usage-1}&quot;">​</a></h2><p><code>parseActionDocument</code> checks sequence structure. <code>createActionRegistry</code> connects each command type to a host handler. A second registration of the same type is rejected. For a shared action, also load the library with <code>parseActionLibrary</code> and check that arguments match the declared inputs.</p><p><code>createActionEngine</code> provides <code>check</code> and <code>dispatch</code>. Check availability for the displayed target, then pass the target, data reader and event payload when invoking it. Await the response and inspect its <code>status</code>. A refused or cancelled command can return a result without throwing.</p><h2 id="usage-2" tabindex="-1">Handle a second click <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Handle a second click {#usage-2}&quot;">​</a></h2><p><code>actionPolicies</code> controls concurrent calls for the same target. With the default <code>drop</code>, the second call receives <code>busy</code>. <code>queue</code> waits for earlier calls subject to the queue limit. <code>restart</code> requests cancellation. <code>parallel</code> permits overlap. For a search, forward the cancellation signal to the transport and check that a result is still current before writing.</p><p><code>cancel</code> targets one invocation group. <code>dispose</code> cancels all engine work and prevents further execution. A request already received by a server may have taken effect. For order creation, also guard against duplicates in the service.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Parse the button document before opening the action editor. An invalid definition throws before rendering. <code>parseActionDocument</code> takes an unknown input and returns a checked <code>ActionDocument</code>. Execution requires an action engine and handlers for the selected commands.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { parseActionDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/actions&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ActionBuilder } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/action-builder&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> document</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseActionDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  events: { click: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;check&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;form.validate&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Editor</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(ActionBuilder, { document, fields: [] })</span></span></code></pre></div><p><a href="./action-builder.html"><code>@formivue-design/action-builder</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-actions-1" tabindex="-1"><code>@formivue/actions</code> <a class="header-anchor" href="#formivue-actions-1" aria-label="Permalink to &quot;\`@formivue/actions\`&quot;">​</a></h2><details class="api-symbol"><summary><code>acceptsActionCall</code> · Function</summary><pre><code>acceptsActionCall(definition, call)

Parameters
  definition: Pick&lt;GlobalAction, &#39;inputs&#39;&gt;
  call: GlobalCall

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>actionCalls</code> · Function</summary><p>Visit every branch, including recovery and cleanup. Never inspect arbitrary payloads.</p><pre><code>actionCalls(steps)

Parameters
  steps: readonly ActionStep[]

Returns
GlobalCall[]</code></pre></details><details class="api-symbol"><summary><code>actionEvents</code> · Export</summary><pre><code>actionEvents: readonly [&quot;click&quot;, &quot;change&quot;, &quot;select&quot;, &quot;blur&quot;, &quot;submit&quot;, &quot;reset&quot;]</code></pre></details><details class="api-symbol"><summary><code>actionLimits</code> · Export</summary><pre><code>actionLimits: Readonly&lt;{
  steps: 100;
  depth: 8;
  jsonDepth: 64;
  nodes: 10000;
  textUnits: 1048576;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>actionPolicies</code> · Export</summary><p><a href="#usage-2">Handle a second click</a></p><pre><code>actionPolicies: readonly [&quot;drop&quot;, &quot;restart&quot;, &quot;queue&quot;, &quot;parallel&quot;]</code></pre></details><details class="api-symbol"><summary><code>actionReferenceType</code> · Function</summary><pre><code>actionReferenceType(ref, scope)

Parameters
  ref: Reference
  scope: ActionScope

Returns
ExpressionType | undefined</code></pre></details><details class="api-symbol"><summary><code>actionScopes</code> · Function</summary><p>Definite predecessors on normal continuation. Never merge mutually exclusive paths.</p><pre><code>actionScopes(steps)

Parameters
  steps: readonly ActionFlow[]

Returns
Map&lt;string, ActionScope&gt;</code></pre></details><details class="api-symbol"><summary><code>actionStateKeys</code> · Export</summary><pre><code>actionStateKeys: readonly string[]</code></pre></details><details class="api-symbol"><summary><code>actionStateType</code> · Function</summary><pre><code>actionStateType(key)

Parameters
  key: string

Returns
&quot;string&quot; | &quot;boolean&quot;</code></pre></details><details class="api-symbol"><summary><code>allowedState</code> · Function</summary><pre><code>allowedState(state)

Parameters
  state: Record&lt;string, Expression&gt;

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>checkActionCalls</code> · Function</summary><p>Resolve calls only when the complete form is available, never on a detached fragment.</p><pre><code>checkActionCalls(document, actions)

Parameters
  document: ActionDocument
  actions: readonly GlobalAction[]

Returns
void</code></pre></details><details class="api-symbol"><summary><code>createActionEngine</code> · Function</summary><p>Each engine owns a fork of the supplied capabilities and its own pending work.</p><p><a href="#usage-1">Prepare the command</a></p><pre><code>createActionEngine(options?)

Parameters
  options?: {
  registry?: ActionRegistry;
  library?: ActionLibrary;
  restricted?: boolean;
  authorize?: ActionAuthorization;
  onTrace?: Observer;
}

Returns
Readonly&lt;{
  registry: ActionRegistry;
  check: (input: unknown, target: ActionTarget) =&gt; ActionDiagnostic | undefined;
  dispatch: (input: unknown, invocation: ActionInvocation) =&gt; Promise&lt;ActionExecution&gt;;
  cancel: (target: ActionTarget) =&gt; void;
  dispose: () =&gt; void;
}&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/action-builder/src/__tests__/actions.spec.ts#L178">Test excerpt</a></strong><pre><code>const engine = createActionEngine()</code></pre></details><details class="api-symbol"><summary><code>createActionRegistry</code> · Function</summary><p><a href="#usage-1">Prepare the command</a></p><pre><code>createActionRegistry()

Parameters
  None

Returns
ActionRegistry</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/engine.spec.ts#L432">Test excerpt</a></strong><pre><code>const registry = createActionRegistry()</code></pre></details><details class="api-symbol"><summary><code>createActionScenario</code> · Function</summary><p>Generate fixtures from structure only, without copying any actual field or command values.</p><pre><code>createActionScenario(input, options?)

Parameters
  input: unknown
  options?: ActionSimulationOptions

Returns
ActionScenario</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/simulation.spec.ts#L53">Test excerpt</a></strong><pre><code>const data = createActionScenario(input, { library })</code></pre></details><details class="api-symbol"><summary><code>hostActionCatalog</code> · Function</summary><pre><code>hostActionCatalog(extensions)

Parameters
  extensions: readonly HostActionChoice[]

Returns
readonly HostActionChoice[]</code></pre></details><details class="api-symbol"><summary><code>hostActionId</code> · Function</summary><pre><code>hostActionId(step)

Parameters
  step: HostStep

Returns
string</code></pre></details><details class="api-symbol"><summary><code>isActionFieldPath</code> · Function</summary><pre><code>isActionFieldPath(path)

Parameters
  path: string

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>isActionIdentifier</code> · Function</summary><pre><code>isActionIdentifier(value)

Parameters
  value: unknown

Returns
value is string</code></pre></details><details class="api-symbol"><summary><code>matchesHostInput</code> · Function</summary><pre><code>matchesHostInput(choice, step)

Parameters
  choice: HostActionChoice
  step: HostStep

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>navigationKey</code> · Export</summary><pre><code>navigationKey: unique symbol</code></pre></details><details class="api-symbol"><summary><code>notificationLevels</code> · Export</summary><pre><code>notificationLevels: readonly [&quot;info&quot;, &quot;success&quot;, &quot;warning&quot;, &quot;error&quot;]</code></pre></details><details class="api-symbol"><summary><code>parseActionDocument</code> · Function</summary><p>Structural validation only. Never resolves references or invokes a handler.</p><p><a href="#usage-1">Prepare the command</a></p><pre><code>parseActionDocument(input)

Parameters
  input: unknown

Returns
ActionDocument</code></pre><strong>Example call</strong><pre><code>const document = parseActionDocument({
  version: 1,
  events: { click: [{ id: &#39;check&#39;, type: &#39;form.validate&#39; }] },
})</code></pre></details><details class="api-symbol"><summary><code>parseActionLibrary</code> · Function</summary><p><a href="#usage-1">Prepare the command</a></p><pre><code>parseActionLibrary(input)

Parameters
  input: unknown

Returns
ActionLibrary</code></pre></details><details class="api-symbol"><summary><code>registerFeedbackActions</code> · Function</summary><p>Only an explicit affirmative answer allows the next step to run.</p><pre><code>registerFeedbackActions(registry, { confirm, notify })

Parameters
  registry: ActionRegistry
  { confirm, notify }: ActionFeedback

Returns
() =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/feedback.spec.ts#L28">Test excerpt</a></strong><pre><code>const release = registerFeedbackActions(engine.registry, { confirm })</code></pre></details><details class="api-symbol"><summary><code>registerFlowActions</code> · Function</summary><pre><code>registerFlowActions(registry, scope)

Parameters
  registry: ActionRegistry
  scope: NavigationScope

Returns
() =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/navigation.spec.ts#L17">Test excerpt</a></strong><pre><code>const release = registerFlowActions(engine.registry, {
    flow: () =&gt; flow,
    allow,
  })</code></pre></details><details class="api-symbol"><summary><code>registerHostActions</code> · Function</summary><pre><code>registerHostActions(registry, extensions)

Parameters
  registry: ActionRegistry
  extensions: readonly HostExtension[]

Returns
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>renameActionStep</code> · Function</summary><p>Rename one producer and only its bound result references. Recheck dotted IDs after the edit.</p><pre><code>renameActionStep(input, from, to)

Parameters
  input: ActionDocument
  from: string
  to: string

Returns
ActionDocument</code></pre></details><details class="api-symbol"><summary><code>resultReference</code> · Function</summary><p>Dotted identifiers are allowed. Never silently choose between two possible producers.</p><pre><code>resultReference(path, previous)

Parameters
  path: string
  previous: readonly string[]

Returns
{
  id: string;
  key: string;
}</code></pre></details><details class="api-symbol"><summary><code>simulateActions</code> · Function</summary><p>The replay closure owns its input snapshot. Only the redacted projection is serializable.</p><pre><code>simulateActions(input, scenario?, options?)

Parameters
  input: unknown
  scenario?: ActionScenario
  options?: ActionSimulationOptions

Returns
Promise&lt;ActionSimulation&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/simulation.spec.ts#L64">Test excerpt</a></strong><pre><code>const result = await simulateActions(input, data, {
      library,
      visible: [&#39;total&#39;],
    })</code></pre></details><details class="api-symbol"><summary><code>validStateValue</code> · Function</summary><pre><code>validStateValue(key, value)

Parameters
  key: string
  value: Scalar

Returns
boolean</code></pre></details><h3 id="class-actiondocumenterror" tabindex="-1"><code>ActionDocumentError</code> <a class="header-anchor" href="#class-actiondocumenterror" aria-label="Permalink to &quot;\`ActionDocumentError\` {#class-actiondocumenterror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ActionDocumentError</code> · Class</summary><pre><code>ActionDocumentError extends Error
readonly code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;;
readonly path: string;</code></pre></details><details class="api-symbol"><summary><code>new ActionDocumentError</code> · Constructor</summary><pre><code>new ActionDocumentError(code, path)

Parameters
  code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;
  path: string

Returns
ActionDocumentError</code></pre></details><h2 id="formivue-actions-form" tabindex="-1"><code>@formivue/actions/form</code> <a class="header-anchor" href="#formivue-actions-form" aria-label="Permalink to &quot;\`@formivue/actions/form\`&quot;">​</a></h2><details class="api-symbol"><summary><code>registerFormActions</code> · Function</summary><p>Bind once to a session registry. Unregister all commands with the returned function.</p><pre><code>registerFormActions&lt;Values extends object&gt;(registry, form, options?)

Parameters
  registry: ActionRegistry
  form: Form&lt;Values&gt;
  options?: FormActionOptions&lt;Values&gt;

Returns
() =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L207">Test excerpt</a></strong><pre><code>registerFormActions(engine.registry, form, {
    allow: (step) =&gt; step.type !== &#39;form.reset&#39;,
  })</code></pre></details><h2 id="formivue-actions-connectors" tabindex="-1"><code>@formivue/actions/connectors</code> <a class="header-anchor" href="#formivue-actions-connectors" aria-label="Permalink to &quot;\`@formivue/actions/connectors\`&quot;">​</a></h2><details class="api-symbol"><summary><code>connectorParameters</code> · Function</summary><pre><code>connectorParameters(item)

Parameters
  item: RestConnector

Returns
string[]</code></pre></details><details class="api-symbol"><summary><code>createConnectorActions</code> · Function</summary><p>One owner per form. Manual commands and action buttons compete for the same output.</p><pre><code>createConnectorActions(form, options)

Parameters
  form: Form
  options: ConnectorActionOptions

Returns
{
  register: (registry: ActionRegistry, document: ConnectorDocument) =&gt; () =&gt; void;
  run: (item: RestConnector, signal?: AbortSignal) =&gt; Promise&lt;boolean&gt;;
  dispose: () =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>connectorActions.register</code> · Method</summary><p>Bind connector actions to the registry before running document events.</p><pre><code>connectorActions.register(registry, document)

Parameters
  registry: ActionRegistry
  document: ConnectorDocument

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>connectorActions.register(registry, actionDocument)</code></pre></details><details class="api-symbol"><summary><code>connectorActions.run</code> · Method</summary><p>Run one connector action. Pass a cancellation signal when the owner can close during the request.</p><pre><code>connectorActions.run(item, signal?)

Parameters
  item: RestConnector
  signal?: AbortSignal

Returns
Promise&lt;boolean&gt;</code></pre><strong>Example call</strong><pre><code>connectorActions.run(item, controller.signal)</code></pre></details><details class="api-symbol"><summary><code>connectorActions.dispose</code> · Method</summary><p>Release connector action resources when replacing the active document.</p><pre><code>connectorActions.dispose()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>connectorActions.dispose()</code></pre></details><details class="api-symbol"><summary><code>trackConnectorInputs</code> · Function</summary><pre><code>trackConnectorInputs(form)

Parameters
  form: Form

Returns
{
  read(path: string): any;
  changed: () =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>trackConnectorInputs.read</code> · Method</summary><p>Read through the tracker so the input participates in later change detection.</p><pre><code>trackConnectorInputs.read(path)

Parameters
  path: string

Returns
any</code></pre><strong>Example call</strong><pre><code>trackConnectorInputs.read(&#39;address.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>trackConnectorInputs.changed</code> · Method</summary><p>Check previously read inputs before applying an asynchronous result that may be stale.</p><pre><code>trackConnectorInputs.changed()

Parameters
  None

Returns
boolean</code></pre><strong>Example call</strong><pre><code>trackConnectorInputs.changed()</code></pre></details>`,58)])])}const h=n(a,[["render",i]]);export{u as __pageData,h as default};
