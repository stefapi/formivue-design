import{_ as n,o,c as a,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/shadcn-advanced-runtime","description":"","frontmatter":{},"headers":[],"params":{"pkg":"shadcn-advanced-runtime"},"relativePath":"fr/guide/api/shadcn-advanced-runtime.md","filePath":"fr/guide/api/[pkg].md"}'),s={name:"fr/guide/api/shadcn-advanced-runtime.md"};function r(i,e,d,l,c,u){return o(),a("div",null,[...e[0]||(e[0]=[t(`<h1 id="formivue-design-shadcn-advanced-runtime" tabindex="-1">@formivue-design/shadcn-advanced-runtime <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime" aria-label="Permalink to &quot;@formivue-design/shadcn-advanced-runtime&quot;">​</a></h1><p>Afficher les contrôles avancés comme <code>ActionBar</code> et <code>Combobox</code>.</p><h2 id="usage-1" tabindex="-1">Enregistrer les contrôles au bon endroit <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Enregistrer les contrôles au bon endroit {#usage-1}&quot;">​</a></h2><p><code>AdvancedMaterials</code> rassemble les composants d’exécution. Chaque sous-chemin de famille expose une table adaptée. Si vous utilisez <code>inputs</code> et <code>flow</code>, importez les deux tables sous des alias distincts et fusionnez-les avec les composants standard lors de la création de <code>SchemaField</code>. Vérifiez les collisions de noms avant la fusion.</p><p><code>AddressProvidersKey</code> permet à l’application de fournir les services d’adresse. Gardez les fonctions et la configuration du transport dans l’hôte. Vérifiez d’abord la saisie manuelle puis la sélection d’une suggestion, en comparant l’objet enregistré avec le schéma attendu par le connecteur.</p><h2 id="usage-2" tabindex="-1">Commandes et contenu riche <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Commandes et contenu riche {#usage-2}&quot;">​</a></h2><p><code>ActionBar</code>, <code>ButtonGroup</code> et <code>DropdownButton</code> affichent les commandes configurées. Pour qu’un clic produise un effet, fournissez aussi le moteur d’actions et les gestionnaires nécessaires. Pour une saisie de texte riche modifiable, utilisez l’extension <code>@formivue-design/rich-text-runtime</code> et vérifiez quel composant est enregistré sous <code>RichText</code> après composition.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Combinez deux familles de rendu pour associer les saisies avancées à la navigation par étapes. Chaque sous-chemin exporte sa propre table <code>AdvancedMaterials</code>. Les alias d’import distinguent les deux familles jusqu’à la création du rendu.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { AdvancedMaterials </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">as</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> inputs } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/shadcn-advanced-runtime/inputs&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { AdvancedMaterials </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">as</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> flow } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/shadcn-advanced-runtime/flow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  components: { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Materials, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">inputs, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">flow },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-shadcn-advanced-runtime-1" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-1" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ActionBar</code> · Composant Vue</summary><p><a href="#usage-2">Commandes et contenu riche</a></p><pre><code>props {
  sticky?: boolean
  label?: string
  align?: string
  compact?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>Address</code> · Composant Vue</summary><pre><code>props {
  value?: AddressValue
  locale?: string
  placeholder?: string
  autocomplete?: boolean
  provider?: string
  minChars?: number
  debounce?: number
  maxResults?: number
  showLine2?: boolean
  showRegion?: boolean
  showCoordinates?: boolean
  allowGeolocation?: boolean
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  required?: boolean
  canvasPreview?: boolean
  fieldPath?: string
}
Événements (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>AddressProvidersKey</code> · Export</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AddressProvidersKey: InjectionKey&lt;Readonly&lt;Record&lt;string, AddressProvider&gt;&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>AdvancedBaseMaterials</code> · Registre de composants</summary><pre><code>AdvancedBaseMaterials {
  ActionBar: typeof ActionBar
  ButtonGroup: typeof ButtonGroup
  DropdownButton: typeof DropdownButton
  Avatar: typeof Avatar
  Matrix: typeof Matrix
  MatrixTable: typeof MatrixTable
  Signature: typeof Signature
  MediaUpload: typeof MediaUpload
  Address: typeof Address
  Statistic: typeof Statistic
  Progress: typeof Progress
  QRCode: typeof QRCode
  Descriptions: typeof Descriptions
  Timeline: typeof Timeline
  Result: typeof Result
  Badge: typeof Badge
  DataTable: typeof DataTable
  Calendar: typeof Calendar
  Tour: typeof Tour
  HoverCard: typeof HoverCard
  Combobox: typeof Combobox
  AutoComplete: typeof AutoComplete
  Mentions: typeof Mentions
  RangeSlider: typeof RangeSlider
  MultiDatePicker: typeof MultiDatePicker
  ColorPicker: typeof ColorPicker
  InputOTP: typeof InputOTP
  TagsInput: typeof TagsInput
  TableTransfer: typeof TableTransfer
  TreeTransfer: typeof TreeTransfer
  ToggleGroup: typeof ToggleGroup
  Carousel: typeof Carousel
  CarouselSlide: props {
  }
  Drawer: typeof Drawer
  Sheet: typeof Sheet
  ScrollArea: typeof ScrollArea
  Resizable: typeof Resizable
  ResizablePanel: props {
  }
  Questionnaire: typeof Questionnaire
  QuestionnaireStep: props {
  }
  Stepper: typeof Stepper
  StepperStep: props {
  }
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  RichText: typeof RichText
  ActionBar: typeof ActionBar
  ButtonGroup: typeof ButtonGroup
  DropdownButton: typeof DropdownButton
  Avatar: typeof Avatar
  Matrix: typeof Matrix
  MatrixTable: typeof MatrixTable
  Signature: typeof Signature
  MediaUpload: typeof MediaUpload
  Address: typeof Address
  Statistic: typeof Statistic
  Progress: typeof Progress
  QRCode: typeof QRCode
  Descriptions: typeof Descriptions
  Timeline: typeof Timeline
  Result: typeof Result
  Badge: typeof Badge
  DataTable: typeof DataTable
  Calendar: typeof Calendar
  Tour: typeof Tour
  HoverCard: typeof HoverCard
  Combobox: typeof Combobox
  AutoComplete: typeof AutoComplete
  Mentions: typeof Mentions
  RangeSlider: typeof RangeSlider
  MultiDatePicker: typeof MultiDatePicker
  ColorPicker: typeof ColorPicker
  InputOTP: typeof InputOTP
  TagsInput: typeof TagsInput
  TableTransfer: typeof TableTransfer
  TreeTransfer: typeof TreeTransfer
  ToggleGroup: typeof ToggleGroup
  Carousel: typeof Carousel
  CarouselSlide: props {
  }
  Drawer: typeof Drawer
  Sheet: typeof Sheet
  ScrollArea: typeof ScrollArea
  Resizable: typeof Resizable
  ResizablePanel: props {
  }
  Questionnaire: typeof Questionnaire
  QuestionnaireStep: props {
  }
  Stepper: typeof Stepper
  StepperStep: props {
  }
}</code></pre></details><details class="api-symbol"><summary><code>AdvancedPreviewFrame</code> · Composant Vue</summary><pre><code>props {
  workflow?: WorkflowDisplay
  suggestions?: SuggestionLoader
}</code></pre></details><details class="api-symbol"><summary><code>allowedLink</code> · Fonction</summary><pre><code>allowedLink(value)

Paramètres
  value: string

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>AutoComplete</code> · Composant Vue</summary><pre><code>props {
  value?: string
  fieldPath?: string
  onPick?: (item: SuggestionOption) =&gt; void
  readPretty?: boolean
  disabled?: boolean
  readOnly?: boolean
  options?: SuggestionOption[]
  prefixes?: string[]
  rows?: number
  minChars?: number
  maxResults?: number
  remote?: boolean
  connector?: string
  debounce?: number
  placeholder?: string
  emptyText?: string
  loadingText?: string
  retryText?: string
}
Événements (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>Avatar</code> · Composant Vue</summary><pre><code>props {
  src?: string
  alt?: string
  fallback?: string
  size?: number
}</code></pre></details><details class="api-symbol"><summary><code>Badge</code> · Composant Vue</summary><pre><code>props {
  text?: string
  variant?: &quot;default&quot; | &quot;secondary&quot; | &quot;outline&quot; | &quot;destructive&quot;
}</code></pre></details><details class="api-symbol"><summary><code>ButtonGroup</code> · Composant Vue</summary><p><a href="#usage-2">Commandes et contenu riche</a></p><pre><code>props {
  direction?: string
  label?: string
  align?: string
  compact?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>Calendar</code> · Composant Vue</summary><pre><code>props {
  events?: CalendarEvent[]
  initialDate?: string
  locale?: string
  sundayFirst?: boolean
  todayText?: string
  previousText?: string
  nextText?: string
  emptyText?: string
  availableText?: string
  busyText?: string
}</code></pre></details><details class="api-symbol"><summary><code>Carousel</code> · Composant Vue</summary><pre><code>props {
  sections?: AdvancedSection[]
  loop?: boolean
  label?: string
  previousText?: string
  nextText?: string
}</code></pre></details><details class="api-symbol"><summary><code>ColorPicker</code> · Composant Vue</summary><pre><code>props {
  value?: string
  alpha?: boolean
  presets?: string[]
  allowClear?: boolean
  opacityLabel?: string
  clearLabel?: string
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Combobox</code> · Composant Vue</summary><pre><code>props {
  value?: ChoiceValue
  options?: AdvancedOption[]
  disabled?: boolean
  readOnly?: boolean
  placeholder?: string
  emptyText?: string
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>createRichText</code> · Fonction</summary><pre><code>createRichText(loadEditor?)

Paramètres
  loadEditor?: () =&gt; Promise&lt;Component&gt;

Retour
DefineComponent&lt;ExtractPropTypes&lt;{
  value: StringConstructor;
  placeholder: StringConstructor;
  minHeight: {
    type: NumberConstructor;
    default: number;
  };
  toolbar: {
    type: BooleanConstructor;
    default: boolean;
  };
  toolbarItems: PropType&lt;RichTextTool[]&gt;;
  showCount: BooleanConstructor;
  maxLength: NumberConstructor;
  locale: {
    type: StringConstructor;
    default: string;
  };
  disabled: BooleanConstructor;
  readOnly: BooleanConstructor;
  readPretty: BooleanConstructor;
  canvasPreview: BooleanConstructor;
}&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[], &quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
  value: StringConstructor;
  placeholder: StringConstructor;
  minHeight: {
    type: NumberConstructor;
    default: number;
  };
  toolbar: {
    type: BooleanConstructor;
    default: boolean;
  };
  toolbarItems: PropType&lt;RichTextTool[]&gt;;
  showCount: BooleanConstructor;
  maxLength: NumberConstructor;
  locale: {
    type: StringConstructor;
    default: string;
  };
  disabled: BooleanConstructor;
  readOnly: BooleanConstructor;
  readPretty: BooleanConstructor;
  canvasPreview: BooleanConstructor;
}&gt;&gt; &amp; Readonly&lt;{
  onBlur?: (...args: any[]) =&gt; any;
  onChange?: (...args: any[]) =&gt; any;
  onFocus?: (...args: any[]) =&gt; any;
}&gt;, {
  readOnly: boolean;
  disabled: boolean;
  readPretty: boolean;
  locale: string;
  canvasPreview: boolean;
  toolbar: boolean;
  showCount: boolean;
  minHeight: number;
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre></details><details class="api-symbol"><summary><code>DataTable</code> · Composant Vue</summary><pre><code>props {
  columns?: DataTableColumnTree[]
  rows?: DataTableRow[]
  rowKey?: string
  pageSize?: number
  multiSort?: boolean
  detailsText?: string
  searchable?: boolean
  searchLabel?: string
  emptyText?: string
  previousText?: string
  nextText?: string
  label?: string
}</code></pre></details><details class="api-symbol"><summary><code>Descriptions</code> · Composant Vue</summary><pre><code>props {
  title?: string
  staticItems?: {
    label: string;
    value: string;
  }[]
  fields?: Path[]
  columns?: number
  bordered?: boolean
  emptyText?: string
}</code></pre></details><details class="api-symbol"><summary><code>Drawer</code> · Composant Vue</summary><pre><code>props {
  title?: string
  description?: string
  triggerText?: string
  closeText?: string
  defaultOpen?: boolean
  open?: boolean
}
Événements &quot;update:open&quot;[]</code></pre></details><details class="api-symbol"><summary><code>DropdownButton</code> · Composant Vue</summary><p><a href="#usage-2">Commandes et contenu riche</a></p><pre><code>props {
  label?: string
  align?: string
  disabled?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>HoverCard</code> · Composant Vue</summary><pre><code>props {
  triggerText?: string
  href?: string
  title?: string
  message?: string
}</code></pre></details><details class="api-symbol"><summary><code>InputOTP</code> · Composant Vue</summary><pre><code>props {
  value?: string
  length?: number
  disabled?: boolean
  readOnly?: boolean
  mask?: boolean
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Matrix</code> · Composant Vue</summary><pre><code>props {
  rows?: MatrixRow[]
  columns?: MatrixColumn[]
  value?: MatrixValue
  multiple?: boolean
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  required?: boolean
  allowPaste?: boolean
  allowImport?: boolean
  importText?: string
  errorText?: string
  configText?: string
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>MatrixTable</code> · Composant Vue</summary><pre><code>props {
  rows?: MatrixRow[]
  columns?: MatrixColumn[]
  value?: MatrixValue
  multiple?: boolean
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  required?: boolean
  allowPaste?: boolean
  allowImport?: boolean
  importText?: string
  errorText?: string
  configText?: string
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>MediaUpload</code> · Composant Vue</summary><pre><code>props {
  value?: IUploadFile[]
  action?: string
  method?: string
  name?: string
  accept?: string
  headers?: ObjectConstructor
  data?: ObjectConstructor
  withCredentials?: boolean
  multiple?: boolean
  gallery?: boolean
  reorderable?: boolean
  crop?: boolean
  aspectRatio?: number
  maxCount?: number
  maxSize?: number
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  canvasPreview?: boolean
  locale?: string
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Mentions</code> · Composant Vue</summary><pre><code>props {
  value?: string
  fieldPath?: string
  onPick?: (item: SuggestionOption) =&gt; void
  readPretty?: boolean
  disabled?: boolean
  readOnly?: boolean
  options?: SuggestionOption[]
  prefixes?: string[]
  rows?: number
  minChars?: number
  maxResults?: number
  remote?: boolean
  connector?: string
  debounce?: number
  placeholder?: string
  emptyText?: string
  loadingText?: string
  retryText?: string
}
Événements (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>MultiDatePicker</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>Progress</code> · Composant Vue</summary><pre><code>props {
  current?: number
  goal?: number
  goalPath?: Path
  circular?: boolean
  showPercent?: boolean
  showValues?: boolean
  locale?: string
  title?: string
  sourcePath?: Path
  emptyText?: string
}</code></pre></details><details class="api-symbol"><summary><code>QRCode</code> · Composant Vue</summary><pre><code>props {
  content?: string
  size?: number
  level?: Level
  showText?: boolean
  errorText?: string
  title?: string
  sourcePath?: Path
  emptyText?: string
}</code></pre></details><details class="api-symbol"><summary><code>Questionnaire</code> · Composant Vue</summary><pre><code>props {
  sections?: AdvancedSection[]
  vertical?: boolean
  showProgress?: boolean
  initialStep?: string
  label?: string
  previousText?: string
  nextText?: string
  finishText?: string
  completedText?: string
  validationText?: string
  onSubmit?: FunctionConstructor
}
Événements &quot;complete&quot;[]</code></pre></details><details class="api-symbol"><summary><code>RangeSlider</code> · Composant Vue</summary><pre><code>props {
  value?: number[]
  min?: number
  max?: number
  step?: number
  minDistance?: number
  handles?: number
  vertical?: boolean
  showValue?: boolean
  showTooltip?: boolean
  marks?: number[]
  unit?: string
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Resizable</code> · Composant Vue</summary><pre><code>props {
  sections?: AdvancedSection[]
  direction?: &quot;horizontal&quot; | &quot;vertical&quot;
  height?: number
  handleLabel?: string
}</code></pre></details><details class="api-symbol"><summary><code>Result</code> · Composant Vue</summary><pre><code>props {
  workflow?: boolean
  status?: Status
  title?: string
  description?: string
}</code></pre></details><details class="api-symbol"><summary><code>richContent</code> · Fonction</summary><pre><code>richContent(value)

Paramètres
  value: unknown

Retour
{
  html: string;
  text: string;
}</code></pre></details><details class="api-symbol"><summary><code>RichText</code> · Composant Vue</summary><p><a href="#usage-2">Commandes et contenu riche</a></p><pre><code>props {
  value?: string
  placeholder?: string
  minHeight?: number
  toolbar?: boolean
  toolbarItems?: RichTextTool[]
  showCount?: boolean
  maxLength?: number
  locale?: string
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  canvasPreview?: boolean
}
Événements (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>ScrollArea</code> · Composant Vue</summary><pre><code>props {
  height?: number
  label?: string
}</code></pre></details><details class="api-symbol"><summary><code>Sheet</code> · Composant Vue</summary><pre><code>props {
  side?: keyof typeof sheetSides
  title?: string
  description?: string
  triggerText?: string
  closeText?: string
  defaultOpen?: boolean
  open?: boolean
}
Événements &quot;update:open&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Signature</code> · Composant Vue</summary><pre><code>props {
  value?: string
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  allowType?: boolean
  allowImport?: boolean
  allowExport?: boolean
  lockOnConfirm?: boolean
  inkColor?: string
  strokeWidth?: number
  locale?: string
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Statistic</code> · Composant Vue</summary><pre><code>props {
  amount?: number
  prefix?: string
  suffix?: string
  format?: import(&quot;@formivue-design/vue-ui&quot;).NumberFormat
  currency?: string
  locale?: string
  precision?: number
  useGrouping?: boolean
  title?: string
  sourcePath?: Path
  emptyText?: string
}</code></pre></details><details class="api-symbol"><summary><code>Stepper</code> · Composant Vue</summary><pre><code>props {
  sections?: AdvancedSection[]
  vertical?: boolean
  showProgress?: boolean
  initialStep?: string
  label?: string
  previousText?: string
  nextText?: string
  finishText?: string
  completedText?: string
  validationText?: string
  onSubmit?: FunctionConstructor
}
Événements &quot;complete&quot;[]</code></pre></details><details class="api-symbol"><summary><code>SuggestionLoaderKey</code> · Export</summary><pre><code>SuggestionLoaderKey: InjectionKey&lt;SuggestionLoader&gt;</code></pre></details><details class="api-symbol"><summary><code>TableTransfer</code> · Composant Vue</summary><pre><code>props {
  columns?: ColumnTree&lt;Column&gt;[]
  pageSize?: number
  searchable?: boolean
  disabled?: boolean
  readOnly?: boolean
  sourceTitle?: string
  targetTitle?: string
  searchLabel?: string
  emptyText?: string
  addText?: string
  removeText?: string
  options?: TransferOption[]
  value?: Key[]
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>TagsInput</code> · Composant Vue</summary><pre><code>props {
  value?: string[]
  disabled?: boolean
  readOnly?: boolean
  placeholder?: string
  max?: number
  delimiter?: string
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Timeline</code> · Composant Vue</summary><pre><code>props {
  title?: string
  workflow?: boolean
  reverse?: boolean
  events?: TimelineEvent[]
  emptyText?: string
}</code></pre></details><details class="api-symbol"><summary><code>ToggleGroup</code> · Composant Vue</summary><pre><code>props {
  value?: ChoiceValue | ChoiceValue[]
  options?: AdvancedOption[]
  variant?: &quot;buttons&quot; | &quot;cards&quot; | &quot;segmented&quot;
  multiple?: boolean
  disabled?: boolean
  readOnly?: boolean
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>Tour</code> · Composant Vue</summary><pre><code>props {
  steps?: TourStep[]
  startText?: string
  previousText?: string
  nextText?: string
  finishText?: string
  closeText?: string
}</code></pre></details><details class="api-symbol"><summary><code>TreeTransfer</code> · Composant Vue</summary><pre><code>props {
  columns?: ColumnTree&lt;Column&gt;[]
  pageSize?: number
  searchable?: boolean
  disabled?: boolean
  readOnly?: boolean
  sourceTitle?: string
  targetTitle?: string
  searchLabel?: string
  emptyText?: string
  addText?: string
  removeText?: string
  options?: TransferOption[]
  value?: Key[]
}
Événements &quot;change&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowDisplayKey</code> · Export</summary><pre><code>WorkflowDisplayKey: InjectionKey&lt;Readonly&lt;Ref&lt;WorkflowDisplay | undefined&gt;&gt;&gt;</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-selection" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/selection</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-selection" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/selection\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>ColorPicker</code>, <code>Combobox</code>, <code>MultiDatePicker</code>, <code>TableTransfer</code>, <code>ToggleGroup</code>, <code>TreeTransfer</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  Combobox: typeof Combobox
  ToggleGroup: typeof ToggleGroup
  TreeTransfer: typeof TreeTransfer
  TableTransfer: typeof TableTransfer
  MultiDatePicker: typeof MultiDatePicker
  ColorPicker: typeof ColorPicker
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-inputs" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/inputs</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-inputs" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/inputs\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>AutoComplete</code>, <code>InputOTP</code>, <code>Mentions</code>, <code>RangeSlider</code>, <code>SuggestionLoaderKey</code>, <code>TagsInput</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  TagsInput: typeof TagsInput
  InputOTP: typeof InputOTP
  AutoComplete: typeof AutoComplete
  Mentions: typeof Mentions
  RangeSlider: typeof RangeSlider
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-display" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/display</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-display" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/display\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>Avatar</code>, <code>Badge</code>, <code>Descriptions</code>, <code>HoverCard</code>, <code>Progress</code>, <code>QRCode</code>, <code>Result</code>, <code>Statistic</code>, <code>Timeline</code>, <code>WorkflowDisplayKey</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  Avatar: typeof Avatar
  Badge: typeof Badge
  HoverCard: typeof HoverCard
  Descriptions: typeof Descriptions
  Timeline: typeof Timeline
  Result: typeof Result
  Statistic: typeof Statistic
  Progress: typeof Progress
  QRCode: typeof QRCode
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-data" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/data</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-data" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/data\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>DataTable</code>, <code>Matrix</code>, <code>MatrixTable</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  DataTable: typeof DataTable
  Matrix: typeof Matrix
  MatrixTable: typeof MatrixTable
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-actions" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/actions</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-actions" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/actions\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>ActionBar</code>, <code>ButtonGroup</code>, <code>DropdownButton</code></p><details class="api-symbol"><summary><code>actionLayout</code> · Fonction</summary><pre><code>actionLayout(align, vertical, compact)

Paramètres
  align: unknown
  vertical: boolean
  compact: boolean

Retour
string</code></pre></details><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  ActionBar: typeof ActionBar
  ButtonGroup: typeof ButtonGroup
  DropdownButton: typeof DropdownButton
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-navigation" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/navigation</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-navigation" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/navigation\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>Calendar</code>, <code>Carousel</code>, <code>Drawer</code>, <code>Resizable</code>, <code>ScrollArea</code>, <code>Sheet</code>, <code>Tour</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  Carousel: typeof Carousel
  Resizable: typeof Resizable
  ScrollArea: typeof ScrollArea
  Sheet: typeof Sheet
  Drawer: typeof Drawer
  Calendar: typeof Calendar
  Tour: typeof Tour
  CarouselSlide: props {
  }
  ResizablePanel: props {
  }
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-flow" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/flow</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-flow" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/flow\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>Questionnaire</code>, <code>Stepper</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  Questionnaire: typeof Questionnaire
  Stepper: typeof Stepper
  QuestionnaireStep: props {
  }
  StepperStep: props {
  }
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-signature" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/signature</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-signature" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/signature\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>Signature</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  Signature: typeof Signature
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-media" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/media</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-media" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/media\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>MediaUpload</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  MediaUpload: typeof MediaUpload
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-location" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/location</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-location" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/location\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>Address</code>, <code>AddressProvidersKey</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  Address: typeof Address
}</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-rich-text" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/rich-text</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-rich-text" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/rich-text\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>allowedLink</code>, <code>createRichText</code>, <code>richContent</code>, <code>RichText</code></p><details class="api-symbol"><summary><code>AdvancedMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Enregistrer les contrôles au bon endroit</a></p><pre><code>AdvancedMaterials {
  RichText: typeof RichText
}</code></pre></details><details class="api-symbol"><summary><code>richTextMessages</code> · Export</summary><pre><code>richTextMessages: {
  en: {
    bold: string;
    italic: string;
    underline: string;
    strike: string;
    h2: string;
    h3: string;
    bulletList: string;
    orderedList: string;
    blockquote: string;
    link: string;
    unlink: string;
    undo: string;
    redo: string;
    clear: string;
    apply: string;
    cancel: string;
  };
  fr: {
    bold: string;
    italic: string;
    underline: string;
    strike: string;
    h2: string;
    h3: string;
    bulletList: string;
    orderedList: string;
    blockquote: string;
    link: string;
    unlink: string;
    undo: string;
    redo: string;
    clear: string;
    apply: string;
    cancel: string;
  };
  es: {
    bold: string;
    italic: string;
    underline: string;
    strike: string;
    h2: string;
    h3: string;
    bulletList: string;
    orderedList: string;
    blockquote: string;
    link: string;
    unlink: string;
    undo: string;
    redo: string;
    clear: string;
    apply: string;
    cancel: string;
  };
}</code></pre></details><details class="api-symbol"><summary><code>richTextTools</code> · Export</summary><pre><code>richTextTools: readonly [&quot;bold&quot;, &quot;italic&quot;, &quot;underline&quot;, &quot;strike&quot;, &quot;h2&quot;, &quot;h3&quot;, &quot;bulletList&quot;, &quot;orderedList&quot;, &quot;blockquote&quot;, &quot;link&quot;, &quot;unlink&quot;, &quot;undo&quot;, &quot;redo&quot;, &quot;clear&quot;]</code></pre></details><h2 id="formivue-design-shadcn-advanced-runtime-shared" tabindex="-1"><code>@formivue-design/shadcn-advanced-runtime/shared</code> <a class="header-anchor" href="#formivue-design-shadcn-advanced-runtime-shared" aria-label="Permalink to &quot;\`@formivue-design/shadcn-advanced-runtime/shared\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>AdvancedPreviewFrame</code>, <code>SuggestionLoaderKey</code>, <code>WorkflowDisplayKey</code></p>`,99)])])}const g=n(s,[["render",r]]);export{m as __pageData,g as default};
