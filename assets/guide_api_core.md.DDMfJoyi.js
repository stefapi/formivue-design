import{_ as t,o as a,c as s,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/core","description":"","frontmatter":{},"headers":[],"params":{"pkg":"core"},"relativePath":"guide/api/core.md","filePath":"guide/api/[pkg].md"}'),o={name:"guide/api/core.md"};function n(i,e,d,l,c,p){return a(),s("div",null,[...e[0]||(e[0]=[r(`<h1 id="formivue-core" tabindex="-1">@formivue/core <a class="header-anchor" href="#formivue-core" aria-label="Permalink to &quot;@formivue/core&quot;">​</a></h1><p>Create and validate the form shared by fields with <code>createForm</code>.</p><h2 id="usage-1" tabindex="-1">Create the model and locate fields <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Create the model and locate fields {#usage-1}&quot;">​</a></h2><p><code>createForm</code> keeps two sets of values. Use <code>initialValues</code> for data loaded on opening and <code>values</code> for an edit already in progress. To resume an order edited offline, keep the server version as the baseline and put the local edits in current values. A reset can then recover the server version.</p><p><code>form.createField</code> combines <code>basePath</code> and <code>name</code> into an address. The form normally reuses a field at the same address. To change its label after creation, call <code>field.setTitle</code>. Calling the factory again with a different title can give you the original model unchanged.</p><p><code>form.query</code> selects the addresses registered at query time. <code>query.take</code> reads the first match, <code>query.map</code> produces an array and <code>query.forEach</code> visits each match. Run the query again after insertion. Use <code>form.getValuesIn</code> to read data before its control mounts.</p><h2 id="usage-2" tabindex="-1">Update values without losing adjacent data <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Update values without losing adjacent data {#usage-2}&quot;">​</a></h2><p><code>form.setValues</code> accepts an object. With the default <code>merge</code> or <code>deepMerge</code>, updating only <code>address.city</code> preserves <code>address.zip</code>. A supplied array replaces the entire previous array. With <code>shallowMerge</code>, a new <code>address</code> object replaces the whole address. With <code>overwrite</code>, omitted root keys disappear. <code>form.setInitialValues</code> applies the same strategies to the baseline.</p><p>Use <code>field.setValue</code> for a programmatic write. In a custom control, await <code>field.onInput</code> to record the input, mark the field and its parents as modified, notify subscribers and run input validators. Wire <code>field.onFocus</code> and <code>field.onBlur</code> when tracking visits or validating on blur.</p><p><code>form.createVoidField</code> adds a level to a control’s address without adding a JSON property. For a <code>city</code> field inside a <code>panel</code> card, look up the control at <code>panel.city</code> and read the value at <code>city</code>. With <code>form.createObjectField</code>, the group becomes part of the data path.</p><h2 id="usage-3" tabindex="-1">Validate, submit and undo <a class="header-anchor" href="#usage-3" aria-label="Permalink to &quot;Validate, submit and undo {#usage-3}&quot;">​</a></h2><p><code>form.validate</code> checks visible, editable fields by default. A field can supply <code>validatePattern</code> and <code>validateDisplay</code> to override the form filters. A required field that was skipped may simply be read-only. The <code>valid</code> property reflects recorded errors and does not trigger a check.</p><p><code>form.submit</code> validates before calling the handler. If validation fails, inspect <code>form.errors</code> and <code>field.selfErrors</code>. If the handler’s request fails, preserve the draft for a retry. Avoid running validation twice by calling <code>validate</code> immediately before every <code>submit</code>.</p><p><code>form.reset</code> accepts a pattern followed by options. <code>preserveValues</code> retains input while clearing feedback and modification flags. <code>forceClear</code> uses an empty value appropriate for the field instead of its initial value. <code>validate</code> reruns checks after resetting. To undo just an address, target its fields with <code>address.*</code>.</p><h2 id="usage-4" tabindex="-1">Subscriptions and repeated fields <a class="header-anchor" href="#usage-4" aria-label="Permalink to &quot;Subscriptions and repeated fields {#usage-4}&quot;">​</a></h2><p><code>form.addEffects</code> ignores an identifier already registered. To replace a customer-specific subscription, call <code>form.removeEffects</code> with that identifier before registering again. For raw events, store the number returned by <code>form.subscribe</code> and pass it to <code>form.unsubscribe</code> on unmount.</p><p><code>onFieldValueChange</code> also observes programmatic changes. <code>onFieldInputValueChange</code> lets you reserve an operation for user input, such as clearing the city when the user changes country. <code>onFieldReact</code> tracks dependencies read by the callback. Compare the computed and current values before writing to avoid a loop.</p><p><code>form.createArrayField</code> provides list operations. Await <code>arrayField.move</code> or <code>arrayField.remove</code> before looking up a row at its new index. <code>arrayField.spliceValue</code> synchronizes values and addresses without emitting an input event. Reserve it for synchronization that should bypass input effects.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Create a field before querying it. The field writes through to the form, so the path lookup returns Lyon. Pass starting values in <code>initialValues</code>. The returned <code>Form</code> owns the fields. Use <code>form.values</code> for current data and <code>form.validate()</code> before saving.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Path } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/path&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">city.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Edit an order, validate its destination and move a row. The amount follows the row to its new address.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm, onFieldValueChange } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Paris&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, rows: [{ amount: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }, { amount: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">25</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> field</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">field.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setRequired</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">field.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setFieldState</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getFieldState</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">), form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">query</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">take</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rows</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createArrayField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> rows.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">move</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows.0.amount&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 25</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> rows.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">push</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ amount: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">40</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> rows.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">remove</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> contact</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createObjectField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;contact&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> contact.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;email&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;alice@example.org&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (contact.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">existProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;email&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> contact.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">removeProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;email&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addEffects</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  onFieldValueChange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">city</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.value))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">removeEffects</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">submit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">async</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">values</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringify</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(values))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">reset</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./path.html"><code>@formivue/path</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-core-1" tabindex="-1"><code>@formivue/core</code> <a class="header-anchor" href="#formivue-core-1" aria-label="Permalink to &quot;\`@formivue/core\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createEffectContext</code> · Function</summary><pre><code>createEffectContext&lt;T = any&gt;(defaultValue?)

Parameters
  defaultValue?: T

Returns
{
  provide(value?: T): void;
  consume(): T;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L481">Test excerpt</a></strong><pre><code>const context = createEffectContext&lt;number&gt;()</code></pre></details><details class="api-symbol"><summary><code>effectContext.provide</code> · Method</summary><p>Expose a value during registration so nested effects share one context.</p><pre><code>effectContext.provide(value?)

Parameters
  value?: T

Returns
void</code></pre><strong>Example call</strong><pre><code>effectContext.provide(form)</code></pre></details><details class="api-symbol"><summary><code>effectContext.consume</code> · Method</summary><p>Retrieve the value provided by the surrounding effect registration.</p><pre><code>effectContext.consume()

Parameters
  None

Returns
T</code></pre><strong>Example call</strong><pre><code>effectContext.consume()</code></pre></details><details class="api-symbol"><summary><code>createEffectHook</code> · Function</summary><pre><code>createEffectHook&lt;F extends (payload: any, ...ctxs: any[]) =&gt; AnyFunction&gt;(type, callback?)

Parameters
  type: string
  callback?: F

Returns
(...args: Parameters&lt;ReturnType&lt;F&gt;&gt;) =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L102">Test excerpt</a></strong><pre><code>createEffectHook(&#39;yyy&#39;, () =&gt; () =&gt; {})</code></pre></details><details class="api-symbol"><summary><code>createForm</code> · Function</summary><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>createForm&lt;T extends object = any&gt;(options?)

Parameters
  options?: IFormProps&lt;T&gt;

Returns
Form&lt;T&gt;</code></pre><strong>Example call</strong><pre><code>const form = createForm({
  initialValues: { city: &#39;Paris&#39;, rows: [{ amount: 10 }, { amount: 25 }] },
})</code></pre></details><details class="api-symbol"><summary><code>getLocaleByPath</code> · Function</summary><pre><code>getLocaleByPath(path, lang?)

Parameters
  path: string
  lang?: string

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L20">Test excerpt</a></strong><pre><code>getLocaleByPath(&#39;pattern&#39;, &#39;vi&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateLocaleIOSCode</code> · Function</summary><pre><code>getValidateLocaleIOSCode(language)

Parameters
  language: string

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L10">Test excerpt</a></strong><pre><code>getValidateLocaleIOSCode(&#39;en-US&#39;)</code></pre></details><details class="api-symbol"><summary><code>isArrayField</code> · Function</summary><pre><code>isArrayField&lt;Decorator extends JSXComponent = any, Component extends JSXComponent = any&gt;(node)

Parameters
  node: any

Returns
node is ArrayField&lt;Decorator, Component&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L50">Test excerpt</a></strong><pre><code>isArrayField(array)</code></pre></details><details class="api-symbol"><summary><code>isArrayFieldState</code> · Function</summary><pre><code>isArrayFieldState(state)

Parameters
  state: any

Returns
state is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L51">Test excerpt</a></strong><pre><code>isArrayFieldState(array.getState())</code></pre></details><details class="api-symbol"><summary><code>isDataField</code> · Function</summary><pre><code>isDataField(node)

Parameters
  node: any

Returns
node is DataField</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L68">Test excerpt</a></strong><pre><code>isDataField(void_)</code></pre></details><details class="api-symbol"><summary><code>isDataFieldState</code> · Function</summary><pre><code>isDataFieldState(node)

Parameters
  node: any

Returns
node is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L69">Test excerpt</a></strong><pre><code>isDataFieldState(void_.getState())</code></pre></details><details class="api-symbol"><summary><code>isField</code> · Function</summary><pre><code>isField&lt;Decorator extends JSXComponent = any, Component extends JSXComponent = any, TextType = any, ValueType = any&gt;(node)

Parameters
  node: any

Returns
node is Field&lt;Decorator, Component, TextType, ValueType&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L364">Test excerpt</a></strong><pre><code>isField(aa)</code></pre></details><details class="api-symbol"><summary><code>isFieldState</code> · Function</summary><pre><code>isFieldState(state)

Parameters
  state: any

Returns
state is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L45">Test excerpt</a></strong><pre><code>isFieldState(normal.getState())</code></pre></details><details class="api-symbol"><summary><code>isForm</code> · Function</summary><pre><code>isForm(node)

Parameters
  node: any

Returns
node is Form</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L86">Test excerpt</a></strong><pre><code>isForm(form)</code></pre></details><details class="api-symbol"><summary><code>isFormState</code> · Function</summary><pre><code>isFormState&lt;T extends Record&lt;any, any&gt; = any&gt;(state)

Parameters
  state: any

Returns
state is IFormState&lt;T&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L87">Test excerpt</a></strong><pre><code>isFormState(form.getState())</code></pre></details><details class="api-symbol"><summary><code>isGeneralField</code> · Function</summary><pre><code>isGeneralField(node)

Parameters
  node: any

Returns
node is GeneralField</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L73">Test excerpt</a></strong><pre><code>isGeneralField(normal)</code></pre></details><details class="api-symbol"><summary><code>isGeneralFieldState</code> · Function</summary><pre><code>isGeneralFieldState(node)

Parameters
  node: any

Returns
node is IGeneralFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L78">Test excerpt</a></strong><pre><code>isGeneralFieldState(normal.getState())</code></pre></details><details class="api-symbol"><summary><code>isObjectField</code> · Function</summary><pre><code>isObjectField&lt;Decorator extends JSXComponent = any, Component extends JSXComponent = any&gt;(node)

Parameters
  node: any

Returns
node is ObjectField&lt;Decorator, Component&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L56">Test excerpt</a></strong><pre><code>isObjectField(object)</code></pre></details><details class="api-symbol"><summary><code>isObjectFieldState</code> · Function</summary><pre><code>isObjectFieldState(state)

Parameters
  state: any

Returns
state is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L57">Test excerpt</a></strong><pre><code>isObjectFieldState(object.getState())</code></pre></details><details class="api-symbol"><summary><code>isQuery</code> · Function</summary><pre><code>isQuery(query)

Parameters
  query: any

Returns
query is Query</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L91">Test excerpt</a></strong><pre><code>isQuery(form.query(&#39;*&#39;))</code></pre></details><details class="api-symbol"><summary><code>isVoidField</code> · Function</summary><pre><code>isVoidField&lt;Decorator = any, Component = any, TextType = any&gt;(node)

Parameters
  node: any

Returns
node is VoidField&lt;Decorator, Component, TextType&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L341">Test excerpt</a></strong><pre><code>isVoidField(target)</code></pre></details><details class="api-symbol"><summary><code>isVoidFieldState</code> · Function</summary><pre><code>isVoidFieldState(state)

Parameters
  state: any

Returns
state is IVoidFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L63">Test excerpt</a></strong><pre><code>isVoidFieldState(void_.getState())</code></pre></details><details class="api-symbol"><summary><code>LifeCycleTypes</code> · Export</summary><pre><code>enum LifeCycleTypes {
  /**
   * Form LifeCycle
   **/
  ON_FORM_INIT = &quot;onFormInit&quot;,
  ON_FORM_MOUNT = &quot;onFormMount&quot;,
  ON_FORM_UNMOUNT = &quot;onFormUnmount&quot;,
  ON_FORM_INPUT_CHANGE = &quot;onFormInputChange&quot;,
  ON_FORM_VALUES_CHANGE = &quot;onFormValuesChange&quot;,
  ON_FORM_INITIAL_VALUES_CHANGE = &quot;onFormInitialValuesChange&quot;,
  ON_FORM_SUBMIT = &quot;onFormSubmit&quot;,
  ON_FORM_RESET = &quot;onFormReset&quot;,
  ON_FORM_SUBMIT_START = &quot;onFormSubmitStart&quot;,
  ON_FORM_SUBMITTING = &quot;onFormSubmitting&quot;,
  ON_FORM_SUBMIT_END = &quot;onFormSubmitEnd&quot;,
  ON_FORM_SUBMIT_VALIDATE_START = &quot;onFormSubmitValidateStart&quot;,
  ON_FORM_SUBMIT_VALIDATE_SUCCESS = &quot;onFormSubmitValidateSuccess&quot;,
  ON_FORM_SUBMIT_VALIDATE_FAILED = &quot;onFormSubmitValidateFailed&quot;,
  ON_FORM_SUBMIT_VALIDATE_END = &quot;onFormSubmitValidateEnd&quot;,
  ON_FORM_SUBMIT_SUCCESS = &quot;onFormSubmitSuccess&quot;,
  ON_FORM_SUBMIT_FAILED = &quot;onFormSubmitFailed&quot;,
  ON_FORM_VALIDATE_START = &quot;onFormValidateStart&quot;,
  ON_FORM_VALIDATING = &quot;onFormValidating&quot;,
  ON_FORM_VALIDATE_SUCCESS = &quot;onFormValidateSuccess&quot;,
  ON_FORM_VALIDATE_FAILED = &quot;onFormValidateFailed&quot;,
  ON_FORM_VALIDATE_END = &quot;onFormValidateEnd&quot;,
  ON_FORM_GRAPH_CHANGE = &quot;onFormGraphChange&quot;,
  ON_FORM_LOADING = &quot;onFormLoading&quot;,
  /**
   * Field LifeCycle
   **/
  ON_FIELD_INIT = &quot;onFieldInit&quot;,
  ON_FIELD_FOCUS = &quot;onFieldFocus&quot;,
  ON_FIELD_BLUR = &quot;onFieldBlur&quot;,
  ON_FIELD_INPUT_VALUE_CHANGE = &quot;onFieldInputValueChange&quot;,
  ON_FIELD_VALUE_CHANGE = &quot;onFieldValueChange&quot;,
  ON_FIELD_INITIAL_VALUE_CHANGE = &quot;onFieldInitialValueChange&quot;,
  ON_FIELD_SUBMIT = &quot;onFieldSubmit&quot;,
  ON_FIELD_SUBMIT_START = &quot;onFieldSubmitStart&quot;,
  ON_FIELD_SUBMITTING = &quot;onFieldSubmitting&quot;,
  ON_FIELD_SUBMIT_END = &quot;onFieldSubmitEnd&quot;,
  ON_FIELD_SUBMIT_VALIDATE_START = &quot;onFieldSubmitValidateStart&quot;,
  ON_FIELD_SUBMIT_VALIDATE_SUCCESS = &quot;onFieldSubmitValidateSuccess&quot;,
  ON_FIELD_SUBMIT_VALIDATE_FAILED = &quot;onFieldSubmitValidateFailed&quot;,
  ON_FIELD_SUBMIT_VALIDATE_END = &quot;onFieldSubmitValidateEnd&quot;,
  ON_FIELD_SUBMIT_SUCCESS = &quot;onFieldSubmitSuccess&quot;,
  ON_FIELD_SUBMIT_FAILED = &quot;onFieldSubmitFailed&quot;,
  ON_FIELD_VALIDATE_START = &quot;onFieldValidateStart&quot;,
  ON_FIELD_VALIDATING = &quot;onFieldValidating&quot;,
  ON_FIELD_VALIDATE_SUCCESS = &quot;onFieldValidateSuccess&quot;,
  ON_FIELD_VALIDATE_FAILED = &quot;onFieldValidateFailed&quot;,
  ON_FIELD_VALIDATE_END = &quot;onFieldValidateEnd&quot;,
  ON_FIELD_LOADING = &quot;onFieldLoading&quot;,
  ON_FIELD_RESET = &quot;onFieldReset&quot;,
  ON_FIELD_MOUNT = &quot;onFieldMount&quot;,
  ON_FIELD_UNMOUNT = &quot;onFieldUnmount&quot;
}</code></pre></details><details class="api-symbol"><summary><code>onFieldBlur</code> · Function</summary><pre><code>onFieldBlur(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2491">Test excerpt</a></strong><pre><code>onFieldBlur(&#39;name&#39;, (field) =&gt; changes.push(field.active))</code></pre></details><details class="api-symbol"><summary><code>onFieldChange</code> · Function</summary><pre><code>onFieldChange(pattern, callback?)

Parameters
  pattern: FormPathPattern
  callback?: (field: GeneralField, form: Form) =&gt; void

Returns
void

onFieldChange(pattern, watches, callback?)

Parameters
  pattern: FormPathPattern
  watches: (keyof IFieldState)[]
  callback?: (field: GeneralField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L379">Test excerpt</a></strong><pre><code>onFieldChange(&#39;aa&#39;, [&#39;value&#39;], (target) =&gt; {
          if (isVoidField(target)) return
          reactiveText.value = target.value
        })</code></pre></details><details class="api-symbol"><summary><code>onFieldFocus</code> · Function</summary><pre><code>onFieldFocus(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2490">Test excerpt</a></strong><pre><code>onFieldFocus(&#39;name&#39;, (field) =&gt; changes.push(field.active))</code></pre></details><details class="api-symbol"><summary><code>onFieldInit</code> · Function</summary><pre><code>onFieldInit(pattern, callback?)

Parameters
  pattern: FormPathPattern
  callback?: (field: GeneralField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L331">Test excerpt</a></strong><pre><code>onFieldInit(&#39;aa&#39;, fieldInit)</code></pre></details><details class="api-symbol"><summary><code>onFieldInitialValueChange</code> · Function</summary><pre><code>onFieldInitialValueChange(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L357">Test excerpt</a></strong><pre><code>onFieldInitialValueChange(&#39;aa&#39;, fieldInitialValueChange)</code></pre></details><details class="api-symbol"><summary><code>onFieldInputValueChange</code> · Function</summary><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>onFieldInputValueChange(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L359">Test excerpt</a></strong><pre><code>onFieldInputValueChange(&#39;aa&#39;, fieldInputValueChange)</code></pre></details><details class="api-symbol"><summary><code>onFieldLoading</code> · Function</summary><pre><code>onFieldLoading(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldMount</code> · Function</summary><pre><code>onFieldMount(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: GeneralField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L332">Test excerpt</a></strong><pre><code>onFieldMount(&#39;aa&#39;, fieldMount)</code></pre></details><details class="api-symbol"><summary><code>onFieldReact</code> · Function</summary><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>onFieldReact(pattern, callback?)

Parameters
  pattern: FormPathPattern
  callback?: (field: GeneralField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1962">Test excerpt</a></strong><pre><code>onFieldReact(&#39;obj.input1&#39;, (field) =&gt; {
          field.pattern = &#39;disabled&#39;
        })</code></pre></details><details class="api-symbol"><summary><code>onFieldReset</code> · Function</summary><pre><code>onFieldReset(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmit</code> · Function</summary><pre><code>onFieldSubmit(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitEnd</code> · Function</summary><pre><code>onFieldSubmitEnd(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitFailed</code> · Function</summary><pre><code>onFieldSubmitFailed(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitStart</code> · Function</summary><pre><code>onFieldSubmitStart(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitSuccess</code> · Function</summary><pre><code>onFieldSubmitSuccess(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateEnd</code> · Function</summary><pre><code>onFieldSubmitValidateEnd(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateFailed</code> · Function</summary><pre><code>onFieldSubmitValidateFailed(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateStart</code> · Function</summary><pre><code>onFieldSubmitValidateStart(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateSuccess</code> · Function</summary><pre><code>onFieldSubmitValidateSuccess(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldUnmount</code> · Function</summary><pre><code>onFieldUnmount(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: GeneralField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L333">Test excerpt</a></strong><pre><code>onFieldUnmount(&#39;aa&#39;, fieldUnmount)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateEnd</code> · Function</summary><pre><code>onFieldValidateEnd(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L424">Test excerpt</a></strong><pre><code>onFieldValidateEnd(&#39;aa&#39;, validateEnd)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateFailed</code> · Function</summary><pre><code>onFieldValidateFailed(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L425">Test excerpt</a></strong><pre><code>onFieldValidateFailed(&#39;aa&#39;, validateFailed)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateStart</code> · Function</summary><pre><code>onFieldValidateStart(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L423">Test excerpt</a></strong><pre><code>onFieldValidateStart(&#39;aa&#39;, validateStart)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateSuccess</code> · Function</summary><pre><code>onFieldValidateSuccess(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L426">Test excerpt</a></strong><pre><code>onFieldValidateSuccess(&#39;aa&#39;, validateSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidating</code> · Function</summary><pre><code>onFieldValidating(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFieldValueChange</code> · Function</summary><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>onFieldValueChange(pattern, callback)

Parameters
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Returns
void</code></pre><strong>Example call</strong><pre><code>onFieldValueChange(&#39;city&#39;, (city) =&gt; console.log(city.value))</code></pre></details><details class="api-symbol"><summary><code>onFormGraphChange</code> · Function</summary><pre><code>onFormGraphChange(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFormInit</code> · Function</summary><pre><code>onFormInit(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L49">Test excerpt</a></strong><pre><code>onFormInit(init)</code></pre></details><details class="api-symbol"><summary><code>onFormInitialValuesChange</code> · Function</summary><pre><code>onFormInitialValuesChange(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L489">Test excerpt</a></strong><pre><code>onFormInitialValuesChange(initialValuesChange)</code></pre></details><details class="api-symbol"><summary><code>onFormInputChange</code> · Function</summary><pre><code>onFormInputChange(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L96">Test excerpt</a></strong><pre><code>onFormInputChange(inputChange)</code></pre></details><details class="api-symbol"><summary><code>onFormLoading</code> · Function</summary><pre><code>onFormLoading(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre></details><details class="api-symbol"><summary><code>onFormMount</code> · Function</summary><pre><code>onFormMount(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L50">Test excerpt</a></strong><pre><code>onFormMount(mount)</code></pre></details><details class="api-symbol"><summary><code>onFormReact</code> · Function</summary><pre><code>onFormReact(callback?)

Parameters
  callback?: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L123">Test excerpt</a></strong><pre><code>onFormReact((form) =&gt; {
          if (form.values.aa) {
            react()
          }
        })</code></pre></details><details class="api-symbol"><summary><code>onFormReset</code> · Function</summary><pre><code>onFormReset(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L156">Test excerpt</a></strong><pre><code>onFormReset(reset)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmit</code> · Function</summary><pre><code>onFormSubmit(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L192">Test excerpt</a></strong><pre><code>onFormSubmit(submit)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitEnd</code> · Function</summary><pre><code>onFormSubmitEnd(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L193">Test excerpt</a></strong><pre><code>onFormSubmitEnd(submitEnd)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitFailed</code> · Function</summary><pre><code>onFormSubmitFailed(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L194">Test excerpt</a></strong><pre><code>onFormSubmitFailed(submitFailed)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitStart</code> · Function</summary><pre><code>onFormSubmitStart(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L191">Test excerpt</a></strong><pre><code>onFormSubmitStart(submitStart)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitSuccess</code> · Function</summary><pre><code>onFormSubmitSuccess(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L195">Test excerpt</a></strong><pre><code>onFormSubmitSuccess(submitSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateEnd</code> · Function</summary><pre><code>onFormSubmitValidateEnd(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L199">Test excerpt</a></strong><pre><code>onFormSubmitValidateEnd(submitValidateEnd)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateFailed</code> · Function</summary><pre><code>onFormSubmitValidateFailed(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L197">Test excerpt</a></strong><pre><code>onFormSubmitValidateFailed(submitValidateFailed)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateStart</code> · Function</summary><pre><code>onFormSubmitValidateStart(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L196">Test excerpt</a></strong><pre><code>onFormSubmitValidateStart(submitValidateStart)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateSuccess</code> · Function</summary><pre><code>onFormSubmitValidateSuccess(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L198">Test excerpt</a></strong><pre><code>onFormSubmitValidateSuccess(submitValidateSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFormUnmount</code> · Function</summary><pre><code>onFormUnmount(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L51">Test excerpt</a></strong><pre><code>onFormUnmount(unmount)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateEnd</code> · Function</summary><pre><code>onFormValidateEnd(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L246">Test excerpt</a></strong><pre><code>onFormValidateEnd(validateEnd)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateFailed</code> · Function</summary><pre><code>onFormValidateFailed(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L247">Test excerpt</a></strong><pre><code>onFormValidateFailed(validateFailed)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateStart</code> · Function</summary><pre><code>onFormValidateStart(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L245">Test excerpt</a></strong><pre><code>onFormValidateStart(validateStart)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateSuccess</code> · Function</summary><pre><code>onFormValidateSuccess(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L248">Test excerpt</a></strong><pre><code>onFormValidateSuccess(validateSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFormValuesChange</code> · Function</summary><pre><code>onFormValuesChange(callback)

Parameters
  callback: (form: Form) =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L488">Test excerpt</a></strong><pre><code>onFormValuesChange(valuesChange)</code></pre></details><details class="api-symbol"><summary><code>registerValidateFormats</code> · Function</summary><pre><code>registerValidateFormats(formats)

Parameters
  formats: IRegistryFormats

Returns
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateLocale</code> · Function</summary><pre><code>registerValidateLocale(locale)

Parameters
  locale: IRegistryLocales

Returns
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateMessageTemplateEngine</code> · Function</summary><pre><code>registerValidateMessageTemplateEngine(template)

Parameters
  template: (message: ValidatorFunctionResponse, context: any) =&gt; any

Returns
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateRules</code> · Function</summary><pre><code>registerValidateRules(rules)

Parameters
  rules: IRegistryRules

Returns
void</code></pre></details><details class="api-symbol"><summary><code>setValidateLanguage</code> · Function</summary><pre><code>setValidateLanguage(lang)

Parameters
  lang: string

Returns
void</code></pre><strong>Example call</strong><pre><code>setValidateLanguage(&#39;fr&#39;)</code></pre></details><details class="api-symbol"><summary><code>useEffectForm</code> · Function</summary><pre><code>useEffectForm()

Parameters
  None

Returns
Form&lt;any&gt;</code></pre></details><h3 id="class-arrayfield" tabindex="-1"><code>ArrayField</code> <a class="header-anchor" href="#class-arrayfield" aria-label="Permalink to &quot;\`ArrayField\` {#class-arrayfield}&quot;">​</a></h3><p>Methods inherited from <a href="#class-field"><code>Field</code></a></p><details class="api-symbol"><summary><code>ArrayField</code> · Instance</summary><p>Use form.createArrayField({ name }) for repeated rows. Use its methods to keep row values and field addresses together.</p><pre><code>ArrayField extends Field&lt;Decorator, Component, any, any[]&gt;
displayName: string;
get inputOperation(): ArrayInputOperation;</code></pre></details><details class="api-symbol"><summary><code>arrayField.push</code> · Method</summary><p>Append rows after the last item. Await the operation before querying the new index.</p><pre><code>arrayField.push(...items)

Parameters
  ...items: any[]

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await rows.push({ amount: 40 })</code></pre></details><details class="api-symbol"><summary><code>arrayField.pop</code> · Method</summary><p>Remove the last row. Check the length first if one row must remain.</p><pre><code>arrayField.pop()

Parameters
  None

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L39">Test excerpt</a></strong><pre><code>array.pop()</code></pre></details><details class="api-symbol"><summary><code>arrayField.insert</code> · Method</summary><p>Insert at the zero-based index without overwriting the row there.</p><pre><code>arrayField.insert(index, ...items)

Parameters
  index: number
  ...items: any[]

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L245">Test excerpt</a></strong><pre><code>await lines.insert(0, { unit: 10 })</code></pre></details><details class="api-symbol"><summary><code>arrayField.remove</code> · Method</summary><p>Remove the row at index. Rows after it move up one position.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>arrayField.remove(index)

Parameters
  index: number

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await rows.remove(1)</code></pre></details><details class="api-symbol"><summary><code>arrayField.shift</code> · Method</summary><p>Remove the first row. The former second row becomes index zero.</p><pre><code>arrayField.shift()

Parameters
  None

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L49">Test excerpt</a></strong><pre><code>array.shift()</code></pre></details><details class="api-symbol"><summary><code>arrayField.unshift</code> · Method</summary><p>Insert before index zero and shift existing field addresses.</p><pre><code>arrayField.unshift(...items)

Parameters
  ...items: any[]

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L41">Test excerpt</a></strong><pre><code>array.unshift({ cc: 33 })</code></pre></details><details class="api-symbol"><summary><code>arrayField.move</code> · Method</summary><p>Move a row between zero-based indices. Await the operation before reading fields at the destination.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>arrayField.move(fromIndex, toIndex)

Parameters
  fromIndex: number
  toIndex: number

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await rows.move(1, 0)</code></pre></details><details class="api-symbol"><summary><code>arrayField.spliceValue</code> · Method</summary><p>Replace two consecutive rows from index one with one item. Prefer insert or remove for a single edit.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>arrayField.spliceValue(startIndex, deleteCount, items?)

Parameters
  startIndex: number
  deleteCount: number
  items?: any[]

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules/src/__tests__/aggregates.spec.ts#L87">Test excerpt</a></strong><pre><code>lines.spliceValue(0, lines.value.length)</code></pre></details><details class="api-symbol"><summary><code>arrayField.moveValue</code> · Method</summary><p>Move the third row to the front. Requery addresses after the move.</p><pre><code>arrayField.moveValue(fromIndex, toIndex)

Parameters
  fromIndex: number
  toIndex: number

Returns
void</code></pre><strong>Example call</strong><pre><code>arrayField.moveValue(2, 0)</code></pre></details><details class="api-symbol"><summary><code>arrayField.moveUp</code> · Method</summary><p>Shift one position toward the start. The first row wraps to the end.</p><pre><code>arrayField.moveUp(index)

Parameters
  index: number

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L53">Test excerpt</a></strong><pre><code>array.moveUp(1)</code></pre></details><details class="api-symbol"><summary><code>arrayField.moveDown</code> · Method</summary><p>Shift one position toward the end. The last row wraps to the start.</p><pre><code>arrayField.moveDown(index)

Parameters
  index: number

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L51">Test excerpt</a></strong><pre><code>array.moveDown(0)</code></pre></details><h3 id="class-field" tabindex="-1"><code>Field</code> <a class="header-anchor" href="#class-field" aria-label="Permalink to &quot;\`Field\` {#class-field}&quot;">​</a></h3><details class="api-symbol"><summary><code>Field</code> · Instance</summary><p>Use form.createField({ name }) for a single value. Its path selects the value in form.values.</p><pre><code>Field extends BaseField&lt;Decorator, Component, TextType&gt;
displayName: string;
props: IFieldProps&lt;Decorator, Component, TextType, ValueType&gt;;
loading: boolean;
validating: boolean;
submitting: boolean;
active: boolean;
visited: boolean;
selfModified: boolean;
modified: boolean;
inputValue: ValueType;
inputValues: any[];
dataSource: FieldDataSource;
validator: FieldValidator;
feedbacks: IFieldFeedback[];
caches: IFieldCaches;
requests: IFieldRequests;
get selfErrors(): FeedbackMessage;
get errors(): IFormFeedback[];
get selfWarnings(): FeedbackMessage;
get warnings(): IFormFeedback[];
get selfSuccesses(): FeedbackMessage;
get successes(): IFormFeedback[];
get selfValid(): boolean;
get valid(): boolean;
get selfInvalid(): boolean;
get invalid(): boolean;
get value(): ValueType;
get initialValue(): ValueType;
get required(): boolean;
get validateStatus(): &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;;
set required(required: boolean);
set value(value: ValueType);
set initialValue(initialValue: ValueType);
set selfErrors(messages: FeedbackMessage);
set selfWarnings(messages: FeedbackMessage);
set selfSuccesses(messages: FeedbackMessage);</code></pre></details><details class="api-symbol"><summary><code>field.setDataSource</code> · Method</summary><p>Supply choices to the control. Store the selected code separately as the field value.</p><pre><code>field.setDataSource(dataSource?)

Parameters
  dataSource?: FieldDataSource

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-sources.spec.ts#L110">Test excerpt</a></strong><pre><code>field.setDataSource(original)</code></pre></details><details class="api-symbol"><summary><code>field.setFeedback</code> · Method</summary><p>Group messages by severity and code. Pass an empty message list for the same group to clear it.</p><pre><code>field.setFeedback(feedback?)

Parameters
  feedback?: IFieldFeedback

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setFeedback({ type: &#39;error&#39;, code: &#39;stock&#39;, messages: [&#39;Stock épuisé&#39;] })</code></pre></details><details class="api-symbol"><summary><code>field.setSelfErrors</code> · Method</summary><p>Report a blocking error on this field. Child messages have their own owners.</p><pre><code>field.setSelfErrors(messages?)

Parameters
  messages?: FeedbackMessage

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setSelfErrors([&#39;Code invalide&#39;])</code></pre></details><details class="api-symbol"><summary><code>field.setSelfWarnings</code> · Method</summary><p>Show a local warning without introducing a validation error.</p><pre><code>field.setSelfWarnings(messages?)

Parameters
  messages?: FeedbackMessage

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setSelfWarnings([&#39;Stock faible&#39;])</code></pre></details><details class="api-symbol"><summary><code>field.setSelfSuccesses</code> · Method</summary><p>Show a local confirmation. Clear it when the checked value changes.</p><pre><code>field.setSelfSuccesses(messages?)

Parameters
  messages?: FeedbackMessage

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setSelfSuccesses([&#39;OK&#39;])</code></pre></details><details class="api-symbol"><summary><code>field.setValidator</code> · Method</summary><p>Replace the field validation configuration. Call validate to check the current input immediately.</p><pre><code>field.setValidator(validator?)

Parameters
  validator?: FieldValidator

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1866">Test excerpt</a></strong><pre><code>field.setValidator([validator1, validator2, validator3])</code></pre></details><details class="api-symbol"><summary><code>field.setValidatorRule</code> · Method</summary><p>Change one named constraint while preserving unrelated rules.</p><pre><code>field.setValidatorRule(name, value)

Parameters
  name: string
  value: any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L547">Test excerpt</a></strong><pre><code>field1.setValidatorRule(&#39;format&#39;, &#39;phone&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setRequired</code> · Method</summary><p>Make an empty value fail the required check on the next validation.</p><pre><code>field.setRequired(required?)

Parameters
  required?: boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setRequired(true)</code></pre></details><details class="api-symbol"><summary><code>field.setValue</code> · Method</summary><p>Set the current value programmatically. Use onInput for edits made by the user.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>field.setValue(value?)

Parameters
  value?: ValueType

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setValue(&#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setInitialValue</code> · Method</summary><p>Change the reset baseline. Use setValue for a current edit.</p><pre><code>field.setInitialValue(initialValue?)

Parameters
  initialValue?: ValueType

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L264">Test excerpt</a></strong><pre><code>ccc.setInitialValue(&#39;123&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setLoading</code> · Method</summary><p>Expose a pending load to the view. Set it back to false in finally even if the request fails.</p><pre><code>field.setLoading(loading?)

Parameters
  loading?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L311">Test excerpt</a></strong><pre><code>field.setLoading(true)</code></pre></details><details class="api-symbol"><summary><code>field.setValidating</code> · Method</summary><p>Expose the progress of a custom check. Call validate to execute registered rules.</p><pre><code>field.setValidating(validating?)

Parameters
  validating?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L296">Test excerpt</a></strong><pre><code>field.setValidating(true)</code></pre></details><details class="api-symbol"><summary><code>field.setSubmitting</code> · Method</summary><p>Signal an ongoing submission to controls. The application still has to send the request.</p><pre><code>field.setSubmitting(submitting?)

Parameters
  submitting?: boolean

Returns
void</code></pre><strong>Example call</strong><pre><code>field.setSubmitting(true)</code></pre></details><details class="api-symbol"><summary><code>field.setState</code> · Method</summary><p>Apply related state changes in one callback. The callback receives the writable state.</p><pre><code>field.setState(setter)

Parameters
  setter: (state: P) =&gt; void

Returns
void

field.setState(setter)

Parameters
  setter: Partial&lt;P&gt;

Returns
void

field.setState()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L507">Test excerpt</a></strong><pre><code>field.setState((state) =&gt; {
      state.value = &#39;123&#39;
    })</code></pre></details><details class="api-symbol"><summary><code>field.getState</code> · Method</summary><p>Project state through a callback. Only the selected value is returned here.</p><pre><code>field.getState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Parameters
  getter: Getter

Returns
ReturnType&lt;Getter&gt;

field.getState()

Parameters
  None

Returns
P</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L45">Test excerpt</a></strong><pre><code>normal.getState()</code></pre></details><details class="api-symbol"><summary><code>field.onInput</code> · Method</summary><p>Process a user edit, marking the field modified and running input checks.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>field.onInput(...args)

Parameters
  ...args: any[]

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/document-data.spec.ts#L61">Test excerpt</a></strong><pre><code>await first.onInput(25)</code></pre></details><details class="api-symbol"><summary><code>field.onFocus</code> · Method</summary><p>Signal entry into the control so the model can track active interaction.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>field.onFocus(...args)

Parameters
  ...args: any[]

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2497">Test excerpt</a></strong><pre><code>await field.onFocus()</code></pre></details><details class="api-symbol"><summary><code>field.onBlur</code> · Method</summary><p>Signal loss of focus and trigger checks registered for blur.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>field.onBlur(...args)

Parameters
  ...args: any[]

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2496">Test excerpt</a></strong><pre><code>await field.onBlur()</code></pre></details><details class="api-symbol"><summary><code>field.validate</code> · Method</summary><p>Run field validation and await completion before advancing to the next step.</p><pre><code>field.validate(triggerType?)

Parameters
  triggerType?: ValidatorTriggerType

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L437">Test excerpt</a></strong><pre><code>await field.validate()</code></pre></details><details class="api-symbol"><summary><code>field.submit</code> · Method</summary><p>Validate before passing the submitted value to the persistence callback.</p><pre><code>field.submit&lt;T&gt;(onSubmit?)

Parameters
  onSubmit?: (values: any) =&gt; Promise&lt;T&gt; | void

Returns
Promise&lt;T&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1658">Test excerpt</a></strong><pre><code>await childForm.submit(onSubmit)</code></pre></details><details class="api-symbol"><summary><code>field.reset</code> · Method</summary><p>Restore the initial value and reset interaction state for this field.</p><pre><code>field.reset(options?)

Parameters
  options?: IFieldResetOptions

Returns
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L888">Test excerpt</a></strong><pre><code>await array.reset()</code></pre></details><details class="api-symbol"><summary><code>field.queryFeedbacks</code> · Method</summary><p>Select feedback by severity before displaying a summary. Reading messages leaves them in place.</p><pre><code>field.queryFeedbacks(search?)

Parameters
  search?: ISearchFeedback

Returns
IFieldFeedback[]</code></pre><strong>Example call</strong><pre><code>field.queryFeedbacks({ type: &#39;error&#39; })</code></pre></details><details class="api-symbol"><summary><code>field.modify</code> · Method</summary><p>Mark the field as modified without supplying a new value.</p><pre><code>field.modify()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>field.modify()</code></pre></details><details class="api-symbol"><summary><code>field.locate</code> · Method</summary><p>Compute the model address and data path. Let the factory handle this when creating fields.</p><pre><code>field.locate(address)

Parameters
  address: FormPathPattern

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1927">Test excerpt</a></strong><pre><code>input.locate(&#39;select&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setTitle</code> · Method</summary><p>Change the displayed label while preserving the field address.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>field.setTitle(title?)

Parameters
  title?: TextType

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L182">Test excerpt</a></strong><pre><code>source.setTitle(&#39;Updated&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setDescription</code> · Method</summary><p>Update the help text available to the decorator independently of validation messages.</p><pre><code>field.setDescription(description?)

Parameters
  description?: TextType

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L911">Test excerpt</a></strong><pre><code>aa.setDescription(&#39;This is AAA&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setDisplay</code> · Method</summary><p>Hide the view while retaining its data. Use the visible mode to show it again.</p><pre><code>field.setDisplay(type?)

Parameters
  type?: FieldDisplayTypes

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L317">Test excerpt</a></strong><pre><code>field.setDisplay(&#39;none&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setPattern</code> · Method</summary><p>Switch to read-only interaction while keeping the value available for display.</p><pre><code>field.setPattern(type?)

Parameters
  type?: FieldPatternTypes

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1052">Test excerpt</a></strong><pre><code>form.query(&#39;entries&#39;).take().setPattern(&#39;readOnly&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setComponent</code> · Method</summary><p>Choose the renderer and its initial props. Register the name in the rendering layer.</p><pre><code>field.setComponent&lt;C extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Parameters
  component?: C
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L314">Test excerpt</a></strong><pre><code>field.setComponent(component)</code></pre></details><details class="api-symbol"><summary><code>field.setComponentProps</code> · Method</summary><p>Merge props into the current control. Existing unrelated keys survive.</p><pre><code>field.setComponentProps&lt;ComponentProps extends object = {}&gt;(props?)

Parameters
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1669">Test excerpt</a></strong><pre><code>form
      .query(&#39;home&#39;)
      .take()
      .setComponentProps({ autocomplete: true, provider: &#39;alternate&#39; })</code></pre></details><details class="api-symbol"><summary><code>field.setDecorator</code> · Method</summary><p>Choose the wrapper that displays the label and feedback around the control.</p><pre><code>field.setDecorator&lt;D extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Parameters
  component?: D
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L332">Test excerpt</a></strong><pre><code>field.setDecorator(component)</code></pre></details><details class="api-symbol"><summary><code>field.setDecoratorProps</code> · Method</summary><p>Update wrapper options independently of the inner input props.</p><pre><code>field.setDecoratorProps&lt;ComponentProps extends object = {}&gt;(props?)

Parameters
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L335">Test excerpt</a></strong><pre><code>field.setDecoratorProps({
    hello: &#39;world&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>field.setData</code> · Method</summary><p>Attach application metadata to the model. Read it through field.data.</p><pre><code>field.setData(data)

Parameters
  data: any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L977">Test excerpt</a></strong><pre><code>aa.setData(&#39;This is data&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setContent</code> · Method</summary><p>Supply content to the renderer independently of form values.</p><pre><code>field.setContent(content)

Parameters
  content: any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L978">Test excerpt</a></strong><pre><code>aa.setContent(&#39;This is Content&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.onInit</code> · Method</summary><p>Signal model initialization to effects. Creation normally invokes this hook automatically.</p><pre><code>field.onInit()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>field.onInit()</code></pre></details><details class="api-symbol"><summary><code>field.onMount</code> · Method</summary><p>Signal that the view is attached. Pair with onUnmount when writing a custom binding.</p><pre><code>field.onMount()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L81">Test excerpt</a></strong><pre><code>source.onMount()</code></pre></details><details class="api-symbol"><summary><code>field.onUnmount</code> · Method</summary><p>Signal detachment to lifecycle listeners when the view goes away.</p><pre><code>field.onUnmount()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-sources.spec.ts#L201">Test excerpt</a></strong><pre><code>field.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>field.query</code> · Method</summary><p>Resolve a relative selector from this address. Use take to read the first match.</p><pre><code>field.query(pattern)

Parameters
  pattern: FormPathPattern | RegExp

Returns
Query</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reactions.spec.ts#L197">Test excerpt</a></strong><pre><code>target.query(path)</code></pre></details><details class="api-symbol"><summary><code>field.notify</code> · Method</summary><p>Publish a named event with a payload for subscribers. Update values separately.</p><pre><code>field.notify(type, payload?)

Parameters
  type: LifeCycleTypes
  payload?: any

Returns
void</code></pre><strong>Example call</strong><pre><code>field.notify(&#39;address:updated&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>field.dispose</code> · Method</summary><p>Run registered cleanup callbacks and remove effects owned by the field.</p><pre><code>field.dispose()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L62">Test excerpt</a></strong><pre><code>note.dispose()</code></pre></details><details class="api-symbol"><summary><code>field.destroy</code> · Method</summary><p>Remove the field model. Pass false when its stored value must survive removal.</p><pre><code>field.destroy(forceClear?)

Parameters
  forceClear?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L96">Test excerpt</a></strong><pre><code>source.destroy()</code></pre></details><details class="api-symbol"><summary><code>field.match</code> · Method</summary><p>Check one field against a selector before handling a shared event.</p><pre><code>field.match(pattern)

Parameters
  pattern: FormPathPattern

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L791">Test excerpt</a></strong><pre><code>aa.match(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.inject</code> · Method</summary><p>Register callable actions under names that consumers can pass to invoke.</p><pre><code>field.inject(actions)

Parameters
  actions: IFieldActions

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L116">Test excerpt</a></strong><pre><code>city.inject({ focus: fn })</code></pre></details><details class="api-symbol"><summary><code>field.invoke</code> · Method</summary><p>Call a previously injected action. Further arguments are forwarded to the handler.</p><pre><code>field.invoke(name, ...args)

Parameters
  name: string
  ...args: any[]

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2324">Test excerpt</a></strong><pre><code>aa.invoke(&#39;test&#39;)</code></pre></details><h3 id="class-form" tabindex="-1"><code>Form</code> <a class="header-anchor" href="#class-form" aria-label="Permalink to &quot;\`Form\` {#class-form}&quot;">​</a></h3><details class="api-symbol"><summary><code>Form</code> · Instance</summary><p>Obtain the instance from createForm(). Share it with the fields and the Vue provider for one form.</p><pre><code>Form
displayName: string;
id: string;
initialized: boolean;
validating: boolean;
submitting: boolean;
loading: boolean;
modified: boolean;
pattern: FormPatternTypes;
display: FormDisplayTypes;
values: ValueType;
initialValues: ValueType;
mounted: boolean;
unmounted: boolean;
props: IFormProps&lt;ValueType&gt;;
heart: Heart;
graph: Graph;
fields: IFormFields;
requests: IFormRequests;
indexes: Record&lt;string, string&gt;;
disposers: (() =&gt; void)[];
get valid(): boolean;
get invalid(): boolean;
get errors(): IFormFeedback[];
get warnings(): IFormFeedback[];
get successes(): IFormFeedback[];
get lifecycles(): LifeCycle&lt;any&gt;[];
get hidden(): boolean;
get visible(): boolean;
set hidden(hidden: boolean);
set visible(visible: boolean);
get editable(): boolean;
set editable(editable: boolean);
get readOnly(): boolean;
set readOnly(readOnly: boolean);
get disabled(): boolean;
set disabled(disabled: boolean);
get readPretty(): boolean;
set readPretty(readPretty: boolean);</code></pre></details><details class="api-symbol"><summary><code>form.createField</code> · Method</summary><p>Register a field and return its model. Supply name relative to basePath when placing a field inside a group.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>form.createField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Parameters
  props: IFieldFactoryProps&lt;Decorator, Component&gt;

Returns
Field&lt;Decorator, Component&gt;</code></pre><strong>Example call</strong><pre><code>const field = form.createField({ name: &#39;city&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.createArrayField</code> · Method</summary><p>Register a repeating field and use its row operations to keep child addresses synchronized.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>form.createArrayField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Parameters
  props: IFieldFactoryProps&lt;Decorator, Component&gt;

Returns
ArrayField&lt;Decorator, Component&gt;</code></pre><strong>Example call</strong><pre><code>const rows = form.createArrayField({ name: &#39;rows&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.createObjectField</code> · Method</summary><p>Create a model for nested answers grouped under one key.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>form.createObjectField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Parameters
  props: IFieldFactoryProps&lt;Decorator, Component&gt;

Returns
ObjectField&lt;Decorator, Component&gt;</code></pre><strong>Example call</strong><pre><code>const contact = form.createObjectField({ name: &#39;contact&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.createVoidField</code> · Method</summary><p>Register a layout node that groups fields without adding a key to their data path.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>form.createVoidField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Parameters
  props: IVoidFieldFactoryProps&lt;Decorator, Component&gt;

Returns
VoidField&lt;Decorator, Component&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L264">Test excerpt</a></strong><pre><code>form.createVoidField({ name: &#39;layout&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.setValues</code> · Method</summary><p>State operation model *</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>form.setValues(values, strategy?)

Parameters
  values: any
  strategy?: IFormMergeStrategy

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-sync.spec.ts#L70">Test excerpt</a></strong><pre><code>preview.document.value.form.setValues({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.setInitialValues</code> · Method</summary><p>Define the values used by later resets after loading a document.</p><p><a href="#usage-2">Update values without losing adjacent data</a></p><pre><code>form.setInitialValues(initialValues, strategy?)

Parameters
  initialValues: any
  strategy?: IFormMergeStrategy

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L80">Test excerpt</a></strong><pre><code>form.setInitialValues({
    aa: &#39;321&#39;,
    bb: &#39;123&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>form.setValuesIn</code> · Method</summary><p>Write a value at the given data path. Read it again with getValuesIn using the same path.</p><pre><code>form.setValuesIn(pattern, value)

Parameters
  pattern: FormPathPattern
  value: any

Returns
void</code></pre><strong>Example call</strong><pre><code>form.setValuesIn(&#39;city&#39;, &#39;Tours&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.deleteValuesIn</code> · Method</summary><p>Remove a key from current answers. Its initial value remains available for reset.</p><pre><code>form.deleteValuesIn(pattern)

Parameters
  pattern: FormPathPattern

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L239">Test excerpt</a></strong><pre><code>form.deleteValuesIn(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.existValuesIn</code> · Method</summary><p>Check path presence before assigning a default. An empty string is still a value.</p><pre><code>form.existValuesIn(pattern)

Parameters
  pattern: FormPathPattern

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L241">Test excerpt</a></strong><pre><code>form.existValuesIn(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.getValuesIn</code> · Method</summary><p>Read a nested answer even when its control has not yet mounted.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>form.getValuesIn(pattern)

Parameters
  pattern: FormPathPattern

Returns
any</code></pre><strong>Example call</strong><pre><code>form.getValuesIn(&#39;rows.0.amount&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setInitialValuesIn</code> · Method</summary><p>Set the reset value for a path. Use setValuesIn to edit the current value.</p><pre><code>form.setInitialValuesIn(pattern, initialValue)

Parameters
  pattern: FormPathPattern
  initialValue: any

Returns
void</code></pre><strong>Example call</strong><pre><code>form.setInitialValuesIn(&#39;address.city&#39;, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.deleteInitialValuesIn</code> · Method</summary><p>Remove the reset baseline at this path independently of current answers.</p><pre><code>form.deleteInitialValuesIn(pattern)

Parameters
  pattern: FormPathPattern

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L240">Test excerpt</a></strong><pre><code>form.deleteInitialValuesIn(&#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.existInitialValuesIn</code> · Method</summary><p>Check whether the initial document supplies a key before changing its default.</p><pre><code>form.existInitialValuesIn(pattern)

Parameters
  pattern: FormPathPattern

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L242">Test excerpt</a></strong><pre><code>form.existInitialValuesIn(&#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.getInitialValuesIn</code> · Method</summary><p>Read the reset baseline for comparison with getValuesIn at the same path.</p><pre><code>form.getInitialValuesIn(pattern)

Parameters
  pattern: FormPathPattern

Returns
any</code></pre><strong>Example call</strong><pre><code>form.getInitialValuesIn(&#39;address.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setLoading</code> · Method</summary><p>Expose a pending load to the view. Set it back to false in finally even if the request fails.</p><pre><code>form.setLoading(loading)

Parameters
  loading: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L169">Test excerpt</a></strong><pre><code>form.setLoading(true)</code></pre></details><details class="api-symbol"><summary><code>form.setSubmitting</code> · Method</summary><p>Signal an ongoing submission to controls. The application still has to send the request.</p><pre><code>form.setSubmitting(submitting)

Parameters
  submitting: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L247">Test excerpt</a></strong><pre><code>form.setSubmitting(true)</code></pre></details><details class="api-symbol"><summary><code>form.setValidating</code> · Method</summary><p>Expose the progress of a custom check. Call validate to execute registered rules.</p><pre><code>form.setValidating(validating)

Parameters
  validating: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L253">Test excerpt</a></strong><pre><code>form.setValidating(true)</code></pre></details><details class="api-symbol"><summary><code>form.setDisplay</code> · Method</summary><p>Hide the view while retaining its data. Use the visible mode to show it again.</p><pre><code>form.setDisplay(display)

Parameters
  display: FormDisplayTypes

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/form.spec.ts#L144">Test excerpt</a></strong><pre><code>form.setDisplay(&#39;none&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setPattern</code> · Method</summary><p>Switch to read-only interaction while keeping the value available for display.</p><pre><code>form.setPattern(pattern)

Parameters
  pattern: FormPatternTypes

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/materials.spec.ts#L309">Test excerpt</a></strong><pre><code>form.setPattern(&#39;readPretty&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.addEffects</code> · Method</summary><p>Group subscriptions under a stable ID. Pass that ID to removeEffects to stop the group.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>form.addEffects(id, effects)

Parameters
  id: any
  effects: IFormProps[&quot;effects&quot;]

Returns
void</code></pre><strong>Example call</strong><pre><code>form.addEffects(&#39;trip&#39;, () =&gt; {
  onFieldValueChange(&#39;city&#39;, (city) =&gt; console.log(city.value))
})</code></pre></details><details class="api-symbol"><summary><code>form.removeEffects</code> · Method</summary><p>Detach the effect group using the same key supplied to addEffects.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>form.removeEffects(id)

Parameters
  id: any

Returns
void</code></pre><strong>Example call</strong><pre><code>form.removeEffects(&#39;trip&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setEffects</code> · Method</summary><p>Replace the main effect registrations. Use addEffects for a separately removable group.</p><pre><code>form.setEffects(effects)

Parameters
  effects: IFormProps[&quot;effects&quot;]

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L283">Test excerpt</a></strong><pre><code>form.setEffects(() =&gt; {
    onFieldValueChange(&#39;aa&#39;, valueChange2)
  })</code></pre></details><details class="api-symbol"><summary><code>form.clearErrors</code> · Method</summary><p>Remove error messages from matching data fields. The next validation may recreate them.</p><pre><code>form.clearErrors(pattern?)

Parameters
  pattern?: FormPathPattern

Returns
void</code></pre><strong>Example call</strong><pre><code>form.clearErrors(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.clearWarnings</code> · Method</summary><p>Clear warnings for matching fields while retaining errors.</p><pre><code>form.clearWarnings(pattern?)

Parameters
  pattern?: FormPathPattern

Returns
void</code></pre><strong>Example call</strong><pre><code>form.clearWarnings(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.clearSuccesses</code> · Method</summary><p>Clear confirmations after an edit without resetting answers.</p><pre><code>form.clearSuccesses(pattern?)

Parameters
  pattern?: FormPathPattern

Returns
void</code></pre><strong>Example call</strong><pre><code>form.clearSuccesses(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.query</code> · Method</summary><p>Select registered models matching a path. Run the query again after changing the row structure.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>form.query(pattern)

Parameters
  pattern: FormPathPattern

Returns
Query</code></pre><strong>Example call</strong><pre><code>form.query(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.queryFeedbacks</code> · Method</summary><p>Select feedback by severity before displaying a summary. Reading messages leaves them in place.</p><pre><code>form.queryFeedbacks(search)

Parameters
  search: ISearchFeedback

Returns
IFormFeedback[]</code></pre><strong>Example call</strong><pre><code>form.queryFeedbacks({ type: &#39;error&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.notify</code> · Method</summary><p>Publish a named event with a payload for subscribers. Update values separately.</p><pre><code>form.notify(type, payload?)

Parameters
  type: string
  payload?: any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L107">Test excerpt</a></strong><pre><code>form.notify(&#39;yyy&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.subscribe</code> · Method</summary><p>Keep the returned numeric identifier and pass it to unsubscribe when leaving the view.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>form.subscribe(subscriber?)

Parameters
  subscriber?: HeartSubscriber

Returns
number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L357">Test excerpt</a></strong><pre><code>const id = form.subscribe(subscribe)</code></pre></details><details class="api-symbol"><summary><code>form.unsubscribe</code> · Method</summary><p>Pass the ID returned by subscribe to stop a single listener.</p><p><a href="#usage-4">Subscriptions and repeated fields</a></p><pre><code>form.unsubscribe(id)

Parameters
  id: number

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L364">Test excerpt</a></strong><pre><code>form.unsubscribe(id)</code></pre></details><details class="api-symbol"><summary><code>form.onInit</code> · Method</summary><p>Signal model initialization to effects. Creation normally invokes this hook automatically.</p><pre><code>form.onInit()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>form.onInit()</code></pre></details><details class="api-symbol"><summary><code>form.onMount</code> · Method</summary><p>Signal that the view is attached. Pair with onUnmount when writing a custom binding.</p><pre><code>form.onMount()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>form.onMount()</code></pre></details><details class="api-symbol"><summary><code>form.onUnmount</code> · Method</summary><p>Signal detachment to lifecycle listeners when the view goes away.</p><pre><code>form.onUnmount()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L214">Test excerpt</a></strong><pre><code>form.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>form.setState</code> · Method</summary><p>Apply related state changes in one callback. The callback receives the writable state.</p><pre><code>form.setState(setter)

Parameters
  setter: (state: P) =&gt; void

Returns
void

form.setState(setter)

Parameters
  setter: Partial&lt;P&gt;

Returns
void

form.setState()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L372">Test excerpt</a></strong><pre><code>form.setState((state) =&gt; {
    state.pattern = &#39;disabled&#39;
    state.values = { aa: 123 }
  })</code></pre></details><details class="api-symbol"><summary><code>form.getState</code> · Method</summary><p>Project state through a callback. Only the selected value is returned here.</p><pre><code>form.getState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Parameters
  getter: Getter

Returns
ReturnType&lt;Getter&gt;

form.getState()

Parameters
  None

Returns
P</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L87">Test excerpt</a></strong><pre><code>form.getState()</code></pre></details><details class="api-symbol"><summary><code>form.setFormState</code> · Method</summary><p>Apply related state changes in one callback. The callback receives the writable state.</p><pre><code>form.setFormState(setter)

Parameters
  setter: (state: P) =&gt; void

Returns
void

form.setFormState(setter)

Parameters
  setter: Partial&lt;P&gt;

Returns
void

form.setFormState()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L383">Test excerpt</a></strong><pre><code>form.setFormState((state) =&gt; {
    state.pattern = &#39;readOnly&#39;
    state.values = { bb: 321 }
  })</code></pre></details><details class="api-symbol"><summary><code>form.getFormState</code> · Method</summary><p>Project state through a callback. Only the selected value is returned here.</p><pre><code>form.getFormState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Parameters
  getter: Getter

Returns
ReturnType&lt;Getter&gt;

form.getFormState()

Parameters
  None

Returns
P</code></pre><strong>Example call</strong><pre><code>form.getFormState(state =&gt; state.visible)</code></pre></details><details class="api-symbol"><summary><code>form.setFieldState</code> · Method</summary><p>Select fields by pattern and apply a partial state or a callback to each match.</p><pre><code>form.setFieldState(pattern, setter)

Parameters
  pattern: FieldMatchPattern
  setter: (state: IFieldState) =&gt; void

Returns
void

form.setFieldState(pattern, setter)

Parameters
  pattern: FieldMatchPattern
  setter: Partial&lt;IFieldState&gt;

Returns
void</code></pre><strong>Example call</strong><pre><code>form.setFieldState(&#39;city&#39;, { title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.getFieldState</code> · Method</summary><p>Read a property of the matching field model. Query values directly for unmounted data.</p><pre><code>form.getFieldState&lt;Getter extends (state: IGeneralFieldState) =&gt; any&gt;(pattern, getter)

Parameters
  pattern: FieldMatchPattern
  getter: Getter

Returns
ReturnType&lt;Getter&gt;

form.getFieldState(pattern)

Parameters
  pattern: FieldMatchPattern

Returns
IGeneralFieldState</code></pre><strong>Example call</strong><pre><code>form.getFieldState(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.getFormGraph</code> · Method</summary><p>Capture the field states for later restoration with setFormGraph.</p><pre><code>form.getFormGraph()

Parameters
  None

Returns
IFormGraph</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/graph.spec.ts#L31">Test excerpt</a></strong><pre><code>const graph = form.getFormGraph()</code></pre></details><details class="api-symbol"><summary><code>form.setFormGraph</code> · Method</summary><p>Restore a graph captured earlier. Use setValues for a document containing answers alone.</p><pre><code>form.setFormGraph(graph)

Parameters
  graph: IFormGraph

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/graph.spec.ts#L33">Test excerpt</a></strong><pre><code>form.setFormGraph(graph)</code></pre></details><details class="api-symbol"><summary><code>form.clearFormGraph</code> · Method</summary><p>Remove matching models while retaining values with forceClear disabled.</p><pre><code>form.clearFormGraph(pattern?, forceClear?)

Parameters
  pattern?: FormPathPattern
  forceClear?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1406">Test excerpt</a></strong><pre><code>form.clearFormGraph(&#39;parent&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.validate</code> · Method</summary><p>Await validation before proceeding. Omit the pattern to validate all fields. Handle rejected validation in the caller.</p><p><a href="#usage-3">Validate, submit and undo</a></p><pre><code>form.validate(pattern?)

Parameters
  pattern?: FormPathPattern

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await form.validate(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.submit</code> · Method</summary><p>Validate the form, then call onSubmit with the values. The promise carries the submission result.</p><p><a href="#usage-3">Validate, submit and undo</a></p><pre><code>form.submit&lt;T&gt;(onSubmit?)

Parameters
  onSubmit?: (values: ValueType) =&gt; Promise&lt;T&gt; | void

Returns
Promise&lt;T&gt;</code></pre><strong>Example call</strong><pre><code>await form.submit(async (values) =&gt; JSON.stringify(values))</code></pre></details><details class="api-symbol"><summary><code>form.reset</code> · Method</summary><p>Restore the selected field from its initial value without resetting unrelated fields.</p><p><a href="#usage-3">Validate, submit and undo</a></p><pre><code>form.reset(pattern?, options?)

Parameters
  pattern?: FormPathPattern
  options?: IFieldResetOptions

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await form.reset(&#39;city&#39;)</code></pre></details><h3 id="class-formpath" tabindex="-1"><code>FormPath</code> <a class="header-anchor" href="#class-formpath" aria-label="Permalink to &quot;\`FormPath\` {#class-formpath}&quot;">​</a></h3><details class="api-symbol"><summary><code>FormPath</code> · Class</summary><pre><code>FormPath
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
any</code></pre><strong>Example call</strong><pre><code>Path.ensureIn(order, &#39;stops.0.city&#39;, &#39;Tours&#39;)</code></pre></details><h3 id="class-graph" tabindex="-1"><code>Graph</code> <a class="header-anchor" href="#class-graph" aria-label="Permalink to &quot;\`Graph\` {#class-graph}&quot;">​</a></h3><details class="api-symbol"><summary><code>Graph</code> · Instance</summary><pre><code>Graph
form: Form;</code></pre></details><details class="api-symbol"><summary><code>graph.getGraph</code> · Method</summary><p>Capture model states by address for restoration in the same form structure.</p><pre><code>graph.getGraph()

Parameters
  None

Returns
IFormGraph</code></pre><strong>Example call</strong><pre><code>graph.getGraph()</code></pre></details><details class="api-symbol"><summary><code>graph.setGraph</code> · Method</summary><p>Apply previously captured model states to the associated form.</p><pre><code>graph.setGraph(graph)

Parameters
  graph: IFormGraph

Returns
void</code></pre><strong>Example call</strong><pre><code>graph.setGraph(savedGraph)</code></pre></details><h3 id="class-heart" tabindex="-1"><code>Heart</code> <a class="header-anchor" href="#class-heart" aria-label="Permalink to &quot;\`Heart\` {#class-heart}&quot;">​</a></h3><details class="api-symbol"><summary><code>Heart</code> · Instance</summary><pre><code>Heart extends Subscribable
lifecycles: LifeCycle&lt;Payload&gt;[];
outerLifecycles: Map&lt;any, LifeCycle&lt;Payload&gt;[]&gt;;
context: Context;</code></pre></details><details class="api-symbol"><summary><code>heart.buildLifeCycles</code> · Method</summary><p>Normalize listener registrations before attaching them to a group.</p><pre><code>heart.buildLifeCycles(lifecycles)

Parameters
  lifecycles: LifeCycle[]

Returns
any</code></pre><strong>Example call</strong><pre><code>heart.buildLifeCycles([listener])</code></pre></details><details class="api-symbol"><summary><code>heart.addLifeCycles</code> · Method</summary><p>Register a group under a stable key so it can be removed separately.</p><pre><code>heart.addLifeCycles(id, lifecycles?)

Parameters
  id: any
  lifecycles?: LifeCycle[]

Returns
void</code></pre><strong>Example call</strong><pre><code>heart.addLifeCycles(&#39;preview&#39;, [listener])</code></pre></details><details class="api-symbol"><summary><code>heart.hasLifeCycles</code> · Method</summary><p>Check the external group registry before installing handlers twice.</p><pre><code>heart.hasLifeCycles(id)

Parameters
  id: any

Returns
boolean</code></pre><strong>Example call</strong><pre><code>heart.hasLifeCycles(&#39;preview&#39;)</code></pre></details><details class="api-symbol"><summary><code>heart.removeLifeCycles</code> · Method</summary><p>Detach just the named group. Other groups keep receiving events.</p><pre><code>heart.removeLifeCycles(id)

Parameters
  id: any

Returns
void</code></pre><strong>Example call</strong><pre><code>heart.removeLifeCycles(&#39;preview&#39;)</code></pre></details><details class="api-symbol"><summary><code>heart.setLifeCycles</code> · Method</summary><p>Replace the primary listeners while retaining separately keyed groups.</p><pre><code>heart.setLifeCycles(lifecycles?)

Parameters
  lifecycles?: LifeCycle[]

Returns
void</code></pre><strong>Example call</strong><pre><code>heart.setLifeCycles([listener])</code></pre></details><details class="api-symbol"><summary><code>heart.publish</code> · Method</summary><p>Deliver the event to primary and external listeners, then notify subscribers.</p><pre><code>heart.publish&lt;P, C&gt;(type, payload?, context?)

Parameters
  type: any
  payload?: P
  context?: C

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/heart.spec.ts#L15">Test excerpt</a></strong><pre><code>heart.publish(&#39;event&#39;)</code></pre></details><details class="api-symbol"><summary><code>heart.clear</code> · Method</summary><p>Remove primary listeners, external groups and subscriptions when releasing the owner.</p><pre><code>heart.clear()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/heart.spec.ts#L17">Test excerpt</a></strong><pre><code>heart.clear()</code></pre></details><details class="api-symbol"><summary><code>heart.subscribe</code> · Method</summary><p>Listen for subsequent notifications. Retain the subscription handle for cleanup.</p><pre><code>heart.subscribe(callback?)

Parameters
  callback?: Subscriber&lt;Payload&gt;

Returns
number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L532">Test excerpt</a></strong><pre><code>const handlerIdx = obj.subscribe(cb)</code></pre></details><details class="api-symbol"><summary><code>heart.unsubscribe</code> · Method</summary><p>Remove one subscription with the identifier obtained at registration.</p><pre><code>heart.unsubscribe(index?)

Parameters
  index?: number

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L538">Test excerpt</a></strong><pre><code>obj.unsubscribe(handlerIdx)</code></pre></details><details class="api-symbol"><summary><code>heart.notify</code> · Method</summary><p>Deliver a payload to registered observers after the change.</p><pre><code>heart.notify(payload?, silent?)

Parameters
  payload?: Payload
  silent?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L534">Test excerpt</a></strong><pre><code>obj.notify({ key: &#39;val&#39; })</code></pre></details><h3 id="class-lifecycle" tabindex="-1"><code>LifeCycle</code> <a class="header-anchor" href="#class-lifecycle" aria-label="Permalink to &quot;\`LifeCycle\` {#class-lifecycle}&quot;">​</a></h3><details class="api-symbol"><summary><code>LifeCycle</code> · Instance</summary><pre><code>LifeCycle</code></pre></details><details class="api-symbol"><summary><code>lifeCycle.buildListener</code> · Method</summary><p>Prepare a listener from the constructor arguments before dispatch.</p><pre><code>lifeCycle.buildListener(params)

Parameters
  params: any[]

Returns
(payload: {
    type: string;
    payload: Payload;
  }, ctx: any) =&gt; void</code></pre><strong>Example call</strong><pre><code>lifeCycle.buildListener([&#39;save&#39;, onSave])</code></pre></details><details class="api-symbol"><summary><code>lifeCycle.notify</code> · Method</summary><p>Forward the payload and optional context to the matching listener.</p><pre><code>lifeCycle.notify&lt;Payload_1&gt;(type, payload?, ctx?)

Parameters
  type: any
  payload?: Payload_1
  ctx?: any

Returns
void</code></pre><strong>Example call</strong><pre><code>lifeCycle.notify(&#39;save&#39;, form.values)</code></pre></details><h3 id="class-objectfield" tabindex="-1"><code>ObjectField</code> <a class="header-anchor" href="#class-objectfield" aria-label="Permalink to &quot;\`ObjectField\` {#class-objectfield}&quot;">​</a></h3><p>Methods inherited from <a href="#class-field"><code>Field</code></a></p><details class="api-symbol"><summary><code>ObjectField</code> · Instance</summary><p>Create a group with form.createObjectField({ name }). Its child values are properties of the same object.</p><pre><code>ObjectField extends Field&lt;Decorator, Component, any, Record&lt;string, any&gt;&gt;
displayName: string;</code></pre></details><details class="api-symbol"><summary><code>objectField.addProperty</code> · Method</summary><p>Write a named child value into the object before binding its control.</p><pre><code>objectField.addProperty(key, value)

Parameters
  key: string
  value: any

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await contact.addProperty(&#39;email&#39;, &#39;alice@example.org&#39;)</code></pre></details><details class="api-symbol"><summary><code>objectField.removeProperty</code> · Method</summary><p>Delete the child key instead of storing an empty string.</p><pre><code>objectField.removeProperty(key)

Parameters
  key: string

Returns
Promise&lt;void&gt;</code></pre><strong>Example call</strong><pre><code>await contact.removeProperty(&#39;email&#39;)</code></pre></details><details class="api-symbol"><summary><code>objectField.existProperty</code> · Method</summary><p>Check whether the object contains the named property before adding it.</p><pre><code>objectField.existProperty(key)

Parameters
  key: string

Returns
boolean</code></pre><strong>Example call</strong><pre><code>contact.existProperty(&#39;email&#39;)</code></pre></details><h3 id="class-query" tabindex="-1"><code>Query</code> <a class="header-anchor" href="#class-query" aria-label="Permalink to &quot;\`Query\` {#class-query}&quot;">​</a></h3><details class="api-symbol"><summary><code>Query</code> · Instance</summary><p>Obtain a query from form.query(pattern). Use take() for one field or map() for all matches.</p><pre><code>Query</code></pre></details><details class="api-symbol"><summary><code>query.take</code> · Method</summary><p>Return the first matching field, or undefined if none matches. A getter can project a single property.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>query.take()

Parameters
  None

Returns
GeneralField | undefined

query.take&lt;Result&gt;(getter)

Parameters
  getter: (field: GeneralField, address: FormPath) =&gt; Result

Returns
Result</code></pre><strong>Example call</strong><pre><code>form.query(&#39;city&#39;).take()</code></pre></details><details class="api-symbol"><summary><code>query.map</code> · Method</summary><p>Return one result per matching model. An empty selection produces an empty array.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>query.map()

Parameters
  None

Returns
GeneralField[]

query.map&lt;Result&gt;(iterator?)

Parameters
  iterator?: (field: GeneralField, address: FormPath) =&gt; Result

Returns
Result[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L319">Test excerpt</a></strong><pre><code>form.query(&#39;object.*&#39;).map((field) =&gt; field.path.toString())</code></pre></details><details class="api-symbol"><summary><code>query.forEach</code> · Method</summary><p>Visit each match for its side effects. Use map to collect results.</p><p><a href="#usage-1">Create the model and locate fields</a></p><pre><code>query.forEach&lt;Result&gt;(iterator)

Parameters
  iterator: (field: GeneralField, address: FormPath) =&gt; Result

Returns
void</code></pre><strong>Example call</strong><pre><code>query.forEach(field =&gt; console.log(field.title))</code></pre></details><details class="api-symbol"><summary><code>query.reduce</code> · Method</summary><p>Fold matches into a single result. The seed also covers an empty selection.</p><pre><code>query.reduce&lt;Result&gt;(reducer, initial?)

Parameters
  reducer: (value: Result, field: GeneralField, address: FormPath) =&gt; Result
  initial?: Result

Returns
Result</code></pre><strong>Example call</strong><pre><code>query.reduce((count, field) =&gt; count + Number(field.visible), 0)</code></pre></details><details class="api-symbol"><summary><code>query.get</code> · Method</summary><p>Read one property from the first matching field. An empty query yields undefined.</p><pre><code>query.get&lt;K extends keyof IGeneralFieldState&gt;(key)

Parameters
  key: K

Returns
IGeneralFieldState[K]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L138">Test excerpt</a></strong><pre><code>form.query(&#39;aa&#39;).get(&#39;value&#39;)</code></pre></details><details class="api-symbol"><summary><code>query.getIn</code> · Method</summary><p>Read a nested property on the first model using a path relative to that model.</p><pre><code>query.getIn(pattern?)

Parameters
  pattern?: FormPathPattern

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L347">Test excerpt</a></strong><pre><code>form.query(&#39;array&#39;).getIn(&#39;inputValue&#39;)</code></pre></details><details class="api-symbol"><summary><code>query.value</code> · Method</summary><p>Read the current answer of the first match. Use map to inspect every row.</p><pre><code>query.value()

Parameters
  None

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L780">Test excerpt</a></strong><pre><code>field.query(&#39;.aa&#39;).value()</code></pre></details><details class="api-symbol"><summary><code>query.initialValue</code> · Method</summary><p>Read the first match’s reset baseline for comparison with value().</p><pre><code>query.initialValue()

Parameters
  None

Returns
any</code></pre><strong>Example call</strong><pre><code>query.initialValue()</code></pre></details><h3 id="class-voidfield" tabindex="-1"><code>VoidField</code> <a class="header-anchor" href="#class-voidfield" aria-label="Permalink to &quot;\`VoidField\` {#class-voidfield}&quot;">​</a></h3><details class="api-symbol"><summary><code>VoidField</code> · Instance</summary><p>Use form.createVoidField({ name }) for layout. Its children keep the data path of the enclosing group.</p><pre><code>VoidField extends BaseField&lt;Decorator, Component, TextType&gt;
displayName: &#39;VoidField&#39;;
props: IVoidFieldProps&lt;Decorator, Component&gt;;</code></pre></details><details class="api-symbol"><summary><code>voidField.setState</code> · Method</summary><p>Apply related state changes in one callback. The callback receives the writable state.</p><pre><code>voidField.setState(setter)

Parameters
  setter: (state: P) =&gt; void

Returns
void

voidField.setState(setter)

Parameters
  setter: Partial&lt;P&gt;

Returns
void

voidField.setState()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L507">Test excerpt</a></strong><pre><code>field.setState((state) =&gt; {
      state.value = &#39;123&#39;
    })</code></pre></details><details class="api-symbol"><summary><code>voidField.getState</code> · Method</summary><p>Project state through a callback. Only the selected value is returned here.</p><pre><code>voidField.getState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Parameters
  getter: Getter

Returns
ReturnType&lt;Getter&gt;

voidField.getState()

Parameters
  None

Returns
P</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L63">Test excerpt</a></strong><pre><code>void_.getState()</code></pre></details><details class="api-symbol"><summary><code>voidField.locate</code> · Method</summary><p>Compute the model address and data path. Let the factory handle this when creating fields.</p><pre><code>voidField.locate(address)

Parameters
  address: FormPathPattern

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1927">Test excerpt</a></strong><pre><code>input.locate(&#39;select&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setTitle</code> · Method</summary><p>Change the displayed label while preserving the field address.</p><pre><code>voidField.setTitle(title?)

Parameters
  title?: TextType

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L182">Test excerpt</a></strong><pre><code>source.setTitle(&#39;Updated&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setDescription</code> · Method</summary><p>Update the help text available to the decorator independently of validation messages.</p><pre><code>voidField.setDescription(description?)

Parameters
  description?: TextType

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L911">Test excerpt</a></strong><pre><code>aa.setDescription(&#39;This is AAA&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setDisplay</code> · Method</summary><p>Hide the view while retaining its data. Use the visible mode to show it again.</p><pre><code>voidField.setDisplay(type?)

Parameters
  type?: FieldDisplayTypes

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L317">Test excerpt</a></strong><pre><code>field.setDisplay(&#39;none&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setPattern</code> · Method</summary><p>Switch to read-only interaction while keeping the value available for display.</p><pre><code>voidField.setPattern(type?)

Parameters
  type?: FieldPatternTypes

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1052">Test excerpt</a></strong><pre><code>form.query(&#39;entries&#39;).take().setPattern(&#39;readOnly&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setComponent</code> · Method</summary><p>Choose the renderer and its initial props. Register the name in the rendering layer.</p><pre><code>voidField.setComponent&lt;C extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Parameters
  component?: C
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L314">Test excerpt</a></strong><pre><code>field.setComponent(component)</code></pre></details><details class="api-symbol"><summary><code>voidField.setComponentProps</code> · Method</summary><p>Merge props into the current control. Existing unrelated keys survive.</p><pre><code>voidField.setComponentProps&lt;ComponentProps extends object = {}&gt;(props?)

Parameters
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1669">Test excerpt</a></strong><pre><code>form
      .query(&#39;home&#39;)
      .take()
      .setComponentProps({ autocomplete: true, provider: &#39;alternate&#39; })</code></pre></details><details class="api-symbol"><summary><code>voidField.setDecorator</code> · Method</summary><p>Choose the wrapper that displays the label and feedback around the control.</p><pre><code>voidField.setDecorator&lt;D extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Parameters
  component?: D
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L332">Test excerpt</a></strong><pre><code>field.setDecorator(component)</code></pre></details><details class="api-symbol"><summary><code>voidField.setDecoratorProps</code> · Method</summary><p>Update wrapper options independently of the inner input props.</p><pre><code>voidField.setDecoratorProps&lt;ComponentProps extends object = {}&gt;(props?)

Parameters
  props?: ComponentProps

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L335">Test excerpt</a></strong><pre><code>field.setDecoratorProps({
    hello: &#39;world&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>voidField.setData</code> · Method</summary><p>Attach application metadata to the model. Read it through field.data.</p><pre><code>voidField.setData(data)

Parameters
  data: any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L977">Test excerpt</a></strong><pre><code>aa.setData(&#39;This is data&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setContent</code> · Method</summary><p>Supply content to the renderer independently of form values.</p><pre><code>voidField.setContent(content)

Parameters
  content: any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L978">Test excerpt</a></strong><pre><code>aa.setContent(&#39;This is Content&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.onInit</code> · Method</summary><p>Signal model initialization to effects. Creation normally invokes this hook automatically.</p><pre><code>voidField.onInit()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>voidField.onInit()</code></pre></details><details class="api-symbol"><summary><code>voidField.onMount</code> · Method</summary><p>Signal that the view is attached. Pair with onUnmount when writing a custom binding.</p><pre><code>voidField.onMount()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L81">Test excerpt</a></strong><pre><code>source.onMount()</code></pre></details><details class="api-symbol"><summary><code>voidField.onUnmount</code> · Method</summary><p>Signal detachment to lifecycle listeners when the view goes away.</p><pre><code>voidField.onUnmount()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-sources.spec.ts#L201">Test excerpt</a></strong><pre><code>field.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>voidField.query</code> · Method</summary><p>Resolve a relative selector from this address. Use take to read the first match.</p><pre><code>voidField.query(pattern)

Parameters
  pattern: FormPathPattern | RegExp

Returns
Query</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reactions.spec.ts#L197">Test excerpt</a></strong><pre><code>target.query(path)</code></pre></details><details class="api-symbol"><summary><code>voidField.notify</code> · Method</summary><p>Publish a named event with a payload for subscribers. Update values separately.</p><pre><code>voidField.notify(type, payload?)

Parameters
  type: LifeCycleTypes
  payload?: any

Returns
void</code></pre><strong>Example call</strong><pre><code>voidField.notify(&#39;address:updated&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>voidField.dispose</code> · Method</summary><p>Run registered cleanup callbacks and remove effects owned by the field.</p><pre><code>voidField.dispose()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L62">Test excerpt</a></strong><pre><code>note.dispose()</code></pre></details><details class="api-symbol"><summary><code>voidField.destroy</code> · Method</summary><p>Remove the field model. Pass false when its stored value must survive removal.</p><pre><code>voidField.destroy(forceClear?)

Parameters
  forceClear?: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L96">Test excerpt</a></strong><pre><code>source.destroy()</code></pre></details><details class="api-symbol"><summary><code>voidField.match</code> · Method</summary><p>Check one field against a selector before handling a shared event.</p><pre><code>voidField.match(pattern)

Parameters
  pattern: FormPathPattern

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L791">Test excerpt</a></strong><pre><code>aa.match(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.inject</code> · Method</summary><p>Register callable actions under names that consumers can pass to invoke.</p><pre><code>voidField.inject(actions)

Parameters
  actions: IFieldActions

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L116">Test excerpt</a></strong><pre><code>city.inject({ focus: fn })</code></pre></details><details class="api-symbol"><summary><code>voidField.invoke</code> · Method</summary><p>Call a previously injected action. Further arguments are forwarded to the handler.</p><pre><code>voidField.invoke(name, ...args)

Parameters
  name: string
  ...args: any[]

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2324">Test excerpt</a></strong><pre><code>aa.invoke(&#39;test&#39;)</code></pre></details>`,305)])])}const h=t(o,[["render",n]]);export{u as __pageData,h as default};
