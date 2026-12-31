import{_ as e,o as a,c as t,a2 as i}from"./chunks/framework.Bkl9zdtf.js";const k=JSON.parse('{"title":"@formivue/path","description":"","frontmatter":{},"headers":[],"params":{"pkg":"path"},"relativePath":"guide/api/path.md","filePath":"guide/api/[pkg].md"}'),n={name:"guide/api/path.md"};function r(p,s,h,o,l,d){return a(),t("div",null,[...s[0]||(s[0]=[i(`<h1 id="formivue-path" tabindex="-1">@formivue/path <a class="header-anchor" href="#formivue-path" aria-label="Permalink to &quot;@formivue/path&quot;">​</a></h1><p>Match field addresses with <code>Path</code> in queries.</p><h2 id="usage-1" tabindex="-1">Control address or data path <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Control address or data path {#usage-1}&quot;">​</a></h2><p><code>Path.parse</code> prepares a reusable path. For the first stop’s city, <code>stops.0.city</code> designates one value. Use <code>stops.*.city</code> to select several fields via <code>form.query</code>. Write to an object using the concrete path. A layout element can be part of a control address without appearing in the values.</p><p><code>Path.match</code> takes a pattern and returns a predicate for candidate paths. To check whether two fields belong to the same row, use <code>path.parent</code> followed by <code>path.toString</code>. If a list changes order, recompute the numeric path from the row’s current position.</p><h2 id="usage-2" tabindex="-1">Update an object <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Update an object {#usage-2}&quot;">​</a></h2><p><code>Path.getIn</code> reads an object at a given path. <code>Path.existIn</code> distinguishes a missing key from a falsy value such as <code>0</code>. <code>Path.setIn</code> mutates the supplied object. Copy the data first if you need a baseline for comparison. <code>Path.deleteIn</code> removes the property, which can affect a presence constraint.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Read the first row after changing it via the form. Numeric segments address array positions. <code>Path.getIn(source, pattern)</code> reads a value. <code>Path.setIn</code> writes into the supplied object. The same class is available as <code>FormPath</code> from <code>@formivue/shared</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Path } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/path&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { stops: [{ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] } })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Use the same path for a read, a write and a deletion. Static helpers accept the object and path separately.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Path } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/path&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> order</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { stops: [{ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> path</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toString</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(), path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toArr</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(), path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">().</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toString</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">existIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Paris&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">match</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">deleteIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">ensureIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> second</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">concat</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(second.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">slice</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toString</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lille&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">existIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">deleteIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">ensureIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-path-1" tabindex="-1"><code>@formivue/path</code> <a class="header-anchor" href="#formivue-path-1" aria-label="Permalink to &quot;\`@formivue/path\`&quot;">​</a></h2><h3 id="class-path" tabindex="-1"><code>Path</code> <a class="header-anchor" href="#class-path" aria-label="Permalink to &quot;\`Path\` {#class-path}&quot;">​</a></h3><details class="api-symbol"><summary><code>Path</code> · Class</summary><pre><code>Path
entire: string | RegExp;
segments: Segments;
isMatchPattern: boolean;
isWildMatchPattern: boolean;
isRegExp: boolean;
haveRelativePattern: boolean;
haveExcludePattern: boolean;
matchScore: number;
tree: Node;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new Path</code> · Constructor</summary><pre><code>new Path(input, base?)

Parameters
  input: Pattern
  base?: Pattern

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L462">Test excerpt</a></strong><pre><code>const path = new Path(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.toString</code> · Method</summary><p>Read the complete path for logging or use as an address key.</p><p><a href="#usage-1">Control address or data path</a></p><pre><code>path.toString()

Parameters
  None

Returns
string</code></pre><strong>Example call</strong><pre><code>path.toString()</code></pre></details><details class="api-symbol"><summary><code>path.toArr</code> · Method</summary><p>Copy the segments. Editing the array leaves the path unchanged.</p><pre><code>path.toArr()

Parameters
  None

Returns
(string | number)[]</code></pre><strong>Example call</strong><pre><code>path.toArr()</code></pre></details><details class="api-symbol"><summary><code>path.concat</code> · Method</summary><p>Build a new descendant path. Use a concrete base without wildcards.</p><pre><code>path.concat(...args)

Parameters
  ...args: Pattern[]

Returns
Path</code></pre><strong>Example call</strong><pre><code>const second = Path.parse(&#39;stops&#39;).concat(1, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.slice</code> · Method</summary><p>Keep the first two segments in a new path. The end index is excluded.</p><pre><code>path.slice(start?, end?)

Parameters
  start?: number
  end?: number

Returns
Path</code></pre><strong>Example call</strong><pre><code>second.slice(0, 2)</code></pre></details><details class="api-symbol"><summary><code>path.push</code> · Method</summary><p>Build a new descendant path. Use a concrete base without wildcards.</p><pre><code>path.push(...items)

Parameters
  ...items: Pattern[]

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L503">Test excerpt</a></strong><pre><code>path.push(&#39;d&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.pop</code> · Method</summary><p>Return a path without its last segment. The original remains intact.</p><pre><code>path.pop()

Parameters
  None

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L504">Test excerpt</a></strong><pre><code>path.pop()</code></pre></details><details class="api-symbol"><summary><code>path.splice</code> · Method</summary><p>Replace the second segment in a copy to address another row.</p><pre><code>path.splice(start, deleteCount?, ...items)

Parameters
  start: number
  deleteCount?: number
  ...items: Array&lt;string | number&gt;

Returns
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L505">Test excerpt</a></strong><pre><code>path.splice(0, 1)</code></pre></details><details class="api-symbol"><summary><code>path.forEach</code> · Method</summary><p>Visit concrete segments from root to leaf, including numeric indices.</p><pre><code>path.forEach(callback)

Parameters
  callback: (key: string | number) =&gt; any

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L508">Test excerpt</a></strong><pre><code>path.forEach((p) =&gt; (key += p + &#39;_&#39;))</code></pre></details><details class="api-symbol"><summary><code>path.map</code> · Method</summary><p>Return an array of transformed segments, one per key.</p><pre><code>path.map(callback)

Parameters
  callback: (key: string | number) =&gt; any

Returns
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L510">Test excerpt</a></strong><pre><code>path.map((p) =&gt; p)</code></pre></details><details class="api-symbol"><summary><code>path.reduce</code> · Method</summary><p>Fold segments left to right with an explicit initial accumulator.</p><pre><code>path.reduce&lt;T&gt;(callback, initial)

Parameters
  callback: (buf: T, item: string | number, index: number) =&gt; T
  initial: T

Returns
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L511">Test excerpt</a></strong><pre><code>path.reduce((str, p) =&gt; str + p, &#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.parent</code> · Method</summary><p>Return a path without its last segment. The original remains intact.</p><p><a href="#usage-1">Control address or data path</a></p><pre><code>path.parent()

Parameters
  None

Returns
Path</code></pre><strong>Example call</strong><pre><code>path.parent()</code></pre></details><details class="api-symbol"><summary><code>path.includes</code> · Method</summary><p>Check a prefix on a concrete path. A match in the middle is insufficient.</p><pre><code>path.includes(pattern)

Parameters
  pattern: Pattern

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/traverse.spec.ts#L72">Test excerpt</a></strong><pre><code>FormPath.parse(path).includes(&#39;dd.mm&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.transform</code> · Method</summary><p>Pass matching segments as separate callback arguments and return its result.</p><pre><code>path.transform&lt;T&gt;(regexp, callback)

Parameters
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Returns
T | string</code></pre><strong>Example call</strong><pre><code>path.transform(/^[0-9]+$/, (...ids) =&gt; ids)</code></pre></details><details class="api-symbol"><summary><code>path.match</code> · Method</summary><p>Compare a concrete address with a pattern. Two wildcard patterns cannot be compared.</p><pre><code>path.match(pattern)

Parameters
  pattern: Pattern

Returns
boolean</code></pre><strong>Example call</strong><pre><code>path.match(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.matchAliasGroup</code> · Method</summary><p>Check both the structural address and its data alias for a grouped selector.</p><pre><code>path.matchAliasGroup(name, alias)

Parameters
  name: Pattern
  alias: Pattern

Returns
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/match.spec.ts#L53">Test excerpt</a></strong><pre><code>pattern.matchAliasGroup(&#39;aa&#39;, &#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.existIn</code> · Method</summary><p>Test key presence before writing a default, including falsy values.</p><pre><code>path.existIn(source?, start?)

Parameters
  source?: any
  start?: number | Path

Returns
boolean</code></pre><strong>Example call</strong><pre><code>path.existIn(order)</code></pre></details><details class="api-symbol"><summary><code>path.getIn</code> · Method</summary><p>Follow this path in the supplied object. Missing keys yield undefined.</p><pre><code>path.getIn(source?)

Parameters
  source?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.getIn(order)</code></pre></details><details class="api-symbol"><summary><code>path.setIn</code> · Method</summary><p>Write into the supplied object at this path. Clone first to isolate a draft.</p><pre><code>path.setIn(source?, value?)

Parameters
  source?: any
  value?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.setIn(order, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.deleteIn</code> · Method</summary><p>Delete the addressed property directly on the source object.</p><pre><code>path.deleteIn(source?)

Parameters
  source?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.deleteIn(order)</code></pre></details><details class="api-symbol"><summary><code>path.ensureIn</code> · Method</summary><p>Supply a fallback at the current path while retaining existing answers.</p><pre><code>path.ensureIn(source?, defaults?)

Parameters
  source?: any
  defaults?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>path.ensureIn(order, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.match</code> · Static method</summary><p>Build a predicate to reuse against concrete field addresses.</p><p><a href="#usage-1">Control address or data path</a></p><pre><code>Path.match(pattern)

Parameters
  pattern: Pattern

Returns
{
    (target: any): boolean;
    path: Path;
    [isMatcher]: boolean;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L465">Test excerpt</a></strong><pre><code>const matchPath = Path.match(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.isPathPattern</code> · Static method</summary><p>Recognize supported pattern representations before parsing. This does not check field existence.</p><pre><code>Path.isPathPattern(target)

Parameters
  target: any

Returns
target is Pattern</code></pre><strong>Example call</strong><pre><code>Path.isPathPattern(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.transform</code> · Static method</summary><p>Filter path segments by regular expression and return the callback result.</p><pre><code>Path.transform&lt;T&gt;(pattern, regexp, callback)

Parameters
  pattern: Pattern
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.transform(&#39;users.2.city&#39;, /[0-9]/, id =&gt; Number(id))</code></pre></details><details class="api-symbol"><summary><code>Path.parse</code> · Static method</summary><p>Prepare a reusable path for repeated lookups against different objects.</p><p><a href="#usage-1">Control address or data path</a></p><pre><code>Path.parse(path?, base?)

Parameters
  path?: Pattern
  base?: Pattern

Returns
Path</code></pre><strong>Example call</strong><pre><code>const path = Path.parse(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.getIn</code> · Static method</summary><p>Read a nested answer without creating missing intermediate objects.</p><p><a href="#usage-2">Update an object</a></p><pre><code>Path.getIn(source, pattern)

Parameters
  source: any
  pattern: Pattern

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.getIn(form.values, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.setIn</code> · Static method</summary><p>Write through the supplied path directly into the source object.</p><p><a href="#usage-2">Update an object</a></p><pre><code>Path.setIn(source, pattern, value)

Parameters
  source: any
  pattern: Pattern
  value: any

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.setIn(order, &#39;stops.0.city&#39;, &#39;Lille&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.deleteIn</code> · Static method</summary><p>Remove a nested key while keeping sibling properties.</p><p><a href="#usage-2">Update an object</a></p><pre><code>Path.deleteIn(source, pattern)

Parameters
  source: any
  pattern: Pattern

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.deleteIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.existIn</code> · Static method</summary><p>Test whether the path exists before deciding to initialize it.</p><p><a href="#usage-2">Update an object</a></p><pre><code>Path.existIn(source, pattern, start?)

Parameters
  source: any
  pattern: Pattern
  start?: number | Path

Returns
boolean</code></pre><strong>Example call</strong><pre><code>Path.existIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.ensureIn</code> · Static method</summary><p>Initialize a missing path without overwriting an existing city.</p><pre><code>Path.ensureIn(source, pattern, defaultValue?)

Parameters
  source: any
  pattern: Pattern
  defaultValue?: any

Returns
any</code></pre><strong>Example call</strong><pre><code>Path.ensureIn(order, &#39;stops.0.city&#39;, &#39;Tours&#39;)</code></pre></details>`,48)])])}const m=e(n,[["render",r]]);export{k as __pageData,m as default};
