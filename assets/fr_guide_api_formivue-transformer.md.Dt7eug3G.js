import{_ as e,o as t,c as o,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const d=JSON.parse('{"title":"@formivue-design/formivue-transformer","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-transformer"},"relativePath":"fr/guide/api/formivue-transformer.md","filePath":"fr/guide/api/[pkg].md"}'),s={name:"fr/guide/api/formivue-transformer.md"};function i(r,n,m,u,c,p){return t(),o("div",null,[...n[0]||(n[0]=[a(`<h1 id="formivue-design-formivue-transformer" tabindex="-1">@formivue-design/formivue-transformer <a class="header-anchor" href="#formivue-design-formivue-transformer" aria-label="Permalink to &quot;@formivue-design/formivue-transformer&quot;">​</a></h1><p>Convertir l’arbre avec <code>transformToSchema</code> ou <code>transformToFormDocuments</code> et compiler les documents pour Vue.</p><h2 id="usage-1" tabindex="-1">Choisir une conversion <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choisir une conversion {#usage-1}&quot;">​</a></h2><p><code>transformToSchema</code> recherche la racine <code>Form</code> et parcourt les enfants <code>Field</code>. Il sépare la mise en page et le schéma. Les clés des propriétés viennent du nom du champ ou de son identifiant à défaut. Si l’export est vide, vérifiez le nom de la racine. Si deux champs se remplacent, vérifiez leurs noms dans le même objet.</p><p><code>transformToTreeNode</code> reconstruit les nœuds depuis un export. Les identifiants <code>x-designable-id</code> rétablissent l’identité du canevas. Dans un tableau, le premier enfant représente le modèle <code>items</code>. Lors d’un aller-retour, vérifiez aussi les enfants du modèle et l’ordre des autres propriétés.</p><p><code>transformToFormDocuments</code> part de l’arbre. <code>splitFormSchema</code> part d’un export existant. Les deux permettent de séparer interface, schéma de données et valeurs. Pour charger trois fichiers déjà séparés, fournissez leur texte à <code>parseFormDocuments</code> sous les clés <code>ui</code>, <code>dataSchema</code> et <code>data</code>. <code>stringifyFormDocuments</code> effectue la conversion inverse.</p><h2 id="usage-2" tabindex="-1">Compiler ou ouvrir une session <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Compiler ou ouvrir une session {#usage-2}&quot;">​</a></h2><p><code>compileFormDocuments</code> vérifie les nœuds et leurs liaisons contre le schéma. Fournissez <code>hasComponent</code> pour contrôler les noms disponibles et <code>contracts</code> pour les composants spécialisés. Un chemin manquant, un type incompatible et un composant absent demandent des corrections différentes. Consultez le chemin et le code du diagnostic avant de modifier le JSON.</p><p><code>createFormDocument</code> ajoute les valeurs et crée une session vivante. Donnez <code>form</code> à <code>FormProvider</code>, <code>formProps</code> à la mise en page, <code>schema</code> et <code>scope</code> à <code>SchemaField</code>. Pour changer de langue, utilisez <code>session.setLocale</code> puis relisez le schéma. Exportez les données validées avant de libérer la session.</p><p><code>assertSafeDocumentUi</code> vérifie les métadonnées de rendu à l’import. Une erreur <code>untrusted_rendering</code> demande d’examiner la propriété signalée. Gardez les restrictions par défaut pour les fichiers externes. Le choix <code>trusted</code> appartient à l’application qui contrôle la provenance du contenu.</p><h2 id="usage-3" tabindex="-1">Faire évoluer plusieurs variantes <a class="header-anchor" href="#usage-3" aria-label="Permalink to &quot;Faire évoluer plusieurs variantes {#usage-3}&quot;">​</a></h2><p><code>createFormDocumentProject</code> fixe une base commune. <code>createFormDocumentVariant</code> retourne un projet enrichi, donc conservez le résultat. <code>exportFormDocumentVariant</code> matérialise les trois documents d’une variante nommée. Lors d’un renommage, contrôlez les propriétés imbriquées, les liaisons de colonnes et les valeurs déjà saisies dans chaque variante.</p><p><code>createExtensionRegistry</code> rassemble séparément composants de conception, composants de rendu, éditeurs et contrats. Les doublons de noms dans un même registre provoquent une erreur. Ajoutez soit une famille spécialisée, soit l’ensemble qui l’inclut. Partagez le même choix d’extensions entre l’import et la compilation.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Séparez un export de canevas et fournissez une valeur initiale. Exportez les documents modifiés avant de libérer la session. <code>splitFormSchema</code> renvoie <code>ui</code>, <code>dataSchema</code> et <code>data</code>. <code>createFormDocument</code> en fait une session donnant accès au formulaire et au schéma compilé.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  splitFormSchema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createFormDocument,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ISchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/json-schema&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ISchema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  properties: { city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> session</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createFormDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  splitFormSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ schema }, { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">try</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  session.form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(session.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">exportDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">().data)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">finally</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  session.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">dispose</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Créer une variante et sérialiser ses trois fichiers. Le formulaire de référence conserve ses données.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  splitFormSchema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  assertSafeDocumentUi,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  visitUiNodes,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  generateFormDataSchema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createFormDocumentProject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createFormDocumentVariant,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  exportFormDocumentVariant,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  stringifyFormDocuments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parseFormDocuments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  compileFormDocuments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> docs</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> splitFormSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    schema: {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      properties: { city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Paris&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">assertSafeDocumentUi</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs.ui)</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">visitUiNodes</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs.ui, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">node</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(node.bind))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">generateFormDataSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs.ui))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> project</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createFormDocumentProject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(docs)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> next</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createFormDocumentVariant</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(project, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> variant</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> exportFormDocumentVariant</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(next, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">variant.data.city </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;Lyon&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> files</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> stringifyFormDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(variant)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> restored</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseFormDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(files)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">compileFormDocuments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(restored).schema, docs.data.city)</span></span></code></pre></div><p><a href="./json-schema.html"><code>@formivue/json-schema</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-formivue-transformer-1" tabindex="-1"><code>@formivue-design/formivue-transformer</code> <a class="header-anchor" href="#formivue-design-formivue-transformer-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-transformer\`&quot;">​</a></h2><details class="api-symbol"><summary><code>assertSafeDocumentCanvas</code> · Fonction</summary><pre><code>assertSafeDocumentCanvas(canvas, { trusted }?, formName?)

Paramètres
  canvas: unknown
  { trusted }?: DocumentTrustOptions
  formName?: string

Retour
void</code></pre></details><details class="api-symbol"><summary><code>assertSafeDocumentUi</code> · Fonction</summary><p><a href="#usage-2">Compiler ou ouvrir une session</a></p><pre><code>assertSafeDocumentUi(ui, options?)

Paramètres
  ui: UiDocument
  options?: DocumentTrustOptions

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>assertSafeDocumentUi(docs.ui)</code></pre></details><details class="api-symbol"><summary><code>canvasReconciliationChoices</code> · Export</summary><pre><code>canvasReconciliationChoices: {
  readonly rename: readonly [&quot;keep&quot;, &quot;follow&quot;];
  readonly added: readonly [&quot;add&quot;, &quot;separate&quot;, &quot;defer&quot;];
  readonly removed: readonly [&quot;detach&quot;, &quot;retain&quot;];
  readonly type: readonly [&quot;retain&quot;, &quot;adopt&quot;];
  readonly incompatible: readonly [&quot;retain&quot;, &quot;adopt&quot;];
}</code></pre></details><details class="api-symbol"><summary><code>chooseCanvasAction</code> · Fonction</summary><pre><code>chooseCanvasAction(change, path, choices?)

Paramètres
  change: CanvasBindingChange
  path: DocumentDataPath
  choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;

Retour
CanvasReconciliationChoice</code></pre></details><details class="api-symbol"><summary><code>compileFormDocuments</code> · Fonction</summary><p><a href="#usage-2">Compiler ou ouvrir une session</a></p><pre><code>compileFormDocuments({ ui, dataSchema }, { contracts, hasComponent, schemaValidation, locale, trusted }?)

Paramètres
  { ui, dataSchema }: Pick&lt;FormDocuments, &#39;ui&#39; | &#39;dataSchema&#39;&gt;
  { contracts, hasComponent, schemaValidation, locale, trusted }?: CompileFormDocumentOptions

Retour
{
  availableLocales: readonly string[];
  locale: string;
  form: JsonObject;
  schema: {
    type: &quot;object&quot;;
    properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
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
    }&gt;&gt;;
    version?: string | (string &amp; {});
    name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
    title?: any;
    description?: any;
    default?: any;
    readOnly?: boolean | (string &amp; {});
    writeOnly?: boolean | (string &amp; {});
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
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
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
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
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
    &quot;x-actions&quot;?: (string &amp; {}) | import(&quot;@formivue/actions&quot;).ActionDocument;
    &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
    &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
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
  rowKeys: DocumentRowKey[];
  dependencies: DocumentDependency[];
  rowBindings: Map&lt;string, {
    path: readonly (string | null)[];
    columns: Record&lt;string, string[]&gt;;
  }&gt;;
  diagnostics: DocumentIssue[];
  validateBindings(data: JsonObject): DocumentIssue[];
}</code></pre><strong>Exemple d’appel</strong><pre><code>compileFormDocuments(restored)</code></pre></details><details class="api-symbol"><summary><code>compileFormDocuments.validateBindings</code> · Méthode</summary><p>Vérifie les données courantes face aux liaisons compilées avant soumission.</p><pre><code>compileFormDocuments.validateBindings(data)

Paramètres
  data: JsonObject

Retour
DocumentIssue[]</code></pre><strong>Exemple d’appel</strong><pre><code>compileFormDocuments.validateBindings(form.values)</code></pre></details><details class="api-symbol"><summary><code>createDocumentContractRegistry</code> · Fonction</summary><pre><code>createDocumentContractRegistry(extensions?)

Paramètres
  extensions?: readonly DocumentContractExtension[]

Retour
DocumentContractRegistry</code></pre><strong>Exemple d’appel</strong><pre><code>const contracts = createDocumentContractRegistry([advancedDocumentContracts])</code></pre></details><details class="api-symbol"><summary><code>createExtensionRegistry</code> · Fonction</summary><p>Build an isolated registry in host order. No global installation or mutation of plugins.</p><p><a href="#usage-3">Faire évoluer plusieurs variantes</a></p><pre><code>createExtensionRegistry&lt;M = unknown, D = M, S extends {
  id: string;
} = {
  id: string;
}, E = M&gt;(extensions?)

Paramètres
  extensions?: readonly FormivueExtension&lt;M, D, S, E&gt;[]

Retour
{
  materials: Record&lt;string, M&gt;;
  components: Record&lt;string, D&gt;;
  settings: Record&lt;string, E&gt;;
  palette: ExtensionPaletteGroup[];
  sections: S[];
  documentContracts: DocumentContractRegistry;
}</code></pre><strong>Exemple d’appel</strong><pre><code>const registry = createExtensionRegistry([chartExtension])</code></pre></details><details class="api-symbol"><summary><code>createFormDocument</code> · Fonction</summary><p><a href="#usage-2">Compiler ou ouvrir une session</a></p><pre><code>createFormDocument(documents, options?)

Paramètres
  documents: FormDocuments
  options?: CompileFormDocumentOptions &amp; {
  revision?: number;
}

Retour
{
  form: import(&quot;@formivue/core&quot;).Form&lt;{
    [x: string]: any;
  }&gt;;
  scope: {
    $document: {
      read(pointer: string, base?: string[], columns?: Record&lt;string, string[]&gt;): JsonValue;
    };
  };
  readonly revision: number;
  readonly conflicts: string[];
  readonly issues: DocumentIssue[];
  exportData(): JsonObject;
  validateDraft: () =&gt; JsonObject;
  replaceData: (data: unknown, nextRevision?: number) =&gt; {
    revision: number;
    conflicts: string[];
  };
  applyPatch(update: {
    baseRevision: number;
    revision: number;
    operations: readonly import(&quot;@formivue/json-schema&quot;).JsonPatchOperation[];
  }): {
    revision: number;
    conflicts: string[];
  };
  resolveConflicts(keepDraft: boolean): void;
  dispose(): void;
} &amp; {
  availableLocales: readonly string[];
  locale: string;
  formProps: JsonObject;
  schema: {
    type: &quot;object&quot;;
    properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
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
    }&gt;&gt;;
    version?: string | (string &amp; {});
    name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
    title?: any;
    description?: any;
    default?: any;
    readOnly?: boolean | (string &amp; {});
    writeOnly?: boolean | (string &amp; {});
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
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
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
      &quot;x-actions&quot;?: import(&quot;@formivue/actions&quot;).ActionDocument;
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
    &quot;x-actions&quot;?: (string &amp; {}) | import(&quot;@formivue/actions&quot;).ActionDocument;
    &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
    &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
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
  diagnostics: DocumentIssue[];
  setLocale(locale?: string): void;
  exportDocuments(): FormDocuments;
}</code></pre><strong>Exemple d’appel</strong><pre><code>const session = createFormDocument(
  splitFormSchema({ schema }, { city: &#39;Lyon&#39; }),
)</code></pre></details><details class="api-symbol"><summary><code>createFormDocumentProject</code> · Fonction</summary><p><a href="#usage-3">Faire évoluer plusieurs variantes</a></p><pre><code>createFormDocumentProject(source, options?)

Paramètres
  source: UiDocument | FormDocuments
  options?: ProjectOptions

Retour
FormDocumentProject</code></pre><strong>Exemple d’appel</strong><pre><code>const project = createFormDocumentProject(docs)</code></pre></details><details class="api-symbol"><summary><code>createFormDocumentVariant</code> · Fonction</summary><p><a href="#usage-3">Faire évoluer plusieurs variantes</a></p><pre><code>createFormDocumentVariant(project, name, from?)

Paramètres
  project: FormDocumentProject
  name: string
  from?: string

Retour
FormDocumentProject</code></pre><strong>Exemple d’appel</strong><pre><code>const next = createFormDocumentVariant(project, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>createTranslationEditor</code> · Fonction</summary><p>Local edits only. Never persist a resolved label from a fallback or a reference.</p><pre><code>createTranslationEditor&lt;T extends TranslationTarget&gt;(target, options?)

Paramètres
  target: T
  options?: TranslationEditorOptions

Retour
TranslationEditor&lt;T[&#39;kind&#39;]&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-translation-editor.spec.ts#L61">Extrait du test</a></strong><pre><code>const editor = createTranslationEditor(
    { kind: &#39;ui&#39;, node: original, property: &#39;props.placeholder&#39; },
    { i18n },
  )</code></pre></details><details class="api-symbol"><summary><code>createTranslationPreviews</code> · Fonction</summary><p>Index the schema once for the whole matrix. Match constants without coercion.</p><pre><code>createTranslationPreviews(options)

Paramètres
  options: TranslationEditorOptions

Retour
{
  forBinding: (binding?: TranslationModel[&quot;binding&quot;], rows?: TranslationModel[&quot;rows&quot;]) =&gt; {
    branch: (node: DataSchema) =&gt; Record&lt;string, unknown&gt;;
    preview: (target: TranslationTarget) =&gt; (rows?: readonly {
      locale: string;
      mode: TranslationEdit[&quot;mode&quot;];
      text?: string;
    }[]) =&gt; TranslationOrigin[];
  };
  branch: (node: DataSchema) =&gt; Record&lt;string, unknown&gt;;
  preview: (target: TranslationTarget) =&gt; (rows?: readonly {
    locale: string;
    mode: TranslationEdit[&quot;mode&quot;];
    text?: string;
  }[]) =&gt; TranslationOrigin[];
}</code></pre></details><details class="api-symbol"><summary><code>translationPreviews.forBinding</code> · Méthode</summary><p>Calcule les informations d’aperçu d’une liaison dans le contexte des lignes répétées.</p><pre><code>translationPreviews.forBinding(binding?, rows?)

Paramètres
  binding?: TranslationModel[&quot;binding&quot;]
  rows?: TranslationModel[&quot;rows&quot;]

Retour
{
    branch: (node: DataSchema) =&gt; Record&lt;string, unknown&gt;;
    preview: (target: TranslationTarget) =&gt; (rows?: readonly {
      locale: string;
      mode: TranslationEdit[&quot;mode&quot;];
      text?: string;
    }[]) =&gt; TranslationOrigin[];
  }</code></pre><strong>Exemple d’appel</strong><pre><code>translationPreviews.forBinding(binding, rows)</code></pre></details><details class="api-symbol"><summary><code>translationPreviews.branch</code> · Méthode</summary><p>Examine les cibles de traduction sous une branche sélectionnée.</p><pre><code>translationPreviews.branch(node)

Paramètres
  node: DataSchema

Retour
Record&lt;string, unknown&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>translationPreviews.branch(node)</code></pre></details><details class="api-symbol"><summary><code>translationPreviews.preview</code> · Méthode</summary><p>Prépare un aperçu de la traduction ciblée avant validation des messages.</p><pre><code>translationPreviews.preview(target)

Paramètres
  target: TranslationTarget

Retour
(rows?: readonly {
    locale: string;
    mode: TranslationEdit[&quot;mode&quot;];
    text?: string;
  }[]) =&gt; TranslationOrigin[]</code></pre><strong>Exemple d’appel</strong><pre><code>translationPreviews.preview(target)</code></pre></details><details class="api-symbol"><summary><code>createTranslationReport</code> · Fonction</summary><p>Inventory only presentation owners. Never inspect data, defaults or arbitrary props.</p><pre><code>createTranslationReport(documents, options?)

Paramètres
  documents: Pick&lt;FormDocuments, &#39;ui&#39; | &#39;dataSchema&#39;&gt;
  options?: CompileFormDocumentOptions

Retour
{
  coverage: {
    hidden: number;
    explicit: number;
    inherited: number;
    fallback: number;
    missing: number;
    locale: string;
    total: number;
    covered: number;
  }[];
  records: TranslationRecord[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/translation-report.spec.ts#L49">Extrait du test</a></strong><pre><code>const { records, coverage } = createTranslationReport(docs, { trusted: true })</code></pre></details><details class="api-symbol"><summary><code>defaultCanvasRenameChoice</code> · Fonction</summary><pre><code>defaultCanvasRenameChoice(path, change)

Paramètres
  path: DocumentDataPath
  change: CanvasBindingChange

Retour
CanvasRenameChoice</code></pre></details><details class="api-symbol"><summary><code>exportFormDocumentVariant</code> · Fonction</summary><p><a href="#usage-3">Faire évoluer plusieurs variantes</a></p><pre><code>exportFormDocumentVariant(project, name, options?)

Paramètres
  project: FormDocumentProject
  name: string
  options?: CompileFormDocumentOptions

Retour
FormDocuments</code></pre><strong>Exemple d’appel</strong><pre><code>const variant = exportFormDocumentVariant(next, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>filterDocumentCanvas</code> · Fonction</summary><pre><code>filterDocumentCanvas(canvas, options?, formName?)

Paramètres
  canvas: ITreeNode
  options?: DocumentTrustOptions
  formName?: string

Retour
ITreeNode</code></pre></details><details class="api-symbol"><summary><code>generateFormDataSchema</code> · Fonction</summary><p>Derives the schema from the UI&#39;s declared data dependencies.</p><pre><code>generateFormDataSchema(ui, options?)

Paramètres
  ui: UiDocument
  options?: CompileFormDocumentOptions

Retour
FormDocuments[&#39;dataSchema&#39;]</code></pre><strong>Exemple d’appel</strong><pre><code>generateFormDataSchema(docs.ui)</code></pre></details><details class="api-symbol"><summary><code>materializedCanvasPath</code> · Fonction</summary><pre><code>materializedCanvasPath(change, history)

Paramètres
  change: CanvasBindingChange
  history: readonly DocumentPropertyChange[]

Retour
DocumentDataPath</code></pre></details><details class="api-symbol"><summary><code>materializeFormDocumentVariant</code> · Fonction</summary><p>Resolves a draft variant&#39;s UI without validating its example values.</p><pre><code>materializeFormDocumentVariant(project, name, options?)

Paramètres
  project: FormDocumentProject
  name: string
  options?: CompileFormDocumentOptions

Retour
FormDocuments</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L778">Extrait du test</a></strong><pre><code>const historical = materializeFormDocumentVariant(
      restored.project.value,
      &#39;Historical&#39;,
    )</code></pre></details><details class="api-symbol"><summary><code>moveFormDocumentProperty</code> · Fonction</summary><pre><code>moveFormDocumentProperty(project, name, change, options?)

Paramètres
  project: FormDocumentProject
  name: string
  change: DocumentPropertyMove
  options?: CompileFormDocumentOptions

Retour
{
  project: FormDocumentProject;
  impact: {
    from: string;
    to: string;
    componentIds: string[];
    createdObjects: string[];
    dependencies: DocumentDependency[];
  };
}</code></pre></details><details class="api-symbol"><summary><code>parseDocumentBindingExpression</code> · Fonction</summary><pre><code>parseDocumentBindingExpression(value)

Paramètres
  value: string

Retour
string | undefined</code></pre></details><details class="api-symbol"><summary><code>parseFormDocuments</code> · Fonction</summary><p><a href="#usage-1">Choisir une conversion</a></p><pre><code>parseFormDocuments(files, options?)

Paramètres
  files: FormDocumentJson
  options?: DocumentTrustOptions

Retour
FormDocuments</code></pre><strong>Exemple d’appel</strong><pre><code>const restored = parseFormDocuments(files)</code></pre></details><details class="api-symbol"><summary><code>planVariantReconciliation</code> · Fonction</summary><pre><code>planVariantReconciliation(history, changes, choices?)

Paramètres
  history: readonly DocumentPropertyChange[]
  changes: readonly CanvasBindingChange[]
  choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;

Retour
VariantReconciliation</code></pre></details><details class="api-symbol"><summary><code>prepareFormDocumentReconciliation</code> · Fonction</summary><p>Compare a canvas generation with the canonical UI before adopting it.</p><pre><code>prepareFormDocumentReconciliation(project, documents, options?)

Paramètres
  project: FormDocumentProject
  documents: FormDocuments
  options?: CompileFormDocumentOptions

Retour
{
  changes: CanvasBindingChange[];
  migrate: (variant: Pick&lt;FormDocumentVariant, &quot;renames&quot; | &quot;uiOverrides&quot; | &quot;dataSchema&quot; | &quot;data&quot;&gt;, choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;, canonical?: boolean, { restoreMissingSchema, applied }?: {
    restoreMissingSchema?: boolean;
    applied?: Pick&lt;FormDocumentVariant, &quot;dataSchema&quot; | &quot;data&quot; | &quot;renames&quot;&gt;;
  }) =&gt; {
    ui: UiDocument;
    uiOverrides: CanvasNodeOverride[];
    renames: readonly DocumentPropertyChange[];
    dataChanges: Pick&lt;FormDocuments, &quot;dataSchema&quot; | &quot;data&quot;&gt;;
  };
  resolve(choices?: Readonly&lt;Record&lt;string, Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;&gt;&gt;): {
    project: FormDocumentProject;
    diagnostics: {
      variant: string;
      issues: readonly DocumentIssue[];
    }[];
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L675">Extrait du test</a></strong><pre><code>prepareFormDocumentReconciliation(project, canvas)</code></pre></details><details class="api-symbol"><summary><code>prepareFormDocumentReconciliation.migrate</code> · Méthode</summary><p>Applique les décisions de chemins à une variante pendant la migration du schéma.</p><pre><code>prepareFormDocumentReconciliation.migrate(variant, choices?, canonical?, { restoreMissingSchema, applied }?)

Paramètres
  variant: Pick&lt;FormDocumentVariant, &quot;renames&quot; | &quot;uiOverrides&quot; | &quot;dataSchema&quot; | &quot;data&quot;&gt;
  choices?: Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;
  canonical?: boolean
  { restoreMissingSchema, applied }?: {
    restoreMissingSchema?: boolean;
    applied?: Pick&lt;FormDocumentVariant, &quot;dataSchema&quot; | &quot;data&quot; | &quot;renames&quot;&gt;;
  }

Retour
{
    ui: UiDocument;
    uiOverrides: CanvasNodeOverride[];
    renames: readonly DocumentPropertyChange[];
    dataChanges: Pick&lt;FormDocuments, &quot;dataSchema&quot; | &quot;data&quot;&gt;;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>prepareFormDocumentReconciliation.migrate(variant, choices)</code></pre></details><details class="api-symbol"><summary><code>prepareFormDocumentReconciliation.resolve</code> · Méthode</summary><p>Résout les correspondances en attente avant acceptation des documents réconciliés.</p><pre><code>prepareFormDocumentReconciliation.resolve(choices?)

Paramètres
  choices?: Readonly&lt;Record&lt;string, Readonly&lt;Record&lt;string, CanvasReconciliationChoice&gt;&gt;&gt;&gt;

Retour
{
    project: FormDocumentProject;
    diagnostics: {
      variant: string;
      issues: readonly DocumentIssue[];
    }[];
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L675">Extrait du test</a></strong><pre><code>const result = prepareFormDocumentReconciliation(project, canvas).resolve()</code></pre></details><details class="api-symbol"><summary><code>reconcileFormDocumentProject</code> · Fonction</summary><p>Rechecks the saved variants against the next canvas export before adopting it.</p><pre><code>reconcileFormDocumentProject(project, documents, options?)

Paramètres
  project: FormDocumentProject
  documents: FormDocuments
  options?: CompileFormDocumentOptions

Retour
{
  project: FormDocumentProject;
  diagnostics: {
    variant: string;
    issues: readonly DocumentIssue[];
  }[];
}</code></pre></details><details class="api-symbol"><summary><code>reconcileVariantData</code> · Fonction</summary><pre><code>reconcileVariantData(draft, plan)

Paramètres
  draft: FormDocuments[&#39;data&#39;]
  plan: VariantReconciliation

Retour
import(&quot;@formivue/json-schema&quot;).JsonObject</code></pre></details><details class="api-symbol"><summary><code>reconcileVariantSchema</code> · Fonction</summary><pre><code>reconcileVariantSchema(draft, plan)

Paramètres
  draft: FormDocuments[&#39;dataSchema&#39;]
  plan: VariantReconciliation

Retour
{
  [keyword: string]: unknown;
  &#39;x-i18n&#39;?: import(&quot;@formivue/json-schema&quot;).DocumentTranslations&lt;import(&quot;@formivue/json-schema&quot;).DataText&gt;;
  type?: string | string[];
  properties?: Record&lt;string, DataSchema&gt;;
  items?: DataSchema;
  prefixItems?: DataSchema[];
  required?: string[];
  $ref?: string;
  allOf?: DataSchema[];
  anyOf?: DataSchema[];
  oneOf?: DataSchema[];
}</code></pre></details><details class="api-symbol"><summary><code>refreshDocumentFields</code> · Fonction</summary><pre><code>refreshDocumentFields(form, before, after)

Paramètres
  form: Form
  before: ISchema
  after: ISchema

Retour
void</code></pre></details><details class="api-symbol"><summary><code>renameFormDocumentProperty</code> · Fonction</summary><p>Prepares a validated project and report without mutating the input project or its sessions.</p><pre><code>renameFormDocumentProperty(project, name, { path, key }, options?)

Paramètres
  project: FormDocumentProject
  name: string
  { path, key }: DocumentPropertyRename
  options?: CompileFormDocumentOptions

Retour
{
  project: FormDocumentProject;
  impact: {
    from: string;
    to: string;
    componentIds: string[];
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L625">Extrait du test</a></strong><pre><code>renameFormDocumentProperty(
    project,
    &#39;uk&#39;,
    { path: [&#39;city&#39;], key: &#39;town&#39; },
    { locale: &#39;en&#39; },
  )</code></pre></details><details class="api-symbol"><summary><code>replaceCanvasUiTranslations</code> · Fonction</summary><p>Replace the view layer only, preserving the original locale spelling and model texts.</p><pre><code>replaceCanvasUiTranslations(translations, updated?)

Paramètres
  translations: unknown
  updated?: UiTranslations

Retour
Record&lt;string, {
  field?: import(&quot;@formivue/json-schema&quot;).DataText;
  props?: Partial&lt;Record&lt;keyof typeof uiTextShape.props, string&gt;&gt;;
} &amp; import(&quot;@formivue/json-schema&quot;).DataText&gt;</code></pre></details><details class="api-symbol"><summary><code>splitCanvasTranslations</code> · Fonction</summary><pre><code>splitCanvasTranslations(translations?, isVoid?)

Paramètres
  translations?: unknown
  isVoid?: boolean

Retour
{
  model: import(&quot;@formivue/json-schema&quot;).DocumentTranslations&lt;import(&quot;@formivue/json-schema&quot;).DataText&gt;;
  ui: UiTranslations;
}</code></pre></details><details class="api-symbol"><summary><code>splitFormSchema</code> · Fonction</summary><p><a href="#usage-1">Choisir une conversion</a></p><pre><code>splitFormSchema(legacy, values?, { contracts }?)

Paramètres
  legacy: IFormivueSchema
  values?: JsonObject
  { contracts }?: DocumentContractOptions

Retour
FormDocuments</code></pre><strong>Exemple d’appel</strong><pre><code>const docs = splitFormSchema(
  {
    schema: {
      type: &#39;object&#39;,
      properties: { city: { type: &#39;string&#39;, &#39;x-component&#39;: &#39;Input&#39; } },
    },
  },
  { city: &#39;Paris&#39; },
)</code></pre></details><details class="api-symbol"><summary><code>stringifyFormDocuments</code> · Fonction</summary><p><a href="#usage-1">Choisir une conversion</a></p><pre><code>stringifyFormDocuments({ ui, dataSchema, data })

Paramètres
  { ui, dataSchema, data }: FormDocuments

Retour
FormDocumentJson</code></pre><strong>Exemple d’appel</strong><pre><code>const files = stringifyFormDocuments(variant)</code></pre></details><details class="api-symbol"><summary><code>transformToFormDocuments</code> · Fonction</summary><p><a href="#usage-1">Choisir une conversion</a></p><pre><code>transformToFormDocuments(tree, values?, options?)

Paramètres
  tree: ITreeNode
  values?: JsonObject
  options?: DocumentContractOptions

Retour
FormDocuments</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L617">Extrait du test</a></strong><pre><code>const docs = transformToFormDocuments(tree, { city: &#39;Paris&#39; })</code></pre></details><details class="api-symbol"><summary><code>transformToSchema</code> · Fonction</summary><p><a href="#usage-1">Choisir une conversion</a></p><pre><code>transformToSchema(node, options?)

Paramètres
  node: ITreeNode
  options?: ITransformerOptions

Retour
IFormivueSchema</code></pre><strong>Exemple d’appel</strong><pre><code>transformToSchema(canvas)</code></pre></details><details class="api-symbol"><summary><code>transformToTreeNode</code> · Fonction</summary><p><a href="#usage-1">Choisir une conversion</a></p><pre><code>transformToTreeNode(formivue?, options?)

Paramètres
  formivue?: IFormivueSchema
  options?: ITransformerOptions

Retour
ITreeNode</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-trust.spec.ts#L139">Extrait du test</a></strong><pre><code>const tree = transformToTreeNode(exported, {
    designableFormName: &#39;CustomForm&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>translationPreview</code> · Fonction</summary><p>Prepare once per dialog. Apply draft rows before resolving any fallback.</p><pre><code>translationPreview(target, options)

Paramètres
  target: TranslationTarget
  options: TranslationEditorOptions

Retour
(rows?: readonly {
  locale: string;
  mode: TranslationEdit[&quot;mode&quot;];
  text?: string;
}[]) =&gt; TranslationOrigin[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-translation-editor.spec.ts#L240">Extrait du test</a></strong><pre><code>const preview = translationPreview(target, options)</code></pre></details><details class="api-symbol"><summary><code>translationProperties</code> · Fonction</summary><p>Enumerates legal annotation paths, not the material&#39;s supported settings.</p><pre><code>translationProperties&lt;K extends keyof Owners&gt;(kind)

Paramètres
  kind: K

Retour
Extract&lt;TranslationTarget, {
  kind: K;
}&gt;[&quot;property&quot;][]</code></pre></details><details class="api-symbol"><summary><code>uiTextShape</code> · Export</summary><pre><code>uiTextShape: {
  readonly field: {
    readonly title: true;
    readonly description: true;
  };
  readonly props: {
    readonly placeholder: true;
    readonly label: true;
    readonly &#39;aria-label&#39;: true;
    readonly tooltip: true;
    readonly help: true;
    readonly text: true;
    readonly title: true;
    readonly description: true;
  };
}</code></pre></details><details class="api-symbol"><summary><code>visitUiNodes</code> · Fonction</summary><pre><code>visitUiNodes(ui, visit)

Paramètres
  ui: UiDocument
  visit: (node: UiDocumentNode, scope: DocumentDataPath, path: DocumentDataPath, parent?: UiDocumentNode) =&gt; void

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>visitUiNodes(docs.ui, (node) =&gt; console.log(node.bind))</code></pre></details>`,68)])])}const h=e(s,[["render",i]]);export{d as __pageData,h as default};
