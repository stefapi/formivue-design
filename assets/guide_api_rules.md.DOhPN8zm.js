import{_ as e,o as a,c as i,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const k=JSON.parse('{"title":"@formivue/rules","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rules"},"relativePath":"guide/api/rules.md","filePath":"guide/api/[pkg].md"}'),t={name:"guide/api/rules.md"};function l(r,s,p,o,h,d){return a(),i("div",null,[...s[0]||(s[0]=[n(`<h1 id="formivue-rules" tabindex="-1">@formivue/rules <a class="header-anchor" href="#formivue-rules" aria-label="Permalink to &quot;@formivue/rules&quot;">​</a></h1><p>Run conditions and update target fields with <code>createRuleEngine</code>.</p><h2 id="usage-1" tabindex="-1">Define and activate rules <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Define and activate rules {#usage-1}&quot;">​</a></h2><p><code>createRuleRegistry</code> collects available operators and actions. Pass the corresponding registry to <code>validateRuleDocument</code> to check an external document before attaching it to a form. When the editor offers a custom operator, supply the same extension to the engine so it can evaluate it.</p><p><code>createRuleEngine</code> sorts rules by descending priority, defaulting to zero. <code>engine.start</code> runs an initial pass and responds to value changes and field mounts. <code>engine.evaluate</code> runs one pass. A rule in <code>manual</code> mode stays out of these passes even when you explicitly call <code>evaluate()</code>.</p><h2 id="usage-2" tabindex="-1">Check a decision <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Check a decision {#usage-2}&quot;">​</a></h2><p><code>engine.available</code> checks whether an ID denotes an enabled rule. <code>engine.evaluateRule</code> computes the decision without applying actions. <code>engine.applyRule</code> applies writes and accepts a validity callback. For a check-then-apply button, recheck on click if values changed since preview.</p><p><code>ruleScope</code> extracts a repeated context such as <code>lines.*</code> for <code>lines.*.price</code>. Check dependency visibility with <code>canReadRulePath</code>. <code>engine.stop</code> unsubscribes. To restore remembered field state, set <code>restoreStateOnStop</code> at creation. By default, stopping leaves those changes in place.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Apply a rule to a registered field. Evaluate once for a snapshot or use start and stop to track later changes. <code>form</code> supplies live fields and <code>rules</code> supplies a versioned definition. Read the updated field after <code>evaluate()</code>, which returns void.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createRuleEngine } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> engine</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  rules: {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    rules: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        when: { always: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        then: [{ action: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;setRequired&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, target: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    ],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">evaluate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.required)</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Validate the definition and keep the destination required while the trip is international. Stop the subscription when leaving the editor.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createRuleRegistry,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validateRuleDocument,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createRuleEngine,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ruleScope,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  canReadRulePath,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  rules: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      when: { field: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, operator: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;neq&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;FR&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      then: [{ action: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;setRequired&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, target: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      else: [{ action: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;setRequired&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, target: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">false</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validateRuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(rules, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createRuleRegistry</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> country</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;FR&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> engine</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ form, rules })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">start</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">country.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;BE&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.required)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stop</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> scope</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ruleScope</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows.*.price&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">canReadRulePath</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(scope, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows.*.quantity&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-rules-1" tabindex="-1"><code>@formivue/rules</code> <a class="header-anchor" href="#formivue-rules-1" aria-label="Permalink to &quot;\`@formivue/rules\`&quot;">​</a></h2><details class="api-symbol"><summary><code>aggregateKinds</code> · Export</summary><pre><code>aggregateKinds: {
  readonly footerTotal: &quot;number&quot;;
  readonly footerSubtotal: &quot;number&quot;;
  readonly sum: &quot;number&quot;;
  readonly average: &quot;number&quot;;
  readonly min: &quot;number&quot;;
  readonly max: &quot;number&quot;;
  readonly count: &quot;number&quot;;
  readonly hasDuplicates: &quot;boolean&quot;;
  readonly isDuplicate: &quot;boolean&quot;;
}</code></pre></details><details class="api-symbol"><summary><code>canAggregate</code> · Function</summary><pre><code>canAggregate(scope, field, aggregate)

Parameters
  scope: string
  field: string
  aggregate: unknown

Returns
aggregate is Aggregate</code></pre></details><details class="api-symbol"><summary><code>canReadRulePath</code> · Function</summary><p><a href="#usage-2">Check a decision</a></p><pre><code>canReadRulePath(scope, path)

Parameters
  scope: string
  path: string

Returns
boolean</code></pre><strong>Example call</strong><pre><code>canReadRulePath(scope, &#39;rows.*.quantity&#39;)</code></pre></details><details class="api-symbol"><summary><code>canRound</code> · Function</summary><pre><code>canRound(operation)

Parameters
  operation: unknown

Returns
operation is &quot;footerTotal&quot; | &quot;footerSubtotal&quot; | &quot;sum&quot; | &quot;average&quot; | &quot;min&quot; | &quot;max&quot;</code></pre></details><details class="api-symbol"><summary><code>createRuleEngine</code> · Function</summary><p><a href="#usage-1">Define and activate rules</a></p><pre><code>createRuleEngine({ form, rules, extensions, onError, onTrace, restoreStateOnStop, footers: definitions })

Parameters
  { form, rules, extensions, onError, onTrace, restoreStateOnStop, footers: definitions }: {
  form: Form;
  rules: RuleDocument;
  extensions?: RuleExtension[];
  onError?: (error: unknown) =&gt; void;
  onTrace?: (trace: RuleTrace) =&gt; void;
  restoreStateOnStop?: boolean;
  footers?: readonly FooterDefinition[];
}

Returns
{
  start: () =&gt; void;
  stop: () =&gt; void;
  evaluate: () =&gt; void;
  available: (id: string) =&gt; boolean;
  evaluateRule: (id: string) =&gt; {
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  };
  applyRule: (id: string, current?: () =&gt; boolean) =&gt; {
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  };
}</code></pre><strong>Example call</strong><pre><code>const engine = createRuleEngine({ form, rules })</code></pre></details><details class="api-symbol"><summary><code>engine.start</code> · Method</summary><p>Start rule observation when the form becomes active. Pair with stop on teardown.</p><p><a href="#usage-1">Define and activate rules</a></p><pre><code>engine.start()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>engine.start()</code></pre></details><details class="api-symbol"><summary><code>engine.stop</code> · Method</summary><p>Stop automatic rule observation before releasing the associated form.</p><p><a href="#usage-2">Check a decision</a></p><pre><code>engine.stop()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>engine.stop()</code></pre></details><details class="api-symbol"><summary><code>engine.evaluate</code> · Method</summary><p>Evaluate the rule set against current values after loading a new document.</p><p><a href="#usage-1">Define and activate rules</a></p><pre><code>engine.evaluate()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>createRuleEngine({ form, rules, onTrace }).evaluate()</code></pre></details><details class="api-symbol"><summary><code>engine.available</code> · Method</summary><p>Check rule availability before offering a manual action.</p><p><a href="#usage-2">Check a decision</a></p><pre><code>engine.available(id)

Parameters
  id: string

Returns
boolean</code></pre><strong>Example call</strong><pre><code>engine.available(&#39;discount&#39;)</code></pre></details><details class="api-symbol"><summary><code>engine.evaluateRule</code> · Method</summary><p>Evaluate a single named rule to inspect its outcome.</p><p><a href="#usage-2">Check a decision</a></p><pre><code>engine.evaluateRule(id)

Parameters
  id: string

Returns
{
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  }</code></pre><strong>Example call</strong><pre><code>engine.evaluateRule(&#39;discount&#39;)</code></pre></details><details class="api-symbol"><summary><code>engine.applyRule</code> · Method</summary><p>Apply the selected rule to current data and inspect its outcome.</p><p><a href="#usage-2">Check a decision</a></p><pre><code>engine.applyRule(id, current?)

Parameters
  id: string
  current?: () =&gt; boolean

Returns
{
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  }</code></pre><strong>Example call</strong><pre><code>engine.applyRule(&#39;discount&#39;)</code></pre></details><details class="api-symbol"><summary><code>createRuleRegistry</code> · Function</summary><p><a href="#usage-1">Define and activate rules</a></p><pre><code>createRuleRegistry(extensions?)

Parameters
  extensions?: RuleExtension[]

Returns
{
  operators: Map&lt;string, Operator&gt;;
  actions: Map&lt;string, Action&gt;;
}</code></pre><strong>Example call</strong><pre><code>createRuleRegistry()</code></pre></details><details class="api-symbol"><summary><code>isAggregateValue</code> · Function</summary><pre><code>isAggregateValue(value)

Parameters
  value: Literal | AggregateValue | Formula

Returns
value is AggregateValue</code></pre></details><details class="api-symbol"><summary><code>isFormula</code> · Function</summary><pre><code>isFormula(value)

Parameters
  value: Operand | AggregateValue | string | boolean | null

Returns
value is Formula</code></pre></details><details class="api-symbol"><summary><code>isRulePath</code> · Function</summary><pre><code>isRulePath(path)

Parameters
  path: unknown

Returns
path is string</code></pre></details><details class="api-symbol"><summary><code>mapRulePaths</code> · Function</summary><pre><code>mapRulePaths(document, resolve)

Parameters
  document: RuleDocument
  resolve: (path: string) =&gt; string

Returns
RuleDocument</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules/src/__tests__/footers.spec.ts#L207">Test excerpt</a></strong><pre><code>const rules = mapRulePaths(doc, (p) =&gt;
    p.replace(&#39;lines.*.amount&#39;, &#39;lines.*.n&#39;),
  )</code></pre></details><details class="api-symbol"><summary><code>maxDecimals</code> · Export</summary><pre><code>maxDecimals = 15</code></pre></details><details class="api-symbol"><summary><code>maxFormulaDepth</code> · Export</summary><pre><code>maxFormulaDepth = 16</code></pre></details><details class="api-symbol"><summary><code>operations</code> · Export</summary><pre><code>operations: readonly [&quot;add&quot;, &quot;subtract&quot;, &quot;multiply&quot;, &quot;divide&quot;]</code></pre></details><details class="api-symbol"><summary><code>registerRuleActions</code> · Function</summary><pre><code>registerRuleActions(registry, engine, allow?)

Parameters
  registry: ActionRegistry
  engine: ReturnType&lt;typeof createRuleEngine&gt;
  allow?: (id: string, apply: boolean, target: ActionTarget) =&gt; boolean

Returns
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>remapRulePath</code> · Function</summary><pre><code>remapRulePath(path, paths)

Parameters
  path: string
  paths: ReadonlyMap&lt;string, string&gt;

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules/src/__tests__/paths.spec.ts#L39">Test excerpt</a></strong><pre><code>remapRulePath(path, paths)</code></pre></details><details class="api-symbol"><summary><code>roundingModes</code> · Export</summary><pre><code>roundingModes: RoundingMode[]</code></pre></details><details class="api-symbol"><summary><code>ruleScope</code> · Function</summary><p><a href="#usage-2">Check a decision</a></p><pre><code>ruleScope(path)

Parameters
  path: string

Returns
string</code></pre><strong>Example call</strong><pre><code>const scope = ruleScope(&#39;rows.*.price&#39;)</code></pre></details><details class="api-symbol"><summary><code>upgradeLegacySubtotalValues</code> · Function</summary><pre><code>upgradeLegacySubtotalValues(document)

Parameters
  document: RuleDocument

Returns
RuleDocument</code></pre></details><details class="api-symbol"><summary><code>validateRuleDocument</code> · Function</summary><p><a href="#usage-1">Define and activate rules</a></p><pre><code>validateRuleDocument(input, registry?)

Parameters
  input: unknown
  registry?: {
  operators: Map&lt;string, Operator&gt;;
  actions: Map&lt;string, Action&gt;;
}

Returns
asserts input is RuleDocument</code></pre><strong>Example call</strong><pre><code>validateRuleDocument(rules, createRuleRegistry())</code></pre></details><h2 id="formivue-rules-conditions" tabindex="-1"><code>@formivue/rules/conditions</code> <a class="header-anchor" href="#formivue-rules-conditions" aria-label="Permalink to &quot;\`@formivue/rules/conditions\`&quot;">​</a></h2><p>Also exported above — <code>isRulePath</code></p><details class="api-symbol"><summary><code>createConditionOperators</code> · Function</summary><pre><code>createConditionOperators()

Parameters
  None

Returns
Map&lt;string, Operator&gt;</code></pre></details>`,45)])])}const u=e(t,[["render",l]]);export{k as __pageData,u as default};
