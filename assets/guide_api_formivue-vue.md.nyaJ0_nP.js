import{_ as e,o as t,c as o,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const y=JSON.parse('{"title":"@formivue-design/formivue-vue","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-vue"},"relativePath":"guide/api/formivue-vue.md","filePath":"guide/api/[pkg].md"}'),r={name:"guide/api/formivue-vue.md"};function i(s,n,m,u,p,c){return t(),o("div",null,[...n[0]||(n[0]=[a(`<h1 id="formivue-design-formivue-vue" tabindex="-1">@formivue-design/formivue-vue <a class="header-anchor" href="#formivue-design-formivue-vue" aria-label="Permalink to &quot;@formivue-design/formivue-vue&quot;">​</a></h1><p>Add standard components and their settings to the canvas.</p><h2 id="usage-1" tabindex="-1">Design a configurable component <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Design a configurable component {#usage-1}&quot;">​</a></h2><p><code>createFieldSchema</code> assembles settings for a data field. The first argument supplies control-specific settings and the second supplies decorator settings. Use <code>createVoidFieldSchema</code> for a card or heading that must not introduce a value. These factories describe the property form shown to the designer.</p><p>For a setting such as an input hint, trace it from the editor to <code>x-component-props.placeholder</code>. Change the text, export the canvas and reload the serialized JSON. Then verify that the rendering registry contains the same control name.</p><h2 id="usage-2" tabindex="-1">Check containers <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Check containers {#usage-2}&quot;">​</a></h2><p><code>ArrayCards</code> and <code>ArrayTable</code> have a row template. Put input controls inside it and distinguish list commands from row commands. Test at least two rows with different values. An empty container cannot reveal field addressing or preservation of values after a move.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Use the design component on the canvas and the matching material in the renderer. Both registries use the Input key. The canvas registry contains designer components. <code>createSchemaField</code> consumes the runtime registry and returns the components used under FormProvider.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Input } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> canvas</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Input }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  components: { Input: Materials.Input, FormItem: Materials.FormItem },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-formivue-vue-1" tabindex="-1"><code>@formivue-design/formivue-vue</code> <a class="header-anchor" href="#formivue-design-formivue-vue-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>arrayActionPosition</code> · Export</summary><pre><code>arrayActionPosition: {
  top: string;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBase</code> · Vue component</summary><pre><code>props {
  disabled?: boolean;
  minItems?: number;
  maxItems?: number;
  itemDefault?: unknown;
  addLabel?: string;
  onAdd?: (index: number) =&gt; void;
  onCopy?: (index: number) =&gt; void;
  onRemove?: (index: number) =&gt; void;
  onMoveDown?: (index: number) =&gt; void;
  onMoveUp?: (index: number) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseItem</code> · Vue component</summary><pre><code>props {
  index: number;
  record: ((index: number) =&gt; Record&lt;string, any&gt;) | Record&lt;string, any&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseMixin</code> · Export</summary><pre><code>ArrayBaseMixin: {
  mixin: (target: any) =&gt; any;
}</code></pre></details><details class="api-symbol"><summary><code>arrayBaseMixin.mixin</code> · Method</summary><p>Attach array helpers to the target component before adding it to the registry.</p><pre><code>arrayBaseMixin.mixin(target)

Parameters
  target: any

Returns
any</code></pre><strong>Example call</strong><pre><code>arrayBaseMixin.mixin(ArrayWidget)</code></pre></details><details class="api-symbol"><summary><code>ArrayCards</code> · Export</summary><p><a href="#usage-2">Check containers</a></p><pre><code>ArrayCards: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>arrayContainerProps</code> · Function</summary><pre><code>arrayContainerProps(attrs, className)

Parameters
  attrs: Record&lt;string, unknown&gt;
  className: string

Returns
{
  id: unknown;
  style: unknown;
  &#39;data-array-inline&#39;: string;
  class: unknown[];
}</code></pre></details><details class="api-symbol"><summary><code>arrayMessage</code> · Function</summary><pre><code>arrayMessage(name)

Parameters
  name: string

Returns
string</code></pre></details><details class="api-symbol"><summary><code>arrayOperations</code> · Export</summary><pre><code>arrayOperations: string[]</code></pre></details><details class="api-symbol"><summary><code>ArrayTable</code> · Export</summary><p><a href="#usage-2">Check containers</a></p><pre><code>ArrayTable: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Button</code> · Export</summary><pre><code>Button: DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Card</code> · Export</summary><pre><code>Card: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Cascader</code> · Export</summary><pre><code>Cascader: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Checkbox</code> · Export</summary><pre><code>Checkbox: DnFC&lt;any&gt; &amp; {
  Group?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>ComposedPreviewText</code> · Export</summary><pre><code>ComposedPreviewText: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>createArrayBehavior</code> · Function</summary><pre><code>createArrayBehavior(name)

Parameters
  name: string

Returns
import(&quot;@formivue-design/core&quot;).IBehavior[]</code></pre></details><details class="api-symbol"><summary><code>createArrayControl</code> · Function</summary><pre><code>createArrayControl(component)

Parameters
  component: string

Returns
TreeNode</code></pre></details><details class="api-symbol"><summary><code>createArrayRowKeys</code> · Function</summary><pre><code>createArrayRowKeys()

Parameters
  None

Returns
(records: unknown[]) =&gt; string[]</code></pre></details><details class="api-symbol"><summary><code>createComponentSchema</code> · Function</summary><pre><code>createComponentSchema(component, decorator)

Parameters
  component: ISchema
  decorator: ISchema

Returns
{
  &#39;component-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-component-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
  &#39;decorator-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-component-props&#39;: {
      defaultExpand: boolean;
      appearance: string;
    };
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-decorator-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
  &#39;component-style-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-component-props&#39;: {
      defaultExpand: boolean;
      appearance: string;
    };
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-component-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
  &#39;decorator-style-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-component-props&#39;: {
      defaultExpand: boolean;
      appearance: string;
    };
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-decorator-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>createFieldSchema</code> · Function</summary><p><a href="#usage-1">Design a configurable component</a></p><pre><code>createFieldSchema(component?, decorator?, defaultValueProps?)

Parameters
  component?: ISchema
  decorator?: ISchema
  defaultValueProps?: Record&lt;string, unknown&gt;

Returns
ISchema</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/settings-form.spec.ts#L360">Test excerpt</a></strong><pre><code>createFieldSchema(AllSchemas.TreeSelect)</code></pre></details><details class="api-symbol"><summary><code>createVoidFieldSchema</code> · Function</summary><p><a href="#usage-1">Design a configurable component</a></p><pre><code>createVoidFieldSchema(component?, decorator?)

Parameters
  component?: ISchema
  decorator?: ISchema

Returns
{
  type: string;
  properties: {
    &#39;component-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-component-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;decorator-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-component-props&#39;: {
        defaultExpand: boolean;
        appearance: string;
      };
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-decorator-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;component-style-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-component-props&#39;: {
        defaultExpand: boolean;
        appearance: string;
      };
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-component-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;decorator-style-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-component-props&#39;: {
        defaultExpand: boolean;
        appearance: string;
      };
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-decorator-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;field-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      properties: {
        name: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
        };
        title: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-reactions&#39;: {
            fulfill: {
              state: {
                hidden: string;
              };
            };
          };
        };
        description: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-reactions&#39;: {
            fulfill: {
              state: {
                hidden: string;
              };
            };
          };
        };
        &#39;x-display&#39;: {
          type: string;
          enum: string[];
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-component-props&#39;: {
            defaultValue: string;
          };
        };
        &#39;x-pattern&#39;: {
          type: string;
          enum: string[];
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-component-props&#39;: {
            defaultValue: string;
          };
        };
        &#39;x-reactions&#39;: {
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
        };
        &#39;x-decorator&#39;: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: DefineComponent&lt;ExtractPropTypes&lt;{
            value: {
              type: StringConstructor;
              default: any;
            };
            onChange: {
              type: PropType&lt;(value: string) =&gt; void&gt;;
              default: any;
            };
          }&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
            [key: string]: any;
          }&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, &quot;update:value&quot;[], &quot;update:value&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
            value: {
              type: StringConstructor;
              default: any;
            };
            onChange: {
              type: PropType&lt;(value: string) =&gt; void&gt;;
              default: any;
            };
          }&gt;&gt; &amp; Readonly&lt;{
            &quot;onUpdate:value&quot;?: (...args: any[]) =&gt; any;
          }&gt;, {
            value: string;
            onChange: (value: string) =&gt; void;
          }, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;;
        };
      };
    };
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/settings-form.spec.ts#L464">Test excerpt</a></strong><pre><code>createVoidFieldSchema({
      type: &#39;object&#39;,
      properties: { color: { type: &#39;string&#39;, &#39;x-component&#39;: &#39;Input&#39; } },
    })</code></pre></details><details class="api-symbol"><summary><code>DatePicker</code> · Export</summary><pre><code>DatePicker: DnFC&lt;any&gt; &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Field</code> · Export</summary><p>Use form.createField({ name }) for a single value. Its path selects the value in form.values.</p><pre><code>Field: DnFC&lt;ISchema&gt;</code></pre></details><details class="api-symbol"><summary><code>Form</code> · Export</summary><p>Obtain the instance from createForm(). Share it with the fields and the Vue provider for one form.</p><pre><code>Form: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>FormActionProvider</code> · Vue component</summary><p>Mount under FormProvider. The canvas never installs this provider.</p><pre><code>props {
  locale?: string
  options?: FormActionOptions&lt;any&gt;
  registry?: ActionRegistry
  restricted?: boolean
  authorize?: ActionAuthorization
  library?: ActionLibrary
  read?: ActionInvocation[&quot;read&quot;]
}
Events {
  start: () =&gt; true;
  result: (result: ActionExecution, kind: ButtonKind, command?: ActionType) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>FormCollapse</code> · Export</summary><pre><code>FormCollapse: DnFC&lt;any&gt; &amp; {
  CollapsePanel?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>FormGrid</code> · Export</summary><pre><code>FormGrid: DnFC&lt;any&gt; &amp; {
  GridColumn?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>FormItem</code> · Vue component</summary><pre><code>props {
  label?: string | VNode
  labelFor?: string
  id?: string
  help?: string | string[]
  extra?: string | VNode
  tooltip?: string
  required?: boolean
  validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
}</code></pre></details><details class="api-symbol"><summary><code>FormLayout</code> · Export</summary><pre><code>FormLayout: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>FormTab</code> · Export</summary><pre><code>FormTab: DnFC&lt;any&gt; &amp; {
  TabPane?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>getArrayFooters</code> · Function</summary><pre><code>getArrayFooters(schema)

Parameters
  schema: ISchema

Returns
(SummaryFilters &amp; {
  totalRounding: FooterRounding;
  subtotalRounding?: FooterRounding;
  footerId?: string;
  field: string;
  aggregate: NumberAggregate;
  groupBy?: string;
  filter?: RowFilter;
  label?: string;
})[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/array-footer.spec.ts#L649">Test excerpt</a></strong><pre><code>const definitions = getArrayFooters(schema)</code></pre></details><details class="api-symbol"><summary><code>Input</code> · Export</summary><pre><code>Input: DnFC&lt;any&gt; &amp; {
  TextArea?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Materials</code> · Component registry</summary><pre><code>Materials {
  Input: typeof Input
  Password: typeof Password
  NumberPicker: typeof NumberPicker
  Select: typeof Select
  Checkbox: typeof Checkbox
  Radio: typeof Radio
  Switch: typeof Switch
  Slider: typeof Slider
  DatePicker: typeof DatePicker
  TimePicker: typeof TimePicker
  Rate: typeof Rate
  TreeSelect: typeof TreeSelect
  Cascader: typeof Cascader
  Transfer: typeof Transfer
  Upload: typeof Upload
  Text: typeof Text
  ArrayCards: typeof ArrayCards
  ArrayTable: typeof ArrayTable
  Button: typeof Button
  Submit: typeof Submit
  Reset: typeof Reset
  FormItem: typeof FormItem
  Card: typeof Card
  Space: typeof Space
  FormLayout: typeof FormLayout
  FormGrid: typeof FormGrid
  FormTab: typeof FormTab
  FormCollapse: typeof FormCollapse
  PreviewText: typeof PreviewText
}</code></pre></details><details class="api-symbol"><summary><code>NumberPicker</code> · Export</summary><pre><code>NumberPicker: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>ObjectContainer</code> · Export</summary><pre><code>ObjectContainer: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Password</code> · Export</summary><pre><code>Password: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>PreviewText</code> · Vue component</summary><pre><code>props {
  value?: any
  placeholder?: string
}</code></pre></details><details class="api-symbol"><summary><code>PreviewTextCompose</code> · Export</summary><pre><code>PreviewTextCompose: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>Radio</code> · Export</summary><pre><code>Radio: DnFC&lt;any&gt; &amp; {
  Group?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Rate</code> · Export</summary><pre><code>Rate: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Reset</code> · Export</summary><pre><code>Reset: DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Select</code> · Export</summary><pre><code>Select: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Slider</code> · Export</summary><pre><code>Slider: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Space</code> · Export</summary><pre><code>Space: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Submit</code> · Export</summary><pre><code>Submit: DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Switch</code> · Export</summary><pre><code>Switch: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Text</code> · Export</summary><pre><code>Text: DnFC&lt;IFormivueDesignTextProps&gt;</code></pre></details><details class="api-symbol"><summary><code>TimePicker</code> · Export</summary><pre><code>TimePicker: DnFC&lt;any&gt; &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Transfer</code> · Export</summary><pre><code>Transfer: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeSelect</code> · Export</summary><pre><code>TreeSelect: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Upload</code> · Export</summary><pre><code>Upload: DnFC&lt;any&gt; &amp; {
  Dragger?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>useArray</code> · Function</summary><pre><code>useArray()

Parameters
  None

Returns
IArrayBaseContext</code></pre></details><details class="api-symbol"><summary><code>useIndex</code> · Function</summary><pre><code>useIndex(index?)

Parameters
  index?: number

Returns
number</code></pre></details><details class="api-symbol"><summary><code>useRecord</code> · Function</summary><pre><code>useRecord(record?)

Parameters
  record?: any

Returns
any</code></pre></details><h2 id="formivue-design-formivue-vue-styles-css" tabindex="-1"><code>@formivue-design/formivue-vue/styles.css</code> <a class="header-anchor" href="#formivue-design-formivue-vue-styles-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-vue/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-vue/styles.css&quot;</code></p>`,69)])])}const d=e(r,[["render",i]]);export{y as __pageData,d as default};
