import{_ as e,o as t,c as o,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const y=JSON.parse('{"title":"@formivue-design/shadcn-advanced-designer","description":"","frontmatter":{},"headers":[],"params":{"pkg":"shadcn-advanced-designer"},"relativePath":"guide/api/shadcn-advanced-designer.md","filePath":"guide/api/[pkg].md"}'),r={name:"guide/api/shadcn-advanced-designer.md"};function i(s,n,u,m,c,d){return t(),o("div",null,[...n[0]||(n[0]=[a(`<h1 id="formivue-design-shadcn-advanced-designer" tabindex="-1">@formivue-design/shadcn-advanced-designer <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer" aria-label="Permalink to &quot;@formivue-design/shadcn-advanced-designer&quot;">​</a></h1><p>Add advanced controls to the palette.</p><h2 id="usage-1" tabindex="-1">Assemble a consistent palette <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Assemble a consistent palette {#usage-1}&quot;">​</a></h2><p><code>createAdvancedExtension</code> combines the requested families. Each component key needs a rendering counterpart and data contract. The factory checks these matches and duplicate names. For a tag input, start with the <code>inputs</code> family and add only other families required by the form.</p><p><code>AdvancedDesignerComponents</code> exposes canvas components. <code>AdvancedSources</code> organizes insertable items. If an imported file opens a control absent from the palette, check its source group. If dropping it produces a blank space, check the design registry.</p><h2 id="usage-2" tabindex="-1">Test a settings change <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Test a settings change {#usage-2}&quot;">​</a></h2><p>For a switch from single to multiple selection, compare the canvas setting, default value and data shape in each variant. An existing value may need migration to an array. Recompile with the family contracts before testing the published component.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Load only the advanced input family. Keep the paired renderer and designer components together. The inputs subpath supplies a ready-made <code>advancedExtension</code>. The returned registry exposes the controls for both canvas and preview.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { advancedExtension } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/shadcn-advanced-designer/inputs&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createExtensionRegistry } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> registry</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createExtensionRegistry</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">([advancedExtension])</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(registry.components, registry.materials)</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-shadcn-advanced-designer-1" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-1" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ActionBar</code> · Export</summary><pre><code>ActionBar: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Address</code> · Export</summary><pre><code>Address: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>AdvancedBaseDesignerComponents</code> · Export</summary><pre><code>AdvancedBaseDesignerComponents: {
  TreeTransfer: DnFC&lt;P&gt;;
  TableTransfer: DnFC&lt;P&gt;;
  Descriptions: DnFC&lt;P&gt;;
  Timeline: DnFC&lt;P&gt;;
  Result: DnFC&lt;P&gt;;
  RangeSlider: DnFC&lt;P&gt;;
  MultiDatePicker: DnFC&lt;P&gt;;
  ColorPicker: DnFC&lt;P&gt;;
  AutoComplete: DnFC&lt;P&gt;;
  Mentions: DnFC&lt;P&gt;;
  Statistic: DnFC&lt;P&gt;;
  Progress: DnFC&lt;P&gt;;
  QRCode: DnFC&lt;P&gt;;
  Calendar: DnFC&lt;P&gt;;
  Tour: DnFC&lt;P&gt;;
  Matrix: DnFC&lt;P&gt;;
  MatrixTable: DnFC&lt;P&gt;;
  Signature: DnFC&lt;P&gt;;
  MediaUpload: DnFC&lt;P&gt;;
  Address: DnFC&lt;P&gt;;
  ButtonGroup: DnFC&lt;P&gt;;
  DropdownButton: DnFC&lt;P&gt;;
  ActionBar: DnFC&lt;P&gt;;
  Combobox: DnFC&lt;P&gt;;
  TagsInput: DnFC&lt;P&gt;;
  InputOTP: DnFC&lt;P&gt;;
  ToggleGroup: DnFC&lt;P&gt;;
  Badge: DnFC&lt;P&gt;;
  Avatar: DnFC&lt;P&gt;;
  HoverCard: DnFC&lt;P&gt;;
  DataTable: DnFC&lt;P&gt;;
  Carousel: DnFC&lt;P&gt;;
  CarouselSlide: DnFC&lt;P&gt;;
  Resizable: DnFC&lt;P&gt;;
  ResizablePanel: DnFC&lt;P&gt;;
  ScrollArea: DnFC&lt;P&gt;;
  Sheet: DnFC&lt;P&gt;;
  Drawer: DnFC&lt;P&gt;;
  Questionnaire: DnFC&lt;P&gt;;
  QuestionnaireStep: DnFC&lt;P&gt;;
  Stepper: DnFC&lt;P&gt;;
  StepperStep: DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: typeof index_d_exports</code></pre></details><details class="api-symbol"><summary><code>AdvancedSources</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedSources: {
  selection: DnFC&lt;P&gt;[];
  inputs: DnFC&lt;P&gt;[];
  displays: DnFC&lt;P&gt;[];
  indicators: DnFC&lt;P&gt;[];
  journeys: DnFC&lt;P&gt;[];
  actions: DnFC&lt;P&gt;[];
  layouts: DnFC&lt;P&gt;[];
}</code></pre></details><details class="api-symbol"><summary><code>AutoComplete</code> · Export</summary><pre><code>AutoComplete: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Avatar</code> · Export</summary><pre><code>Avatar: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Badge</code> · Export</summary><pre><code>Badge: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>ButtonGroup</code> · Export</summary><pre><code>ButtonGroup: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Calendar</code> · Export</summary><pre><code>Calendar: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Carousel</code> · Export</summary><pre><code>Carousel: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>CarouselSlide</code> · Export</summary><pre><code>CarouselSlide: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>ColorPicker</code> · Export</summary><pre><code>ColorPicker: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Combobox</code> · Export</summary><pre><code>Combobox: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>createAdvancedExtension</code> · Function</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>createAdvancedExtension(...families)

Parameters
  ...families: AdvancedFamily[]

Returns
{
  id: string;
  components: Record&lt;string, DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>createAdvancedSources</code> · Function</summary><pre><code>createAdvancedSources(extraInputs?)

Parameters
  extraInputs?: readonly DnFC[]

Returns
{
  selection: DnFC&lt;P&gt;[];
  inputs: DnFC&lt;P&gt;[];
  displays: DnFC&lt;P&gt;[];
  indicators: DnFC&lt;P&gt;[];
  journeys: DnFC&lt;P&gt;[];
  actions: DnFC&lt;P&gt;[];
  layouts: DnFC&lt;P&gt;[];
}</code></pre></details><details class="api-symbol"><summary><code>DataTable</code> · Export</summary><pre><code>DataTable: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Descriptions</code> · Export</summary><pre><code>Descriptions: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Drawer</code> · Export</summary><pre><code>Drawer: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>DropdownButton</code> · Export</summary><pre><code>DropdownButton: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>HoverCard</code> · Export</summary><pre><code>HoverCard: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>InputOTP</code> · Export</summary><pre><code>InputOTP: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Matrix</code> · Export</summary><pre><code>Matrix: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>MatrixTable</code> · Export</summary><pre><code>MatrixTable: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>MediaUpload</code> · Export</summary><pre><code>MediaUpload: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Mentions</code> · Export</summary><pre><code>Mentions: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>MultiDatePicker</code> · Export</summary><pre><code>MultiDatePicker: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Progress</code> · Export</summary><pre><code>Progress: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>QRCode</code> · Export</summary><pre><code>QRCode: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Questionnaire</code> · Export</summary><pre><code>Questionnaire: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>QuestionnaireStep</code> · Export</summary><pre><code>QuestionnaireStep: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>RangeSlider</code> · Export</summary><pre><code>RangeSlider: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Resizable</code> · Export</summary><pre><code>Resizable: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>ResizablePanel</code> · Export</summary><pre><code>ResizablePanel: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Result</code> · Export</summary><pre><code>Result: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>RichText</code> · Export</summary><pre><code>RichText: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>ScrollArea</code> · Export</summary><pre><code>ScrollArea: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Sheet</code> · Export</summary><pre><code>Sheet: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Signature</code> · Export</summary><pre><code>Signature: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Statistic</code> · Export</summary><pre><code>Statistic: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Stepper</code> · Export</summary><pre><code>Stepper: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>StepperStep</code> · Export</summary><pre><code>StepperStep: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>TableTransfer</code> · Export</summary><pre><code>TableTransfer: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>TagsInput</code> · Export</summary><pre><code>TagsInput: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Timeline</code> · Export</summary><pre><code>Timeline: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>ToggleGroup</code> · Export</summary><pre><code>ToggleGroup: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Tour</code> · Export</summary><pre><code>Tour: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeTransfer</code> · Export</summary><pre><code>TreeTransfer: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-selection" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/selection</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-selection" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/selection\`&quot;">​</a></h2><p>Also exported above — <code>ColorPicker</code>, <code>Combobox</code>, <code>createAdvancedExtension</code>, <code>MultiDatePicker</code>, <code>TableTransfer</code>, <code>ToggleGroup</code>, <code>TreeTransfer</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  Combobox: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  ToggleGroup: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  TreeTransfer: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  TableTransfer: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  MultiDatePicker: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  ColorPicker: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  Combobox: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  ToggleGroup: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  TreeTransfer: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  TableTransfer: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  MultiDatePicker: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  ColorPicker: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  Combobox: {
    type: &quot;object&quot;;
    properties: {
      placeholder: PropertySchema;
      emptyText: PropertySchema;
    };
  };
  ToggleGroup: {
    type: &quot;object&quot;;
    properties: {
      variant: PropertySchema;
      multiple: PropertySchema;
    };
  };
  TreeTransfer: {
    type: &quot;object&quot;;
    properties: {
      sourceTitle: PropertySchema;
      targetTitle: PropertySchema;
      searchable: PropertySchema;
      searchLabel: PropertySchema;
      emptyText: PropertySchema;
      addText: PropertySchema;
      removeText: PropertySchema;
    };
  };
  TableTransfer: {
    type: &quot;object&quot;;
    properties: {
      columns: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      pageSize: PropertySchema;
      sourceTitle: PropertySchema;
      targetTitle: PropertySchema;
      searchable: PropertySchema;
      searchLabel: PropertySchema;
      emptyText: PropertySchema;
      addText: PropertySchema;
      removeText: PropertySchema;
    };
  };
  MultiDatePicker: {
    type: &quot;object&quot;;
    properties: {
      placeholder: PropertySchema;
      min: PropertySchema;
      max: PropertySchema;
      maxCount: PropertySchema;
      disabledDates: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      locale: PropertySchema;
    };
  };
  ColorPicker: {
    type: &quot;object&quot;;
    properties: {
      alpha: PropertySchema;
      presets: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      allowClear: PropertySchema;
      opacityLabel: PropertySchema;
      clearLabel: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-inputs" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/inputs</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-inputs" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/inputs\`&quot;">​</a></h2><p>Also exported above — <code>AutoComplete</code>, <code>createAdvancedExtension</code>, <code>InputOTP</code>, <code>Mentions</code>, <code>RangeSlider</code>, <code>TagsInput</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  TagsInput: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  InputOTP: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  AutoComplete: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Mentions: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  RangeSlider: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  TagsInput: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  InputOTP: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  AutoComplete: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Mentions: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  RangeSlider: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  TagsInput: {
    type: &quot;object&quot;;
    properties: {
      placeholder: PropertySchema;
      max: PropertySchema;
      delimiter: PropertySchema;
    };
  };
  InputOTP: {
    type: &quot;object&quot;;
    properties: {
      length: PropertySchema;
      mask: PropertySchema;
    };
  };
  AutoComplete: {
    type: &quot;object&quot;;
    properties: {
      placeholder: PropertySchema;
      minChars: PropertySchema;
      maxResults: PropertySchema;
      emptyText: PropertySchema;
      remote: PropertySchema;
      connector: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      debounce: PropertySchema;
      loadingText: PropertySchema;
      retryText: PropertySchema;
    };
  };
  Mentions: {
    type: &quot;object&quot;;
    properties: {
      prefixes: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      rows: PropertySchema;
      placeholder: PropertySchema;
      minChars: PropertySchema;
      maxResults: PropertySchema;
      emptyText: PropertySchema;
      remote: PropertySchema;
      connector: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      debounce: PropertySchema;
      loadingText: PropertySchema;
      retryText: PropertySchema;
    };
  };
  RangeSlider: {
    type: &quot;object&quot;;
    properties: {
      min: PropertySchema;
      max: PropertySchema;
      step: PropertySchema;
      handles: PropertySchema;
      minDistance: PropertySchema;
      marks: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      vertical: PropertySchema;
      showValue: PropertySchema;
      showTooltip: PropertySchema;
      unit: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-display" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/display</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-display" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/display\`&quot;">​</a></h2><p>Also exported above — <code>Avatar</code>, <code>Badge</code>, <code>createAdvancedExtension</code>, <code>Descriptions</code>, <code>HoverCard</code>, <code>Progress</code>, <code>QRCode</code>, <code>Result</code>, <code>Statistic</code>, <code>Timeline</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  Avatar: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Badge: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  HoverCard: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Descriptions: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Timeline: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Result: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Statistic: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Progress: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  QRCode: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  Avatar: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Badge: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  HoverCard: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Descriptions: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Timeline: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Result: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Statistic: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Progress: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  QRCode: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  Avatar: {
    type: &quot;object&quot;;
    properties: {
      src: PropertySchema;
      alt: PropertySchema;
      fallback: PropertySchema;
      size: PropertySchema;
    };
  };
  Badge: {
    type: &quot;object&quot;;
    properties: {
      text: PropertySchema;
      variant: PropertySchema;
    };
  };
  HoverCard: {
    type: &quot;object&quot;;
    properties: {
      triggerText: PropertySchema;
      title: PropertySchema;
      message: PropertySchema;
      href: PropertySchema;
    };
  };
  Descriptions: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      fields: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      staticItems: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      columns: PropertySchema;
      bordered: PropertySchema;
      emptyText: PropertySchema;
    };
  };
  Timeline: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      workflow: PropertySchema;
      reverse: PropertySchema;
      events: {
        &#39;x-reactions&#39;: {
          fulfill: {
            state: {
              display: string;
            };
          };
        };
        version?: string | (string &amp; {});
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean | (string &amp; {});
        writeOnly?: boolean | (string &amp; {});
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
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
        properties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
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
      emptyText: PropertySchema;
    };
  };
  Result: {
    type: &quot;object&quot;;
    properties: {
      workflow: PropertySchema;
      status: PropertySchema;
      title: PropertySchema;
      description: PropertySchema;
    };
  };
  Statistic: {
    type: &quot;object&quot;;
    properties: {
      amount: PropertySchema;
      format: PropertySchema;
      currency: PropertySchema;
      locale: PropertySchema;
      precision: PropertySchema;
      useGrouping: PropertySchema;
      prefix: PropertySchema;
      suffix: PropertySchema;
      title: PropertySchema;
      sourcePath: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      emptyText: PropertySchema;
    };
  };
  Progress: {
    type: &quot;object&quot;;
    properties: {
      current: PropertySchema;
      goalPath: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      goal: PropertySchema;
      circular: PropertySchema;
      showPercent: PropertySchema;
      showValues: PropertySchema;
      locale: PropertySchema;
      title: PropertySchema;
      sourcePath: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      emptyText: PropertySchema;
    };
  };
  QRCode: {
    type: &quot;object&quot;;
    properties: {
      content: PropertySchema;
      size: PropertySchema;
      level: PropertySchema;
      showText: PropertySchema;
      errorText: PropertySchema;
      title: PropertySchema;
      sourcePath: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      emptyText: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-data" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/data</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-data" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/data\`&quot;">​</a></h2><p>Also exported above — <code>createAdvancedExtension</code>, <code>DataTable</code>, <code>Matrix</code>, <code>MatrixTable</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  DataTable: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Matrix: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  MatrixTable: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  DataTable: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Matrix: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  MatrixTable: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  DataTable: {
    type: &quot;object&quot;;
    properties: {
      columns: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      rows: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      rowKey: PropertySchema;
      pageSize: PropertySchema;
      searchable: PropertySchema;
      multiSort: PropertySchema;
      detailsText: PropertySchema;
      label: PropertySchema;
      previousText: PropertySchema;
      nextText: PropertySchema;
      searchLabel: PropertySchema;
      emptyText: PropertySchema;
    };
  };
  Matrix: {
    type: &quot;object&quot;;
    properties: {
      columns: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      multiple: PropertySchema;
      rows: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      errorText: PropertySchema;
      configText: PropertySchema;
    };
  };
  MatrixTable: {
    type: &quot;object&quot;;
    properties: {
      columns: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      allowPaste: PropertySchema;
      allowImport: PropertySchema;
      importText: PropertySchema;
      rows: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      errorText: PropertySchema;
      configText: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-actions" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/actions</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-actions" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/actions\`&quot;">​</a></h2><p>Also exported above — <code>ActionBar</code>, <code>ButtonGroup</code>, <code>createAdvancedExtension</code>, <code>DropdownButton</code></p><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-navigation" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/navigation</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-navigation" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/navigation\`&quot;">​</a></h2><p>Also exported above — <code>Calendar</code>, <code>Carousel</code>, <code>CarouselSlide</code>, <code>createAdvancedExtension</code>, <code>Drawer</code>, <code>Resizable</code>, <code>ResizablePanel</code>, <code>ScrollArea</code>, <code>Sheet</code>, <code>Tour</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  Carousel: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Resizable: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  ScrollArea: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Sheet: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Drawer: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Calendar: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Tour: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  CarouselSlide: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  ResizablePanel: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  Carousel: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Resizable: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  ScrollArea: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Sheet: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Drawer: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Calendar: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Tour: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  CarouselSlide: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  ResizablePanel: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  Carousel: {
    type: &quot;object&quot;;
    properties: {
      label: PropertySchema;
      previousText: PropertySchema;
      nextText: PropertySchema;
      loop: PropertySchema;
    };
  };
  Resizable: {
    type: &quot;object&quot;;
    properties: {
      direction: PropertySchema;
      height: PropertySchema;
      handleLabel: PropertySchema;
    };
  };
  ScrollArea: {
    type: &quot;object&quot;;
    properties: {
      height: PropertySchema;
      label: PropertySchema;
    };
  };
  Sheet: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      description: PropertySchema;
      triggerText: PropertySchema;
      closeText: PropertySchema;
      defaultOpen: PropertySchema;
      side: PropertySchema;
    };
  };
  Drawer: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      description: PropertySchema;
      triggerText: PropertySchema;
      closeText: PropertySchema;
      defaultOpen: PropertySchema;
    };
  };
  Calendar: {
    type: &quot;object&quot;;
    properties: {
      todayText: PropertySchema;
      availableText: PropertySchema;
      busyText: PropertySchema;
      emptyText: PropertySchema;
      previousText: PropertySchema;
      nextText: PropertySchema;
      events: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      initialDate: PropertySchema;
      locale: PropertySchema;
      sundayFirst: PropertySchema;
    };
  };
  Tour: {
    type: &quot;object&quot;;
    properties: {
      finishText: PropertySchema;
      closeText: PropertySchema;
      previousText: PropertySchema;
      nextText: PropertySchema;
      steps: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      startText: PropertySchema;
    };
  };
  CarouselSlide: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
    };
  };
  ResizablePanel: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      defaultSize: PropertySchema;
      minSize: PropertySchema;
      maxSize: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-flow" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/flow</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-flow" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/flow\`&quot;">​</a></h2><p>Also exported above — <code>createAdvancedExtension</code>, <code>Questionnaire</code>, <code>QuestionnaireStep</code>, <code>Stepper</code>, <code>StepperStep</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  Questionnaire: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  Stepper: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  QuestionnaireStep: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
  StepperStep: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  Questionnaire: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  Stepper: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  QuestionnaireStep: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
  StepperStep: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  Questionnaire: {
    type: &quot;object&quot;;
    properties: {
      label: PropertySchema;
      previousText: PropertySchema;
      nextText: PropertySchema;
      initialStep: PropertySchema;
      finishText: PropertySchema;
      completedText: PropertySchema;
      validationText: PropertySchema;
      onSubmit: PropertySchema;
    };
  };
  Stepper: {
    type: &quot;object&quot;;
    properties: {
      vertical: PropertySchema;
      showProgress: PropertySchema;
      label: PropertySchema;
      previousText: PropertySchema;
      nextText: PropertySchema;
      initialStep: PropertySchema;
      finishText: PropertySchema;
      completedText: PropertySchema;
      validationText: PropertySchema;
      onSubmit: PropertySchema;
    };
  };
  QuestionnaireStep: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      description: PropertySchema;
      next: PropertySchema;
      branches: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      fields: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
  StepperStep: {
    type: &quot;object&quot;;
    properties: {
      title: PropertySchema;
      description: PropertySchema;
      next: PropertySchema;
      branches: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      fields: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-signature" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/signature</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-signature" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/signature\`&quot;">​</a></h2><p>Also exported above — <code>createAdvancedExtension</code>, <code>Signature</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  Signature: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  Signature: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  Signature: {
    type: &quot;object&quot;;
    properties: {
      allowType: PropertySchema;
      allowImport: PropertySchema;
      allowExport: PropertySchema;
      lockOnConfirm: PropertySchema;
      inkColor: PropertySchema;
      strokeWidth: PropertySchema;
      locale: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-media" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/media</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-media" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/media\`&quot;">​</a></h2><p>Also exported above — <code>createAdvancedExtension</code>, <code>MediaUpload</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  MediaUpload: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  MediaUpload: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  MediaUpload: {
    type: &quot;object&quot;;
    properties: {
      accept: PropertySchema;
      multiple: PropertySchema;
      maxCount: PropertySchema;
      maxSize: PropertySchema;
      gallery: PropertySchema;
      reorderable: PropertySchema;
      crop: PropertySchema;
      aspectRatio: PropertySchema;
      action: PropertySchema;
      method: PropertySchema;
      name: PropertySchema;
      withCredentials: PropertySchema;
      locale: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-location" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/location</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-location" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/location\`&quot;">​</a></h2><p>Also exported above — <code>Address</code>, <code>createAdvancedExtension</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  Address: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  Address: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  Address: {
    type: &quot;object&quot;;
    properties: {
      placeholder: PropertySchema;
      autocomplete: PropertySchema;
      provider: PropertySchema;
      minChars: PropertySchema;
      debounce: PropertySchema;
      maxResults: PropertySchema;
      showLine2: PropertySchema;
      showRegion: PropertySchema;
      showCoordinates: PropertySchema;
      allowGeolocation: PropertySchema;
      locale: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-rich-text" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/rich-text</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-rich-text" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/rich-text\`&quot;">​</a></h2><p>Also exported above — <code>createAdvancedExtension</code>, <code>RichText</code></p><details class="api-symbol"><summary><code>AdvancedDesignerComponents</code> · Export</summary><p><a href="#usage-1">Assemble a consistent palette</a></p><pre><code>AdvancedDesignerComponents: {
  RichText: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>advancedExtension</code> · Export</summary><pre><code>advancedExtension: {
  id: string;
  components: Record&lt;string, import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;&gt;;
  materials: Record&lt;string, Component&gt;;
  documentContracts: {
    name: string;
    components: {
      [k: string]: DocumentComponentContract | ((props: import(&quot;@formivue/json-schema&quot;).JsonObject) =&gt; DocumentComponentContract);
    };
  }[];
  palette: {
    title: string;
    sources: import(&quot;@formivue-design/vue&quot;).DnFC&lt;P&gt;[];
    className: string;
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>advancedFamily</code> · Export</summary><pre><code>advancedFamily: AdvancedFamily</code></pre></details><details class="api-symbol"><summary><code>AdvancedLocales</code> · Export</summary><pre><code>AdvancedLocales: {
  RichText: {
    [k: string]: {
      title: string;
      settings: {
        &#39;x-component-props&#39;: {
          [k: string]: string | {
            title: string;
            dataSource: string[];
          };
        };
      };
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedSchemas</code> · Export</summary><pre><code>AdvancedSchemas: {
  RichText: {
    type: &quot;object&quot;;
    properties: {
      placeholder: PropertySchema;
      toolbar: PropertySchema;
      toolbarItems: {
        type: &quot;array&quot;;
        &#39;x-decorator&#39;: string;
        &#39;x-component&#39;: string;
        &#39;x-component-props&#39;: {
          class: string;
        };
        enum: {
          value: &quot;clear&quot; | &quot;bold&quot; | &quot;italic&quot; | &quot;underline&quot; | &quot;strike&quot; | &quot;h2&quot; | &quot;h3&quot; | &quot;bulletList&quot; | &quot;orderedList&quot; | &quot;blockquote&quot; | &quot;link&quot; | &quot;unlink&quot; | &quot;undo&quot; | &quot;redo&quot;;
          label: &quot;clear&quot; | &quot;bold&quot; | &quot;italic&quot; | &quot;underline&quot; | &quot;strike&quot; | &quot;h2&quot; | &quot;h3&quot; | &quot;bulletList&quot; | &quot;orderedList&quot; | &quot;blockquote&quot; | &quot;link&quot; | &quot;unlink&quot; | &quot;undo&quot; | &quot;redo&quot;;
        }[];
        default: (&quot;clear&quot; | &quot;bold&quot; | &quot;italic&quot; | &quot;underline&quot; | &quot;strike&quot; | &quot;h2&quot; | &quot;h3&quot; | &quot;bulletList&quot; | &quot;orderedList&quot; | &quot;blockquote&quot; | &quot;link&quot; | &quot;unlink&quot; | &quot;undo&quot; | &quot;redo&quot;)[];
        &#39;x-reactions&#39;: {
          fulfill: {
            state: {
              display: &quot;{{ $values[\\&quot;x-component-props\\&quot;]?.toolbar === false ? \\&quot;hidden\\&quot; : \\&quot;visible\\&quot; }}&quot;;
            };
          };
        };
      };
      minHeight: PropertySchema;
      maxLength: PropertySchema;
      showCount: PropertySchema;
      locale: PropertySchema;
    };
  };
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-designer-shared" tabindex="-1"><code>@formivue-design/shadcn-advanced-designer/shared</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-designer-shared" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-designer/shared\`&quot;">​</a></h2><p>Also exported above — <code>createAdvancedExtension</code></p>`,137)])])}const l=e(r,[["render",i]]);export{y as __pageData,l as default};
