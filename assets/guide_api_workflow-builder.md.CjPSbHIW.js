import{_ as o,o as r,c as t,a2 as i}from"./chunks/framework.Bkl9zdtf.js";const f=JSON.parse('{"title":"@formivue-design/workflow-builder","description":"","frontmatter":{},"headers":[],"params":{"pkg":"workflow-builder"},"relativePath":"guide/api/workflow-builder.md","filePath":"guide/api/[pkg].md"}'),a={name:"guide/api/workflow-builder.md"};function s(l,e,n,d,u,c){return r(),t("div",null,[...e[0]||(e[0]=[i(`<h1 id="formivue-design-workflow-builder" tabindex="-1">@formivue-design/workflow-builder <a class="header-anchor" href="#formivue-design-workflow-builder" aria-label="Permalink to &quot;@formivue-design/workflow-builder&quot;">​</a></h1><p>Edit approval graphs and simulate decisions with <code>WorkflowSimulation</code>.</p><h2 id="usage-1" tabindex="-1">Choose the editing mode <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choose the editing mode {#usage-1}&quot;">​</a></h2><p><code>createWorkflowDocument</code> creates a sequential definition with an initial step and labels for the requested language. Use <code>WorkflowEditor</code> to name steps and set roles. For different destinations after approval and rejection, move to <code>WorkflowGraphEditor</code> and check transitions starting at submission.</p><p><code>validWorkflowDraft</code> checks the definition against available fields and resources. An automatic step references a rule or connector by ID. After copying a project, verify that each reference still resolves before accepting the edited document.</p><h2 id="usage-2" tabindex="-1">Simulate workflow outcomes <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Simulate workflow outcomes {#usage-2}&quot;">​</a></h2><p><code>WorkflowSimulation</code> lets you walk through decisions. Test submission, each authorized role, a return and the failure branch of an automatic step. Save the definition emitted by <code>update:modelValue</code>. In production, restore each request’s state from its own <code>@formivue/workflow</code> engine snapshot.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Start with a French draft and check it against the available fields before handing it to the approval engine. <code>createWorkflowDocument(locale)</code> returns a sequential definition with one step. <code>validWorkflowDraft</code> checks the definition against the field list and optional resources.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createWorkflowDocument,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validWorkflowDraft,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/workflow-builder&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createWorkflow } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/workflow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> draft</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createWorkflowDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validWorkflowDraft</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(draft, [])) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(draft))</span></span></code></pre></div><p><a href="./workflow.html"><code>@formivue/workflow</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-workflow-builder-1" tabindex="-1"><code>@formivue-design/workflow-builder</code> <a class="header-anchor" href="#formivue-design-workflow-builder-1" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createWorkflowBuilder</code> · Function</summary><pre><code>createWorkflowBuilder({ graph, simulation }?)

Parameters
  { graph, simulation }?: {
  graph?: typeof GraphEditor;
  simulation?: typeof Simulation;
}

Returns
DefineComponent&lt;ExtractPropTypes&lt;{
  modelValue: {
    type: PropType&lt;WorkflowDocument&gt;;
    required: true;
  };
  fields: {
    type: PropType&lt;readonly WorkflowField[]&gt;;
    default: () =&gt; any[];
  };
  locale: StringConstructor;
  resources: PropType&lt;WorkflowResources&gt;;
  initialValues: PropType&lt;Record&lt;string, unknown&gt;&gt;;
  execute: PropType&lt;WorkflowExecutor&gt;;
  simulationStore: PropType&lt;WorkflowSimulationStore&gt;;
}&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, &quot;update:modelValue&quot;[], &quot;update:modelValue&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
  modelValue: {
    type: PropType&lt;WorkflowDocument&gt;;
    required: true;
  };
  fields: {
    type: PropType&lt;readonly WorkflowField[]&gt;;
    default: () =&gt; any[];
  };
  locale: StringConstructor;
  resources: PropType&lt;WorkflowResources&gt;;
  initialValues: PropType&lt;Record&lt;string, unknown&gt;&gt;;
  execute: PropType&lt;WorkflowExecutor&gt;;
  simulationStore: PropType&lt;WorkflowSimulationStore&gt;;
}&gt;&gt; &amp; Readonly&lt;{
  &quot;onUpdate:modelValue&quot;?: (...args: any[]) =&gt; any;
}&gt;, {
  fields: readonly WorkflowField[];
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/workflow-builder/src/__tests__/entries.spec.ts#L31">Test excerpt</a></strong><pre><code>createWorkflowBuilder({ graph: WorkflowGraphEditor })</code></pre></details><details class="api-symbol"><summary><code>createWorkflowDocument</code> · Function</summary><p><a href="#usage-1">Choose the editing mode</a></p><pre><code>createWorkflowDocument(locale?)

Parameters
  locale?: string

Returns
SequentialWorkflow</code></pre><strong>Example call</strong><pre><code>const draft = createWorkflowDocument(&#39;fr&#39;)</code></pre></details><details class="api-symbol"><summary><code>validWorkflowDraft</code> · Function</summary><p><a href="#usage-1">Choose the editing mode</a></p><pre><code>validWorkflowDraft(doc, fields, resources?)

Parameters
  doc: WorkflowDocument
  fields: readonly WorkflowField[]
  resources?: WorkflowResources

Returns
boolean</code></pre><strong>Example call</strong><pre><code>validWorkflowDraft(draft, [])</code></pre></details><details class="api-symbol"><summary><code>WorkflowBuilder</code> · Vue component</summary><pre><code>props {
  modelValue: import(&quot;@formivue/workflow&quot;).WorkflowDocument
  fields?: readonly WorkflowField[]
  locale?: string
  resources?: WorkflowResources
  initialValues?: Record&lt;string, unknown&gt;
  execute?: import(&quot;@formivue/workflow&quot;).WorkflowExecutor
  simulationStore?: WorkflowSimulationStore
}
Events &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowEditor</code> · Vue component</summary><p><a href="#usage-1">Choose the editing mode</a></p><pre><code>props {
  modelValue: WorkflowDocument
  fields?: readonly WorkflowField[]
  locale?: string
  resources?: WorkflowResources
  initialValues?: Record&lt;string, unknown&gt;
  execute?: WorkflowExecutor
  simulationStore?: WorkflowSimulationStore
}
Events &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowGraphEditor</code> · Vue component</summary><p><a href="#usage-1">Choose the editing mode</a></p><pre><code>props {
  doc: WorkflowGraph
  resources?: WorkflowResources
  fields: readonly WorkflowField[]
  locale?: string
}
Events &quot;update&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowSimulation</code> · Vue component</summary><p><a href="#usage-2">Simulate workflow outcomes</a></p><pre><code>props {
  document: WorkflowDocument
  locale?: string
  restoreValues?: (values: Record&lt;string, unknown&gt;) =&gt; void
  initialValues?: Record&lt;string, unknown&gt;
  execute?: WorkflowExecutor
  readValues?: () =&gt; object | Promise&lt;object&gt;
  store?: WorkflowSimulationStore
}
Events (&quot;snapshot&quot; | &quot;publication&quot; | &quot;actions&quot;)[]</code></pre></details><h2 id="formivue-design-workflow-builder-styles-css" tabindex="-1"><code>@formivue-design/workflow-builder/styles.css</code> <a class="header-anchor" href="#formivue-design-workflow-builder-styles-css" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/workflow-builder/styles.css&quot;</code></p><h2 id="formivue-design-workflow-builder-editor" tabindex="-1"><code>@formivue-design/workflow-builder/editor</code> <a class="header-anchor" href="#formivue-design-workflow-builder-editor" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/editor\`&quot;">​</a></h2><p>Also exported above — <code>createWorkflowBuilder</code>, <code>createWorkflowDocument</code>, <code>validWorkflowDraft</code>, <code>WorkflowEditor</code></p><h2 id="formivue-design-workflow-builder-graph" tabindex="-1"><code>@formivue-design/workflow-builder/graph</code> <a class="header-anchor" href="#formivue-design-workflow-builder-graph" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/graph\`&quot;">​</a></h2><p>Also exported above — <code>WorkflowGraphEditor</code></p><h2 id="formivue-design-workflow-builder-simulation" tabindex="-1"><code>@formivue-design/workflow-builder/simulation</code> <a class="header-anchor" href="#formivue-design-workflow-builder-simulation" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/simulation\`&quot;">​</a></h2><p>Also exported above — <code>WorkflowSimulation</code></p>`,28)])])}const k=o(a,[["render",s]]);export{f as __pageData,k as default};
