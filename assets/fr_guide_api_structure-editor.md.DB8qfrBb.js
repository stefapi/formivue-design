import{_ as r,o as t,c as s,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/structure-editor","description":"","frontmatter":{},"headers":[],"params":{"pkg":"structure-editor"},"relativePath":"fr/guide/api/structure-editor.md","filePath":"fr/guide/api/[pkg].md"}'),o={name:"fr/guide/api/structure-editor.md"};function n(i,e,u,d,c,l){return t(),s("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-structure-editor" tabindex="-1">@formivue-design/structure-editor <a class="header-anchor" href="#formivue-design-structure-editor" aria-label="Permalink to &quot;@formivue-design/structure-editor&quot;">​</a></h1><p>Relier un adaptateur de document à <a href="./../structure-editor.html">l’éditeur arborescent</a>.</p><h2 id="usage-1" tabindex="-1">Appliquer une commande sans perdre le dernier document valide <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Appliquer une commande sans perdre le dernier document valide {#usage-1}&quot;">​</a></h2><p><code>createStructureSession</code> confie à l’adaptateur les opérations autorisées, la lecture de l’arbre et la validation. Le panneau lit <code>root</code> pour afficher l’arbre et <code>draft</code> pour poursuivre les modifications. Les accesseurs renvoient des copies. Modifier directement une copie ne met pas à jour la session.</p><p><code>structureSession.dispatch</code> cible un identifiant. Avec <code>valid</code>, le document peut être enregistré. Avec <code>draft</code>, affichez les problèmes et gardez le dernier <code>document</code> valide. Avec <code>rejected</code>, l’opération n’est pas appliquée. Appelez <code>hasCapability</code> pour désactiver à l’avance une commande interdite sur le nœud choisi.</p><h2 id="usage-2" tabindex="-1">Synchroniser une autre vue <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Synchroniser une autre vue {#usage-2}&quot;">​</a></h2><p><code>structureSession.refresh</code> revalide le brouillon courant lorsque les champs disponibles changent. <code>structureSession.replace</code> installe un nouveau document fourni par un autre éditeur. <code>structureSession.discard</code> retrouve le dernier brouillon validé. Lors d’un passage depuis du texte, analysez-le avec <code>parseStructureJson</code> puis validez le format métier avant de remplacer l’arbre.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Analysez un texte JSON et validez sa structure comme document de règles avant de le transmettre au moteur. <code>maxDepth</code> limite l’imbrication. L’analyseur retourne <code>unknown</code>. Validez donc le résultat selon le format métier attendu.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { parseStructureJson } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/structure-editor&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { validateRuleDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> doc</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseStructureJson</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;{&quot;version&quot;:&quot;1.0&quot;,&quot;rules&quot;:[]}&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { maxDepth: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">12</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validateRuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(doc)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(doc.rules.</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">length</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./rules.html"><code>@formivue/rules</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-structure-editor-1" tabindex="-1"><code>@formivue-design/structure-editor</code> <a class="header-anchor" href="#formivue-design-structure-editor-1" aria-label="Permalink to &quot;\`@formivue-design/structure-editor\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createStructureSession</code> · Fonction</summary><p><a href="#usage-1">Appliquer une commande sans perdre le dernier document valide</a></p><pre><code>createStructureSession&lt;D, V, C, T&gt;(adapter, initial, context, options?)

Paramètres
  adapter: StructureSessionAdapter&lt;D, V, C, T&gt;
  initial: D
  context: C
  options?: {
  readOnly?: boolean;
}

Retour
{
  readonly root: StructureNode&lt;T&gt;;
  readonly draft: StructureDraft&lt;V&gt;;
  readonly document: D;
  readonly valid: boolean;
  dispatch: (input: StructureCommand&lt;V&gt;) =&gt; Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
  replace(next: D): void;
  refresh(): Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
  discard(): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-schema-editor/src/__tests__/structure.spec.ts#L87">Extrait du test</a></strong><pre><code>const s = createStructureSession(dataSchemaSessionAdapter, original, {})</code></pre></details><details class="api-symbol"><summary><code>structureSession.dispatch</code> · Méthode</summary><p>Applique une commande au brouillon actif. Vérifiez les diagnostics avant publication.</p><p><a href="#usage-1">Appliquer une commande sans perdre le dernier document valide</a></p><pre><code>structureSession.dispatch(input)

Paramètres
  input: StructureCommand&lt;V&gt;

Retour
Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/connector-builder/src/__tests__/structure.spec.ts#L165">Extrait du test</a></strong><pre><code>s.dispatch({ type: &#39;edit&#39;, id: row.id, value: literal })</code></pre></details><details class="api-symbol"><summary><code>structureSession.replace</code> · Méthode</summary><p>Remplace toute la structure éditée en une opération après analyse de la source.</p><p><a href="#usage-2">Synchroniser une autre vue</a></p><pre><code>structureSession.replace(next)

Paramètres
  next: D

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>structureSession.replace(editedDocument)</code></pre></details><details class="api-symbol"><summary><code>structureSession.refresh</code> · Méthode</summary><p>Synchronise l’éditeur avec sa source après un changement externe.</p><p><a href="#usage-2">Synchroniser une autre vue</a></p><pre><code>structureSession.refresh()

Paramètres
  Aucun

Retour
Rejection | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L134">Extrait du test</a></strong><pre><code>s.refresh()</code></pre></details><details class="api-symbol"><summary><code>structureSession.discard</code> · Méthode</summary><p>Abandonne les changements en attente pour revenir à l’état source.</p><p><a href="#usage-2">Synchroniser une autre vue</a></p><pre><code>structureSession.discard()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L283">Extrait du test</a></strong><pre><code>s.discard()</code></pre></details><details class="api-symbol"><summary><code>createStructureSource</code> · Fonction</summary><pre><code>createStructureSource&lt;T&gt;(print?)

Paramètres
  print?: (document: T) =&gt; string

Retour
{
  readonly last: string;
  write(document: T): string;
  read(source: string, parse: (text: string) =&gt; T): {
    ok: true;
    value: T;
    error: any;
  } | {
    ok: false;
    value: any;
    error: any;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/structure-editor/src/__tests__/source.spec.ts#L7">Extrait du test</a></strong><pre><code>const state = createStructureSource&lt;unknown&gt;()</code></pre></details><details class="api-symbol"><summary><code>structureSource.write</code> · Méthode</summary><p>Sérialise la structure modifiée pour affichage dans l’éditeur de source.</p><pre><code>structureSource.write(document)

Paramètres
  document: T

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>structureSource.write(editedDocument)</code></pre></details><details class="api-symbol"><summary><code>structureSource.read</code> · Méthode</summary><p>Analyse le texte via le lecteur fourni avant remplacement du brouillon.</p><pre><code>structureSource.read(source, parse)

Paramètres
  source: string
  parse: (text: string) =&gt; T

Retour
{
    ok: true;
    value: T;
    error: any;
  } | {
    ok: false;
    value: any;
    error: any;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>structureSource.read(source, JSON.parse)</code></pre></details><details class="api-symbol"><summary><code>createVariableCatalog</code> · Fonction</summary><pre><code>createVariableCatalog&lt;T extends VariableSource&gt;(sources)

Paramètres
  sources: readonly T[]

Retour
{
  resolve: (ref?: VariableReference) =&gt; {
    readonly status: &quot;unset&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;ambiguous&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;missing&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;available&quot;;
    readonly source: T;
  };
  typeOf(ref: VariableReference): &quot;number&quot; | &quot;string&quot; | &quot;boolean&quot; | &quot;null&quot; | &quot;unknown&quot; | undefined;
  search(query: string): T[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/structure-editor/src/__tests__/variables.spec.ts#L27">Extrait du test</a></strong><pre><code>const catalog = createVariableCatalog(sources)</code></pre></details><details class="api-symbol"><summary><code>variableCatalog.resolve</code> · Méthode</summary><p>Recherche la description d’une variable par sa référence enregistrée.</p><pre><code>variableCatalog.resolve(ref?)

Paramètres
  ref?: VariableReference

Retour
{
    readonly status: &quot;unset&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;ambiguous&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;missing&quot;;
    readonly source?: undefined;
  } | {
    readonly status: &quot;available&quot;;
    readonly source: T;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>variableCatalog.resolve(reference)</code></pre></details><details class="api-symbol"><summary><code>variableCatalog.typeOf</code> · Méthode</summary><p>Lit le type de la variable référencée avant de proposer des opérateurs compatibles.</p><pre><code>variableCatalog.typeOf(ref)

Paramètres
  ref: VariableReference

Retour
&quot;number&quot; | &quot;string&quot; | &quot;boolean&quot; | &quot;null&quot; | &quot;unknown&quot; | undefined</code></pre><strong>Exemple d’appel</strong><pre><code>variableCatalog.typeOf(reference)</code></pre></details><details class="api-symbol"><summary><code>variableCatalog.search</code> · Méthode</summary><p>Filtre les suggestions de variables selon le texte saisi.</p><pre><code>variableCatalog.search(query)

Paramètres
  query: string

Retour
T[]</code></pre><strong>Exemple d’appel</strong><pre><code>variableCatalog.search(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>hasCapability</code> · Fonction</summary><p><a href="#usage-1">Appliquer une commande sans perdre le dernier document valide</a></p><pre><code>hasCapability(node, action)

Paramètres
  node: StructureNode
  action: StructureCapability

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/connector-builder/src/__tests__/structure.spec.ts#L54">Extrait du test</a></strong><pre><code>hasCapability(source, &#39;changeType&#39;)</code></pre></details><details class="api-symbol"><summary><code>parseStructureJson</code> · Fonction</summary><p><a href="#usage-2">Synchroniser une autre vue</a></p><pre><code>parseStructureJson(source, options?)

Paramètres
  source: string
  options?: StructureJsonOptions

Retour
unknown</code></pre><strong>Exemple d’appel</strong><pre><code>const doc = parseStructureJson(&#39;{&quot;version&quot;:&quot;1.0&quot;,&quot;rules&quot;:[]}&#39;, { maxDepth: 12 })</code></pre></details><details class="api-symbol"><summary><code>projectStructure</code> · Fonction</summary><p>Materialize a read-only view. A capability describes the source only, not a valid drop target.</p><pre><code>projectStructure&lt;Document, Context, Details&gt;(adapter, document, context, options?)

Paramètres
  adapter: StructureAdapter&lt;Document, Context, Details&gt;
  document: Document
  context: Context
  options?: StructureOptions

Retour
StructureNode&lt;Details&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L70">Extrait du test</a></strong><pre><code>projectStructure(reactionAdapter, reaction, context)</code></pre></details><details class="api-symbol"><summary><code>variablePath</code> · Fonction</summary><pre><code>variablePath({ scope, path })

Paramètres
  { scope, path }: VariableReference

Retour
string</code></pre></details><h2 id="formivue-design-structure-editor-variables" tabindex="-1"><code>@formivue-design/structure-editor/variables</code> <a class="header-anchor" href="#formivue-design-structure-editor-variables" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/variables\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>createVariableCatalog</code>, <code>variablePath</code></p><details class="api-symbol"><summary><code>VariablePicker</code> · Composant Vue</summary><pre><code>props {
  sources: readonly VariableSource[]
  current?: VariableReference
  locale?: string
  label?: string
}
Événements {
  select: (source: VariableSource) =&gt; boolean;
}</code></pre></details><h2 id="formivue-design-structure-editor-variables-css" tabindex="-1"><code>@formivue-design/structure-editor/variables.css</code> <a class="header-anchor" href="#formivue-design-structure-editor-variables-css" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/variables.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/structure-editor/variables.css&quot;</code></p><h2 id="formivue-design-structure-editor-vue" tabindex="-1"><code>@formivue-design/structure-editor/vue</code> <a class="header-anchor" href="#formivue-design-structure-editor-vue" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>StructureSource</code> · Composant Vue</summary><pre><code>props {
  source: string
  error?: string
  locale?: string
  loadMonaco?: LoadMonaco
  onEdit: (value: string) =&gt; void
  onFormat?: () =&gt; void
  restore?: string
  label?: string
  textClass?: string
  describedBy?: string
  field?: string
  allowEmpty?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>StructureTree</code> · Composant Vue</summary><pre><code>props {
  root: StructureNode
  selectedId?: string
  filterNode?: (node: StructureNode) =&gt; boolean
  navigationLocked?: boolean
  label?: string
  locale?: string
  readOnly?: boolean
  properties?: boolean
  searchable?: boolean
  dispatch?: (command: TreeCommand) =&gt; TreeResult
}
Événements {
  &#39;update:selectedId&#39;: (id: string) =&gt; boolean;
  select: (node: StructureNode) =&gt; boolean;
  command: (command: TreeCommand, result: TreeResult) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor</code> · Fonction</summary><pre><code>useSourceEditor(props, hooks?)

Paramètres
  props: SourceProps
  hooks?: {
  toolbarClass?: string;
  suggest?: (source: string) =&gt; void;
  clear?: () =&gt; void;
}

Retour
{
  render: (toolbar?: VNodeChild, onKeydown?: (event: KeyboardEvent) =&gt; void) =&gt; VNode&lt;RendererNode, RendererElement, {
    [key: string]: any;
  }&gt;[];
  selection: () =&gt; number[];
  replace: (start: number, end: number, value: string) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor.render</code> · Méthode</summary><p>Construit la vue de l’éditeur avec barre d’outils et gestion du clavier facultatives.</p><pre><code>useSourceEditor.render(toolbar?, onKeydown?)

Paramètres
  toolbar?: VNodeChild
  onKeydown?: (event: KeyboardEvent) =&gt; void

Retour
VNode&lt;RendererNode, RendererElement, {
    [key: string]: any;
  }&gt;[]</code></pre><strong>Exemple d’appel</strong><pre><code>useSourceEditor.render()</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor.selection</code> · Méthode</summary><p>Lit la plage de texte sélectionnée avant insertion d’une variable.</p><pre><code>useSourceEditor.selection()

Paramètres
  Aucun

Retour
number[]</code></pre><strong>Exemple d’appel</strong><pre><code>useSourceEditor.selection()</code></pre></details><details class="api-symbol"><summary><code>useSourceEditor.replace</code> · Méthode</summary><p>Remplace une plage par positions de caractères. Deux positions identiques insèrent du texte.</p><pre><code>useSourceEditor.replace(start, end, value)

Paramètres
  start: number
  end: number
  value: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useSourceEditor.replace(0, 4, &#39;city&#39;)</code></pre></details><h2 id="formivue-design-structure-editor-styles-css" tabindex="-1"><code>@formivue-design/structure-editor/styles.css</code> <a class="header-anchor" href="#formivue-design-structure-editor-styles-css" aria-label="Permalink to &quot;\`@formivue-design/structure-editor/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/structure-editor/styles.css&quot;</code></p>`,43)])])}const g=r(o,[["render",n]]);export{m as __pageData,g as default};
