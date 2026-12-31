import{_ as e,o as a,c as s,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const g=JSON.parse('{"title":"@formivue-design/i18n-editor","description":"","frontmatter":{},"headers":[],"params":{"pkg":"i18n-editor"},"relativePath":"guide/api/i18n-editor.md","filePath":"guide/api/[pkg].md"}'),t={name:"guide/api/i18n-editor.md"};function r(o,i,l,p,d,h){return a(),s("div",null,[...i[0]||(i[0]=[n(`<h1 id="formivue-design-i18n-editor" tabindex="-1">@formivue-design/i18n-editor <a class="header-anchor" href="#formivue-design-i18n-editor" aria-label="Permalink to &quot;@formivue-design/i18n-editor&quot;">​</a></h1><p>Edit <a href="./../document-languages.html">localized text</a> with <code>QuickTranslationEditor</code>.</p><h2 id="usage-1" tabindex="-1">Edit a local translation <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Edit a local translation {#usage-1}&quot;">​</a></h2><p><code>createTranslationDraft</code> receives a target and language options. The target identifies the owner kind, node and text property. To translate only a column heading, select the column. Editing the parent field title would change a different string.</p><p><code>setText</code> assigns text to a language. With <code>setMode</code>, <code>inherit</code> restores fallback lookup, <code>override</code> sets a local translation and <code>hide</code> suppresses text. Copying fallback text into an explicit translation prevents future fallback changes from flowing through. Inspect <code>issues.value</code> and then <code>canApply.value</code> before applying.</p><h2 id="usage-2" tabindex="-1">Commit the edit <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Commit the edit {#usage-2}&quot;">​</a></h2><p><code>QuickTranslationEditor</code> sends the updated owner through <code>apply</code>. Replace that owner in the document and preserve neighboring properties. <code>TranslationOriginView</code> helps explain why text is visible when the local cell is empty. On cancellation, retain the previous document.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Translate a schema title without changing the source language. Apply only when the draft is valid. <code>target</code> identifies the owner and property. <code>setText</code> edits one locale and <code>apply()</code> returns the updated owner.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createTranslationDraft } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/i18n-editor&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { TranslationTarget } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> target</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  kind: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;model&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  property: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;title&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  node: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Ville&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">satisfies</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TranslationTarget</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> draft</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createTranslationDraft</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(target, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  i18n: { defaultLocale: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, locales: [</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;en&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">draft.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setText</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;en&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;City&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (draft.canApply.value) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(draft.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">apply</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-i18n-editor-1" tabindex="-1"><code>@formivue-design/i18n-editor</code> <a class="header-anchor" href="#formivue-design-i18n-editor-1" aria-label="Permalink to &quot;\`@formivue-design/i18n-editor\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createChoiceMatrix</code> · Function</summary><p>A row belongs to its owner in a frozen ordering, never to its label or value.</p><pre><code>createChoiceMatrix(kind, items, options)

Parameters
  kind: Kind
  items: readonly unknown[]
  options: TranslationEditorOptions

Returns
{
  rows: {
    path: string;
    parents: string[];
    group: boolean;
    value: string;
    draft: TranslationDraft&lt;TranslationTarget&gt;;
    origins: ComputedRef&lt;import(&quot;@formivue-design/formivue-transformer&quot;).TranslationOrigin[]&gt;;
  }[];
  dirty: ComputedRef&lt;boolean&gt;;
  canApply: ComputedRef&lt;boolean&gt;;
  apply: (current?: readonly unknown[], config?: DocumentI18nConfig) =&gt; unknown[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/i18n-editor/src/__tests__/matrix.spec.ts#L30">Test excerpt</a></strong><pre><code>const matrix = createChoiceMatrix(&#39;oneOf&#39;, branches, {
    i18n,
    model: { root },
  })</code></pre></details><details class="api-symbol"><summary><code>choiceMatrix.apply</code> · Method</summary><p>Apply the edited translation matrix to the current choices with the supplied configuration.</p><pre><code>choiceMatrix.apply(current?, config?)

Parameters
  current?: readonly unknown[]
  config?: DocumentI18nConfig

Returns
unknown[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/i18n-editor/src/__tests__/matrix.spec.ts#L40">Test excerpt</a></strong><pre><code>matrix.apply()</code></pre></details><details class="api-symbol"><summary><code>createTranslationDraft</code> · Function</summary><p>One editing session for one property. Only explicit changes reach the transformer.</p><p><a href="#usage-1">Edit a local translation</a></p><pre><code>createTranslationDraft&lt;T extends TranslationTarget&gt;(target, options)

Parameters
  target: T
  options: TranslationEditorOptions

Returns
TranslationDraft&lt;T&gt;</code></pre><strong>Example call</strong><pre><code>const draft = createTranslationDraft(target, {
  i18n: { defaultLocale: &#39;fr&#39;, locales: [&#39;fr&#39;, &#39;en&#39;] },
})</code></pre></details><details class="api-symbol"><summary><code>QuickTranslationEditor</code> · Vue component</summary><p><a href="#usage-2">Commit the edit</a></p><pre><code>props {
  takeFocus?: () =&gt; string | undefined
  commit?: (value: TranslationTarget[&quot;node&quot;]) =&gt; void
  target: TranslationTarget
  options: TranslationEditorOptions
  label: string
  language?: string
  multiline?: boolean
}
Events {
  apply: (owner: TranslationTarget[&quot;node&quot;]) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>TranslationMatrix</code> · Vue component</summary><pre><code>props {
  takeFocus?: () =&gt; string | undefined
  initialPath?: string
  commit?: (value: unknown[]) =&gt; void
  kind: Kind
  items: readonly unknown[]
  options: TranslationEditorOptions
  language?: string
  label?: string
}
Events {
  apply: (items: unknown[]) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>TranslationOriginView</code> · Vue component</summary><p><a href="#usage-2">Commit the edit</a></p><pre><code>props {
  origin: TranslationOrigin
  locale: string
  language: string
  openDefinition?: (pointer: string) =&gt; void
  locked?: boolean
}</code></pre></details>`,19)])])}const k=e(t,[["render",r]]);export{g as __pageData,k as default};
