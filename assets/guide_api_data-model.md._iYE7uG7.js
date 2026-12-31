import{_ as n,o as t,c as o,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const l=JSON.parse('{"title":"@formivue-design/data-model","description":"","frontmatter":{},"headers":[],"params":{"pkg":"data-model"},"relativePath":"guide/api/data-model.md","filePath":"guide/api/[pkg].md"}'),r={name:"guide/api/data-model.md"};function s(i,e,m,u,c,d){return t(),o("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-data-model" tabindex="-1">@formivue-design/data-model <a class="header-anchor" href="#formivue-design-data-model" aria-label="Permalink to &quot;@formivue-design/data-model&quot;">​</a></h1><p>Manage variants with <code>useDocumentProject</code> and save the project with <code>stringifyDocumentProject</code>.</p><h2 id="usage-1" tabindex="-1">Draft, preview and archive <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Draft, preview and archive {#usage-1}&quot;">​</a></h2><p><code>useDocumentProject</code> distinguishes the selected model, editable text and applied documents. <code>useDocumentProject.choose</code> changes selection. <code>useDocumentProject.edit</code> preserves modified text even during incomplete JSON input. Apply the draft to make the new definition usable or restore it with <code>useDocumentProject.resetDraft</code>.</p><p><code>useDocumentPreview.apply</code> compares the active definition with the incoming documents. When only data changes, the current session receives <code>replaceData</code> and can report conflicts. If the definition changes, preview builds another session. Avoid retaining the old form indefinitely in an adjacent panel.</p><p><code>useDocumentPreview.applyTranslations</code> reuses data exported from the current session while applying translations. If an edit is still invalid, fix it before replacing the preview. <code>useDocumentPreview.clear</code> releases the active session when the panel closes.</p><h2 id="usage-2" tabindex="-1">Resume a project <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Resume a project {#usage-2}&quot;">​</a></h2><p><code>stringifyDocumentProject</code> takes the canvas and editing state. Use <code>parseDocumentProject</code> to check format and version before replacing an open project. Supply validators for business extensions in the project. For a data entry screen, ship the exported variant without transporting drafts.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Reopen a saved archive and extract the canvas export. Keep the original state when saving the complete project. <code>parseDocumentProject</code> expects archive text and returns a validated archive. <code>stringifyDocumentProject</code> takes the canvas and editing state as separate arguments.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parseDocumentProject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  stringifyDocumentProject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/data-model&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { transformToSchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> reopen</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">json</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">canvas</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">state</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseDocumentProject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(json)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    preview: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">transformToSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(canvas),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    project: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringifyDocumentProject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(canvas, state),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-data-model-1" tabindex="-1"><code>@formivue-design/data-model</code> <a class="header-anchor" href="#formivue-design-data-model-1" aria-label="Permalink to &quot;\`@formivue-design/data-model\`&quot;">​</a></h2><details class="api-symbol"><summary><code>formDocumentFileNames</code> · Export</summary><pre><code>formDocumentFileNames: {
  readonly ui: &quot;ui.json&quot;;
  readonly dataSchema: &quot;data.schema.json&quot;;
  readonly data: &quot;data.json&quot;;
}</code></pre></details><details class="api-symbol"><summary><code>hasSameFormDocumentDefinition</code> · Function</summary><pre><code>hasSameFormDocumentDefinition(previous, next)

Parameters
  previous: FormDocuments
  next: FormDocuments

Returns
boolean</code></pre></details><details class="api-symbol"><summary><code>parseDocumentProject</code> · Function</summary><p><a href="#usage-2">Resume a project</a></p><pre><code>parseDocumentProject(source, options?, validators?)

Parameters
  source: string
  options?: CompileFormDocumentOptions
  validators?: ProjectExtensionValidators

Returns
DocumentProjectArchive</code></pre><strong>Example call</strong><pre><code>const { canvas, state } = parseDocumentProject(json)</code></pre></details><details class="api-symbol"><summary><code>parseTranslationCsv</code> · Function</summary><p>Accept comma and semicolon exports, preserving newlines inside quoted cells.</p><pre><code>parseTranslationCsv(input)

Parameters
  input: string

Returns
TranslationRow[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L93">Test excerpt</a></strong><pre><code>parseTranslationCsv(csv)</code></pre></details><details class="api-symbol"><summary><code>stringifyDocumentProject</code> · Function</summary><p><a href="#usage-2">Resume a project</a></p><pre><code>stringifyDocumentProject(canvas, state)

Parameters
  canvas: ITreeNode
  state: SavedDocumentProject

Returns
string</code></pre><strong>Example call</strong><pre><code>stringifyDocumentProject(canvas, state)</code></pre></details><details class="api-symbol"><summary><code>stringifyTranslationCsv</code> · Function</summary><pre><code>stringifyTranslationCsv(rows)

Parameters
  rows: readonly TranslationRow[]

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L90">Test excerpt</a></strong><pre><code>const csv = stringifyTranslationCsv(data)</code></pre></details><details class="api-symbol"><summary><code>translationRows</code> · Function</summary><pre><code>translationRows(records, variant?)

Parameters
  records: readonly TranslationRecord[]
  variant?: string

Returns
TranslationRow[]</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview</code> · Function</summary><pre><code>useDocumentPreview(options?)

Parameters
  options?: Omit&lt;CompileFormDocumentOptions, &#39;locale&#39;&gt; &amp; {
  locale?: string | Readonly&lt;Ref&lt;string | undefined&gt;&gt;;
}

Returns
{
  applyTranslations: (documents: FormDocuments) =&gt; void;
  document: ShallowRef&lt;{
    form: import(&quot;@formivue/core&quot;).Form&lt;{
      [x: string]: any;
    }&gt;;
    scope: {
      $document: {
        read(pointer: string, base?: string[], columns?: Record&lt;string, string[]&gt;): import(&quot;@formivue/json-schema&quot;).JsonValue;
      };
    };
    readonly revision: number;
    readonly conflicts: string[];
    readonly issues: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    exportData(): import(&quot;@formivue/json-schema&quot;).JsonObject;
    validateDraft: () =&gt; import(&quot;@formivue/json-schema&quot;).JsonObject;
    replaceData: (data: unknown, nextRevision?: number) =&gt; {
      revision: number;
      conflicts: string[];
    };
    applyPatch(update: {
      baseRevision: number;
      revision: number;
      operations: readonly import(&quot;@formivue/json-schema&quot;).JsonPatchOperation[];
    }): {
      revision: number;
      conflicts: string[];
    };
    resolveConflicts(keepDraft: boolean): void;
    dispose(): void;
  } &amp; {
    availableLocales: readonly string[];
    locale: string;
    formProps: import(&quot;@formivue/json-schema&quot;).JsonObject;
    schema: {
      type: &quot;object&quot;;
      properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;&gt;;
      version?: string | (string &amp; {});
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean | (string &amp; {});
      writeOnly?: boolean | (string &amp; {});
      enum?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
      const?: any;
      multipleOf?: number | (string &amp; {});
      maximum?: number | (string &amp; {});
      exclusiveMaximum?: number | (string &amp; {});
      minimum?: number | (string &amp; {});
      exclusiveMinimum?: number | (string &amp; {});
      maxLength?: number | (string &amp; {});
      minLength?: number | (string &amp; {});
      pattern?: string | RegExp | (string &amp; {});
      maxItems?: number | (string &amp; {});
      minItems?: number | (string &amp; {});
      uniqueItems?: boolean | (string &amp; {});
      maxProperties?: number | (string &amp; {});
      minProperties?: number | (string &amp; {});
      required?: string | boolean | string[] | (string &amp; {});
      format?: string | (string &amp; {});
      $ref?: string | (string &amp; {});
      $namespace?: string | (string &amp; {});
      definitions?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      patternProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number | (string &amp; {});
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: (string &amp; {}) | ActionDocument;
      &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean | (string &amp; {});
      &quot;x-hidden&quot;?: boolean | (string &amp; {});
      &quot;x-disabled&quot;?: boolean | (string &amp; {});
      &quot;x-editable&quot;?: boolean | (string &amp; {});
      &quot;x-read-only&quot;?: boolean | (string &amp; {});
      &quot;x-read-pretty&quot;?: boolean | (string &amp; {});
      &quot;x-compile-omitted&quot;?: string[] | (string &amp; {});
    };
    diagnostics: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    setLocale(locale?: string): void;
    exportDocuments(): FormDocuments;
  }, {
    form: import(&quot;@formivue/core&quot;).Form&lt;{
      [x: string]: any;
    }&gt;;
    scope: {
      $document: {
        read(pointer: string, base?: string[], columns?: Record&lt;string, string[]&gt;): import(&quot;@formivue/json-schema&quot;).JsonValue;
      };
    };
    readonly revision: number;
    readonly conflicts: string[];
    readonly issues: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    exportData(): import(&quot;@formivue/json-schema&quot;).JsonObject;
    validateDraft: () =&gt; import(&quot;@formivue/json-schema&quot;).JsonObject;
    replaceData: (data: unknown, nextRevision?: number) =&gt; {
      revision: number;
      conflicts: string[];
    };
    applyPatch(update: {
      baseRevision: number;
      revision: number;
      operations: readonly import(&quot;@formivue/json-schema&quot;).JsonPatchOperation[];
    }): {
      revision: number;
      conflicts: string[];
    };
    resolveConflicts(keepDraft: boolean): void;
    dispose(): void;
  } &amp; {
    availableLocales: readonly string[];
    locale: string;
    formProps: import(&quot;@formivue/json-schema&quot;).JsonObject;
    schema: {
      type: &quot;object&quot;;
      properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;&gt;;
      version?: string | (string &amp; {});
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean | (string &amp; {});
      writeOnly?: boolean | (string &amp; {});
      enum?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
      const?: any;
      multipleOf?: number | (string &amp; {});
      maximum?: number | (string &amp; {});
      exclusiveMaximum?: number | (string &amp; {});
      minimum?: number | (string &amp; {});
      exclusiveMinimum?: number | (string &amp; {});
      maxLength?: number | (string &amp; {});
      minLength?: number | (string &amp; {});
      pattern?: string | RegExp | (string &amp; {});
      maxItems?: number | (string &amp; {});
      minItems?: number | (string &amp; {});
      uniqueItems?: boolean | (string &amp; {});
      maxProperties?: number | (string &amp; {});
      minProperties?: number | (string &amp; {});
      required?: string | boolean | string[] | (string &amp; {});
      format?: string | (string &amp; {});
      $ref?: string | (string &amp; {});
      $namespace?: string | (string &amp; {});
      definitions?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      patternProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number | (string &amp; {});
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: (string &amp; {}) | ActionDocument;
      &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean | (string &amp; {});
      &quot;x-hidden&quot;?: boolean | (string &amp; {});
      &quot;x-disabled&quot;?: boolean | (string &amp; {});
      &quot;x-editable&quot;?: boolean | (string &amp; {});
      &quot;x-read-only&quot;?: boolean | (string &amp; {});
      &quot;x-read-pretty&quot;?: boolean | (string &amp; {});
      &quot;x-compile-omitted&quot;?: string[] | (string &amp; {});
    };
    diagnostics: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    setLocale(locale?: string): void;
    exportDocuments(): FormDocuments;
  }&gt;;
  setLocale: (next?: string) =&gt; void;
  apply: (documents: FormDocuments) =&gt; string[];
  replace: (documents?: FormDocuments, beforeReplace?: () =&gt; void) =&gt; void;
  clear: () =&gt; void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L57">Test excerpt</a></strong><pre><code>const preview = useDocumentPreview()</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.applyTranslations</code> · Method</summary><p>Refresh translated labels in the preview without rebuilding the entire editing session.</p><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentPreview.applyTranslations(documents)

Parameters
  documents: FormDocuments

Returns
void</code></pre><strong>Example call</strong><pre><code>useDocumentPreview.applyTranslations(translatedDocuments)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.setLocale</code> · Method</summary><p>Choose the preview language before checking localized field labels.</p><pre><code>useDocumentPreview.setLocale(next?)

Parameters
  next?: string

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L168">Test excerpt</a></strong><pre><code>preview.setLocale(&#39;en&#39;)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.apply</code> · Method</summary><p>Apply the current documents to the preview and inspect the resulting session.</p><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentPreview.apply(documents)

Parameters
  documents: FormDocuments

Returns
string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L60">Test excerpt</a></strong><pre><code>preview.apply(original)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.replace</code> · Method</summary><p>Install a new preview session. Use the callback to preserve pending edits before replacement.</p><pre><code>useDocumentPreview.replace(documents?, beforeReplace?)

Parameters
  documents?: FormDocuments
  beforeReplace?: () =&gt; void

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L164">Test excerpt</a></strong><pre><code>preview.replace(source)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.clear</code> · Method</summary><p>Release the active preview session when closing the panel.</p><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentPreview.clear()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L77">Test excerpt</a></strong><pre><code>preview.clear()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject</code> · Function</summary><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentProject({ documentOptions: options, extensionValidators, applyPreview, explicitPreviewOnly, preserveVariantDataDrafts, applyTranslationPreview, clearTranslationPreview, translationReactionWrites, persistence })

Parameters
  { documentOptions: options, extensionValidators, applyPreview, explicitPreviewOnly, preserveVariantDataDrafts, applyTranslationPreview, clearTranslationPreview, translationReactionWrites, persistence }: DocumentProjectOptions

Returns
{
  project: ComputedRef&lt;FormDocumentProject&gt;;
  selected: ComputedRef&lt;string&gt;;
  files: ComputedRef&lt;FormDocumentJson&gt;;
  reconciliation: ShallowRef&lt;Reconciliation, Reconciliation&gt;;
  cancelReconciliation: () =&gt; void;
  storageError: ShallowRef&lt;boolean, boolean&gt;;
  translationReport(tree: TreeNode): {
    coverage: {
      hidden: number;
      explicit: number;
      inherited: number;
      fallback: number;
      missing: number;
      locale: string;
      total: number;
      covered: number;
    }[];
    records: import(&quot;@formivue-design/formivue-transformer&quot;).TranslationRecord[];
  };
  translationModel: (componentId: string, tree?: TreeNode) =&gt; {
    root: any;
    binding: any;
    rows: any;
    resources: Readonly&lt;Record&lt;string, import(&quot;@formivue/json-schema&quot;).JsonDataSchema&gt;&gt;;
  };
  commitTranslation: (node: TreeNode, patch: TranslationPatch) =&gt; void;
  beginTranslationBatch: () =&gt; {
    review(rows: readonly TranslationRow[]): {
      issues: TranslationBatchIssue[];
      changes: TranslationChange[];
      count: number;
      apply(): void | readonly string[];
    };
  };
  connectTranslations: (tree: TreeNode) =&gt; () =&gt; void;
  translationError: ShallowRef&lt;boolean, boolean&gt;;
  translationBlocker: ComputedRef&lt;{
    kind: &quot;reconciliation&quot;;
    drafts?: undefined;
  } | {
    kind: &quot;drafts&quot;;
    drafts: string[];
  }&gt;;
  translationRevision: ComputedRef&lt;number&gt;;
  appliedUi: ComputedRef&lt;import(&quot;@formivue-design/formivue-transformer&quot;).UiDocument&gt;;
  previewSources: ComputedRef&lt;{
    id: string;
    kind: &quot;base&quot; | &quot;variant&quot; | &quot;draft&quot; | &quot;applied&quot;;
    name?: string;
    read: () =&gt; FormDocuments;
  }[]&gt;;
  extensions: ComputedRef&lt;Record&lt;string, unknown&gt;&gt;;
  setExtensions: (changes: Record&lt;string, unknown&gt;) =&gt; void;
  setExtension(key: string, document: unknown): void;
  exportArchive(canvas: ITreeNode): string;
  readArchive(source: string): DocumentProjectArchive;
  importArchive(archive: DocumentProjectArchive, tree?: TreeNode): void;
  restoreReconciliation: (tree: TreeNode) =&gt; void;
  hasDraft: ComputedRef&lt;any&gt;;
  generate: (tree: TreeNode) =&gt; void;
  choose: (name: string) =&gt; void;
  addVariant: (name: string, duplicate: boolean) =&gt; void;
  edit: (next: FormDocumentJson) =&gt; void;
  reviewRename: (change: DocumentPropertyRename) =&gt; ReviewedChange;
  reviewMove: (change: DocumentPropertyMove) =&gt; ReviewedChange;
  apply: (documents: FormDocuments) =&gt; void | readonly string[];
  resetDraft: () =&gt; void;
  restorePreview(): void;
  clearPreview(): void;
  install(project: FormDocumentProject): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/archive-trust.spec.ts#L37">Test excerpt</a></strong><pre><code>const restrictedProject = useDocumentProject({ applyPreview: () =&gt; {} })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.cancelReconciliation</code> · Method</summary><p>Close the pending migration review without applying its proposed changes.</p><pre><code>useDocumentProject.cancelReconciliation()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L370">Test excerpt</a></strong><pre><code>target.cancelReconciliation()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.translationReport</code> · Method</summary><p>Inspect translation coverage for the supplied canvas before exporting the project.</p><pre><code>useDocumentProject.translationReport(tree)

Parameters
  tree: TreeNode

Returns
{
    coverage: {
      hidden: number;
      explicit: number;
      inherited: number;
      fallback: number;
      missing: number;
      locale: string;
      total: number;
      covered: number;
    }[];
    records: import(&quot;@formivue-design/formivue-transformer&quot;).TranslationRecord[];
  }</code></pre><strong>Example call</strong><pre><code>useDocumentProject.translationReport(tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.translationModel</code> · Method</summary><p>Obtain editable translation information for one component by its node identifier.</p><pre><code>useDocumentProject.translationModel(componentId, tree?)

Parameters
  componentId: string
  tree?: TreeNode

Returns
{
    root: any;
    binding: any;
    rows: any;
    resources: Readonly&lt;Record&lt;string, import(&quot;@formivue/json-schema&quot;).JsonDataSchema&gt;&gt;;
  }</code></pre><strong>Example call</strong><pre><code>useDocumentProject.translationModel(&#39;billing&#39;, tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.commitTranslation</code> · Method</summary><p>Apply edited messages to the selected node through the project’s translation layer.</p><pre><code>useDocumentProject.commitTranslation(node, patch)

Parameters
  node: TreeNode
  patch: TranslationPatch

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-sync.spec.ts#L215">Test excerpt</a></strong><pre><code>model.commitTranslation(field(), { &#39;x-component-props&#39;: { options: items } })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.beginTranslationBatch</code> · Method</summary><p>Group several translation changes before updating dependent views.</p><pre><code>useDocumentProject.beginTranslationBatch()

Parameters
  None

Returns
{
    review(rows: readonly TranslationRow[]): {
      issues: TranslationBatchIssue[];
      changes: TranslationChange[];
      count: number;
      apply(): void | readonly string[];
    };
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L119">Test excerpt</a></strong><pre><code>const batch = model.beginTranslationBatch()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.connectTranslations</code> · Method</summary><p>Bind the current canvas tree to project translations after loading it.</p><pre><code>useDocumentProject.connectTranslations(tree)

Parameters
  tree: TreeNode

Returns
() =&gt; void</code></pre><strong>Example call</strong><pre><code>useDocumentProject.connectTranslations(tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.setExtensions</code> · Method</summary><p>Apply related extension documents together to keep project data synchronized.</p><pre><code>useDocumentProject.setExtensions(changes)

Parameters
  changes: Record&lt;string, unknown&gt;

Returns
void</code></pre><strong>Example call</strong><pre><code>useDocumentProject.setExtensions(extensionChanges)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.setExtension</code> · Method</summary><p>Update one extension by key while keeping the other project documents.</p><pre><code>useDocumentProject.setExtension(key, document)

Parameters
  key: string
  document: unknown

Returns
void</code></pre><strong>Example call</strong><pre><code>useDocumentProject.setExtension(extensionKey, extensionDocument)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.exportArchive</code> · Method</summary><p>Package the current canvas and project documents together for reopening.</p><pre><code>useDocumentProject.exportArchive(canvas)

Parameters
  canvas: ITreeNode

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L322">Test excerpt</a></strong><pre><code>const source = model.exportArchive(proposed.serialize())</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.readArchive</code> · Method</summary><p>Read an archive before choosing whether to import it into the active project.</p><pre><code>useDocumentProject.readArchive(source)

Parameters
  source: string

Returns
DocumentProjectArchive</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L325">Test excerpt</a></strong><pre><code>const archive = target.readArchive(source)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.importArchive</code> · Method</summary><p>Load the archive into the project with the corresponding canvas tree.</p><pre><code>useDocumentProject.importArchive(archive, tree?)

Parameters
  archive: DocumentProjectArchive
  tree?: TreeNode

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L327">Test excerpt</a></strong><pre><code>target.importArchive(archive, tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.restoreReconciliation</code> · Method</summary><p>Reopen pending reconciliation against the restored designer tree.</p><pre><code>useDocumentProject.restoreReconciliation(tree)

Parameters
  tree: TreeNode

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L336">Test excerpt</a></strong><pre><code>reloaded.restoreReconciliation(tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.generate</code> · Method</summary><p>Derive project documents from the current tree. Review binding changes before applying.</p><pre><code>useDocumentProject.generate(tree)

Parameters
  tree: TreeNode

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L135">Test excerpt</a></strong><pre><code>model.generate(canvas)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.choose</code> · Method</summary><p>Select the named data variant before editing its answers.</p><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentProject.choose(name)

Parameters
  name: string

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L144">Test excerpt</a></strong><pre><code>model.choose(&#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.addVariant</code> · Method</summary><p>Create a named data variant. Enable duplication to start from an existing example.</p><pre><code>useDocumentProject.addVariant(name, duplicate)

Parameters
  name: string
  duplicate: boolean

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L136">Test excerpt</a></strong><pre><code>model.addVariant(&#39;API&#39;, false)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.edit</code> · Method</summary><p>Update the working draft before reviewing or applying changes.</p><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentProject.edit(next)

Parameters
  next: FormDocumentJson

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L234">Test excerpt</a></strong><pre><code>model.edit(stringifyFormDocuments(edited))</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.reviewRename</code> · Method</summary><p>Inspect affected bindings and data paths before accepting a field rename.</p><pre><code>useDocumentProject.reviewRename(change)

Parameters
  change: DocumentPropertyRename

Returns
ReviewedChange</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L731">Test excerpt</a></strong><pre><code>model
        .reviewRename({ path: [&#39;reference&#39;], key: &#39;draft_reference&#39; })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.reviewMove</code> · Method</summary><p>Check path changes caused by moving a node into another container.</p><pre><code>useDocumentProject.reviewMove(change)

Parameters
  change: DocumentPropertyMove

Returns
ReviewedChange</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L480">Test excerpt</a></strong><pre><code>model.reviewMove({ path: [&#39;price&#39;], to: [&#39;billing&#39;, &#39;price&#39;] })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.apply</code> · Method</summary><p>Apply the reviewed document set to the project after editing the draft.</p><pre><code>useDocumentProject.apply(documents)

Parameters
  documents: FormDocuments

Returns
void | readonly string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L142">Test excerpt</a></strong><pre><code>model.apply(custom)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.resetDraft</code> · Method</summary><p>Discard pending draft edits to return to the project’s reference state.</p><p><a href="#usage-1">Draft, preview and archive</a></p><pre><code>useDocumentProject.resetDraft()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L206">Test excerpt</a></strong><pre><code>model.resetDraft()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.restorePreview</code> · Method</summary><p>Rebuild the preview from project state after a temporary edit.</p><pre><code>useDocumentProject.restorePreview()

Parameters
  None

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L568">Test excerpt</a></strong><pre><code>restored.restorePreview()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.clearPreview</code> · Method</summary><p>Release the current preview when leaving the project view.</p><pre><code>useDocumentProject.clearPreview()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>useDocumentProject.clearPreview()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.install</code> · Method</summary><p>Install an already loaded project as the new editing context.</p><pre><code>useDocumentProject.install(project)

Parameters
  project: FormDocumentProject

Returns
void</code></pre><strong>Example call</strong><pre><code>useDocumentProject.install(loadedProject)</code></pre></details><h3 id="class-translationcsverror" tabindex="-1"><code>TranslationCsvError</code> <a class="header-anchor" href="#class-translationcsverror" aria-label="Permalink to &quot;\`TranslationCsvError\` {#class-translationcsverror}&quot;">​</a></h3><details class="api-symbol"><summary><code>TranslationCsvError</code> · Class</summary><pre><code>TranslationCsvError extends Error
readonly row: number;
readonly code: &#39;header&#39; | &#39;columns&#39; | &#39;quotes&#39; | &#39;empty&#39;;</code></pre></details><details class="api-symbol"><summary><code>new TranslationCsvError</code> · Constructor</summary><pre><code>new TranslationCsvError(row, code)

Parameters
  row: number
  code: &#39;header&#39; | &#39;columns&#39; | &#39;quotes&#39; | &#39;empty&#39;

Returns
TranslationCsvError</code></pre></details><h2 id="formivue-design-data-model-ui" tabindex="-1"><code>@formivue-design/data-model/ui</code> <a class="header-anchor" href="#formivue-design-data-model-ui" aria-label="Permalink to &quot;\`@formivue-design/data-model/ui\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createDocumentMessages</code> · Function</summary><pre><code>createDocumentMessages(locale?)

Parameters
  locale?: () =&gt; string

Returns
{
  message: (text: Message, params?: Record&lt;string, string | number&gt;) =&gt; string;
  documentError: (error: unknown) =&gt; string;
  validationMessage: (detail: string, code?: string) =&gt; string;
  conflictMessage: (paths: readonly string[]) =&gt; string;
}</code></pre></details><details class="api-symbol"><summary><code>documentMessages.message</code> · Method</summary><p>Format a localized label with named substitution values.</p><pre><code>documentMessages.message(text, params?)

Parameters
  text: Message
  params?: Record&lt;string, string | number&gt;

Returns
string</code></pre><strong>Example call</strong><pre><code>documentMessages.message(label, { name: &#39;city&#39; })</code></pre></details><details class="api-symbol"><summary><code>documentMessages.documentError</code> · Method</summary><p>Convert a document failure into a message suitable for the editor.</p><pre><code>documentMessages.documentError(error)

Parameters
  error: unknown

Returns
string</code></pre><strong>Example call</strong><pre><code>documentMessages.documentError(error)</code></pre></details><details class="api-symbol"><summary><code>documentMessages.validationMessage</code> · Method</summary><p>Format a validation detail using the diagnostic code when available.</p><pre><code>documentMessages.validationMessage(detail, code?)

Parameters
  detail: string
  code?: string

Returns
string</code></pre><strong>Example call</strong><pre><code>documentMessages.validationMessage(detail, code)</code></pre></details><details class="api-symbol"><summary><code>documentMessages.conflictMessage</code> · Method</summary><p>Present conflicting paths together so the editor can ask for a resolution.</p><pre><code>documentMessages.conflictMessage(paths)

Parameters
  paths: readonly string[]

Returns
string</code></pre><strong>Example call</strong><pre><code>documentMessages.conflictMessage([&#39;address.city&#39;])</code></pre></details><details class="api-symbol"><summary><code>DataModelWidget</code> · Vue component</summary><pre><code>props {
  tree: TreeNode
  model: DocumentProject
  options: CompileFormDocumentOptions
  locale?: string
  loadMonaco?: LoadMonaco
  demoHref?: string
  searchable?: boolean
  initialTranslation?: string
  translationFocus?: {
    property: string;
    takeFocus: () =&gt; string | undefined;
  }
  onGenerate: () =&gt; void
  onImport: (archive: DocumentProjectArchive) =&gt; void
  onJson: () =&gt; void
  onNavigate: (id?: string) =&gt; void
  componentLabel?: (id: string) =&gt; string | undefined
}</code></pre></details><details class="api-symbol"><summary><code>DocumentEditorWidget</code> · Vue component</summary><pre><code>props {
  tree: TreeNode
  contracts?: DocumentContractRegistry
  hasComponent?: CompileFormDocumentOptions[&quot;hasComponent&quot;]
  locale?: string
  loadMonaco?: LoadMonaco
  trusted?: boolean
  hasDraft?: boolean
  activePart?: keyof FormDocuments
  showVisualSchema?: boolean
  documents?: FormDocuments
  draft?: FormDocumentJson
  onDraft?: (draft: FormDocumentJson) =&gt; void
  onReload?: () =&gt; void
  onModel?: () =&gt; void
  onApply: (documents: FormDocuments) =&gt; readonly string[] | void
  onCanvas: () =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>downloadJson</code> · Function</summary><pre><code>downloadJson(filename, contents)

Parameters
  filename: string
  contents: string

Returns
void</code></pre></details><details class="api-symbol"><summary><code>TranslationManager</code> · Vue component</summary><pre><code>props {
  model: DocumentProject
  tree: TreeNode
  locale?: string
  onNavigate: (record: TranslationRecord) =&gt; void
  onConfigure: () =&gt; void
  onJson: () =&gt; void
}</code></pre></details><h2 id="formivue-design-data-model-styles-css" tabindex="-1"><code>@formivue-design/data-model/styles.css</code> <a class="header-anchor" href="#formivue-design-data-model-styles-css" aria-label="Permalink to &quot;\`@formivue-design/data-model/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/data-model/styles.css&quot;</code></p>`,66)])])}const g=n(r,[["render",s]]);export{l as __pageData,g as default};
