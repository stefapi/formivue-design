import{_ as o,o as t,c as n,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/vue-settings-form","description":"","frontmatter":{},"headers":[],"params":{"pkg":"vue-settings-form"},"relativePath":"guide/api/vue-settings-form.md","filePath":"guide/api/[pkg].md"}'),s={name:"guide/api/vue-settings-form.md"};function r(i,e,l,d,u,c){return t(),n("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-vue-settings-form" tabindex="-1">@formivue-design/vue-settings-form <a class="header-anchor" href="#formivue-design-vue-settings-form" aria-label="Permalink to &quot;@formivue-design/vue-settings-form&quot;">​</a></h1><p>Render the selected node’s settings with <code>SettingsForm</code>.</p><h2 id="usage-1" tabindex="-1">How a setting reaches the canvas <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;How a setting reaches the canvas {#usage-1}&quot;">​</a></h2><p><code>SettingsForm</code> reads the selected node from the designer context. Its settings schema determines visible fields and <code>components</code> maps editor names to Vue components. To add a property, declare its node path, register the editor and verify that the change reaches <code>node.props</code>.</p><p><code>profile</code> filters displayed settings. If a registered editor is missing, compare profiles and then the section conditions for that node kind. Hiding a setting does not remove a previously stored value. Inspect the JSON when a style seems to persist.</p><h2 id="usage-2" tabindex="-1">Install an optional editor <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Install an optional editor {#usage-2}&quot;">​</a></h2><p><code>provideCodeEditor</code> installs an extension on one Vue app. <code>useCodeEditor</code> retrieves the extension for the current app and can return <code>null</code>. <code>getEditorLoader</code> exposes the shared loader. Provide an input mode without Monaco so the panel remains usable in lightweight configurations, and test both configurations.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Mount inside a designer workspace. The panel follows selection and resolves custom editors by name. <code>profile</code> controls visible settings. <code>components</code> maps schema keys to Vue components. The panel writes changes to the selected node.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { SettingsForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue-settings-form&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  DataSourceSetter,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ValidatorSetter,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-setters&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Panel</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SettingsForm, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    profile: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;developer&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    components: { DataSourceSetter, ValidatorSetter },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span></code></pre></div><p><a href="./formivue-setters.html"><code>@formivue-design/formivue-setters</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-vue-settings-form-1" tabindex="-1"><code>@formivue-design/vue-settings-form</code> <a class="header-anchor" href="#formivue-design-vue-settings-form-1" aria-label="Permalink to &quot;\`@formivue-design/vue-settings-form\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ActionCatalog</code> · Vue component</summary><pre><code>props {
  context: CatalogContext
  locale?: string
}
Events {
  choose: (kind: Kind) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>actionLabels</code> · Export</summary><pre><code>actionLabels: {
  readonly &#39;action.call&#39;: readonly [&quot;Run a global action&quot;, &quot;Exécuter une action globale&quot;, &quot;Ejecutar una acción global&quot;];
  readonly global: readonly [&quot;Global action&quot;, &quot;Action globale&quot;, &quot;Acción global&quot;];
  readonly &#39;ui.confirm&#39;: readonly [&quot;Ask for confirmation&quot;, &quot;Demander confirmation&quot;, &quot;Pedir confirmación&quot;];
  readonly &#39;ui.notify&#39;: readonly [&quot;Show a notification&quot;, &quot;Afficher une notification&quot;, &quot;Mostrar una notificación&quot;];
  readonly &#39;host.emit&#39;: readonly [&quot;Notify the app&quot;, &quot;Notifier l’application&quot;, &quot;Notificar a la aplicación&quot;];
  readonly &#39;host.call&#39;: readonly [&quot;Call the app&quot;, &quot;Appeler l’application&quot;, &quot;Llamar a la aplicación&quot;];
  readonly &#39;workflow.submit&#39;: readonly [&quot;Submit for approval&quot;, &quot;Soumettre pour validation&quot;, &quot;Enviar para aprobación&quot;];
  readonly &#39;workflow.resubmit&#39;: readonly [&quot;Resubmit after correction&quot;, &quot;Soumettre après correction&quot;, &quot;Volver a enviar tras corregir&quot;];
  readonly &#39;workflow.approve&#39;: readonly [&quot;Approve&quot;, &quot;Approuver&quot;, &quot;Aprobar&quot;];
  readonly &#39;workflow.return&#39;: readonly [&quot;Return for correction&quot;, &quot;Renvoyer pour correction&quot;, &quot;Devolver para corregir&quot;];
  readonly &#39;workflow.reject&#39;: readonly [&quot;Reject&quot;, &quot;Refuser&quot;, &quot;Rechazar&quot;];
  readonly &#39;workflow.refresh&#39;: readonly [&quot;Refresh status&quot;, &quot;Actualiser l’état&quot;, &quot;Actualizar estado&quot;];
  readonly &#39;flow.next&#39;: readonly [&quot;Next page&quot;, &quot;Page suivante&quot;, &quot;Página siguiente&quot;];
  readonly &#39;flow.previous&#39;: readonly [&quot;Previous page&quot;, &quot;Page précédente&quot;, &quot;Página anterior&quot;];
  readonly &#39;flow.goTo&#39;: readonly [&quot;Go to a page&quot;, &quot;Aller à une page&quot;, &quot;Ir a una página&quot;];
  readonly reaction: readonly [&quot;Run a reaction&quot;, &quot;Déclencher une réaction&quot;, &quot;Ejecutar una reacción&quot;];
  readonly evaluateRule: readonly [&quot;Evaluate a rule&quot;, &quot;Évaluer une règle&quot;, &quot;Evaluar una regla&quot;];
  readonly applyRule: readonly [&quot;Apply a rule&quot;, &quot;Appliquer une règle&quot;, &quot;Aplicar una regla&quot;];
  readonly connector: readonly [&quot;Run a connector&quot;, &quot;Appeler un connecteur&quot;, &quot;Ejecutar un conector&quot;];
  readonly patch: readonly [&quot;Update fields&quot;, &quot;Modifier plusieurs champs&quot;, &quot;Actualizar campos&quot;];
  readonly click: readonly [&quot;On click&quot;, &quot;Au clic&quot;, &quot;Al hacer clic&quot;];
  readonly sequence: readonly [&quot;Sequence&quot;, &quot;Séquence&quot;, &quot;Secuencia&quot;];
  readonly parallel: readonly [&quot;In parallel&quot;, &quot;En parallèle&quot;, &quot;En paralelo&quot;];
  readonly condition: readonly [&quot;Condition&quot;, &quot;Condition&quot;, &quot;Condición&quot;];
  readonly then: readonly [&quot;If true&quot;, &quot;Si vrai&quot;, &quot;Si se cumple&quot;];
  readonly else: readonly [&quot;Otherwise&quot;, &quot;Sinon&quot;, &quot;Si no&quot;];
  readonly try: readonly [&quot;Try&quot;, &quot;Essayer&quot;, &quot;Intentar&quot;];
  readonly steps: readonly [&quot;Run&quot;, &quot;Exécuter&quot;, &quot;Ejecutar&quot;];
  readonly catch: readonly [&quot;On error&quot;, &quot;En cas d’erreur&quot;, &quot;En caso de error&quot;];
  readonly finally: readonly [&quot;Always&quot;, &quot;Dans tous les cas&quot;, &quot;Siempre&quot;];
  readonly stop: readonly [&quot;Stop&quot;, &quot;Arrêter&quot;, &quot;Detener&quot;];
}</code></pre></details><details class="api-symbol"><summary><code>BackgroundImageInput</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>BackgroundSizeInput</code> · Export</summary><pre><code>BackgroundSizeInput: Component</code></pre></details><details class="api-symbol"><summary><code>BackgroundStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>BorderRadiusStyleSetter</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>BorderStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>BoxShadowStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
  value?: string;
  onChange?: (value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>BoxStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  labels?: VNode[];
  value?: string;
  onChange?: (value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>CollapseItem</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
  appearance?: Appearance;
  sectionId?: string;
  sectionTitle?: string | Record&lt;string, string&gt;;
  defaultExpand?: boolean;
}</code></pre></details><details class="api-symbol"><summary><code>ColorInput</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (color: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>ColorPickerPanel</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (color: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>CornerInput</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>createPolyInput</code> · Function</summary><pre><code>createPolyInput(polyTypes?, size?)

Parameters
  polyTypes?: PolyTypes
  size?: boolean

Returns
Component</code></pre></details><details class="api-symbol"><summary><code>DisplayStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
  value?: string;
  onChange?: (value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>DrawerSetter</code> · Vue component</summary><pre><code>props {
  text?: string | VNode;
  triggerProps?: Record&lt;string, any&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>findActionUsages</code> · Function</summary><pre><code>findActionUsages(tree)

Parameters
  tree: TreeNode

Returns
{
  nodeId: string;
  action: string;
  event: string;
  label: string;
}[]</code></pre></details><details class="api-symbol"><summary><code>FlexStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>FoldItem</code> · Export</summary><pre><code>FoldItem: typeof FoldItemInternal &amp; {
  Base: Component;
  Extra: Component;
}</code></pre></details><details class="api-symbol"><summary><code>FontStyleSetter</code> · Vue component</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>getEditorLoader</code> · Function</summary><p><a href="#usage-2">Install an optional editor</a></p><pre><code>getEditorLoader()

Parameters
  None

Returns
{
  init(): PromiseLike&lt;any&gt;;
  config(options: {
    paths: {
      vs: string;
    };
  }): void;
}</code></pre></details><details class="api-symbol"><summary><code>getEditorLoader.init</code> · Method</summary><p>Initialize the configured editor loader before creating an editor instance.</p><pre><code>getEditorLoader.init()

Parameters
  None

Returns
PromiseLike&lt;any&gt;</code></pre><strong>Example call</strong><pre><code>getEditorLoader.init()</code></pre></details><details class="api-symbol"><summary><code>getEditorLoader.config</code> · Method</summary><p>Set loader options before the first initialization so assets resolve correctly.</p><pre><code>getEditorLoader.config(options)

Parameters
  options: {
    paths: {
      vs: string;
    };
  }

Returns
void</code></pre><strong>Example call</strong><pre><code>getEditorLoader.config(loaderOptions)</code></pre></details><details class="api-symbol"><summary><code>getNpmCDNRegistry</code> · Function</summary><pre><code>getNpmCDNRegistry()

Parameters
  None

Returns
string</code></pre></details><details class="api-symbol"><summary><code>ImageInput</code> · Vue component</summary><pre><code>props {
  value?: string
  placeholder?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>InputItems</code> · Export</summary><pre><code>InputItems: typeof InputItemsBase &amp; {
  Item: typeof Item;
}</code></pre></details><details class="api-symbol"><summary><code>MonacoInput</code> · Export</summary><pre><code>MonacoInput: typeof Input &amp; {
  readonly loader: ReturnType&lt;typeof getEditorLoader&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>parseColor</code> · Function</summary><pre><code>parseColor(input?)

Parameters
  input?: string

Returns
IRGBA | null</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/editors.spec.ts#L248">Test excerpt</a></strong><pre><code>parseColor(&#39;#abc&#39;)</code></pre></details><details class="api-symbol"><summary><code>PositionInput</code> · Vue component</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>provideCodeEditor</code> · Function</summary><p><a href="#usage-2">Install an optional editor</a></p><pre><code>provideCodeEditor(app, extension)

Parameters
  app: App
  extension: CodeEditorExtension

Returns
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/code-editor.spec.ts#L26">Test excerpt</a></strong><pre><code>provideCodeEditor(app, {
        id: &#39;custom&#39;,
        settings: { MonacoInput: () =&gt; h(&#39;output&#39;, &#39;custom&#39;) },
      })</code></pre></details><details class="api-symbol"><summary><code>SchemaField</code> · Vue component</summary><pre><code>props: import(&quot;@formivue/vue&quot;).ISchemaFieldProps</code></pre></details><details class="api-symbol"><summary><code>setNpmCDNRegistry</code> · Function</summary><pre><code>setNpmCDNRegistry(registry, monacoPath?)

Parameters
  registry: string
  monacoPath?: string

Returns
void</code></pre></details><details class="api-symbol"><summary><code>SettingsForm</code> · Vue component</summary><p><a href="#usage-1">How a setting reaches the canvas</a></p><pre><code>props {
  actionHost?: readonly import(&#39;@formivue/actions&#39;).HostActionChoice[];
  actionWorkflow?: readonly ApprovalChoice[] | null;
  actionRules?: readonly RuleChoice[];
  actionConnectors?: readonly ConnectorChoice[];
  actionSources?: readonly (Omit&lt;import(&#39;@formivue/shared/expressions&#39;).Reference, &#39;kind&#39;&gt; &amp; {
    label?: string;
    type?: string;
  })[];
  translationFocus?: {
    componentId: string;
    setting: string;
    itemPath?: string;
    takeFocus: () =&gt; string | undefined;
  };
  languageEditing?: {
    blocker?: {
      message: string;
      resolve: () =&gt; void;
    };
    formatError?: (error: unknown) =&gt; string;
  };
  commitTranslation?: (node: import(&#39;@formivue-design/core&#39;).TreeNode, patch: Record&lt;string, unknown&gt;) =&gt; void;
  translationModel?: (componentId: string) =&gt; TranslationModel | undefined;
  contracts?: DocumentContractRegistry;
  profile?: SettingsProfile;
  sections?: readonly SettingsSection[];
  className?: string;
  style?: CSSProperties;
  uploadAction?: string;
  components?: Record&lt;string, Component&gt;;
  effects?: (form: Form) =&gt; void;
  scope?: any;
}</code></pre></details><details class="api-symbol"><summary><code>SizeInput</code> · Export</summary><pre><code>SizeInput: Component</code></pre></details><details class="api-symbol"><summary><code>stepTools</code> · Function</summary><pre><code>stepTools(index, count, language, run, locked?)

Parameters
  index: number
  count: number
  language: number
  run: (edit: StepEdit) =&gt; void
  locked?: boolean

Returns
VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>toRgbaString</code> · Function</summary><pre><code>toRgbaString({ r, g, b, a })

Parameters
  { r, g, b, a }: IRGBA

Returns
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/editors.spec.ts#L258">Test excerpt</a></strong><pre><code>toRgbaString({ r: 1, g: 2, b: 3, a: 0.333 })</code></pre></details><details class="api-symbol"><summary><code>translationReactionWrites</code> · Function</summary><pre><code>translationReactionWrites(node)

Parameters
  node: TreeNode

Returns
Set&lt;string&gt;</code></pre></details><details class="api-symbol"><summary><code>useCodeEditor</code> · Function</summary><p><a href="#usage-2">Install an optional editor</a></p><pre><code>useCodeEditor()

Parameters
  None

Returns
CodeEditorExtension</code></pre><strong>Example call</strong><pre><code>useCodeEditor()</code></pre></details><details class="api-symbol"><summary><code>ValueInput</code> · Export</summary><pre><code>ValueInput: Component</code></pre></details>`,52)])])}const g=o(s,[["render",r]]);export{m as __pageData,g as default};
