import{_ as n,o as t,c as a,a2 as o}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue-design/formivue-runtime","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-runtime"},"relativePath":"guide/api/formivue-runtime.md","filePath":"guide/api/[pkg].md"}'),s={name:"guide/api/formivue-runtime.md"};function r(i,e,d,l,u,m){return t(),a("div",null,[...e[0]||(e[0]=[o(`<h1 id="formivue-design-formivue-runtime" tabindex="-1">@formivue-design/formivue-runtime <a class="header-anchor" href="#formivue-design-formivue-runtime" aria-label="Permalink to &quot;@formivue-design/formivue-runtime&quot;">​</a></h1><p>Register <code>Materials</code> for standard Vue rendering.</p><h2 id="usage-1" tabindex="-1">Resolve a component at render time <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Resolve a component at render time {#usage-1}&quot;">​</a></h2><p><code>Materials</code> maps serialized names to Vue controls and decorators. Pass this map to <code>createSchemaField</code>. For a canvas export, pass <code>form</code> to <code>Materials.FormLayout</code> and supply an engine instance to <code>FormProvider</code>. Layout settings contain neither values nor validation methods.</p><p>If a field renders without a label, check <code>x-decorator</code> and the presence of <code>FormItem</code>. If the control is missing entirely, compare <code>x-component</code> to available keys. An advanced control needs its own registry even if the designer already displays it.</p><h2 id="usage-2" tabindex="-1">Preserve row identity <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Preserve row identity {#usage-2}&quot;">​</a></h2><p><code>createArrayRowKeys</code> returns a function to keep for the lifetime of the list. It associates objects with their raw identity and distinguishes repeated occurrences. Primitives receive positional keys. Recreating the function during each render loses the association between objects and their earlier keys.</p><p><code>ArrayBase</code> provides list context and <code>ArrayBaseItem</code> provides row context. In a custom command, read the current index from <code>useIndex</code> at action time. After a move followed by deletion, check that label, errors and value still belong to the same record.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Render the standard input inside a provider. Import the runtime stylesheet once at the application entry point. <code>Materials</code> maps both component and decorator names. <code>SchemaField</code> takes the schema while <code>FormProvider</code> supplies the current values.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField, FormProvider } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ components: Materials })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  properties: { city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">as</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Preview</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(FormProvider, { form }, { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SchemaField, { schema }) })</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-formivue-runtime-1" tabindex="-1"><code>@formivue-design/formivue-runtime</code> <a class="header-anchor" href="#formivue-design-formivue-runtime-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-runtime\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ArrayBase</code> · Vue component</summary><p><a href="#usage-2">Preserve row identity</a></p><pre><code>props {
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
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseItem</code> · Vue component</summary><p><a href="#usage-2">Preserve row identity</a></p><pre><code>props {
  index: number;
  record: ((index: number) =&gt; Record&lt;string, any&gt;) | Record&lt;string, any&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseMixin</code> · Export</summary><pre><code>ArrayBaseMixin: {
  mixin: (target: any) =&gt; any;
}</code></pre></details><details class="api-symbol"><summary><code>arrayBaseMixin.mixin</code> · Method</summary><p>Attach array helpers to the target component before adding it to the registry.</p><pre><code>arrayBaseMixin.mixin(target)

Parameters
  target: any

Returns
any</code></pre><strong>Example call</strong><pre><code>arrayBaseMixin.mixin(ArrayWidget)</code></pre></details><details class="api-symbol"><summary><code>ComposedPreviewText</code> · Export</summary><pre><code>ComposedPreviewText: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>FormActionProvider</code> · Vue component</summary><p>Mount under FormProvider. The canvas never installs this provider.</p><pre><code>props {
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
})[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/array-footer.spec.ts#L649">Test excerpt</a></strong><pre><code>const definitions = getArrayFooters(schema)</code></pre></details><details class="api-symbol"><summary><code>Materials</code> · Component registry</summary><p><a href="#usage-1">Resolve a component at render time</a></p><pre><code>Materials {
  Button: Component
  Submit: Component
  Reset: Component
  FormItem: props {
    label?: string | VNode
    labelFor?: string
    id?: string
    help?: string | string[]
    extra?: string | VNode
    tooltip?: string
    required?: boolean
    validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
  }
  Input: Component &amp; {
      TextArea?: Component;
    }
  Password: any
  NumberPicker: props {
    placeholder?: string
    disabled?: boolean
    readOnly?: boolean
    format?: import(&quot;@formivue-design/vue-ui&quot;).NumberFormat
    currency?: string
    locale?: string
    precision?: number
    useGrouping?: boolean
    value?: number | string
    onChange?: (value: number | null) =&gt; void
    min?: number
    max?: number
    step?: number
  }
  Events &quot;update:value&quot;[]
  Select: any
  Checkbox: Component &amp; {
      Group?: Component;
    }
  Radio: Component &amp; {
      Group?: Component;
    }
  Switch: any
  Slider: any
  DatePicker: Component &amp; {
      RangePicker?: Component;
    }
  TimePicker: Component &amp; {
      RangePicker?: Component;
    }
  Rate: any
  TreeSelect: any
  Cascader: any
  Transfer: any
  Upload: Component &amp; {
      Dragger?: Component;
    }
  Text: props {
    value?: string
    content?: string
    format?: IFormivueDesignTextProps[&quot;format&quot;]
    mode?: IFormivueDesignTextProps[&quot;mode&quot;]
    className?: string
  }
  Card: props {
    title?: string
    bordered?: boolean
    size?: &quot;default&quot; | &quot;small&quot;
  }
  Space: props {
    direction?: &quot;horizontal&quot; | &quot;vertical&quot;
    size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
    wrap?: boolean
  }
  FormLayout: props {
    tag?: string
    layout?: &quot;vertical&quot; | &quot;horizontal&quot;
    labelAlign?: &quot;left&quot; | &quot;right&quot;
    labelWidth?: number | string
    size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
  }
  FormGrid: any
  FormTab: any
  FormCollapse: any
  ArrayCards: any
  ArrayTable: any
  PreviewText: typeof PreviewText
}</code></pre></details><details class="api-symbol"><summary><code>PreviewText</code> · Vue component</summary><pre><code>props {
  value?: any
  placeholder?: string
}</code></pre></details><details class="api-symbol"><summary><code>PreviewTextCompose</code> · Export</summary><pre><code>PreviewTextCompose: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>useArray</code> · Function</summary><pre><code>useArray()

Parameters
  None

Returns
IArrayBaseContext</code></pre></details><details class="api-symbol"><summary><code>useIndex</code> · Function</summary><p><a href="#usage-2">Preserve row identity</a></p><pre><code>useIndex(index?)

Parameters
  index?: number

Returns
number</code></pre></details><details class="api-symbol"><summary><code>useRecord</code> · Function</summary><pre><code>useRecord(record?)

Parameters
  record?: any

Returns
any</code></pre></details><h2 id="formivue-design-formivue-runtime-bindings" tabindex="-1"><code>@formivue-design/formivue-runtime/bindings</code> <a class="header-anchor" href="#formivue-design-formivue-runtime-bindings" aria-label="Permalink to &quot;\`@formivue-design/formivue-runtime/bindings\`&quot;">​</a></h2><details class="api-symbol"><summary><code>arrayContainerProps</code> · Function</summary><pre><code>arrayContainerProps(attrs, className)

Parameters
  attrs: Record&lt;string, unknown&gt;
  className: string

Returns
{
  id: unknown;
  style: unknown;
  &#39;data-array-inline&#39;: string;
  class: unknown[];
}</code></pre></details><details class="api-symbol"><summary><code>arrayFooter</code> · Function</summary><pre><code>arrayFooter(item, records, groupBy, message, rawFilter?, defaultSource?, distributeRounding?, distribution?, showAdjustment?)

Parameters
  item: ISchema | undefined
  records: unknown[]
  groupBy: unknown
  message: Message
  rawFilter?: unknown
  defaultSource?: unknown
  distributeRounding?: unknown
  distribution?: unknown
  showAdjustment?: unknown

Returns
{
  title: string;
  items: any[];
}[]</code></pre></details><details class="api-symbol"><summary><code>ArrayMessageKey</code> · Export</summary><pre><code>ArrayMessageKey: InjectionKey&lt;ArrayMessage&gt;</code></pre></details><details class="api-symbol"><summary><code>arrayMessages</code> · Export</summary><pre><code>arrayMessages: Record&lt;string, Record&lt;string, string&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>arrayOperations</code> · Export</summary><pre><code>arrayOperations: string[]</code></pre></details><details class="api-symbol"><summary><code>buttonActions</code> · Function</summary><pre><code>buttonActions(kind)

Parameters
  kind: ButtonKind

Returns
ActionDocument</code></pre></details><details class="api-symbol"><summary><code>buttonIcons</code> · Export</summary><pre><code>buttonIcons: string[]</code></pre></details><details class="api-symbol"><summary><code>buttonPresets</code> · Export</summary><pre><code>buttonPresets: {
  readonly Button: {
    readonly variant: &quot;default&quot;;
    readonly icon: &quot;ClipboardCheck&quot;;
    readonly command: &quot;form.validate&quot;;
    readonly labels: readonly [&quot;Validate&quot;, &quot;Vérifier&quot;, &quot;Comprobar&quot;];
  };
  readonly Submit: {
    readonly variant: &quot;primary&quot;;
    readonly icon: &quot;Send&quot;;
    readonly command: &quot;form.submit&quot;;
    readonly labels: readonly [&quot;Submit&quot;, &quot;Envoyer&quot;, &quot;Enviar&quot;];
  };
  readonly Reset: {
    readonly variant: &quot;text&quot;;
    readonly icon: &quot;RotateCcw&quot;;
    readonly command: &quot;form.reset&quot;;
    readonly labels: readonly [&quot;Reset&quot;, &quot;Réinitialiser&quot;, &quot;Restablecer&quot;];
  };
}</code></pre></details><details class="api-symbol"><summary><code>buttonSizes</code> · Export</summary><pre><code>buttonSizes: readonly [&quot;small&quot;, &quot;middle&quot;, &quot;large&quot;]</code></pre></details><details class="api-symbol"><summary><code>buttonVariants</code> · Export</summary><pre><code>buttonVariants: readonly [&quot;primary&quot;, &quot;default&quot;, &quot;text&quot;, &quot;link&quot;, &quot;danger&quot;]</code></pre></details><details class="api-symbol"><summary><code>cardsFooter</code> · Function</summary><pre><code>cardsFooter(rows)

Parameters
  rows: Rows

Returns
VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>createActionButton</code> · Function</summary><pre><code>createActionButton(kind, canvasLocale?)

Parameters
  kind: ButtonKind
  canvasLocale?: () =&gt; string

Returns
Component</code></pre></details><details class="api-symbol"><summary><code>createArrayRowKeys</code> · Function</summary><p><a href="#usage-2">Preserve row identity</a></p><pre><code>createArrayRowKeys()

Parameters
  None

Returns
(records: unknown[]) =&gt; string[]</code></pre></details><details class="api-symbol"><summary><code>createDatePicker</code> · Function</summary><pre><code>createDatePicker(getLocale?)

Parameters
  getLocale?: () =&gt; string

Returns
Component &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>createNumberPicker</code> · Function</summary><pre><code>createNumberPicker(getLocale?)

Parameters
  getLocale?: () =&gt; string

Returns
DefineComponent&lt;ExtractPropTypes&lt;{
  placeholder: StringConstructor;
  disabled: {
    type: BooleanConstructor;
    default: boolean;
  };
  readOnly: {
    type: BooleanConstructor;
    default: boolean;
  };
  format: PropType&lt;import(&quot;@formivue-design/vue-ui&quot;).NumberFormat&gt;;
  currency: StringConstructor;
  locale: StringConstructor;
  precision: NumberConstructor;
  useGrouping: {
    type: BooleanConstructor;
    default: any;
  };
  value: {
    type: PropType&lt;number | string&gt;;
    default: any;
  };
  onChange: {
    type: PropType&lt;(value: number | null) =&gt; void&gt;;
    default: any;
  };
  min: {
    type: NumberConstructor;
    default: any;
  };
  max: {
    type: NumberConstructor;
    default: any;
  };
  step: NumberConstructor;
}&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, &quot;update:value&quot;[], &quot;update:value&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
  placeholder: StringConstructor;
  disabled: {
    type: BooleanConstructor;
    default: boolean;
  };
  readOnly: {
    type: BooleanConstructor;
    default: boolean;
  };
  format: PropType&lt;import(&quot;@formivue-design/vue-ui&quot;).NumberFormat&gt;;
  currency: StringConstructor;
  locale: StringConstructor;
  precision: NumberConstructor;
  useGrouping: {
    type: BooleanConstructor;
    default: any;
  };
  value: {
    type: PropType&lt;number | string&gt;;
    default: any;
  };
  onChange: {
    type: PropType&lt;(value: number | null) =&gt; void&gt;;
    default: any;
  };
  min: {
    type: NumberConstructor;
    default: any;
  };
  max: {
    type: NumberConstructor;
    default: any;
  };
  step: NumberConstructor;
}&gt;&gt; &amp; Readonly&lt;{
  &quot;onUpdate:value&quot;?: (...args: any[]) =&gt; any;
}&gt;, {
  value: string | number;
  onChange: (value: number | null) =&gt; void;
  disabled: boolean;
  readOnly: boolean;
  min: number;
  max: number;
  useGrouping: boolean;
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre></details><details class="api-symbol"><summary><code>createText</code> · Function</summary><pre><code>createText(useCanvasNode?)

Parameters
  useCanvasNode?: () =&gt; unknown

Returns
DefineComponent&lt;ExtractPropTypes&lt;{
  value: {
    type: StringConstructor;
    default: any;
  };
  content: {
    type: StringConstructor;
    default: any;
  };
  format: {
    type: PropType&lt;IFormivueDesignTextProps[&quot;format&quot;]&gt;;
    default: string;
  };
  mode: {
    type: PropType&lt;IFormivueDesignTextProps[&quot;mode&quot;]&gt;;
    default: any;
  };
  className: {
    type: StringConstructor;
    default: any;
  };
}&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {}, string, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
  value: {
    type: StringConstructor;
    default: any;
  };
  content: {
    type: StringConstructor;
    default: any;
  };
  format: {
    type: PropType&lt;IFormivueDesignTextProps[&quot;format&quot;]&gt;;
    default: string;
  };
  mode: {
    type: PropType&lt;IFormivueDesignTextProps[&quot;mode&quot;]&gt;;
    default: any;
  };
  className: {
    type: StringConstructor;
    default: any;
  };
}&gt;&gt; &amp; Readonly&lt;{}&gt;, {
  value: string;
  mode: &quot;h1&quot; | &quot;h2&quot; | &quot;h3&quot; | &quot;p&quot; | &quot;normal&quot;;
  content: string;
  format: &quot;text&quot; | &quot;html&quot;;
  className: string;
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre></details><details class="api-symbol"><summary><code>createTimePicker</code> · Function</summary><pre><code>createTimePicker(getLocale?)

Parameters
  getLocale?: () =&gt; string

Returns
Component &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>derived</code> · Function</summary><pre><code>derived&lt;T&gt;(getter)

Parameters
  getter: () =&gt; T

Returns
{
  readonly value: T;
}</code></pre></details><details class="api-symbol"><summary><code>footerSources</code> · Function</summary><pre><code>footerSources(item?)

Parameters
  item?: ISchema

Returns
Source[]</code></pre></details><details class="api-symbol"><summary><code>FormItem</code> · Vue component</summary><p><a href="#usage-1">Resolve a component at render time</a></p><pre><code>props {
  label?: string | VNode
  labelFor?: string
  id?: string
  help?: string | string[]
  extra?: string | VNode
  tooltip?: string
  required?: boolean
  validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
}</code></pre></details><details class="api-symbol"><summary><code>tableFooter</code> · Function</summary><pre><code>tableFooter(rows, columns)

Parameters
  rows: Rows
  columns: string[]

Returns
VNodeChild[][]</code></pre></details><h2 id="formivue-design-formivue-runtime-styles-css" tabindex="-1"><code>@formivue-design/formivue-runtime/styles.css</code> <a class="header-anchor" href="#formivue-design-formivue-runtime-styles-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-runtime/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-runtime/styles.css&quot;</code></p>`,51)])])}const y=n(s,[["render",r]]);export{c as __pageData,y as default};
