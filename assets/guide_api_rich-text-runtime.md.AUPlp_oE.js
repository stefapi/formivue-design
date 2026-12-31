import{_ as t,o as n,c as a,a2 as i}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/rich-text-runtime","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rich-text-runtime"},"relativePath":"guide/api/rich-text-runtime.md","filePath":"guide/api/[pkg].md"}'),o={name:"guide/api/rich-text-runtime.md"};function s(r,e,l,d,h,c){return n(),a("div",null,[...e[0]||(e[0]=[i(`<h1 id="formivue-design-rich-text-runtime" tabindex="-1">@formivue-design/rich-text-runtime <a class="header-anchor" href="#formivue-design-rich-text-runtime" aria-label="Permalink to &quot;@formivue-design/rich-text-runtime&quot;">​</a></h1><p>Register <code>RichTextMaterials</code> to edit the field with Tiptap.</p><h2 id="usage-1" tabindex="-1">Load the editor when needed <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Load the editor when needed {#usage-1}&quot;">​</a></h2><p><code>RichTextMaterials</code> provides the component to register under <code>RichText</code>. <code>richTextRuntime</code> wraps that map for the extension registry. The component loads the Tiptap editor on demand. A correct canvas preview therefore does not exercise editor loading in the published application.</p><p>For direct usage provide <code>value</code> and handle <code>change</code> to keep the updated string. Connect <code>focus</code> and <code>blur</code> to field events if validation depends on leaving the control. Also test clearing the value and resetting the form.</p><h2 id="usage-2" tabindex="-1">Understand the rendered content <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Understand the rendered content {#usage-2}&quot;">​</a></h2><p>Shared processing preserves a limited set of tags and attributes. Links must be parseable and use HTTP, HTTPS or <code>mailto</code>. A string without meaningful text can produce empty HTML. To diagnose a paste discrepancy, compare text and normalized HTML in a browser with a DOM.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Register the Tiptap field under RichText alongside standard fields. The schema selects it through x-component. Pass <code>RichTextMaterials</code> in the components map. Use the resulting SchemaField under FormProvider with a schema containing <code>&quot;x-component&quot;: &quot;RichText&quot;</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { RichTextMaterials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/rich-text-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  components: { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Materials, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">RichTextMaterials },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-rich-text-runtime-1" tabindex="-1"><code>@formivue-design/rich-text-runtime</code> <a class="header-anchor" href="#formivue-design-rich-text-runtime-1" aria-label="Permalink to &quot;\`@formivue-design/rich-text-runtime\`&quot;">​</a></h2><details class="api-symbol"><summary><code>RichText</code> · Vue component</summary><p><a href="#usage-1">Load the editor when needed</a></p><pre><code>props {
  value?: string
  placeholder?: string
  minHeight?: number
  toolbar?: boolean
  toolbarItems?: import(&quot;@formivue-design/shadcn-advanced-runtime/rich-text&quot;).RichTextTool[]
  showCount?: boolean
  maxLength?: number
  locale?: string
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  canvasPreview?: boolean
}
Events (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>RichTextMaterials</code> · Component registry</summary><p><a href="#usage-1">Load the editor when needed</a></p><pre><code>RichTextMaterials {
  RichText: typeof RichText
}</code></pre></details><details class="api-symbol"><summary><code>richTextRuntime</code> · Export</summary><p><a href="#usage-1">Load the editor when needed</a></p><pre><code>richTextRuntime: {
  id: string;
  materials: {
    RichText: DefineComponent&lt;ExtractPropTypes&lt;{
      value: StringConstructor;
      placeholder: StringConstructor;
      minHeight: {
        type: NumberConstructor;
        default: number;
      };
      toolbar: {
        type: BooleanConstructor;
        default: boolean;
      };
      toolbarItems: PropType&lt;import(&quot;@formivue-design/shadcn-advanced-runtime/rich-text&quot;).RichTextTool[]&gt;;
      showCount: BooleanConstructor;
      maxLength: NumberConstructor;
      locale: {
        type: StringConstructor;
        default: string;
      };
      disabled: BooleanConstructor;
      readOnly: BooleanConstructor;
      readPretty: BooleanConstructor;
      canvasPreview: BooleanConstructor;
    }&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
      [key: string]: any;
    }&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[], &quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
      value: StringConstructor;
      placeholder: StringConstructor;
      minHeight: {
        type: NumberConstructor;
        default: number;
      };
      toolbar: {
        type: BooleanConstructor;
        default: boolean;
      };
      toolbarItems: PropType&lt;import(&quot;@formivue-design/shadcn-advanced-runtime/rich-text&quot;).RichTextTool[]&gt;;
      showCount: BooleanConstructor;
      maxLength: NumberConstructor;
      locale: {
        type: StringConstructor;
        default: string;
      };
      disabled: BooleanConstructor;
      readOnly: BooleanConstructor;
      readPretty: BooleanConstructor;
      canvasPreview: BooleanConstructor;
    }&gt;&gt; &amp; Readonly&lt;{
      onBlur?: (...args: any[]) =&gt; any;
      onChange?: (...args: any[]) =&gt; any;
      onFocus?: (...args: any[]) =&gt; any;
    }&gt;, {
      readOnly: boolean;
      disabled: boolean;
      readPretty: boolean;
      locale: string;
      canvasPreview: boolean;
      toolbar: boolean;
      showCount: boolean;
      minHeight: number;
    }, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;;
  };
}</code></pre></details>`,16)])])}const m=t(o,[["render",s]]);export{u as __pageData,m as default};
