import{_ as a,o as s,c as t,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const k=JSON.parse('{"title":"@formivue/reactive","description":"","frontmatter":{},"headers":[],"params":{"pkg":"reactive"},"relativePath":"guide/api/reactive.md","filePath":"guide/api/[pkg].md"}'),i={name:"guide/api/reactive.md"};function r(o,e,l,c,d,p){return s(),t("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-reactive" tabindex="-1">@formivue/reactive <a class="header-anchor" href="#formivue-reactive" aria-label="Permalink to &quot;@formivue/reactive&quot;">​</a></h1><p>Track reads of observable state with <code>autorun</code> and group writes with <code>batch</code>.</p><h2 id="usage-1" tabindex="-1">Choose what triggers a calculation <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choose what triggers a calculation {#usage-1}&quot;">​</a></h2><p><code>observable</code> makes reads on an object trackable. An <code>autorun</code> runs immediately and tracks the properties actually read. If a calculation reads the amount only for active invoices, the dependency on that amount disappears on an inactive run. Read the value inside the callback even if it is already available at setup time.</p><p><code>reaction</code> separates selection from processing. The first callback returns the value to compare and the second receives the new and previous values. The first read normally establishes a baseline. Use <code>fireImmediately</code> to initialize the output too, and <code>equals</code> if the selector recreates equivalent objects.</p><p><code>observe</code> describes mutations in a subtree, including descendants by default. Pass <code>false</code> as the third argument to narrow the subscription. Observe the object to log edits to an order. To recalculate tax only when its total changes, use a reaction on that total.</p><h2 id="usage-2" tabindex="-1">Avoid intermediate notifications <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Avoid intermediate notifications {#usage-2}&quot;">​</a></h2><p><code>batch</code> groups synchronous writes. After a country change, update the currency and rate in the same batch to avoid calculating with stale units. If a promise supplies the rate, await the response before opening the batch. Use <code>untracked</code> to read diagnostics without adding a dependency to the active computation.</p><p><code>raw</code> exposes the underlying object. Use <code>toJS</code> to get plain values for an adapter. Keep the disposer returned by each subscription. When tracking manually with <code>Tracker</code>, call <code>tracker.dispose</code> when the consumer goes away.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Observe the form until the returned disposer runs. A batch groups the two writes into one update. <code>autorun</code> executes immediately and tracks the properties read by its callback. Calling the returned function removes those subscriptions.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { autorun, batch } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/reactive&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, country: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;FR&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> stop</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> autorun</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values.city, form.values.country)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">batch</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Bruxelles&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;BE&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stop</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Track one property, then stop listening before exporting plain values.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  observable,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  reaction,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  observe,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  toJS,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isObservable,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  raw,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/reactive&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> address</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> observable</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> stop</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> reaction</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> address.city,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">city</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">previous</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(previous, city),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unwatch</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> observe</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">change</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(change))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">address.city </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;Tours&#39;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stop</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">unwatch</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isObservable</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toJS</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">raw</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> count</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> observable.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">box</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">count.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">set</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(count.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">get</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">+</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-reactive-1" tabindex="-1"><code>@formivue/reactive</code> <a class="header-anchor" href="#formivue-reactive-1" aria-label="Permalink to &quot;\`@formivue/reactive\`&quot;">​</a></h2><details class="api-symbol"><summary><code>action</code> · Function</summary><pre><code>action&lt;T&gt;(callback?)

Parameters
  callback?: () =&gt; T

Returns
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/action.spec.ts#L40">Test excerpt</a></strong><pre><code>action(() =&gt; {
      obs.aa.bb = 333
      obs.aa.bb = 444
    })</code></pre></details><details class="api-symbol"><summary><code>autorun</code> · Function</summary><p><a href="#usage-1">Choose what triggers a calculation</a></p><pre><code>autorun(tracker, name?)

Parameters
  tracker: Reaction
  name?: string

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>const stop = autorun(() =&gt; {
  console.log(form.values.city, form.values.country)
})</code></pre></details><details class="api-symbol"><summary><code>autorun.memo</code> · Method</summary><p>Reuse a calculation across autorun executions while the dependency list is stable.</p><pre><code>autorun.memo&lt;T&gt;(callback, dependencies?)

Parameters
  callback: () =&gt; T
  dependencies?: any[]

Returns
T</code></pre><strong>Example call</strong><pre><code>autorun.memo(() =&gt; format(price), [price])</code></pre></details><details class="api-symbol"><summary><code>autorun.effect</code> · Method</summary><p>Schedule a side effect inside autorun when its dependencies change.</p><pre><code>autorun.effect(callback, dependencies?)

Parameters
  callback: () =&gt; void | Dispose
  dependencies?: any[]

Returns
void</code></pre><strong>Example call</strong><pre><code>autorun.effect(() =&gt; { console.log(price) }, [price])</code></pre></details><details class="api-symbol"><summary><code>batch</code> · Function</summary><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>batch&lt;T&gt;(callback?)

Parameters
  callback?: () =&gt; T

Returns
T</code></pre><strong>Example call</strong><pre><code>batch(() =&gt; {
  form.setValuesIn(&#39;city&#39;, &#39;Bruxelles&#39;)
  form.setValuesIn(&#39;country&#39;, &#39;BE&#39;)
})</code></pre></details><details class="api-symbol"><summary><code>buildDataTree</code> · Function</summary><pre><code>buildDataTree(target, key, value)

Parameters
  target: any
  key: PropertyKey
  value: any

Returns
any</code></pre></details><details class="api-symbol"><summary><code>contains</code> · Function</summary><pre><code>contains(target, property)

Parameters
  target: any
  property: any

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/observable.spec.ts#L14">Test excerpt</a></strong><pre><code>contains(arr, arr[0])</code></pre></details><details class="api-symbol"><summary><code>define</code> · Function</summary><pre><code>define&lt;Target extends object = any&gt;(target, annotations?)

Parameters
  target: Target
  annotations?: Annotations&lt;Target&gt;

Returns
Target</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/annotations.spec.ts#L314">Test excerpt</a></strong><pre><code>define(this, {
        _value: observable.ref,
        value: observable.computed,
      })</code></pre></details><details class="api-symbol"><summary><code>getDataNode</code> · Function</summary><pre><code>getDataNode(raw)

Parameters
  raw: any

Returns
any</code></pre></details><details class="api-symbol"><summary><code>hasCollected</code> · Function</summary><pre><code>hasCollected(callback?)

Parameters
  callback?: () =&gt; void

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/hasCollected.spec.ts#L7">Test excerpt</a></strong><pre><code>hasCollected(() =&gt; {
        obs.value
      })</code></pre></details><details class="api-symbol"><summary><code>isAnnotation</code> · Function</summary><pre><code>isAnnotation(target)

Parameters
  target: any

Returns
target is Annotation</code></pre></details><details class="api-symbol"><summary><code>isObservable</code> · Function</summary><pre><code>isObservable(target)

Parameters
  target: any

Returns
boolean</code></pre><strong>Example call</strong><pre><code>isObservable(address)</code></pre></details><details class="api-symbol"><summary><code>isSupportObservable</code> · Function</summary><pre><code>isSupportObservable(target)

Parameters
  target: any

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/externals.spec.ts#L14">Test excerpt</a></strong><pre><code>isSupportObservable(obs)</code></pre></details><details class="api-symbol"><summary><code>markObservable</code> · Function</summary><pre><code>markObservable&lt;T&gt;(target)

Parameters
  target: T

Returns
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/externals.spec.ts#L64">Test excerpt</a></strong><pre><code>markObservable({ aa: 111, toJS: () =&gt; {} })</code></pre></details><details class="api-symbol"><summary><code>markRaw</code> · Function</summary><pre><code>markRaw&lt;T&gt;(target)

Parameters
  target: T

Returns
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/externals.spec.ts#L50">Test excerpt</a></strong><pre><code>markRaw({ aa: 111 })</code></pre></details><details class="api-symbol"><summary><code>model</code> · Function</summary><pre><code>model&lt;Target extends object = any&gt;(target)

Parameters
  target: Target

Returns
Target</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/define.spec.ts#L164">Test excerpt</a></strong><pre><code>const obs = model({
    aa: 1,
    action() {
      this.aa++
    },
  })</code></pre></details><details class="api-symbol"><summary><code>observable</code> · Function</summary><p><a href="#usage-1">Choose what triggers a calculation</a></p><pre><code>observable&lt;T extends object&gt;(target)

Parameters
  target: T

Returns
T</code></pre><strong>Example call</strong><pre><code>const address = observable({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>observable.box</code> · Method</summary><p>Wrap a scalar for reactive reads and writes through get() and set().</p><pre><code>observable.box&lt;T&gt;(target)

Parameters
  target: T

Returns
{
    get(): T;
    set(value: T): void;
  }</code></pre><strong>Example call</strong><pre><code>const count = observable.box(1)</code></pre></details><details class="api-symbol"><summary><code>observable.ref</code> · Method</summary><p>Track the reference when replacing a model managed outside the reactive system.</p><pre><code>observable.ref&lt;T&gt;(target)

Parameters
  target: T

Returns
{
    value: T;
  }</code></pre><strong>Example call</strong><pre><code>observable.ref(externalModel)</code></pre></details><details class="api-symbol"><summary><code>observable.deep</code> · Method</summary><p>Track nested changes so reading a city establishes a dependency.</p><pre><code>observable.deep&lt;T&gt;(target)

Parameters
  target: T

Returns
T</code></pre><strong>Example call</strong><pre><code>observable.deep({ address: { city: &#39;Paris&#39; } })</code></pre></details><details class="api-symbol"><summary><code>observable.shallow</code> · Method</summary><p>Track top-level changes. Replace rows to signal an update to nested data.</p><pre><code>observable.shallow&lt;T&gt;(target)

Parameters
  target: T

Returns
T</code></pre><strong>Example call</strong><pre><code>observable.shallow({ rows: [] })</code></pre></details><details class="api-symbol"><summary><code>observable.computed</code> · Method</summary><p>Derive a value from the observables read by the calculation.</p><pre><code>observable.computed&lt;T&gt;(compute)

Parameters
  compute: () =&gt; T

Returns
IValue&lt;T&gt;

observable.computed&lt;T&gt;(compute)

Parameters
  compute: {
    get?: () =&gt; T;
    set?: (value: T) =&gt; void;
  }

Returns
IValue&lt;T&gt;</code></pre><strong>Example call</strong><pre><code>observable.computed(() =&gt; order.qty * order.price)</code></pre></details><details class="api-symbol"><summary><code>observe</code> · Function</summary><p><a href="#usage-1">Choose what triggers a calculation</a></p><pre><code>observe(target, observer?, deep?)

Parameters
  target: object
  observer?: (change: DataChange) =&gt; void
  deep?: boolean

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>const unwatch = observe(address, (change) =&gt; console.log(change))</code></pre></details><details class="api-symbol"><summary><code>raw</code> · Function</summary><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>raw&lt;T&gt;(target)

Parameters
  target: T

Returns
T</code></pre><strong>Example call</strong><pre><code>raw(address)</code></pre></details><details class="api-symbol"><summary><code>reaction</code> · Function</summary><p><a href="#usage-1">Choose what triggers a calculation</a></p><pre><code>reaction&lt;T&gt;(tracker, subscriber?, options?)

Parameters
  tracker: () =&gt; T
  subscriber?: (value: T, oldValue: T) =&gt; void
  options?: IReactionOptions&lt;T&gt;

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>const stop = reaction(
  () =&gt; address.city,
  (city, previous) =&gt; console.log(previous, city),
)</code></pre></details><details class="api-symbol"><summary><code>setDataNode</code> · Function</summary><pre><code>setDataNode(raw, node)

Parameters
  raw: any
  node: DataNode

Returns
void</code></pre></details><details class="api-symbol"><summary><code>toJS</code> · Function</summary><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>toJS&lt;T&gt;(values)

Parameters
  values: T

Returns
T</code></pre><strong>Example call</strong><pre><code>toJS(address)</code></pre></details><details class="api-symbol"><summary><code>untracked</code> · Function</summary><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>untracked&lt;F extends (...args: any) =&gt; any&gt;(fn?)

Parameters
  fn?: F

Returns
ReturnType&lt;F&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/untracked.spec.ts#L7">Test excerpt</a></strong><pre><code>untracked(() =&gt; {
      fn(obs.value)
    })</code></pre></details><details class="api-symbol"><summary><code>untracked.bound</code> · Method</summary><p>Create a callback whose reads do not subscribe the enclosing reaction.</p><pre><code>untracked.bound&lt;F extends (...args: any[]) =&gt; any&gt;(callback?, context?)

Parameters
  callback?: F
  context?: any

Returns
F</code></pre><strong>Example call</strong><pre><code>untracked.bound(() =&gt; console.log(order.id))</code></pre></details><h3 id="class-datachange" tabindex="-1"><code>DataChange</code> <a class="header-anchor" href="#class-datachange" aria-label="Permalink to &quot;\`DataChange\` {#class-datachange}&quot;">​</a></h3><details class="api-symbol"><summary><code>DataChange</code> · Class</summary><pre><code>DataChange
node: DataNode;
key: PropertyKey;
object: object;
type: string;
value: any;
oldValue: any;
get path(): any;</code></pre></details><details class="api-symbol"><summary><code>new DataChange</code> · Constructor</summary><pre><code>new DataChange(operation, node)

Parameters
  operation: IOperation
  node: DataNode

Returns
DataChange</code></pre></details><h3 id="class-datanode" tabindex="-1"><code>DataNode</code> <a class="header-anchor" href="#class-datanode" aria-label="Permalink to &quot;\`DataNode\` {#class-datanode}&quot;">​</a></h3><details class="api-symbol"><summary><code>DataNode</code> · Class</summary><pre><code>DataNode
target: any;
key: PropertyKey;
value: any;
get path(): any;
get targetRaw(): any;
get parent(): any;</code></pre></details><details class="api-symbol"><summary><code>new DataNode</code> · Constructor</summary><pre><code>new DataNode(target, key, value)

Parameters
  target: any
  key: PropertyKey
  value: any

Returns
DataNode</code></pre></details><details class="api-symbol"><summary><code>dataNode.isEqual</code> · Method</summary><p>Compare node identity in the dependency tree independently of displayed values.</p><pre><code>dataNode.isEqual(node)

Parameters
  node: DataNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>dataNode.isEqual(otherNode)</code></pre></details><details class="api-symbol"><summary><code>dataNode.contains</code> · Method</summary><p>Check membership in a branch before invalidating dependent readers.</p><pre><code>dataNode.contains(node)

Parameters
  node: DataNode

Returns
boolean</code></pre><strong>Example call</strong><pre><code>dataNode.contains(otherNode)</code></pre></details><h3 id="class-tracker" tabindex="-1"><code>Tracker</code> <a class="header-anchor" href="#class-tracker" aria-label="Permalink to &quot;\`Tracker\` {#class-tracker}&quot;">​</a></h3><details class="api-symbol"><summary><code>Tracker</code> · Class</summary><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>Tracker</code></pre></details><details class="api-symbol"><summary><code>new Tracker</code> · Constructor</summary><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>new Tracker(scheduler?, name?)

Parameters
  scheduler?: (reaction: Reaction) =&gt; void
  name?: string

Returns
Tracker</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/tracker.spec.ts#L12">Test excerpt</a></strong><pre><code>const tracker = new Tracker(scheduler)</code></pre></details><details class="api-symbol"><summary><code>tracker.track</code> · Method</summary><p>Collect dependencies while the callback runs. Dispose the tracker when its owner leaves.</p><pre><code>tracker.track(...args)

Parameters
  ...args: any[]

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/tracker.spec.ts#L10">Test excerpt</a></strong><pre><code>tracker.track(view)</code></pre></details><details class="api-symbol"><summary><code>tracker.dispose</code> · Method</summary><p>Release dependencies after the tracked view unmounts.</p><p><a href="#usage-2">Avoid intermediate notifications</a></p><pre><code>tracker.dispose()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/tracker.spec.ts#L18">Test excerpt</a></strong><pre><code>tracker.dispose()</code></pre></details>`,60)])])}const g=a(i,[["render",r]]);export{k as __pageData,g as default};
