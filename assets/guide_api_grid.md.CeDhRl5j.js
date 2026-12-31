import{_ as i,o as e,c as a,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue/grid","description":"","frontmatter":{},"headers":[],"params":{"pkg":"grid"},"relativePath":"guide/api/grid.md","filePath":"guide/api/[pkg].md"}'),t={name:"guide/api/grid.md"};function r(l,s,o,h,p,d){return e(),a("div",null,[...s[0]||(s[0]=[n(`<h1 id="formivue-grid" tabindex="-1">@formivue/grid <a class="header-anchor" href="#formivue-grid" aria-label="Permalink to &quot;@formivue/grid&quot;">​</a></h1><p>Compute <a href="./../utilities.html">grid columns</a> from the available width.</p><h2 id="usage-1" tabindex="-1">Measure a mounted container <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Measure a mounted container {#usage-1}&quot;">​</a></h2><p><code>Grid</code> computes a layout from a container’s width and direct children. Construct the grid with column constraints and call <code>grid.connect</code> after mounting the element. While width is zero, <code>templateColumns</code> is empty. If a tab starts hidden, check the measurement after opening it.</p><p><code>columnGap</code> consumes some of the available width between columns. At 620 pixels, three 200-pixel columns with two 16-pixel gaps require 632 pixels. If the grid falls back to two columns, check gaps first, then <code>minWidth</code>, <code>maxColumns</code> and the active breakpoint settings.</p><h2 id="usage-2" tabindex="-1">Consume measurements <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Consume measurements {#usage-2}&quot;">​</a></h2><p><code>onInitialized</code> concerns the first layout. Use <code>onDigest</code> to read columns after recomputation. When managing the DOM yourself, apply <code>grid.templateColumns</code> to the corresponding CSS property and keep gaps consistent. Keep the connection’s return function to release observers when the container changes.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Connect a mounted Vue element and release the size observer on unmount. The callback receives the updated grid. <code>minWidth</code> and <code>columnGap</code> are pixel sizes. <code>connect(element)</code> returns a cleanup function for that element.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { onMounted, onUnmounted, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> Ref } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Grid } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/grid&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> useColumns</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">container</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Ref</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">HTMLElement</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> grid</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Grid</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">HTMLElement</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    minWidth: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">200</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    columnGap: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">12</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    onDigest</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">g</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(g.width),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  let</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> disconnect</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">|</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> undefined</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  onMounted</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (container.value) disconnect </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> grid.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">connect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(container.value)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  onUnmounted</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> disconnect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">?.())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> grid</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-grid-1" tabindex="-1"><code>@formivue/grid</code> <a class="header-anchor" href="#formivue-grid-1" aria-label="Permalink to &quot;\`@formivue/grid\`&quot;">​</a></h2><h3 id="class-grid" tabindex="-1"><code>Grid</code> <a class="header-anchor" href="#class-grid" aria-label="Permalink to &quot;\`Grid\` {#class-grid}&quot;">​</a></h3><details class="api-symbol"><summary><code>Grid</code> · Class</summary><p><a href="#usage-1">Measure a mounted container</a></p><pre><code>Grid
options: IGridOptions;
width: number;
height: number;
container: Container;
children: GridNode[];
childTotalColumns: number;
shadowChildTotalColumns: number;
childOriginTotalColumns: number;
shadowChildOriginTotalColumns: number;
ready: boolean;
set breakpoints(breakpoints: number[]);
get breakpoints(): number[];
get breakpoint(): number;
set maxWidth(maxWidth: number);
get maxWidth(): number;
set minWidth(minWidth: number);
get minWidth(): number;
set maxColumns(maxColumns: number);
get maxColumns(): number;
set maxRows(maxRows: number);
get maxRows(): number;
set minColumns(minColumns: number);
get minColumns(): number;
set rowGap(rowGap: number);
get rowGap(): number;
set columnGap(columnGap: number);
get columnGap(): number;
set colWrap(colWrap: boolean);
get colWrap(): boolean;
get columns(): number;
get rows(): number;
get shadowRows(): number;
get templateColumns(): string;
get gap(): string;
get childSize(): number;
get fullnessLastColumn(): boolean;</code></pre></details><details class="api-symbol"><summary><code>new Grid</code> · Constructor</summary><p><a href="#usage-1">Measure a mounted container</a></p><pre><code>new Grid(options?)

Parameters
  options?: IGridOptions

Returns
Grid</code></pre><strong>Example call</strong><pre><code>const grid = new Grid&lt;HTMLElement&gt;({
    minWidth: 200,
    columnGap: 12,
    onDigest: (g) =&gt; console.log(g.width),
  })</code></pre></details><details class="api-symbol"><summary><code>grid.connect</code> · Method</summary><p>Call after mounting the container. Call the returned cleanup function when removing it.</p><p><a href="#usage-1">Measure a mounted container</a></p><pre><code>grid.connect(container)

Parameters
  container: Container

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>grid.connect(container.value)</code></pre></details><details class="api-symbol"><summary><code>Grid.id</code> · Static method</summary><p>Derive an identifier from layout options to compare grid configurations.</p><pre><code>Grid.id(options?)

Parameters
  options?: IGridOptions

Returns
string</code></pre><strong>Example call</strong><pre><code>Grid.id({ minWidth: 200 })</code></pre></details>`,18)])])}const g=i(t,[["render",r]]);export{c as __pageData,g as default};
