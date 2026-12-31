import{_ as o,o as t,c as n,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/vue-settings-form","description":"","frontmatter":{},"headers":[],"params":{"pkg":"vue-settings-form"},"relativePath":"fr/guide/api/vue-settings-form.md","filePath":"fr/guide/api/[pkg].md"}'),s={name:"fr/guide/api/vue-settings-form.md"};function r(i,e,l,d,u,p){return t(),n("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-vue-settings-form" tabindex="-1">@formivue-design/vue-settings-form <a class="header-anchor" href="#formivue-design-vue-settings-form" aria-label="Permalink to &quot;@formivue-design/vue-settings-form&quot;">​</a></h1><p>Afficher les réglages du nœud sélectionné avec <code>SettingsForm</code>.</p><h2 id="usage-1" tabindex="-1">Comment un réglage atteint le canevas <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Comment un réglage atteint le canevas {#usage-1}&quot;">​</a></h2><p><code>SettingsForm</code> lit le nœud sélectionné dans le contexte du designer. Le schéma de propriétés détermine les champs visibles, et <code>components</code> associe le nom d’un éditeur à son composant Vue. Pour ajouter une propriété, déclarez son chemin sur le nœud, enregistrez l’éditeur et vérifiez que la modification atteint <code>node.props</code>.</p><p><code>profile</code> filtre les réglages présentés. Si un éditeur existe dans le registre mais n’apparaît pas, comparez les profils puis les conditions des sections pour ce type de nœud. Le fait de masquer un réglage ne supprime pas sa valeur déjà enregistrée. Vérifiez le JSON lorsqu’un style semble persister.</p><h2 id="usage-2" tabindex="-1">Installer un éditeur facultatif <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Installer un éditeur facultatif {#usage-2}&quot;">​</a></h2><p><code>provideCodeEditor</code> installe une extension sur une application Vue. <code>useCodeEditor</code> retrouve celle de l’application courante et peut renvoyer <code>null</code>. <code>getEditorLoader</code> donne accès au chargeur partagé. Pour rendre le panneau utilisable dans une configuration légère, prévoyez un mode de saisie sans Monaco et testez les deux configurations.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Montez le panneau dans un espace du designer. Il suit la sélection et résout les éditeurs personnalisés par nom. <code>profile</code> contrôle les réglages visibles. <code>components</code> associe des clés du schéma aux composants Vue. Le panneau écrit les changements dans le nœud sélectionné.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { SettingsForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue-settings-form&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  DataSourceSetter,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ValidatorSetter,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-setters&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Panel</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SettingsForm, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    profile: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;developer&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    components: { DataSourceSetter, ValidatorSetter },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span></code></pre></div><p><a href="./formivue-setters.html"><code>@formivue-design/formivue-setters</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-vue-settings-form-1" tabindex="-1"><code>@formivue-design/vue-settings-form</code> <a class="header-anchor" href="#formivue-design-vue-settings-form-1" aria-label="Permalink to &quot;\`@formivue-design/vue-settings-form\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ActionCatalog</code> · Composant Vue</summary><pre><code>props {
  context: CatalogContext
  locale?: string
}
Événements {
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
}</code></pre></details><details class="api-symbol"><summary><code>BackgroundImageInput</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>BackgroundSizeInput</code> · Export</summary><pre><code>BackgroundSizeInput: Component</code></pre></details><details class="api-symbol"><summary><code>BackgroundStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>BorderRadiusStyleSetter</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>BorderStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>BoxShadowStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
  value?: string;
  onChange?: (value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>BoxStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  labels?: VNode[];
  value?: string;
  onChange?: (value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>CollapseItem</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
  appearance?: Appearance;
  sectionId?: string;
  sectionTitle?: string | Record&lt;string, string&gt;;
  defaultExpand?: boolean;
}</code></pre></details><details class="api-symbol"><summary><code>ColorInput</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (color: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>ColorPickerPanel</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (color: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>CornerInput</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>createPolyInput</code> · Fonction</summary><pre><code>createPolyInput(polyTypes?, size?)

Paramètres
  polyTypes?: PolyTypes
  size?: boolean

Retour
Component</code></pre></details><details class="api-symbol"><summary><code>DisplayStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
  value?: string;
  onChange?: (value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>DrawerSetter</code> · Composant Vue</summary><pre><code>props {
  text?: string | VNode;
  triggerProps?: Record&lt;string, any&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>findActionUsages</code> · Fonction</summary><pre><code>findActionUsages(tree)

Paramètres
  tree: TreeNode

Retour
{
  nodeId: string;
  action: string;
  event: string;
  label: string;
}[]</code></pre></details><details class="api-symbol"><summary><code>FlexStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>FoldItem</code> · Export</summary><pre><code>FoldItem: typeof FoldItemInternal &amp; {
  Base: Component;
  Extra: Component;
}</code></pre></details><details class="api-symbol"><summary><code>FontStyleSetter</code> · Composant Vue</summary><pre><code>props {
  className?: string;
  style?: CSSProperties;
}</code></pre></details><details class="api-symbol"><summary><code>getEditorLoader</code> · Fonction</summary><p><a href="#usage-2">Installer un éditeur facultatif</a></p><pre><code>getEditorLoader()

Paramètres
  Aucun

Retour
{
  init(): PromiseLike&lt;any&gt;;
  config(options: {
    paths: {
      vs: string;
    };
  }): void;
}</code></pre></details><details class="api-symbol"><summary><code>getEditorLoader.init</code> · Méthode</summary><p>Initialise le chargeur configuré avant de créer une instance de l’éditeur.</p><pre><code>getEditorLoader.init()

Paramètres
  Aucun

Retour
PromiseLike&lt;any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>getEditorLoader.init()</code></pre></details><details class="api-symbol"><summary><code>getEditorLoader.config</code> · Méthode</summary><p>Définit les options avant la première initialisation pour localiser les ressources.</p><pre><code>getEditorLoader.config(options)

Paramètres
  options: {
    paths: {
      vs: string;
    };
  }

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>getEditorLoader.config(loaderOptions)</code></pre></details><details class="api-symbol"><summary><code>getNpmCDNRegistry</code> · Fonction</summary><pre><code>getNpmCDNRegistry()

Paramètres
  Aucun

Retour
string</code></pre></details><details class="api-symbol"><summary><code>ImageInput</code> · Composant Vue</summary><pre><code>props {
  value?: string
  placeholder?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>InputItems</code> · Export</summary><pre><code>InputItems: typeof InputItemsBase &amp; {
  Item: typeof Item;
}</code></pre></details><details class="api-symbol"><summary><code>MonacoInput</code> · Export</summary><pre><code>MonacoInput: typeof Input &amp; {
  readonly loader: ReturnType&lt;typeof getEditorLoader&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>parseColor</code> · Fonction</summary><pre><code>parseColor(input?)

Paramètres
  input?: string

Retour
IRGBA | null</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/editors.spec.ts#L248">Extrait du test</a></strong><pre><code>parseColor(&#39;#abc&#39;)</code></pre></details><details class="api-symbol"><summary><code>PositionInput</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>provideCodeEditor</code> · Fonction</summary><p><a href="#usage-2">Installer un éditeur facultatif</a></p><pre><code>provideCodeEditor(app, extension)

Paramètres
  app: App
  extension: CodeEditorExtension

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/code-editor.spec.ts#L26">Extrait du test</a></strong><pre><code>provideCodeEditor(app, {
        id: &#39;custom&#39;,
        settings: { MonacoInput: () =&gt; h(&#39;output&#39;, &#39;custom&#39;) },
      })</code></pre></details><details class="api-symbol"><summary><code>SchemaField</code> · Composant Vue</summary><pre><code>props: import(&quot;@formivue/vue&quot;).ISchemaFieldProps</code></pre></details><details class="api-symbol"><summary><code>setNpmCDNRegistry</code> · Fonction</summary><pre><code>setNpmCDNRegistry(registry, monacoPath?)

Paramètres
  registry: string
  monacoPath?: string

Retour
void</code></pre></details><details class="api-symbol"><summary><code>SettingsForm</code> · Composant Vue</summary><p><a href="#usage-1">Comment un réglage atteint le canevas</a></p><pre><code>props {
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
}</code></pre></details><details class="api-symbol"><summary><code>SizeInput</code> · Export</summary><pre><code>SizeInput: Component</code></pre></details><details class="api-symbol"><summary><code>stepTools</code> · Fonction</summary><pre><code>stepTools(index, count, language, run, locked?)

Paramètres
  index: number
  count: number
  language: number
  run: (edit: StepEdit) =&gt; void
  locked?: boolean

Retour
VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>toRgbaString</code> · Fonction</summary><pre><code>toRgbaString({ r, g, b, a })

Paramètres
  { r, g, b, a }: IRGBA

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/editors.spec.ts#L258">Extrait du test</a></strong><pre><code>toRgbaString({ r: 1, g: 2, b: 3, a: 0.333 })</code></pre></details><details class="api-symbol"><summary><code>translationReactionWrites</code> · Fonction</summary><pre><code>translationReactionWrites(node)

Paramètres
  node: TreeNode

Retour
Set&lt;string&gt;</code></pre></details><details class="api-symbol"><summary><code>useCodeEditor</code> · Fonction</summary><p><a href="#usage-2">Installer un éditeur facultatif</a></p><pre><code>useCodeEditor()

Paramètres
  Aucun

Retour
CodeEditorExtension</code></pre><strong>Exemple d’appel</strong><pre><code>useCodeEditor()</code></pre></details><details class="api-symbol"><summary><code>ValueInput</code> · Export</summary><pre><code>ValueInput: Component</code></pre></details>`,52)])])}const g=o(s,[["render",r]]);export{m as __pageData,g as default};
