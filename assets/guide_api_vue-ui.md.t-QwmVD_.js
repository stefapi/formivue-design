import{_ as o,o as n,c as a,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/vue-ui","description":"","frontmatter":{},"headers":[],"params":{"pkg":"vue-ui"},"relativePath":"guide/api/vue-ui.md","filePath":"guide/api/[pkg].md"}'),s={name:"guide/api/vue-ui.md"};function r(i,e,l,u,d,p){return n(),a("div",null,[...e[0]||(e[0]=[t(`<h1 id="formivue-design-vue-ui" tabindex="-1">@formivue-design/vue-ui <a class="header-anchor" href="#formivue-design-vue-ui" aria-label="Permalink to &quot;@formivue-design/vue-ui&quot;">​</a></h1><p>Use standalone Vue controls such as <code>Button</code> and <code>Input</code> in panels.</p><h2 id="usage-1" tabindex="-1">Use a control without a form engine <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Use a control without a form engine {#usage-1}&quot;">​</a></h2><p>The Vue primitives work directly in a host component. <code>Button</code> receives its label in the default slot. Use <code>type</code> for the visual variant and <code>size</code> for sizing. The host supplies the click handler and remains responsible for disabling commands while saving.</p><p><code>FormLayout</code> provides presentation settings to descendants. <code>FormItemBase</code> presents a label and its control together. Values and validation rules remain in the application. For automatic schema binding use the adapters in <code>@formivue-design/formivue-runtime</code>.</p><h2 id="usage-2" tabindex="-1">Inject the transport <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Inject the transport {#usage-2}&quot;">​</a></h2><p><code>HttpTransportKey</code> supplies a transport per application or subtree. <code>useHttpTransport</code> can return <code>undefined</code> when no ancestor provided one. For a local preview, inject a simulated response and check that the control also handles an absent transport before enabling remote search.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Use a standalone button in a Vue toolbar. The host supplies the save function through the click listener. The default slot supplies the label. <code>h</code> returns a Vue node. Use <code>type: &#39;primary&#39;</code> to emphasize the action.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Button } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue-ui&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> saveButton</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">save</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Button, { onClick: save }, { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;OK&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-vue-ui-1" tabindex="-1"><code>@formivue-design/vue-ui</code> <a class="header-anchor" href="#formivue-design-vue-ui-1" aria-label="Permalink to &quot;\`@formivue-design/vue-ui\`&quot;">​</a></h2><details class="api-symbol"><summary><code>Button</code> · Vue component</summary><p><a href="#usage-1">Use a control without a form engine</a></p><pre><code>props {
  type?: &quot;default&quot; | &quot;primary&quot; | &quot;text&quot; | &quot;link&quot;
  size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
  block?: boolean
  htmlType?: &quot;button&quot; | &quot;submit&quot; | &quot;reset&quot;
}</code></pre></details><details class="api-symbol"><summary><code>Card</code> · Vue component</summary><pre><code>props {
  title?: string
  bordered?: boolean
  size?: &quot;default&quot; | &quot;small&quot;
}</code></pre></details><details class="api-symbol"><summary><code>Cascader</code> · Vue component</summary><pre><code>props {
  options?: ICascaderOption[]
  value?: (string | number)[]
  onChange?: (value: (string | number)[]) =&gt; void
  placeholder?: string
  changeOnSelect?: boolean
  allowClear?: boolean
  disabled?: boolean
  separator?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Checkbox</code> · Vue component</summary><pre><code>props {
  value?: boolean
  onChange?: (value: boolean) =&gt; void
  label?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Collapsible</code> · Vue component</summary><pre><code>props {
  open?: boolean
  title?: string
}
Events &quot;update:open&quot;[]</code></pre></details><details class="api-symbol"><summary><code>DatePicker</code> · Vue component</summary><pre><code>props {
  showTime?: boolean
  picker?: &quot;date&quot; | &quot;week&quot; | &quot;month&quot; | &quot;quarter&quot; | &quot;year&quot;
  presets?: boolean
  value?: string
  onChange?: (value: string) =&gt; void
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>DateRangePicker</code> · Vue component</summary><pre><code>props {
  showTime?: boolean
  numberOfMonths?: number
  picker?: &quot;date&quot; | &quot;week&quot; | &quot;month&quot; | &quot;quarter&quot; | &quot;year&quot;
  presets?: boolean
  placeholder?: string | string[]
  value?: string[]
  onChange?: (value: string[]) =&gt; void
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Dialog</code> · Vue component</summary><pre><code>props {
  open?: boolean
  title?: string
  description?: string
  closable?: boolean
  width?: number | string
}
Events (&quot;cancel&quot; | &quot;update:open&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>formatNumber</code> · Function</summary><pre><code>formatNumber(value, props)

Parameters
  value: unknown
  props: NumberPresentation

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/src/__tests__/number-format.spec.ts#L37">Test excerpt</a></strong><pre><code>formatNumber(0, { format: &#39;percent&#39;, locale: &#39;en-US&#39; })</code></pre></details><details class="api-symbol"><summary><code>FormCollapse</code> · Vue component</summary><pre><code>props {
  collapses?: {
      key: string;
      title?: string;
    }[]
  activeKeys?: string[]
  accordion?: boolean
  designerActions?: VNode
}
Events (&quot;change&quot; | &quot;update:activeKeys&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>FormItemBase</code> · Vue component</summary><p><a href="#usage-1">Use a control without a form engine</a></p><pre><code>props {
  label?: string | VNode
  labelFor?: string
  id?: string
  help?: string | string[]
  extra?: string | VNode
  tooltip?: string
  required?: boolean
  validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
}</code></pre></details><details class="api-symbol"><summary><code>FormLayout</code> · Vue component</summary><p><a href="#usage-1">Use a control without a form engine</a></p><pre><code>props {
  tag?: string
  layout?: &quot;vertical&quot; | &quot;horizontal&quot;
  labelAlign?: &quot;left&quot; | &quot;right&quot;
  labelWidth?: number | string
  size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
}</code></pre></details><details class="api-symbol"><summary><code>FormLayoutKey</code> · Export</summary><pre><code>FormLayoutKey: InjectionKey&lt;IFormLayoutContext&gt;</code></pre></details><details class="api-symbol"><summary><code>FormTab</code> · Vue component</summary><pre><code>props {
  tabs?: ITabItem[]
  activeKey?: string
}
Events (&quot;change&quot; | &quot;update:activeKey&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>HttpTransportKey</code> · Export</summary><p><a href="#usage-2">Inject the transport</a></p><pre><code>HttpTransportKey: InjectionKey&lt;HttpTransport&gt;</code></pre></details><details class="api-symbol"><summary><code>Input</code> · Vue component</summary><pre><code>props {
  value?: string | number
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>Menu</code> · Vue component</summary><pre><code>props {
  open?: boolean
  items?: IMenuItem[]
}
Events (&quot;select&quot; | &quot;update:open&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>MultiDatePicker</code> · Vue component</summary><pre><code>props {
  min?: string
  max?: string
  maxCount?: number
  placeholder?: string
  disabledDates?: string[]
  portalTarget?: any
  readPretty?: boolean
  value?: string[]
  onChange?: (value: string[]) =&gt; void
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>normalizeOptionLabel</code> · Function</summary><pre><code>normalizeOptionLabel(label)

Parameters
  label: string

Returns
string</code></pre></details><details class="api-symbol"><summary><code>numberFormatProps</code> · Export</summary><pre><code>numberFormatProps: {
  format: PropType&lt;NumberFormat&gt;;
  currency: StringConstructor;
  locale: StringConstructor;
  precision: NumberConstructor;
  useGrouping: {
    type: BooleanConstructor;
    default: any;
  };
}</code></pre></details><details class="api-symbol"><summary><code>numberFormatter</code> · Function</summary><pre><code>numberFormatter(props)

Parameters
  props: NumberPresentation

Returns
Intl.NumberFormat</code></pre></details><details class="api-symbol"><summary><code>NumberPicker</code> · Vue component</summary><pre><code>props {
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  format?: NumberFormat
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
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Password</code> · Vue component</summary><pre><code>props {
  value?: string | number
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>Popover</code> · Vue component</summary><pre><code>props {
  open?: boolean
  title?: string
}
Events &quot;update:open&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Radio</code> · Vue component</summary><pre><code>props {
  options?: IRadioOption[]
  value?: string | number
  onChange?: (value: string | number) =&gt; void
  disabled?: boolean
  optionType?: &quot;default&quot; | &quot;button&quot;
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Rate</code> · Vue component</summary><pre><code>props {
  value?: number
  onChange?: (value: number) =&gt; void
  count?: number
  allowHalf?: boolean
  allowClear?: boolean
  disabled?: boolean
  readOnly?: boolean
  tooltips?: string[]
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Select</code> · Vue component</summary><pre><code>props {
  options?: ISelectOption[]
  value?: string | number | (string | number)[]
  onChange?: (value: string | number | (string | number)[]) =&gt; void
  defaultValue?: string | number | (string | number)[]
  multiple?: boolean
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Slider</code> · Vue component</summary><pre><code>props {
  value?: (StringConstructor | NumberConstructor)[]
  defaultValue?: number | number[]
  onChange?: (value: number) =&gt; void
  min?: number
  max?: number
  step?: number
  showValue?: boolean
  disabled?: boolean
  readOnly?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Space</code> · Vue component</summary><pre><code>props {
  direction?: &quot;horizontal&quot; | &quot;vertical&quot;
  size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
  wrap?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>Switch</code> · Vue component</summary><pre><code>props {
  value?: boolean
  defaultChecked?: boolean
  onChange?: (value: boolean) =&gt; void
  disabled?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Table</code> · Vue component</summary><pre><code>props {
  resizable?: boolean
  groupLabel?: (row: Record&lt;string, any&gt;) =&gt; string
  columns?: ITableColumn[]
  dataSource?: Record&lt;string, any&gt;[]
  footerRows?: VNodeChild[][]
  rowKey?: string | ((r: Record&lt;string, any&gt;, index: number) =&gt; string)
}
Events (&quot;rowClick&quot; | &quot;resizeColumn&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>Tabs</code> · Vue component</summary><pre><code>props {
  tabs?: ITabItem[]
  modelValue?: string
  designerActions?: VNode
}
Events &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Textarea</code> · Vue component</summary><pre><code>props {
  autoSize?: boolean | {
      minRows?: number;
      maxRows?: number;
    }
  value?: string | number
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>TimePicker</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>TimeRangePicker</code> · Vue component</summary><pre><code>props {
  placeholder?: string[]
  value?: string[]
  onChange?: (value: string[]) =&gt; void
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Tooltip</code> · Vue component</summary><pre><code>props {
  content?: string
  delay?: number
}</code></pre></details><details class="api-symbol"><summary><code>Transfer</code> · Vue component</summary><pre><code>props {
  options?: ITransferOption[]
  value?: TValue[]
  onChange?: (value: TValue[]) =&gt; void
  titles?: string[]
  operations?: string[]
  showSearch?: boolean
  showSelectAll?: boolean
  oneWay?: boolean
  disabled?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Tree</code> · Vue component</summary><pre><code>props {
  items?: ITreeItem[]
  selectedKey?: string
  expandedKeys?: string[]
  defaultExpandedKeys?: string[]
  disabled?: boolean
}
Events (&quot;select&quot; | &quot;update:expandedKeys&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>TreeBranchLoaderKey</code> · Export</summary><pre><code>TreeBranchLoaderKey: InjectionKey&lt;TreeBranchLoader&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeSelect</code> · Vue component</summary><pre><code>props {
  options?: ITreeSelectOption[]
  value?: TValue | TValue[]
  onChange?: (value: TValue | TValue[]) =&gt; void
  independent?: boolean
  leavesOnly?: boolean
  virtual?: boolean
  lazy?: boolean
  loadBranch?: TreeBranchLoader
  showTags?: boolean
  allowCreate?: boolean
  maxCount?: number
  multiple?: boolean
  placeholder?: string
  allowClear?: boolean
  showSearch?: boolean
  treeDefaultExpandAll?: boolean
  disabled?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Upload</code> · Vue component</summary><pre><code>props {
  manual?: boolean
  onSelectFiles?: (files: File[]) =&gt; void
  showPicker?: boolean
  value?: IUploadFile[]
  onChange?: (files: IUploadFile[]) =&gt; void
  action?: string
  method?: string
  name?: string
  data?: Record&lt;string, any&gt;
  headers?: Record&lt;string, string&gt;
  withCredentials?: boolean
  accept?: string
  multiple?: boolean
  directory?: boolean
  maxCount?: number
  listType?: &quot;text&quot; | &quot;picture&quot; | &quot;picture-card&quot;
  reorderable?: boolean
  gallery?: boolean
  fileLabels?: Partial&lt;Record&lt;&quot;preview&quot; | &quot;close&quot; | &quot;earlier&quot; | &quot;later&quot; | &quot;remove&quot;, string&gt;&gt;
  showUploadList?: boolean
  textContent?: string
  disabled?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>UploadDragger</code> · Vue component</summary><pre><code>props {
  value?: IUploadFile[]
  onChange?: (files: IUploadFile[]) =&gt; void
  action?: string
  method?: string
  name?: string
  data?: Record&lt;string, any&gt;
  headers?: Record&lt;string, string&gt;
  withCredentials?: boolean
  accept?: string
  multiple?: boolean
  directory?: boolean
  maxCount?: number
  listType?: &quot;text&quot; | &quot;picture&quot; | &quot;picture-card&quot;
  reorderable?: boolean
  gallery?: boolean
  fileLabels?: Partial&lt;Record&lt;&quot;preview&quot; | &quot;close&quot; | &quot;earlier&quot; | &quot;later&quot; | &quot;remove&quot;, string&gt;&gt;
  showUploadList?: boolean
  textContent?: string
  disabled?: boolean
}
Events &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>useHttpTransport</code> · Function</summary><p><a href="#usage-2">Inject the transport</a></p><pre><code>useHttpTransport()

Parameters
  None

Returns
HttpTransport</code></pre></details><h2 id="formivue-design-vue-ui-styles-css" tabindex="-1"><code>@formivue-design/vue-ui/styles.css</code> <a class="header-anchor" href="#formivue-design-vue-ui-styles-css" aria-label="Permalink to &quot;\`@formivue-design/vue-ui/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/vue-ui/styles.css&quot;</code></p>`,58)])])}const g=o(s,[["render",r]]);export{m as __pageData,g as default};
