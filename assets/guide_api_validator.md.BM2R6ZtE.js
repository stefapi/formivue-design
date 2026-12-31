import{_ as e,o as s,c as i,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/validator","description":"","frontmatter":{},"headers":[],"params":{"pkg":"validator"},"relativePath":"guide/api/validator.md","filePath":"guide/api/[pkg].md"}'),n={name:"guide/api/validator.md"};function r(l,a,o,d,p,c){return s(),i("div",null,[...a[0]||(a[0]=[t(`<h1 id="formivue-validator" tabindex="-1">@formivue/validator <a class="header-anchor" href="#formivue-validator" aria-label="Permalink to &quot;@formivue/validator&quot;">​</a></h1><p>Supply <a href="./../validation.html">formats and validation rules</a> to fields.</p><h2 id="usage-1" tabindex="-1">Results and execution order <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Results and execution order {#usage-1}&quot;">​</a></h2><p><code>validate</code> takes a value, a rule or list of rules and optional settings. Rules execute sequentially and each promise is awaited. The result groups messages under <code>error</code>, <code>warning</code> and <code>success</code>. Check <code>result.error?.length</code> before blocking progress. An empty array is truthy in JavaScript.</p><p>With <code>validateFirst</code>, the first <strong>message</strong> stops the loop, even if it is a warning. Put presence and syntax checks before a remote request, then ensure warnings do not hide a blocking check. At form level, <code>form.validate()</code> rejects the promise when errors exist.</p><h2 id="usage-2" tabindex="-1">Reuse a rule <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Reuse a rule {#usage-2}&quot;">​</a></h2><p><code>registerValidateFormats</code> associates a name with a reusable regular expression. Use <code>registerValidateRules</code> for checks that depend on the value and context. Install registries at startup. <code>setValidateLanguage</code> changes shared configuration, so avoid switching languages across concurrent asynchronous operations.</p><p><code>zodValidator</code> adapts a field schema from the <code>@formivue/validator/zod</code> subpath. It calls <code>safeParse</code> and returns the first Zod message. For an entire address, attach the object schema to the group or select the corresponding subschema for each control. Use a dedicated async rule for a network check.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Validate a value read from the form. Await the result before displaying the error list for the empty city. <code>validate(value, rules, options)</code> resolves to an object with optional <code>error</code>, <code>warning</code> and <code>success</code> message arrays.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { validate } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/validator&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> result</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> await</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> validate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values.city, { required: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(result.error)</span></span></code></pre></div><h2 id="worked-example" tabindex="-1">Worked example <a class="header-anchor" href="#worked-example" aria-label="Permalink to &quot;Worked example&quot;">​</a></h2><p>Select a validation language for the duration of a check and restore the original language afterwards.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  getValidateLanguage,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  setValidateLanguage,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parseValidatorDescriptions,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validate,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/validator&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> previous</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> getValidateLanguage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">try</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  setValidateLanguage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseValidatorDescriptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">([{ required: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }, { min: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }])</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> result</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> await</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> validate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, rules)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(result.error)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">finally</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  setValidateLanguage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(previous)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-validator-1" tabindex="-1"><code>@formivue/validator</code> <a class="header-anchor" href="#formivue-validator-1" aria-label="Permalink to &quot;\`@formivue/validator\`&quot;">​</a></h2><details class="api-symbol"><summary><code>getLocaleByPath</code> · Function</summary><pre><code>getLocaleByPath(path, lang?)

Parameters
  path: string
  lang?: string

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L20">Test excerpt</a></strong><pre><code>getLocaleByPath(&#39;pattern&#39;, &#39;vi&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateFormats</code> · Function</summary><pre><code>getValidateFormats(key?)

Parameters
  key?: string

Returns
any</code></pre></details><details class="api-symbol"><summary><code>getValidateLanguage</code> · Function</summary><pre><code>getValidateLanguage()

Parameters
  None

Returns
any</code></pre><strong>Example call</strong><pre><code>const previous = getValidateLanguage()</code></pre></details><details class="api-symbol"><summary><code>getValidateLocale</code> · Function</summary><pre><code>getValidateLocale(path)

Parameters
  path: string

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L26">Test excerpt</a></strong><pre><code>getValidateLocale(&#39;pattern&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateLocaleIOSCode</code> · Function</summary><pre><code>getValidateLocaleIOSCode(language)

Parameters
  language: string

Returns
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L10">Test excerpt</a></strong><pre><code>getValidateLocaleIOSCode(&#39;en-US&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateMessageTemplateEngine</code> · Function</summary><pre><code>getValidateMessageTemplateEngine()

Parameters
  None

Returns
any</code></pre></details><details class="api-symbol"><summary><code>getValidateRules</code> · Function</summary><pre><code>getValidateRules&lt;T&gt;(key?)

Parameters
  key?: T

Returns
T extends string ? ValidatorFunction : IRegistryRules</code></pre></details><details class="api-symbol"><summary><code>isValidateResult</code> · Function</summary><pre><code>isValidateResult(obj)

Parameters
  obj: any

Returns
obj is IValidateResult</code></pre></details><details class="api-symbol"><summary><code>parseValidator</code> · Function</summary><pre><code>parseValidator&lt;Context = any&gt;(validator, options?)

Parameters
  validator: Validator&lt;Context&gt;
  options?: IValidatorOptions

Returns
ValidatorParsedFunction&lt;Context&gt;[]</code></pre></details><details class="api-symbol"><summary><code>parseValidatorDescription</code> · Function</summary><pre><code>parseValidatorDescription(description)

Parameters
  description: ValidatorDescription

Returns
IValidatorRules</code></pre></details><details class="api-symbol"><summary><code>parseValidatorDescriptions</code> · Function</summary><pre><code>parseValidatorDescriptions&lt;Context = any&gt;(validator)

Parameters
  validator: Validator&lt;Context&gt;

Returns
IValidatorRules[]</code></pre><strong>Example call</strong><pre><code>const rules = parseValidatorDescriptions([{ required: true }, { min: 2 }])</code></pre></details><details class="api-symbol"><summary><code>parseValidatorRules</code> · Function</summary><pre><code>parseValidatorRules(rules?)

Parameters
  rules?: IValidatorRules

Returns
ValidatorParsedFunction[]</code></pre></details><details class="api-symbol"><summary><code>registerValidateFormats</code> · Function</summary><p><a href="#usage-2">Reuse a rule</a></p><pre><code>registerValidateFormats(formats)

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
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateRules</code> · Function</summary><p><a href="#usage-2">Reuse a rule</a></p><pre><code>registerValidateRules(rules)

Parameters
  rules: IRegistryRules

Returns
void</code></pre></details><details class="api-symbol"><summary><code>setValidateLanguage</code> · Function</summary><p><a href="#usage-2">Reuse a rule</a></p><pre><code>setValidateLanguage(lang)

Parameters
  lang: string

Returns
void</code></pre><strong>Example call</strong><pre><code>setValidateLanguage(&#39;fr&#39;)</code></pre></details><details class="api-symbol"><summary><code>validate</code> · Function</summary><p><a href="#usage-1">Results and execution order</a></p><pre><code>validate&lt;Context = any&gt;(value, validator, options?)

Parameters
  value: any
  validator: Validator&lt;Context&gt;
  options?: IValidatorOptions&lt;Context&gt;

Returns
Promise&lt;IValidateResults&gt;</code></pre><strong>Example call</strong><pre><code>const result = await validate(&#39;&#39;, rules)</code></pre></details><h2 id="formivue-validator-zod" tabindex="-1"><code>@formivue/validator/zod</code> <a class="header-anchor" href="#formivue-validator-zod" aria-label="Permalink to &quot;\`@formivue/validator/zod\`&quot;">​</a></h2><details class="api-symbol"><summary><code>zodValidator</code> · Function</summary><p>Pont zod →</p><p><a href="#usage-2">Reuse a rule</a></p><pre><code>zodValidator&lt;T&gt;(schema)

Parameters
  schema: FieldSchema&lt;T&gt;

Returns
(value: unknown) =&gt; Promise&lt;IValidateResult | null&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/zod.spec.ts#L11">Test excerpt</a></strong><pre><code>const validate = zodValidator(schema)</code></pre></details>`,37)])])}const g=e(n,[["render",r]]);export{u as __pageData,g as default};
