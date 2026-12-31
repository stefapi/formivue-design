import{_ as o,o as n,c as a,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue-design/vue-ui","description":"","frontmatter":{},"headers":[],"params":{"pkg":"vue-ui"},"relativePath":"fr/guide/api/vue-ui.md","filePath":"fr/guide/api/[pkg].md"}'),s={name:"fr/guide/api/vue-ui.md"};function r(l,e,i,u,d,p){return n(),a("div",null,[...e[0]||(e[0]=[t(`<h1 id="formivue-design-vue-ui" tabindex="-1">@formivue-design/vue-ui <a class="header-anchor" href="#formivue-design-vue-ui" aria-label="Permalink to &quot;@formivue-design/vue-ui&quot;">​</a></h1><p>Composer des panneaux avec les contrôles Vue autonomes <code>Button</code> et <code>Input</code>.</p><h2 id="usage-1" tabindex="-1">Utiliser un contrôle sans moteur de formulaire <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Utiliser un contrôle sans moteur de formulaire {#usage-1}&quot;">​</a></h2><p>Les primitives Vue s’utilisent directement dans un composant hôte. <code>Button</code> reçoit son libellé dans le slot par défaut. Utilisez <code>type</code> pour la variante visuelle et <code>size</code> pour la taille. L’hôte fournit le gestionnaire de clic et reste responsable de désactiver les commandes pendant une sauvegarde.</p><p><code>FormLayout</code> fournit les réglages de présentation aux éléments descendants. <code>FormItemBase</code> permet de présenter le libellé et le contrôle ensemble. La source des valeurs et les règles de validation restent dans l’application. Pour obtenir la liaison automatique à un schéma, choisissez les adaptateurs de <code>@formivue-design/formivue-runtime</code>.</p><h2 id="usage-2" tabindex="-1">Injecter le transport <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Injecter le transport {#usage-2}&quot;">​</a></h2><p><code>HttpTransportKey</code> permet de fournir un transport par application ou sous-arbre. <code>useHttpTransport</code> peut retourner <code>undefined</code> si aucun ancêtre ne l’a installé. Dans un aperçu local, injectez une réponse simulée et vérifiez que le contrôle gère aussi l’absence de transport avant d’activer une recherche distante.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Utilisez un bouton autonome dans une barre Vue. L’application fournit la fonction de sauvegarde via l’écouteur de clic. Le slot par défaut fournit le libellé. <code>h</code> renvoie un nœud Vue. Utilisez <code>type: &#39;primary&#39;</code> pour mettre l’action en évidence.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Button } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue-ui&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> saveButton</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">save</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Button, { onClick: save }, { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;OK&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-vue-ui-1" tabindex="-1"><code>@formivue-design/vue-ui</code> <a class="header-anchor" href="#formivue-design-vue-ui-1" aria-label="Permalink to &quot;\`@formivue-design/vue-ui\`&quot;">​</a></h2><details class="api-symbol"><summary><code>Button</code> · Composant Vue</summary><p><a href="#usage-1">Utiliser un contrôle sans moteur de formulaire</a></p><pre><code>props {
  type?: &quot;default&quot; | &quot;primary&quot; | &quot;text&quot; | &quot;link&quot;
  size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
  block?: boolean
  htmlType?: &quot;button&quot; | &quot;submit&quot; | &quot;reset&quot;
}</code></pre></details><details class="api-symbol"><summary><code>Card</code> · Composant Vue</summary><pre><code>props {
  title?: string
  bordered?: boolean
  size?: &quot;default&quot; | &quot;small&quot;
}</code></pre></details><details class="api-symbol"><summary><code>Cascader</code> · Composant Vue</summary><pre><code>props {
  options?: ICascaderOption[]
  value?: (string | number)[]
  onChange?: (value: (string | number)[]) =&gt; void
  placeholder?: string
  changeOnSelect?: boolean
  allowClear?: boolean
  disabled?: boolean
  separator?: string
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Checkbox</code> · Composant Vue</summary><pre><code>props {
  value?: boolean
  onChange?: (value: boolean) =&gt; void
  label?: string
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Collapsible</code> · Composant Vue</summary><pre><code>props {
  open?: boolean
  title?: string
}
Événements &quot;update:open&quot;[]</code></pre></details><details class="api-symbol"><summary><code>DatePicker</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>DateRangePicker</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Dialog</code> · Composant Vue</summary><pre><code>props {
  open?: boolean
  title?: string
  description?: string
  closable?: boolean
  width?: number | string
}
Événements (&quot;cancel&quot; | &quot;update:open&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>formatNumber</code> · Fonction</summary><pre><code>formatNumber(value, props)

Paramètres
  value: unknown
  props: NumberPresentation

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/src/__tests__/number-format.spec.ts#L37">Extrait du test</a></strong><pre><code>formatNumber(0, { format: &#39;percent&#39;, locale: &#39;en-US&#39; })</code></pre></details><details class="api-symbol"><summary><code>FormCollapse</code> · Composant Vue</summary><pre><code>props {
  collapses?: {
      key: string;
      title?: string;
    }[]
  activeKeys?: string[]
  accordion?: boolean
  designerActions?: VNode
}
Événements (&quot;change&quot; | &quot;update:activeKeys&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>FormItemBase</code> · Composant Vue</summary><p><a href="#usage-1">Utiliser un contrôle sans moteur de formulaire</a></p><pre><code>props {
  label?: string | VNode
  labelFor?: string
  id?: string
  help?: string | string[]
  extra?: string | VNode
  tooltip?: string
  required?: boolean
  validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
}</code></pre></details><details class="api-symbol"><summary><code>FormLayout</code> · Composant Vue</summary><p><a href="#usage-1">Utiliser un contrôle sans moteur de formulaire</a></p><pre><code>props {
  tag?: string
  layout?: &quot;vertical&quot; | &quot;horizontal&quot;
  labelAlign?: &quot;left&quot; | &quot;right&quot;
  labelWidth?: number | string
  size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
}</code></pre></details><details class="api-symbol"><summary><code>FormLayoutKey</code> · Export</summary><pre><code>FormLayoutKey: InjectionKey&lt;IFormLayoutContext&gt;</code></pre></details><details class="api-symbol"><summary><code>FormTab</code> · Composant Vue</summary><pre><code>props {
  tabs?: ITabItem[]
  activeKey?: string
}
Événements (&quot;change&quot; | &quot;update:activeKey&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>HttpTransportKey</code> · Export</summary><p><a href="#usage-2">Injecter le transport</a></p><pre><code>HttpTransportKey: InjectionKey&lt;HttpTransport&gt;</code></pre></details><details class="api-symbol"><summary><code>Input</code> · Composant Vue</summary><pre><code>props {
  value?: string | number
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>Menu</code> · Composant Vue</summary><pre><code>props {
  open?: boolean
  items?: IMenuItem[]
}
Événements (&quot;select&quot; | &quot;update:open&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>MultiDatePicker</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>normalizeOptionLabel</code> · Fonction</summary><pre><code>normalizeOptionLabel(label)

Paramètres
  label: string

Retour
string</code></pre></details><details class="api-symbol"><summary><code>numberFormatProps</code> · Export</summary><pre><code>numberFormatProps: {
  format: PropType&lt;NumberFormat&gt;;
  currency: StringConstructor;
  locale: StringConstructor;
  precision: NumberConstructor;
  useGrouping: {
    type: BooleanConstructor;
    default: any;
  };
}</code></pre></details><details class="api-symbol"><summary><code>numberFormatter</code> · Fonction</summary><pre><code>numberFormatter(props)

Paramètres
  props: NumberPresentation

Retour
Intl.NumberFormat</code></pre></details><details class="api-symbol"><summary><code>NumberPicker</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Password</code> · Composant Vue</summary><pre><code>props {
  value?: string | number
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>Popover</code> · Composant Vue</summary><pre><code>props {
  open?: boolean
  title?: string
}
Événements &quot;update:open&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Radio</code> · Composant Vue</summary><pre><code>props {
  options?: IRadioOption[]
  value?: string | number
  onChange?: (value: string | number) =&gt; void
  disabled?: boolean
  optionType?: &quot;default&quot; | &quot;button&quot;
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Rate</code> · Composant Vue</summary><pre><code>props {
  value?: number
  onChange?: (value: number) =&gt; void
  count?: number
  allowHalf?: boolean
  allowClear?: boolean
  disabled?: boolean
  readOnly?: boolean
  tooltips?: string[]
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Select</code> · Composant Vue</summary><pre><code>props {
  options?: ISelectOption[]
  value?: string | number | (string | number)[]
  onChange?: (value: string | number | (string | number)[]) =&gt; void
  defaultValue?: string | number | (string | number)[]
  multiple?: boolean
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Slider</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Space</code> · Composant Vue</summary><pre><code>props {
  direction?: &quot;horizontal&quot; | &quot;vertical&quot;
  size?: &quot;small&quot; | &quot;middle&quot; | &quot;large&quot;
  wrap?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>Switch</code> · Composant Vue</summary><pre><code>props {
  value?: boolean
  defaultChecked?: boolean
  onChange?: (value: boolean) =&gt; void
  disabled?: boolean
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Table</code> · Composant Vue</summary><pre><code>props {
  resizable?: boolean
  groupLabel?: (row: Record&lt;string, any&gt;) =&gt; string
  columns?: ITableColumn[]
  dataSource?: Record&lt;string, any&gt;[]
  footerRows?: VNodeChild[][]
  rowKey?: string | ((r: Record&lt;string, any&gt;, index: number) =&gt; string)
}
Événements (&quot;rowClick&quot; | &quot;resizeColumn&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>Tabs</code> · Composant Vue</summary><pre><code>props {
  tabs?: ITabItem[]
  modelValue?: string
  designerActions?: VNode
}
Événements &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Textarea</code> · Composant Vue</summary><pre><code>props {
  autoSize?: boolean | {
      minRows?: number;
      maxRows?: number;
    }
  value?: string | number
  onChange?: (value: string) =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>TimePicker</code> · Composant Vue</summary><pre><code>props {
  value?: string
  onChange?: (value: string) =&gt; void
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>TimeRangePicker</code> · Composant Vue</summary><pre><code>props {
  placeholder?: string[]
  value?: string[]
  onChange?: (value: string[]) =&gt; void
  disabled?: boolean
  readOnly?: boolean
  locale?: string
}
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Tooltip</code> · Composant Vue</summary><pre><code>props {
  content?: string
  delay?: number
}</code></pre></details><details class="api-symbol"><summary><code>Transfer</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Tree</code> · Composant Vue</summary><pre><code>props {
  items?: ITreeItem[]
  selectedKey?: string
  expandedKeys?: string[]
  defaultExpandedKeys?: string[]
  disabled?: boolean
}
Événements (&quot;select&quot; | &quot;update:expandedKeys&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>TreeBranchLoaderKey</code> · Export</summary><pre><code>TreeBranchLoaderKey: InjectionKey&lt;TreeBranchLoader&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeSelect</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Upload</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>UploadDragger</code> · Composant Vue</summary><pre><code>props {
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
Événements &quot;update:value&quot;[]</code></pre></details><details class="api-symbol"><summary><code>useHttpTransport</code> · Fonction</summary><p><a href="#usage-2">Injecter le transport</a></p><pre><code>useHttpTransport()

Paramètres
  Aucun

Retour
HttpTransport</code></pre></details><h2 id="formivue-design-vue-ui-styles-css" tabindex="-1"><code>@formivue-design/vue-ui/styles.css</code> <a class="header-anchor" href="#formivue-design-vue-ui-styles-css" aria-label="Permalink to &quot;\`@formivue-design/vue-ui/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/vue-ui/styles.css&quot;</code></p>`,58)])])}const g=o(s,[["render",r]]);export{c as __pageData,g as default};
