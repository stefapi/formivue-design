import{_ as n,o as t,c as o,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue-design/formivue-runtime","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-runtime"},"relativePath":"fr/guide/api/formivue-runtime.md","filePath":"fr/guide/api/[pkg].md"}'),a={name:"fr/guide/api/formivue-runtime.md"};function r(i,e,l,d,u,p){return t(),o("div",null,[...e[0]||(e[0]=[s(`<h1 id="formivue-design-formivue-runtime" tabindex="-1">@formivue-design/formivue-runtime <a class="header-anchor" href="#formivue-design-formivue-runtime" aria-label="Permalink to &quot;@formivue-design/formivue-runtime&quot;">​</a></h1><p>Enregistrer <code>Materials</code> pour le rendu Vue standard.</p><h2 id="usage-1" tabindex="-1">Résoudre un composant au rendu <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Résoudre un composant au rendu {#usage-1}&quot;">​</a></h2><p><code>Materials</code> associe les noms sérialisés aux contrôles et décorateurs Vue. Donnez cette table à <code>createSchemaField</code>. Dans un export du canevas, passez <code>form</code> à <code>Materials.FormLayout</code> et fournissez une instance du moteur à <code>FormProvider</code>. Les réglages de mise en page ne contiennent ni valeurs ni méthodes de validation.</p><p>Si le champ s’affiche sans libellé, vérifiez <code>x-decorator</code> et la présence de <code>FormItem</code>. Si le contrôle manque entièrement, comparez <code>x-component</code> aux clés disponibles. Un contrôle d’une famille avancée nécessite son propre registre même si le designer sait déjà l’afficher.</p><h2 id="usage-2" tabindex="-1">Préserver l’identité des lignes <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Préserver l’identité des lignes {#usage-2}&quot;">​</a></h2><p><code>createArrayRowKeys</code> renvoie une fonction à conserver pendant toute la durée de vie de la liste. Elle associe les objets à leur identité brute et distingue les occurrences répétées. Les primitives reçoivent une clé de position. Recréer cette fonction à chaque rendu perd la correspondance entre les objets et les clés précédentes.</p><p><code>ArrayBase</code> fournit le contexte de la liste et <code>ArrayBaseItem</code> celui de la ligne. Dans une commande personnalisée, récupérez l’indice courant avec <code>useIndex</code> au moment de l’action. Après un déplacement puis une suppression, vérifiez que le libellé, les erreurs et la valeur appartiennent toujours au même enregistrement.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Affichez le champ standard dans un fournisseur. Importez la feuille de style du runtime une fois au démarrage de l’application. <code>Materials</code> associe les noms des composants et des décorateurs. <code>SchemaField</code> reçoit le schéma et <code>FormProvider</code> fournit les valeurs courantes.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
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
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(FormProvider, { form }, { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SchemaField, { schema }) })</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-formivue-runtime-1" tabindex="-1"><code>@formivue-design/formivue-runtime</code> <a class="header-anchor" href="#formivue-design-formivue-runtime-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-runtime\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ArrayBase</code> · Composant Vue</summary><p><a href="#usage-2">Préserver l’identité des lignes</a></p><pre><code>props {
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
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseItem</code> · Composant Vue</summary><p><a href="#usage-2">Préserver l’identité des lignes</a></p><pre><code>props {
  index: number;
  record: ((index: number) =&gt; Record&lt;string, any&gt;) | Record&lt;string, any&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseMixin</code> · Export</summary><pre><code>ArrayBaseMixin: {
  mixin: (target: any) =&gt; any;
}</code></pre></details><details class="api-symbol"><summary><code>arrayBaseMixin.mixin</code> · Méthode</summary><p>Associe les outils de tableau au composant avant son ajout au registre.</p><pre><code>arrayBaseMixin.mixin(target)

Paramètres
  target: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>arrayBaseMixin.mixin(ArrayWidget)</code></pre></details><details class="api-symbol"><summary><code>ComposedPreviewText</code> · Export</summary><pre><code>ComposedPreviewText: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>FormActionProvider</code> · Composant Vue</summary><p>Mount under FormProvider. The canvas never installs this provider.</p><pre><code>props {
  locale?: string
  options?: FormActionOptions&lt;any&gt;
  registry?: ActionRegistry
  restricted?: boolean
  authorize?: ActionAuthorization
  library?: ActionLibrary
  read?: ActionInvocation[&quot;read&quot;]
}
Événements {
  start: () =&gt; true;
  result: (result: ActionExecution, kind: ButtonKind, command?: ActionType) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>getArrayFooters</code> · Fonction</summary><pre><code>getArrayFooters(schema)

Paramètres
  schema: ISchema

Retour
(SummaryFilters &amp; {
  totalRounding: FooterRounding;
  subtotalRounding?: FooterRounding;
  footerId?: string;
  field: string;
  aggregate: NumberAggregate;
  groupBy?: string;
  filter?: RowFilter;
  label?: string;
})[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/array-footer.spec.ts#L649">Extrait du test</a></strong><pre><code>const definitions = getArrayFooters(schema)</code></pre></details><details class="api-symbol"><summary><code>Materials</code> · Registre de composants</summary><p><a href="#usage-1">Résoudre un composant au rendu</a></p><pre><code>Materials {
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
  Événements &quot;update:value&quot;[]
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
}</code></pre></details><details class="api-symbol"><summary><code>PreviewText</code> · Composant Vue</summary><pre><code>props {
  value?: any
  placeholder?: string
}</code></pre></details><details class="api-symbol"><summary><code>PreviewTextCompose</code> · Export</summary><pre><code>PreviewTextCompose: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>useArray</code> · Fonction</summary><pre><code>useArray()

Paramètres
  Aucun

Retour
IArrayBaseContext</code></pre></details><details class="api-symbol"><summary><code>useIndex</code> · Fonction</summary><p><a href="#usage-2">Préserver l’identité des lignes</a></p><pre><code>useIndex(index?)

Paramètres
  index?: number

Retour
number</code></pre></details><details class="api-symbol"><summary><code>useRecord</code> · Fonction</summary><pre><code>useRecord(record?)

Paramètres
  record?: any

Retour
any</code></pre></details><h2 id="formivue-design-formivue-runtime-bindings" tabindex="-1"><code>@formivue-design/formivue-runtime/bindings</code> <a class="header-anchor" href="#formivue-design-formivue-runtime-bindings" aria-label="Permalink to &quot;\`@formivue-design/formivue-runtime/bindings\`&quot;">​</a></h2><details class="api-symbol"><summary><code>arrayContainerProps</code> · Fonction</summary><pre><code>arrayContainerProps(attrs, className)

Paramètres
  attrs: Record&lt;string, unknown&gt;
  className: string

Retour
{
  id: unknown;
  style: unknown;
  &#39;data-array-inline&#39;: string;
  class: unknown[];
}</code></pre></details><details class="api-symbol"><summary><code>arrayFooter</code> · Fonction</summary><pre><code>arrayFooter(item, records, groupBy, message, rawFilter?, defaultSource?, distributeRounding?, distribution?, showAdjustment?)

Paramètres
  item: ISchema | undefined
  records: unknown[]
  groupBy: unknown
  message: Message
  rawFilter?: unknown
  defaultSource?: unknown
  distributeRounding?: unknown
  distribution?: unknown
  showAdjustment?: unknown

Retour
{
  title: string;
  items: any[];
}[]</code></pre></details><details class="api-symbol"><summary><code>ArrayMessageKey</code> · Export</summary><pre><code>ArrayMessageKey: InjectionKey&lt;ArrayMessage&gt;</code></pre></details><details class="api-symbol"><summary><code>arrayMessages</code> · Export</summary><pre><code>arrayMessages: Record&lt;string, Record&lt;string, string&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>arrayOperations</code> · Export</summary><pre><code>arrayOperations: string[]</code></pre></details><details class="api-symbol"><summary><code>buttonActions</code> · Fonction</summary><pre><code>buttonActions(kind)

Paramètres
  kind: ButtonKind

Retour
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
}</code></pre></details><details class="api-symbol"><summary><code>buttonSizes</code> · Export</summary><pre><code>buttonSizes: readonly [&quot;small&quot;, &quot;middle&quot;, &quot;large&quot;]</code></pre></details><details class="api-symbol"><summary><code>buttonVariants</code> · Export</summary><pre><code>buttonVariants: readonly [&quot;primary&quot;, &quot;default&quot;, &quot;text&quot;, &quot;link&quot;, &quot;danger&quot;]</code></pre></details><details class="api-symbol"><summary><code>cardsFooter</code> · Fonction</summary><pre><code>cardsFooter(rows)

Paramètres
  rows: Rows

Retour
VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>createActionButton</code> · Fonction</summary><pre><code>createActionButton(kind, canvasLocale?)

Paramètres
  kind: ButtonKind
  canvasLocale?: () =&gt; string

Retour
Component</code></pre></details><details class="api-symbol"><summary><code>createArrayRowKeys</code> · Fonction</summary><p><a href="#usage-2">Préserver l’identité des lignes</a></p><pre><code>createArrayRowKeys()

Paramètres
  Aucun

Retour
(records: unknown[]) =&gt; string[]</code></pre></details><details class="api-symbol"><summary><code>createDatePicker</code> · Fonction</summary><pre><code>createDatePicker(getLocale?)

Paramètres
  getLocale?: () =&gt; string

Retour
Component &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>createNumberPicker</code> · Fonction</summary><pre><code>createNumberPicker(getLocale?)

Paramètres
  getLocale?: () =&gt; string

Retour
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
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre></details><details class="api-symbol"><summary><code>createText</code> · Fonction</summary><pre><code>createText(useCanvasNode?)

Paramètres
  useCanvasNode?: () =&gt; unknown

Retour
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
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre></details><details class="api-symbol"><summary><code>createTimePicker</code> · Fonction</summary><pre><code>createTimePicker(getLocale?)

Paramètres
  getLocale?: () =&gt; string

Retour
Component &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>derived</code> · Fonction</summary><pre><code>derived&lt;T&gt;(getter)

Paramètres
  getter: () =&gt; T

Retour
{
  readonly value: T;
}</code></pre></details><details class="api-symbol"><summary><code>footerSources</code> · Fonction</summary><pre><code>footerSources(item?)

Paramètres
  item?: ISchema

Retour
Source[]</code></pre></details><details class="api-symbol"><summary><code>FormItem</code> · Composant Vue</summary><p><a href="#usage-1">Résoudre un composant au rendu</a></p><pre><code>props {
  label?: string | VNode
  labelFor?: string
  id?: string
  help?: string | string[]
  extra?: string | VNode
  tooltip?: string
  required?: boolean
  validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
}</code></pre></details><details class="api-symbol"><summary><code>tableFooter</code> · Fonction</summary><pre><code>tableFooter(rows, columns)

Paramètres
  rows: Rows
  columns: string[]

Retour
VNodeChild[][]</code></pre></details><h2 id="formivue-design-formivue-runtime-styles-css" tabindex="-1"><code>@formivue-design/formivue-runtime/styles.css</code> <a class="header-anchor" href="#formivue-design-formivue-runtime-styles-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-runtime/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-runtime/styles.css&quot;</code></p>`,51)])])}const y=n(a,[["render",r]]);export{c as __pageData,y as default};
