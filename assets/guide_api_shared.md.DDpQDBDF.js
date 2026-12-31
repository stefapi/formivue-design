import{_ as s,o as a,c as t,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/shared","description":"","frontmatter":{},"headers":[],"params":{"pkg":"shared"},"relativePath":"guide/api/shared.md","filePath":"guide/api/[pkg].md"}'),r={name:"guide/api/shared.md"};function o(i,e,l,d,c,p){return a(),t("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-shared" tabindex="-1">@formivue/shared <a class="header-anchor" href="#formivue-shared" aria-label="Permalink to &quot;@formivue/shared&quot;">​</a></h1><p>Reuse the engine’s cloning and merging helpers.</p><h2 id="usage-1" tabindex="-1">Choose the depth of a copy <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choose the depth of a copy {#usage-1}&quot;">​</a></h2><p><code>shallowClone</code> creates a new container for an array or plain object. Nested objects remain shared. If you copy an order this way and change <code>draft.lines[0].price</code>, you may also change the original price. Use <code>clone</code> to isolate nested arrays and plain objects in a cancellable draft.</p><p><code>isPlainObj</code> identifies plain data objects before traversal. <code>isUndef</code> separates an absent value from a zero quantity. Check <code>isArr</code> before a list operation if input can be an object or array. Preserve business identifiers when copying data for comparison.</p><h2 id="usage-2" tabindex="-1">Iterate and move entries <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Iterate and move entries {#usage-2}&quot;">​</a></h2><p><code>map</code> preserves object keys and produces an array for array input. Use <code>each</code> for a side effect on each entry. To sum with <code>reduce</code>, supply an initial accumulator so an empty list has a defined result too.</p><p><code>move</code> mutates and returns the input array. Equal or out-of-range indices leave it unchanged. For a list with mounted fields, use the engine’s <code>ArrayField.move</code> so the associated addresses and state move too.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Clone the nested values before editing a draft. The original form keeps Lyon. <code>clone</code> accepts a value and returns a copy. Its declaration uses <code>any</code>, so type the draft before exposing it to callers.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { clone } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/shared&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { contact: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> draft</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> clone</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">draft.contact.city </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;Tours&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values.contact.city)</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Normalize column names and project prices into a new array without changing the source.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  camelCase,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  pascalCase,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  paramCase,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  each,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  map,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  find,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isNum,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isStr,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isArr,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isPlainObj,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  uid,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/shared&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> name</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;unit price&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isStr</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">camelCase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">pascalCase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">paramCase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> prices</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">12</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">15</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">20</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isArr</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(prices))</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  each</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(prices, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">price</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(price)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> totals</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> map</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(prices, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">price</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> price </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  find</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(totals, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">price</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> price </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 25</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">),</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  isNum</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(totals[</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> item</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { id: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">uid</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">8</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">), prices }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isPlainObj</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(item))</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-shared-1" tabindex="-1"><code>@formivue/shared</code> <a class="header-anchor" href="#formivue-shared-1" aria-label="Permalink to &quot;\`@formivue/shared\`&quot;">​</a></h2><details class="api-symbol"><summary><code>applyMiddleware</code> · Function</summary><pre><code>applyMiddleware(payload, fns?)

Parameters
  payload: any
  fns?: IMiddleware[]

Returns
Promise&lt;unknown&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L1050">Test excerpt</a></strong><pre><code>await applyMiddleware(0)</code></pre></details><details class="api-symbol"><summary><code>camelCase</code> · Function</summary><pre><code>camelCase(input)

Parameters
  input: string

Returns
string</code></pre><strong>Example call</strong><pre><code>camelCase(name)</code></pre></details><details class="api-symbol"><summary><code>clone</code> · Function</summary><p><a href="#usage-1">Choose the depth of a copy</a></p><pre><code>clone(values)

Parameters
  values: any

Returns
any</code></pre><strong>Example call</strong><pre><code>const draft = clone(form.values)</code></pre></details><details class="api-symbol"><summary><code>createNumberSummary</code> · Function</summary><pre><code>createNumberSummary()

Parameters
  None

Returns
{
  add(value: unknown): void;
  result(): {
    count: number;
    sum: number;
    average: number;
    min: number;
    max: number;
  };
}</code></pre></details><details class="api-symbol"><summary><code>numberSummary.add</code> · Method</summary><p>Accumulate one row value. Use a separate accumulator per column.</p><pre><code>numberSummary.add(value)

Parameters
  value: unknown

Returns
void</code></pre><strong>Example call</strong><pre><code>numberSummary.add(19.95)</code></pre></details><details class="api-symbol"><summary><code>numberSummary.result</code> · Method</summary><p>Read the aggregate after all relevant rows have been added.</p><pre><code>numberSummary.result()

Parameters
  None

Returns
{
    count: number;
    sum: number;
    average: number;
    min: number;
    max: number;
  }</code></pre><strong>Example call</strong><pre><code>numberSummary.result()</code></pre></details><details class="api-symbol"><summary><code>createRoundedFooterSummary</code> · Function</summary><pre><code>createRoundedFooterSummary(op, settings)

Parameters
  op: NumberAggregate
  settings: FooterRounding

Returns
{
  add: (value: unknown) =&gt; void;
  sumParts(): {
    units: bigint;
    scale: number;
  };
  result(): string;
}</code></pre></details><details class="api-symbol"><summary><code>roundedFooterSummary.add</code> · Method</summary><p>Accumulate one row value. Use a separate accumulator per column.</p><pre><code>roundedFooterSummary.add(value)

Parameters
  value: unknown

Returns
void</code></pre><strong>Example call</strong><pre><code>roundedFooterSummary.add(19.95)</code></pre></details><details class="api-symbol"><summary><code>roundedFooterSummary.sumParts</code> · Method</summary><p>Read the parts of the sum before formatting a rounded footer.</p><pre><code>roundedFooterSummary.sumParts()

Parameters
  None

Returns
{
    units: bigint;
    scale: number;
  }</code></pre><strong>Example call</strong><pre><code>roundedFooterSummary.sumParts()</code></pre></details><details class="api-symbol"><summary><code>roundedFooterSummary.result</code> · Method</summary><p>Read the aggregate after all relevant rows have been added.</p><pre><code>roundedFooterSummary.result()

Parameters
  None

Returns
string</code></pre><strong>Example call</strong><pre><code>roundedFooterSummary.result()</code></pre></details><details class="api-symbol"><summary><code>defaults</code> · Function</summary><pre><code>defaults(defaults_, targets)

Parameters
  defaults_: any
  targets: any

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L1046">Test excerpt</a></strong><pre><code>defaults(defaultDate, date2)</code></pre></details><details class="api-symbol"><summary><code>deprecate</code> · Function</summary><pre><code>deprecate&lt;P1 = any, P2 = any, P3 = any, P4 = any, P5 = any&gt;(method, message?, help?)

Parameters
  method: any
  message?: string
  help?: string

Returns
(p1?: P1, p2?: P2, p3?: P3, p4?: P4, p5?: P5) =&gt; any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L454">Test excerpt</a></strong><pre><code>deprecate(&#39;Some.Deprecated.Api&#39;)</code></pre></details><details class="api-symbol"><summary><code>distributeFooterRounding</code> · Function</summary><pre><code>distributeFooterRounding(target, groups, distribution?)

Parameters
  target: string | null
  groups: FooterGroups
  distribution?: FooterRoundingDistribution

Returns
Map&lt;GroupKey, string&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/rounded-footer.spec.ts#L22">Test excerpt</a></strong><pre><code>const changes = distributeFooterRounding(&#39;305e-2&#39;, groups)</code></pre></details><details class="api-symbol"><summary><code>each</code> · Function</summary><p><a href="#usage-2">Iterate and move entries</a></p><pre><code>each(val, iterator, revert?)

Parameters
  val: string
  iterator: EachStringIterator
  revert?: boolean

Returns
void

each&lt;T&gt;(val, iterator, revert?)

Parameters
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Returns
void

each&lt;T extends {}, TValue extends T[keyof T]&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachObjectIterator&lt;TValue&gt;
  revert?: boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>each(prices, (price) =&gt; {
    console.log(price)
  })</code></pre></details><details class="api-symbol"><summary><code>every</code> · Function</summary><pre><code>every&lt;T extends string&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachStringIterator
  revert?: boolean

Returns
boolean

every&lt;T&gt;(val, iterator, revert?)

Parameters
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Returns
boolean

every&lt;T extends {}&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L66">Test excerpt</a></strong><pre><code>every(values1, (item) =&gt; item &lt; 6)</code></pre></details><details class="api-symbol"><summary><code>find</code> · Function</summary><pre><code>find&lt;T extends string&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachStringIterator
  revert?: boolean

Returns
any

find&lt;T&gt;(val, iterator, revert?)

Parameters
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Returns
T

find&lt;T extends {}&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Returns
T[keyof T]</code></pre><strong>Example call</strong><pre><code>find(totals, (price) =&gt; price &gt; 25)</code></pre></details><details class="api-symbol"><summary><code>findIndex</code> · Function</summary><pre><code>findIndex&lt;T extends string&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachStringIterator
  revert?: boolean

Returns
number

findIndex&lt;T&gt;(val, iterator, revert?)

Parameters
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Returns
number

findIndex&lt;T extends {}&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Returns
keyof T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L81">Test excerpt</a></strong><pre><code>findIndex(value, (item) =&gt; item &gt; 3)</code></pre></details><details class="api-symbol"><summary><code>footerDistributionDefault</code> · Function</summary><pre><code>footerDistributionDefault(enabled, distribution)

Parameters
  enabled: unknown
  distribution: unknown

Returns
FooterRoundingOverride</code></pre></details><details class="api-symbol"><summary><code>footerRoundingChanges</code> · Function</summary><pre><code>footerRoundingChanges(target, groups, distribution?)

Parameters
  target: string | null
  groups: FooterGroups
  distribution?: FooterRoundingDistribution

Returns
Map&lt;GroupKey, {
  adjusted: string;
  adjustment: string;
}&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/rounded-footer.spec.ts#L96">Test excerpt</a></strong><pre><code>footerRoundingChanges(&#39;3995e-3&#39;, groups, { method: &#39;proportional&#39; })</code></pre></details><details class="api-symbol"><summary><code>footerRoundingModes</code> · Export</summary><pre><code>footerRoundingModes: readonly [&quot;halfUp&quot;, &quot;halfEven&quot;, &quot;floor&quot;, &quot;ceil&quot;, &quot;trunc&quot;]</code></pre></details><details class="api-symbol"><summary><code>getType</code> · Function</summary><pre><code>getType(obj)

Parameters
  obj: any

Returns
any</code></pre></details><details class="api-symbol"><summary><code>globalThisPolyfill</code> · Export</summary><pre><code>globalThisPolyfill: Window</code></pre></details><details class="api-symbol"><summary><code>groupKey</code> · Function</summary><pre><code>groupKey(value)

Parameters
  value: unknown

Returns
GroupKey</code></pre></details><details class="api-symbol"><summary><code>includes</code> · Function</summary><pre><code>includes&lt;T extends string&gt;(val, searchElement, revert?)

Parameters
  val: T
  searchElement: string
  revert?: boolean

Returns
boolean

includes&lt;T&gt;(val, searchElement, revert?)

Parameters
  val: T[]
  searchElement: T
  revert?: boolean

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L123">Test excerpt</a></strong><pre><code>includes(value, 3)</code></pre></details><details class="api-symbol"><summary><code>instOf</code> · Function</summary><pre><code>instOf(value, cls)

Parameters
  value: any
  cls: any

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L229">Test excerpt</a></strong><pre><code>instOf(new Date(), &#39;Date&#39;)</code></pre></details><details class="api-symbol"><summary><code>isArr</code> · Function</summary><p><a href="#usage-1">Choose the depth of a copy</a></p><pre><code>isArr(arg)

Parameters
  arg: any

Returns
arg is any[]</code></pre><strong>Example call</strong><pre><code>isArr(prices)</code></pre></details><details class="api-symbol"><summary><code>isBool</code> · Function</summary><pre><code>isBool(obj)

Parameters
  obj: unknown

Returns
obj is boolean</code></pre></details><details class="api-symbol"><summary><code>isEmpty</code> · Function</summary><pre><code>isEmpty(val, strict?)

Parameters
  val: any
  strict?: boolean

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L473">Test excerpt</a></strong><pre><code>isEmpty(true)</code></pre></details><details class="api-symbol"><summary><code>isEqual</code> · Function</summary><pre><code>isEqual(a, b)

Parameters
  a: any
  b: any

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L41">Test excerpt</a></strong><pre><code>isEqual(toArr([123]), [123])</code></pre></details><details class="api-symbol"><summary><code>isFn</code> · Function</summary><pre><code>isFn(val)

Parameters
  val: any

Returns
val is (...args: any[]) =&gt; any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L13">Test excerpt</a></strong><pre><code>isFn(schema.setAdditionalItems)</code></pre></details><details class="api-symbol"><summary><code>isFooterId</code> · Function</summary><pre><code>isFooterId(value)

Parameters
  value: unknown

Returns
value is string</code></pre></details><details class="api-symbol"><summary><code>isFooterRounding</code> · Function</summary><pre><code>isFooterRounding(value)

Parameters
  value: unknown

Returns
value is FooterRounding</code></pre></details><details class="api-symbol"><summary><code>isFooterRoundingDistribution</code> · Function</summary><pre><code>isFooterRoundingDistribution(value)

Parameters
  value: unknown

Returns
value is FooterRoundingDistribution</code></pre></details><details class="api-symbol"><summary><code>isFooterScope</code> · Function</summary><pre><code>isFooterScope(value)

Parameters
  value: unknown

Returns
value is FooterScope</code></pre></details><details class="api-symbol"><summary><code>isHTMLElement</code> · Function</summary><pre><code>isHTMLElement(target)

Parameters
  target: any

Returns
target is EventTarget</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L597">Test excerpt</a></strong><pre><code>isHTMLElement(document.createElement(&#39;div&#39;))</code></pre></details><details class="api-symbol"><summary><code>isMap</code> · Function</summary><pre><code>isMap(val)

Parameters
  val: any

Returns
val is Map&lt;any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L600">Test excerpt</a></strong><pre><code>isMap(new Map())</code></pre></details><details class="api-symbol"><summary><code>isNum</code> · Function</summary><pre><code>isNum(obj)

Parameters
  obj: unknown

Returns
obj is number</code></pre><strong>Example call</strong><pre><code>isNum(totals[0])</code></pre></details><details class="api-symbol"><summary><code>isNumberLike</code> · Function</summary><pre><code>isNumberLike(index)

Parameters
  index: any

Returns
index is number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L588">Test excerpt</a></strong><pre><code>isNumberLike(123)</code></pre></details><details class="api-symbol"><summary><code>isObj</code> · Function</summary><pre><code>isObj(val)

Parameters
  val: unknown

Returns
val is object</code></pre></details><details class="api-symbol"><summary><code>isPlainObj</code> · Function</summary><p><a href="#usage-1">Choose the depth of a copy</a></p><pre><code>isPlainObj(obj)

Parameters
  obj: unknown

Returns
obj is object</code></pre><strong>Example call</strong><pre><code>isPlainObj(item)</code></pre></details><details class="api-symbol"><summary><code>isReactElement</code> · Function</summary><pre><code>isReactElement(obj)

Parameters
  obj: any

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L593">Test excerpt</a></strong><pre><code>isReactElement({ $$typeof: true, _owner: true })</code></pre></details><details class="api-symbol"><summary><code>isRegExp</code> · Function</summary><pre><code>isRegExp(obj)

Parameters
  obj: unknown

Returns
obj is RegExp</code></pre></details><details class="api-symbol"><summary><code>isRowFilter</code> · Function</summary><pre><code>isRowFilter(input)

Parameters
  input: unknown

Returns
input is RowFilter</code></pre></details><details class="api-symbol"><summary><code>isSet</code> · Function</summary><pre><code>isSet(val)

Parameters
  val: any

Returns
val is Set&lt;any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L603">Test excerpt</a></strong><pre><code>isSet(new Set())</code></pre></details><details class="api-symbol"><summary><code>isStr</code> · Function</summary><pre><code>isStr(obj)

Parameters
  obj: unknown

Returns
obj is string</code></pre><strong>Example call</strong><pre><code>isStr(name)</code></pre></details><details class="api-symbol"><summary><code>isUndef</code> · Function</summary><p><a href="#usage-1">Choose the depth of a copy</a></p><pre><code>isUndef(val)

Parameters
  val: any

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>isValid</code> · Function</summary><pre><code>isValid(val)

Parameters
  val: any

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>isWeakMap</code> · Function</summary><pre><code>isWeakMap(val)

Parameters
  val: any

Returns
val is WeakMap&lt;any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L606">Test excerpt</a></strong><pre><code>isWeakMap(new WeakMap())</code></pre></details><details class="api-symbol"><summary><code>isWeakSet</code> · Function</summary><pre><code>isWeakSet(val)

Parameters
  val: any

Returns
val is WeakSet&lt;any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L610">Test excerpt</a></strong><pre><code>isWeakSet(new WeakSet())</code></pre></details><details class="api-symbol"><summary><code>lazyMerge</code> · Function</summary><pre><code>lazyMerge&lt;T extends object | ((...args: any[]) =&gt; any)&gt;(target, ...args)

Parameters
  target: T
  ...args: T[]

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L901">Test excerpt</a></strong><pre><code>const merge1 = lazyMerge&lt;any&gt;(1, 2)</code></pre></details><details class="api-symbol"><summary><code>lowerCase</code> · Function</summary><p>Porté en interne depuis les paquets \`no-case@3.0.4\`, \`pascal-case@3.1.2\`, \`camel-case@4.1.2\`, \`param-case@3.0.4\`, \`lower-case@2.0.2\`, \`upper-case@2.0.1\` (MIT, blakeembrey/change-case) — cf. plan v3 A7 (zéro dep externe runtime).</p><pre><code>lowerCase(input, locale?)

Parameters
  input: string
  locale?: string

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L166">Test excerpt</a></strong><pre><code>lowerCase(&#39;SOME_UPPER_CASE_TEXT&#39;)</code></pre></details><details class="api-symbol"><summary><code>map</code> · Function</summary><p><a href="#usage-2">Iterate and move entries</a></p><pre><code>map&lt;T&gt;(val, iterator, revert?)

Parameters
  val: string
  iterator: MapStringIterator&lt;T&gt;
  revert?: boolean

Returns
T[]

map&lt;TItem, TResult&gt;(val, iterator, revert?)

Parameters
  val: TItem[]
  iterator: MapArrayIterator&lt;TItem, TResult&gt;
  revert?: boolean

Returns
TResult[]

map&lt;T extends {}, TResult&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: MapObjectIterator&lt;T[keyof T], TResult&gt;
  revert?: boolean

Returns
Record&lt;keyof T, TResult&gt;</code></pre><strong>Example call</strong><pre><code>const totals = map(prices, (price) =&gt; price * 2)</code></pre></details><details class="api-symbol"><summary><code>merge</code> · Function</summary><pre><code>merge(target, source, options?)

Parameters
  target: any
  source: any
  options?: Options

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L637">Test excerpt</a></strong><pre><code>merge(target, source, {
        assign: true,
      })</code></pre></details><details class="api-symbol"><summary><code>move</code> · Function</summary><p><a href="#usage-2">Iterate and move entries</a></p><pre><code>move&lt;T extends any&gt;(array, fromIndex, toIndex)

Parameters
  array: T[]
  fromIndex: number
  toIndex: number

Returns
T[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L1089">Test excerpt</a></strong><pre><code>move(array1, 1, 0)</code></pre></details><details class="api-symbol"><summary><code>numberAggregates</code> · Export</summary><pre><code>numberAggregates: readonly [&quot;sum&quot;, &quot;average&quot;, &quot;min&quot;, &quot;max&quot;, &quot;count&quot;]</code></pre></details><details class="api-symbol"><summary><code>paramCase</code> · Function</summary><pre><code>paramCase(input)

Parameters
  input: string

Returns
string</code></pre><strong>Example call</strong><pre><code>paramCase(name)</code></pre></details><details class="api-symbol"><summary><code>pascalCase</code> · Function</summary><pre><code>pascalCase(input)

Parameters
  input: string

Returns
string</code></pre><strong>Example call</strong><pre><code>pascalCase(name)</code></pre></details><details class="api-symbol"><summary><code>reduce</code> · Function</summary><p><a href="#usage-2">Iterate and move entries</a></p><pre><code>reduce&lt;T, U&gt;(val, iterator, accumulator?, revert?)

Parameters
  val: T[]
  iterator: MemoArrayIterator&lt;T, U&gt;
  accumulator?: U
  revert?: boolean

Returns
U

reduce&lt;T&gt;(val, iterator, accumulator?, revert?)

Parameters
  val: string
  iterator: MemoStringIterator&lt;T&gt;
  accumulator?: T
  revert?: boolean

Returns
T

reduce&lt;T extends {}, TValue extends T[keyof T], TResult = any&gt;(val, iterator, accumulator?, revert?)

Parameters
  val: T
  iterator: MemoObjectIterator&lt;TValue, TResult&gt;
  accumulator?: TResult
  revert?: boolean

Returns
TResult</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L157">Test excerpt</a></strong><pre><code>reduce(value, (acc, item) =&gt; acc + item, 0, true)</code></pre></details><details class="api-symbol"><summary><code>rowOperators</code> · Export</summary><pre><code>rowOperators: readonly [&quot;eq&quot;, &quot;neq&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;, &quot;contains&quot;, &quot;empty&quot;, &quot;notEmpty&quot;]</code></pre></details><details class="api-symbol"><summary><code>shallowClone</code> · Function</summary><p><a href="#usage-1">Choose the depth of a copy</a></p><pre><code>shallowClone(values)

Parameters
  values: any

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L385">Test excerpt</a></strong><pre><code>shallowClone({ aa: 123 })</code></pre></details><details class="api-symbol"><summary><code>some</code> · Function</summary><pre><code>some&lt;T extends string&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachStringIterator
  revert?: boolean

Returns
boolean

some&lt;T&gt;(val, iterator, revert?)

Parameters
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Returns
boolean

some&lt;T extends {}&gt;(val, iterator, revert?)

Parameters
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L51">Test excerpt</a></strong><pre><code>some(values1, (item) =&gt; item === 3)</code></pre></details><details class="api-symbol"><summary><code>stringLength</code> · Function</summary><pre><code>stringLength(input)

Parameters
  input: string

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L522">Test excerpt</a></strong><pre><code>stringLength(&#39;🦄some text&#39;)</code></pre></details><details class="api-symbol"><summary><code>summarizeRows</code> · Function</summary><pre><code>summarizeRows&lt;T extends {
  add(value: unknown): void;
}&gt;(records, paths, create, groupBy?, filter?, overrides?)

Parameters
  records: unknown[]
  paths: string[][]
  create: (index: number, subtotal: boolean) =&gt; T
  groupBy?: string[]
  filter?: RowFilter
  overrides?: readonly SummaryFilters[]

Returns
{
  total: T[];
  groups: Map&lt;GroupKey, T[]&gt;;
  sameRows: boolean[];
}</code></pre></details><details class="api-symbol"><summary><code>sumRoundedSubtotals</code> · Function</summary><pre><code>sumRoundedSubtotals(values, rounding?)

Parameters
  values: Iterable&lt;string | null&gt;
  rounding?: FooterRounding

Returns
{
  raw: string;
  rounded: string;
}</code></pre></details><details class="api-symbol"><summary><code>toArr</code> · Function</summary><pre><code>toArr(val)

Parameters
  val: any

Returns
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L41">Test excerpt</a></strong><pre><code>toArr([123])</code></pre></details><details class="api-symbol"><summary><code>uid</code> · Function</summary><pre><code>uid(len?)

Parameters
  len?: number

Returns
string</code></pre><strong>Example call</strong><pre><code>uid(8)</code></pre></details><details class="api-symbol"><summary><code>upperCase</code> · Function</summary><pre><code>upperCase(input, locale?)

Parameters
  input: string
  locale?: string

Returns
string</code></pre></details><details class="api-symbol"><summary><code>usesRoundedSubtotals</code> · Function</summary><pre><code>usesRoundedSubtotals(source, grouped, scope?)

Parameters
  source: unknown
  grouped: boolean
  scope?: FooterScope

Returns
boolean</code></pre></details><h3 id="class-formpath" tabindex="-1"><code>FormPath</code> <a class="header-anchor" href="#class-formpath" aria-label="Permalink to &quot;\`FormPath\` {#class-formpath}&quot;">​</a></h3><details class="api-symbol"><summary><code>FormPath</code> · Class</summary><pre><code>FormPath
entire: string | RegExp;
segments: Segments;
isMatchPattern: boolean;
isWildMatchPattern: boolean;
isRegExp: boolean;
haveRelativePattern: boolean;
haveExcludePattern: boolean;
matchScore: number;
tree: Node;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new FormPath</code> · Constructor</summary><pre><code>new FormPath(input, base?)

Parameters
  input: Pattern
  base?: Pattern

Returns
FormPath</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L462">Test excerpt</a></strong><pre><code>const path = new Path(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.toString</code> · Method</summary><p>Read the complete path for logging or use as an address key.</p><pre><code>formPath.toString()

Parameters
  None

Returns
string</code></pre><strong>Example call</strong><pre><code>path.toString()</code></pre></details><details class="api-symbol"><summary><code>formPath.toArr</code> · Method</summary><p>Copy the segments. Editing the array leaves the path unchanged.</p><pre><code>formPath.toArr()

Parameters
  None

Returns
(string | number)[]</code></pre><strong>Example call</strong><pre><code>path.toArr()</code></pre></details><details class="api-symbol"><summary><code>formPath.concat</code> · Method</summary><p>Build a new descendant path. Use a concrete base without wildcards.</p><pre><code>formPath.concat(...args)

Parameters
  ...args: Pattern[]

Returns
Path</code></pre><strong>Example call</strong><pre><code>const second = Path.parse(&#39;stops&#39;).concat(1, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.slice</code> · Method</summary><p>Keep the first two segments in a new path. The end index is excluded.</p><pre><code>formPath.slice(start?, end?)

Parameters
  start?: number
  end?: number

Returns
Path</code></pre><strong>Example call</strong><pre><code>second.slice(0, 2)</code></pre></details><details class="api-symbol"><summary><code>formPath.push</code> · Method</summary><p>Build a new descendant path. Use a concrete base without wildcards.</p><pre><code>formPath.push(...items)

Parameters
  ...items: Pattern[]

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L503">Test excerpt</a></strong><pre><code>path.push(&#39;d&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.pop</code> · Method</summary><p>Return a path without its last segment. The original remains intact.</p><pre><code>formPath.pop()

Parameters
  None

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L504">Test excerpt</a></strong><pre><code>path.pop()</code></pre></details><details class="api-symbol"><summary><code>formPath.splice</code> · Method</summary><p>Replace the second segment in a copy to address another row.</p><pre><code>formPath.splice(start, deleteCount?, ...items)

Parameters
  start: number
  deleteCount?: number
  ...items: Array&lt;string | number&gt;

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L505">Test excerpt</a></strong><pre><code>path.splice(0, 1)</code></pre></details><details class="api-symbol"><summary><code>formPath.forEach</code> · Method</summary><p>Visit concrete segments from root to leaf, including numeric indices.</p><pre><code>formPath.forEach(callback)

Parameters
  callback: (key: string | number) =&gt; any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L508">Test excerpt</a></strong><pre><code>path.forEach((p) =&gt; (key += p + &#39;_&#39;))</code></pre></details><details class="api-symbol"><summary><code>formPath.map</code> · Method</summary><p>Return an array of transformed segments, one per key.</p><pre><code>formPath.map(callback)

Parameters
  callback: (key: string | number) =&gt; any

Returns
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L510">Test excerpt</a></strong><pre><code>path.map((p) =&gt; p)</code></pre></details><details class="api-symbol"><summary><code>formPath.reduce</code> · Method</summary><p>Fold segments left to right with an explicit initial accumulator.</p><pre><code>formPath.reduce&lt;T&gt;(callback, initial)

Parameters
  callback: (buf: T, item: string | number, index: number) =&gt; T
  initial: T

Returns
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L511">Test excerpt</a></strong><pre><code>path.reduce((str, p) =&gt; str + p, &#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.parent</code> · Method</summary><p>Return a path without its last segment. The original remains intact.</p><pre><code>formPath.parent()

Parameters
  None

Returns
Path</code></pre><strong>Example call</strong><pre><code>path.parent()</code></pre></details><details class="api-symbol"><summary><code>formPath.includes</code> · Method</summary><p>Check a prefix on a concrete path. A match in the middle is insufficient.</p><pre><code>formPath.includes(pattern)

Parameters
  pattern: Pattern

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/traverse.spec.ts#L72">Test excerpt</a></strong><pre><code>FormPath.parse(path).includes(&#39;dd.mm&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.transform</code> · Method</summary><p>Pass matching segments as separate callback arguments and return its result.</p><pre><code>formPath.transform&lt;T&gt;(regexp, callback)

Parameters
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Returns
T | string</code></pre><strong>Example call</strong><pre><code>formPath.transform(/^[0-9]+$/, (...ids) =&gt; ids)</code></pre></details><details class="api-symbol"><summary><code>formPath.match</code> · Method</summary><p>Compare a concrete address with a pattern. Two wildcard patterns cannot be compared.</p><pre><code>formPath.match(pattern)

Parameters
  pattern: Pattern

Returns
boolean</code></pre><strong>Example call</strong><pre><code>path.match(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.matchAliasGroup</code> · Method</summary><p>Check both the structural address and its data alias for a grouped selector.</p><pre><code>formPath.matchAliasGroup(name, alias)

Parameters
  name: Pattern
  alias: Pattern

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/match.spec.ts#L53">Test excerpt</a></strong><pre><code>pattern.matchAliasGroup(&#39;aa&#39;, &#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.existIn</code> · Method</summary><p>Test key presence before writing a default, including falsy values.</p><pre><code>formPath.existIn(source?, start?)

Parameters
  source?: any
  start?: number | Path

Returns
boolean</code></pre><strong>Example call</strong><pre><code>path.existIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.getIn</code> · Method</summary><p>Follow this path in the supplied object. Missing keys yield undefined.</p><pre><code>formPath.getIn(source?)

Parameters
  source?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.getIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.setIn</code> · Method</summary><p>Write into the supplied object at this path. Clone first to isolate a draft.</p><pre><code>formPath.setIn(source?, value?)

Parameters
  source?: any
  value?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.setIn(order, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.deleteIn</code> · Method</summary><p>Delete the addressed property directly on the source object.</p><pre><code>formPath.deleteIn(source?)

Parameters
  source?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.deleteIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.ensureIn</code> · Method</summary><p>Supply a fallback at the current path while retaining existing answers.</p><pre><code>formPath.ensureIn(source?, defaults?)

Parameters
  source?: any
  defaults?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.ensureIn(order, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.match</code> · Static method</summary><p>Build a predicate to reuse against concrete field addresses.</p><pre><code>FormPath.match(pattern)

Parameters
  pattern: Pattern

Returns
{
    (target: any): boolean;
    path: Path;
    [isMatcher]: boolean;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L465">Test excerpt</a></strong><pre><code>const matchPath = Path.match(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.isPathPattern</code> · Static method</summary><p>Recognize supported pattern representations before parsing. This does not check field existence.</p><pre><code>FormPath.isPathPattern(target)

Parameters
  target: any

Returns
target is Pattern</code></pre><strong>Example call</strong><pre><code>FormPath.isPathPattern(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.transform</code> · Static method</summary><p>Filter path segments by regular expression and return the callback result.</p><pre><code>FormPath.transform&lt;T&gt;(pattern, regexp, callback)

Parameters
  pattern: Pattern
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Returns
any</code></pre><strong>Example call</strong><pre><code>FormPath.transform(&#39;users.2.city&#39;, /[0-9]/, id =&gt; Number(id))</code></pre></details><details class="api-symbol"><summary><code>FormPath.parse</code> · Static method</summary><p>Prepare a reusable path for repeated lookups against different objects.</p><pre><code>FormPath.parse(path?, base?)

Parameters
  path?: Pattern
  base?: Pattern

Returns
Path</code></pre><strong>Example call</strong><pre><code>const path = Path.parse(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.getIn</code> · Static method</summary><p>Read a nested answer without creating missing intermediate objects.</p><pre><code>FormPath.getIn(source, pattern)

Parameters
  source: any
  pattern: Pattern

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.getIn(form.values, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.setIn</code> · Static method</summary><p>Write through the supplied path directly into the source object.</p><pre><code>FormPath.setIn(source, pattern, value)

Parameters
  source: any
  pattern: Pattern
  value: any

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.setIn(order, &#39;stops.0.city&#39;, &#39;Lille&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.deleteIn</code> · Static method</summary><p>Remove a nested key while keeping sibling properties.</p><pre><code>FormPath.deleteIn(source, pattern)

Parameters
  source: any
  pattern: Pattern

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.deleteIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.existIn</code> · Static method</summary><p>Test whether the path exists before deciding to initialize it.</p><pre><code>FormPath.existIn(source, pattern, start?)

Parameters
  source: any
  pattern: Pattern
  start?: number | Path

Returns
boolean</code></pre><strong>Example call</strong><pre><code>Path.existIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.ensureIn</code> · Static method</summary><p>Initialize a missing path without overwriting an existing city.</p><pre><code>FormPath.ensureIn(source, pattern, defaultValue?)

Parameters
  source: any
  pattern: Pattern
  defaultValue?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.ensureIn(order, &#39;stops.0.city&#39;, &#39;Tours&#39;)</code></pre></details><h3 id="class-subscribable" tabindex="-1"><code>Subscribable</code> <a class="header-anchor" href="#class-subscribable" aria-label="Permalink to &quot;\`Subscribable\` {#class-subscribable}&quot;">​</a></h3><details class="api-symbol"><summary><code>Subscribable</code> · Class</summary><pre><code>Subscribable
subscribers: {
    index?: number;
    [key: number]: Subscriber&lt;Payload&gt;;
  };
subscription: Subscription&lt;Payload&gt;;</code></pre></details><details class="api-symbol"><summary><code>subscribable.subscribe</code> · Method</summary><p>Listen for subsequent notifications. Retain the subscription handle for cleanup.</p><pre><code>subscribable.subscribe(callback?)

Parameters
  callback?: Subscriber&lt;Payload&gt;

Returns
number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L532">Test excerpt</a></strong><pre><code>const handlerIdx = obj.subscribe(cb)</code></pre></details><details class="api-symbol"><summary><code>subscribable.unsubscribe</code> · Method</summary><p>Remove one subscription with the identifier obtained at registration.</p><pre><code>subscribable.unsubscribe(index?)

Parameters
  index?: number

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L538">Test excerpt</a></strong><pre><code>obj.unsubscribe(handlerIdx)</code></pre></details><details class="api-symbol"><summary><code>subscribable.notify</code> · Method</summary><p>Deliver a payload to registered observers after the change.</p><pre><code>subscribable.notify(payload?, silent?)

Parameters
  payload?: Payload
  silent?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L534">Test excerpt</a></strong><pre><code>obj.notify({ key: &#39;val&#39; })</code></pre></details><h2 id="formivue-shared-expressions" tabindex="-1"><code>@formivue/shared/expressions</code> <a class="header-anchor" href="#formivue-shared-expressions" aria-label="Permalink to &quot;\`@formivue/shared/expressions\`&quot;">​</a></h2><p>Also exported above — <code>numberAggregates</code></p><details class="api-symbol"><summary><code>arithmetic</code> · Export</summary><pre><code>arithmetic: readonly [&quot;add&quot;, &quot;subtract&quot;, &quot;multiply&quot;, &quot;divide&quot;]</code></pre></details><details class="api-symbol"><summary><code>comparisons</code> · Export</summary><pre><code>comparisons: readonly [&quot;eq&quot;, &quot;neq&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;, &quot;contains&quot;]</code></pre></details><details class="api-symbol"><summary><code>compileConnectorExpression</code> · Function</summary><pre><code>compileConnectorExpression(input, options?)

Parameters
  input: unknown
  options?: ExpressionOptions

Returns
CompiledExpression&lt;Scalar&gt;</code></pre></details><details class="api-symbol"><summary><code>compileExpression</code> · Function</summary><pre><code>compileExpression(input, options?)

Parameters
  input: unknown
  options?: ExpressionOptions &amp; {
  expectedType?: ExpressionType;
}

Returns
CompiledExpression&lt;Scalar&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/expressions.spec.ts#L32">Test excerpt</a></strong><pre><code>const compiled = compileExpression(input, { typeOf })</code></pre></details><details class="api-symbol"><summary><code>compileRuleCondition</code> · Function</summary><pre><code>compileRuleCondition(input, options?)

Parameters
  input: unknown
  options?: ExpressionOptions

Returns
CompiledExpression&lt;boolean&gt;</code></pre></details><details class="api-symbol"><summary><code>compileRuleFormula</code> · Function</summary><pre><code>compileRuleFormula(input, options?)

Parameters
  input: unknown
  options?: ExpressionOptions

Returns
CompiledExpression&lt;number | null&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/expressions.spec.ts#L213">Test excerpt</a></strong><pre><code>compileRuleFormula(value)</code></pre></details><details class="api-symbol"><summary><code>expressionLimits</code> · Export</summary><pre><code>expressionLimits: Readonly&lt;{
  readonly depth: 32;
  readonly nodes: 10000;
  readonly steps: 10000;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>maxDecimals</code> · Export</summary><pre><code>maxDecimals = 15</code></pre></details><details class="api-symbol"><summary><code>numericResult</code> · Function</summary><pre><code>numericResult(op, a, b)

Parameters
  op: Arithmetic
  a: number | null
  b: number | null

Returns
number | null</code></pre></details><details class="api-symbol"><summary><code>parseExpression</code> · Function</summary><p>Detach and validate a native draft before rendering it. Type checks happen at compilation.</p><pre><code>parseExpression(input)

Parameters
  input: unknown

Returns
Expression</code></pre></details><details class="api-symbol"><summary><code>roundingModes</code> · Export</summary><pre><code>roundingModes: readonly [&quot;halfUp&quot;, &quot;halfEven&quot;, &quot;floor&quot;, &quot;ceil&quot;, &quot;trunc&quot;]</code></pre></details><details class="api-symbol"><summary><code>scopes</code> · Export</summary><pre><code>scopes: readonly [&quot;field&quot;, &quot;row&quot;, &quot;self&quot;, &quot;dependency&quot;, &quot;context&quot;, &quot;steps&quot;, &quot;results&quot;, &quot;event&quot;, &quot;error&quot;]</code></pre></details><h3 id="class-expressionerror" tabindex="-1"><code>ExpressionError</code> <a class="header-anchor" href="#class-expressionerror" aria-label="Permalink to &quot;\`ExpressionError\` {#class-expressionerror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ExpressionError</code> · Class</summary><pre><code>ExpressionError extends Error
readonly code: ExpressionIssue;
readonly path: string;</code></pre></details><details class="api-symbol"><summary><code>new ExpressionError</code> · Constructor</summary><pre><code>new ExpressionError(code, path)

Parameters
  code: ExpressionIssue
  path: string

Returns
ExpressionError</code></pre></details>`,139)])])}const h=s(r,[["render",o]]);export{u as __pageData,h as default};
