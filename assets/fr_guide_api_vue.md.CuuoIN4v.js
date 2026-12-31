import{_ as o,o as a,c as t,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/vue","description":"","frontmatter":{},"headers":[],"params":{"pkg":"vue"},"relativePath":"fr/guide/api/vue.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/vue.md"};function r(i,e,c,d,l,p){return a(),t("div",null,[...e[0]||(e[0]=[s(`<h1 id="formivue-vue" tabindex="-1">@formivue/vue <a class="header-anchor" href="#formivue-vue" aria-label="Permalink to &quot;@formivue/vue&quot;">​</a></h1><p>Fournir le formulaire via <code>FormProvider</code> et monter les champs avec les <a href="./../vue-components.html">composants Vue</a>.</p><h2 id="usage-1" tabindex="-1">Où créer le formulaire <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Où créer le formulaire {#usage-1}&quot;">​</a></h2><p><code>FormProvider</code> expose l’instance à tous les descendants du même sous-arbre. Créez-la une fois dans <code>setup</code> pour que le rendu conserve champs et messages. La fabrique <code>createForm</code> exportée par cette bibliothèque applique <code>markRaw</code>. Celle de <code>@formivue/core</code> convient également si vous conservez l’instance hors d’un objet réactif Vue.</p><p><code>useForm</code> renvoie une référence Vue. Dans le script, utilisez <code>formRef.value</code>. Le slot de <code>FormConsumer</code> reçoit directement le modèle sous la clé <code>form</code>. Pour conserver un modèle partagé en quittant une étape, <code>retain</code> empêche le fournisseur d’appeler son démontage automatique. L’hôte devient responsable de sa libération finale.</p><h2 id="usage-2" tabindex="-1">Relier le schéma aux contrôles <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Relier le schéma aux contrôles {#usage-2}&quot;">​</a></h2><p><code>createSchemaField</code> reçoit une table de composants. Ses clés doivent correspondre aux noms de <code>x-component</code> et <code>x-decorator</code>, y compris la casse. Réutilisez le composant <code>SchemaField</code> retourné pour plusieurs données en plaçant chaque rendu sous son propre fournisseur. Une valeur présente sans contrôle visible invite à vérifier le registre puis le mode d’affichage du champ.</p><p><code>connect</code> compose des adaptations autour d’un contrôle Vue. Utilisez <code>mapProps</code> pour traduire les propriétés du champ dans le vocabulaire du contrôle, par exemple sa source de choix. <code>mapReadPretty</code> fournit le composant de consultation. Testez ce rendu avec une valeur vide puis avec une valeur dont le libellé diffère du code stocké.</p><p><code>useField</code> donne accès au modèle actif et <code>useFieldSchema</code> à sa définition. Dans un contrôle répété, lisez ces références au moment de l’action. Une adresse capturée au montage peut désigner une autre ligne après un déplacement. Pour un composant qui lit directement l’état observable dans son rendu, utilisez <code>observer</code> de <code>@formivue/reactive-vue</code>.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Montez le formulaire et son enfant dans le même fournisseur. Le slot peut lire l’instance créée par le moteur. <code>FormProvider</code> reçoit l’instance du moteur via <code>form</code>. Ses descendants peuvent appeler <code>useForm()</code> dans setup. Montez le composant Summary pour une seule instance de formulaire.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { FormProvider, FormConsumer } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Summary</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    FormProvider,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    { form },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">        h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(FormConsumer, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;p&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, form.values.city) }),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  )</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-vue-1" tabindex="-1"><code>@formivue/vue</code> <a class="header-anchor" href="#formivue-vue-1" aria-label="Permalink to &quot;\`@formivue/vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>actionTypes</code> · Export</summary><pre><code>actionTypes: Readonly&lt;{
  readonly visible: &quot;boolean&quot;;
  readonly hidden: &quot;boolean&quot;;
  readonly required: &quot;boolean&quot;;
  readonly title: &quot;string&quot;;
  readonly description: &quot;string&quot;;
  readonly display: &quot;string&quot;;
  readonly pattern: &quot;string&quot;;
  readonly value: &quot;unknown&quot;;
  readonly initialValue: &quot;unknown&quot;;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>applyJsonPatch</code> · Fonction</summary><pre><code>applyJsonPatch(data, operations)

Paramètres
  data: JsonValue
  operations: readonly JsonPatchOperation[]

Retour
JsonValue</code></pre><strong>Exemple d’appel</strong><pre><code>const updated = applyJsonPatch(data, [{ op: &#39;replace&#39;, path, value: &#39;Tours&#39; }])</code></pre></details><details class="api-symbol"><summary><code>ArrayField</code> · Composant Vue</summary><p>Utilisez form.createArrayField({ name }) pour des lignes répétées. Ses méthodes maintiennent la correspondance entre valeurs et adresses des champs.</p><pre><code>props: IArrayFieldProps</code></pre></details><details class="api-symbol"><summary><code>compileDataValidator</code> · Fonction</summary><pre><code>compileDataValidator(schema, { resources, format, includeConstantValues, includeValidationDetails }?)

Paramètres
  schema: JsonDataSchema
  { resources, format, includeConstantValues, includeValidationDetails }?: DataSchemaValidationOptions

Retour
(value: unknown) =&gt; DocumentIssue[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/document-data.spec.ts#L31">Extrait du test</a></strong><pre><code>compileDataValidator({ format: &#39;date&#39; }, { format: &#39;annotate&#39; })</code></pre></details><details class="api-symbol"><summary><code>compileDeclarativeReactions</code> · Fonction</summary><pre><code>compileDeclarativeReactions(input)

Paramètres
  input: unknown

Retour
{
  id: string;
  target: Reference;
  triggers: (&quot;onFieldInit&quot; | &quot;onFieldMount&quot; | &quot;onFieldUnmount&quot; | &quot;onFieldValueChange&quot; | &quot;onFieldInputValueChange&quot; | &quot;onFieldInitialValueChange&quot; | &quot;onFieldValidateStart&quot; | &quot;onFieldValidateEnd&quot; | &quot;onFieldValidateFailed&quot; | &quot;onFieldValidateSuccess&quot; | &quot;observe&quot;)[];
  request: {
    connector: string;
    mode: &quot;auto&quot; | &quot;manual&quot;;
    debounceMs: number;
  };
  matches: (read: Reader) =&gt; boolean;
  evaluate(read: Reader, trace?: (branch: &quot;fulfill&quot; | &quot;otherwise&quot;) =&gt; void): Partial&lt;Record&lt;&quot;title&quot; | &quot;description&quot; | &quot;pattern&quot; | &quot;required&quot; | &quot;hidden&quot; | &quot;visible&quot; | &quot;display&quot; | &quot;value&quot; | &quot;initialValue&quot;, Scalar&gt;&gt;;
}[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L102">Extrait du test</a></strong><pre><code>compileDeclarativeReactions({ version: 1, entries: [entry] })</code></pre></details><details class="api-symbol"><summary><code>connect</code> · Fonction</summary><p><a href="#usage-2">Relier le schéma aux contrôles</a></p><pre><code>connect&lt;T extends VueComponent&gt;(target, ...args)

Paramètres
  target: T
  ...args: IComponentMapper[]

Retour
T</code></pre></details><details class="api-symbol"><summary><code>copyJson</code> · Fonction</summary><pre><code>copyJson(value, omitUndefined?)

Paramètres
  value: unknown
  omitUndefined?: boolean

Retour
JsonValue</code></pre><strong>Exemple d’appel</strong><pre><code>const data = copyJson({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>createDataDocument</code> · Fonction</summary><pre><code>createDataDocument(options)

Paramètres
  options: DataDocumentOptions

Retour
{
  form: Form&lt;{
    [x: string]: /*elided*/ any;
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
    operations: readonly JsonPatchOperation[];
  }): {
    revision: number;
    conflicts: string[];
  };
  resolveConflicts(keepDraft: boolean): void;
  dispose(): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/document-data.spec.ts#L44">Extrait du test</a></strong><pre><code>const session = createDataDocument({
    schema: { type: &#39;object&#39; },
    data,
    rowKeys: [{ path: [&#39;lines&#39;], key: &#39;id&#39; }],
  })</code></pre></details><details class="api-symbol"><summary><code>dataDocument.exportData</code> · Méthode</summary><p>Lit les données publiées. Vérifiez la validation et les conflits avant de considérer le dernier brouillon comme accepté.</p><pre><code>dataDocument.exportData()

Paramètres
  Aucun

Retour
JsonObject</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.exportData()</code></pre></details><details class="api-symbol"><summary><code>dataDocument.validateDraft</code> · Méthode</summary><p>Renvoie une copie validée du brouillon sans la publier. Des données invalides déclenchent DocumentValidationError.</p><pre><code>dataDocument.validateDraft()

Paramètres
  Aucun

Retour
JsonObject</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.validateDraft()</code></pre></details><details class="api-symbol"><summary><code>dataDocument.replaceData</code> · Méthode</summary><p>Fournit une révision complète plus récente du serveur et permet de vérifier les conflits.</p><pre><code>dataDocument.replaceData(data, nextRevision?)

Paramètres
  data: unknown
  nextRevision?: number

Retour
{
    revision: number;
    conflicts: string[];
  }</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.replaceData(serverData, 12)</code></pre></details><details class="api-symbol"><summary><code>dataDocument.applyPatch</code> · Méthode</summary><p>Applique une modification incrémentale à partir de la révision de référence indiquée.</p><pre><code>dataDocument.applyPatch(update)

Paramètres
  update: {
    baseRevision: number;
    revision: number;
    operations: readonly JsonPatchOperation[];
  }

Retour
{
    revision: number;
    conflicts: string[];
  }</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.applyPatch({ baseRevision: 12, revision: 13, operations: [{ op: &#39;replace&#39;, path: &#39;/city&#39;, value: &#39;Lyon&#39; }] })</code></pre></details><details class="api-symbol"><summary><code>dataDocument.resolveConflicts</code> · Méthode</summary><p>Conserve le brouillon local avec true ou restaure la référence avec false.</p><pre><code>dataDocument.resolveConflicts(keepDraft)

Paramètres
  keepDraft: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.resolveConflicts(true)</code></pre></details><details class="api-symbol"><summary><code>dataDocument.dispose</code> · Méthode</summary><p>Arrête la synchronisation de la session après sauvegarde des modifications.</p><pre><code>dataDocument.dispose()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.dispose()</code></pre></details><details class="api-symbol"><summary><code>createDocumentI18n</code> · Fonction</summary><p>Resolve per locale, then per layer (UI before data). No global language state.</p><pre><code>createDocumentI18n(config?, requested?)

Paramètres
  config?: DocumentI18nConfig
  requested?: string

Retour
{
  availableLocales: readonly string[];
  locales: readonly string[];
  resolveWithOrigin: (...layers: (LocalizedText | undefined)[]) =&gt; {
    text: string;
    locale: string;
    layer: number;
  };
  resolve(source: string | undefined, ...layers: (LocalizedText | undefined)[]): string | undefined;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L61">Extrait du test</a></strong><pre><code>const resolver = createDocumentI18n(docs.ui.i18n, &#39;en-AU&#39;)</code></pre></details><details class="api-symbol"><summary><code>documentI18n.resolveWithOrigin</code> · Méthode</summary><p>Résout une valeur localisée avec son origine pour diagnostiquer les replis.</p><pre><code>documentI18n.resolveWithOrigin(...layers)

Paramètres
  ...layers: (LocalizedText | undefined)[]

Retour
{
    text: string;
    locale: string;
    layer: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>documentI18n.resolveWithOrigin(localLayer, fallbackLayer)</code></pre></details><details class="api-symbol"><summary><code>documentI18n.resolve</code> · Méthode</summary><p>Résout le texte à afficher à partir des traductions avec le texte source en repli.</p><pre><code>documentI18n.resolve(source, ...layers)

Paramètres
  source: string | undefined
  ...layers: (LocalizedText | undefined)[]

Retour
string | undefined</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L67">Extrait du test</a></strong><pre><code>resolver.resolve(&#39;Ville&#39;, ui[&#39;field.title&#39;], data.title)</code></pre></details><details class="api-symbol"><summary><code>createForm</code> · Fonction</summary><p><a href="#usage-1">Où créer le formulaire</a></p><pre><code>createForm(...args)

Paramètres
  ...args: Parameters&lt;typeof createForm&gt;

Retour
Raw&lt;import(&quot;@formivue/core&quot;).Form&lt;object&gt;&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/shared.spec.ts#L5">Extrait du test</a></strong><pre><code>const form = createForm()</code></pre></details><details class="api-symbol"><summary><code>createReactionSources</code> · Fonction</summary><pre><code>createReactionSources(form, sources, notify?)

Paramètres
  form: Form
  sources: readonly ReactionSource[]
  notify?: Listener

Retour
{
  run: (id: string) =&gt; void;
  cancel: (id: string) =&gt; void;
  dispose: () =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>reactionSources.run</code> · Méthode</summary><p>Démarre la source nommée pour actualiser les choix dépendants.</p><pre><code>reactionSources.run(id)

Paramètres
  id: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSources.run(&#39;cities&#39;)</code></pre></details><details class="api-symbol"><summary><code>reactionSources.cancel</code> · Méthode</summary><p>Annule une source en attente si son entrée change avant la fin.</p><pre><code>reactionSources.cancel(id)

Paramètres
  id: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSources.cancel(&#39;cities&#39;)</code></pre></details><details class="api-symbol"><summary><code>reactionSources.dispose</code> · Méthode</summary><p>Libère toutes les sources actives à la fermeture de session.</p><pre><code>reactionSources.dispose()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSources.dispose()</code></pre></details><details class="api-symbol"><summary><code>createSchemaField</code> · Fonction</summary><p><a href="#usage-2">Relier le schéma aux contrôles</a></p><pre><code>createSchemaField&lt;Components extends SchemaVueComponents = SchemaVueComponents&gt;(options?)

Paramètres
  options?: ISchemaFieldVueFactoryOptions&lt;Components&gt;

Retour
SchemaFieldComponents</code></pre><strong>Exemple d’appel</strong><pre><code>const { SchemaField } = createSchemaField({
  components: { ...Materials, ...ChartMaterials },
})</code></pre></details><details class="api-symbol"><summary><code>dataSchemaChildren</code> · Export</summary><pre><code>dataSchemaChildren: readonly [&quot;items&quot;, &quot;contains&quot;, &quot;unevaluatedItems&quot;, &quot;additionalProperties&quot;, &quot;propertyNames&quot;, &quot;unevaluatedProperties&quot;, &quot;not&quot;, &quot;if&quot;, &quot;then&quot;, &quot;else&quot;, &quot;contentSchema&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaLists</code> · Export</summary><pre><code>dataSchemaLists: readonly [&quot;prefixItems&quot;, &quot;allOf&quot;, &quot;anyOf&quot;, &quot;oneOf&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaLocations</code> · Fonction</summary><pre><code>dataSchemaLocations(schema, path?)

Paramètres
  schema: unknown
  path?: string[]

Retour
Generator&lt;string[]&gt;</code></pre></details><details class="api-symbol"><summary><code>dataSchemaMaps</code> · Export</summary><pre><code>dataSchemaMaps: readonly [&quot;properties&quot;, &quot;patternProperties&quot;, &quot;dependentSchemas&quot;, &quot;$defs&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaResources</code> · Fonction</summary><p>Index explicit resources and anchors without fetching documents.</p><pre><code>dataSchemaResources(root, additional?)

Paramètres
  root: JsonDataSchema
  additional?: DataSchemaRegistry

Retour
{
  resolve: (origin: object, reference: unknown) =&gt; DataSchemaLocation | undefined;
  absolute: (origin: object, reference: string) =&gt; string;
  locations: WeakMap&lt;object, DataSchemaLocation&gt;;
  dynamic: Map&lt;string, Map&lt;string, DataSchemaLocation&gt;&gt;;
  translations: WeakMap&lt;object, Readonly&lt;Partial&lt;Record&lt;string, Readonly&lt;Record&lt;string, string&gt;&gt;&gt;&gt;&gt;&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>dataSchemaResources.resolve</code> · Méthode</summary><p>Recherche le schéma référencé relativement à sa ressource d’origine.</p><pre><code>dataSchemaResources.resolve(origin, reference)

Paramètres
  origin: object
  reference: unknown

Retour
DataSchemaLocation | undefined</code></pre><strong>Exemple d’appel</strong><pre><code>dataSchemaResources.resolve(origin, &#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>dataSchemaResources.absolute</code> · Méthode</summary><p>Calcule la référence absolue avant de comparer des liens d’origines différentes.</p><pre><code>dataSchemaResources.absolute(origin, reference)

Paramètres
  origin: object
  reference: string

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>dataSchemaResources.absolute(origin, &#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>dataTextShape</code> · Export</summary><pre><code>dataTextShape: {
  readonly title: true;
  readonly description: true;
}</code></pre></details><details class="api-symbol"><summary><code>ExpressionScope</code> · Composant Vue</summary><pre><code>props {
  value: any
}</code></pre></details><details class="api-symbol"><summary><code>Field</code> · Composant Vue</summary><p>Utilisez form.createField({ name }) pour une valeur simple. Son chemin désigne la valeur dans form.values.</p><pre><code>props: IFieldProps</code></pre></details><details class="api-symbol"><summary><code>FieldSymbol</code> · Export</summary><pre><code>FieldSymbol: InjectionKey&lt;Ref&lt;GeneralField&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>FormConsumer</code> · Composant Vue</summary><p><a href="#usage-1">Où créer le formulaire</a></p><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>FormProvider</code> · Composant Vue</summary><p><a href="#usage-1">Où créer le formulaire</a></p><pre><code>props: IProviderProps</code></pre></details><details class="api-symbol"><summary><code>FormSymbol</code> · Export</summary><pre><code>FormSymbol: InjectionKey&lt;Ref&lt;Form&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>Fragment</code> · Export</summary><pre><code>Fragment = &quot;#fragment&quot;</code></pre></details><details class="api-symbol"><summary><code>FragmentComponent</code> · Composant Vue</summary><pre><code>props {
}</code></pre></details><details class="api-symbol"><summary><code>h</code> · Fonction</summary><pre><code>h(tag, data, components)

Paramètres
  tag: Tag
  data: VNodeData
  components: RenderChildren

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/expression.scope.spec.ts#L28">Extrait du test</a></strong><pre><code>h(
          &#39;div&#39;,
          { attrs: { &#39;data-testid&#39;: &#39;test-input&#39; } },
          { default: () =&gt; props.text },
        )</code></pre></details><details class="api-symbol"><summary><code>isJsonObject</code> · Fonction</summary><pre><code>isJsonObject(value)

Paramètres
  value: unknown

Retour
value is JsonObject</code></pre><strong>Exemple d’appel</strong><pre><code>isJsonObject(updated)</code></pre></details><details class="api-symbol"><summary><code>isReactionId</code> · Fonction</summary><pre><code>isReactionId(value)

Paramètres
  value: unknown

Retour
value is string</code></pre></details><details class="api-symbol"><summary><code>jsonPointer</code> · Fonction</summary><pre><code>jsonPointer(segments)

Paramètres
  segments: readonly (string | number)[]

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>const path = jsonPointer([&#39;city&#39;])</code></pre></details><details class="api-symbol"><summary><code>mapProps</code> · Fonction</summary><p><a href="#usage-2">Relier le schéma aux contrôles</a></p><pre><code>mapProps&lt;T extends VueComponent = VueComponent&gt;(...args)

Paramètres
  ...args: IStateMapper&lt;VueComponentProps&lt;T&gt;&gt;[]

Retour
(target: T) =&gt; DefineComponent&lt;{}, () =&gt; any, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {}, string, PublicProps, Readonly&lt;{}&gt; &amp; Readonly&lt;{}&gt;, {}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L450">Extrait du test</a></strong><pre><code>mapProps({ value: true, loading: true })</code></pre></details><details class="api-symbol"><summary><code>mapReadPretty</code> · Fonction</summary><p><a href="#usage-2">Relier le schéma aux contrôles</a></p><pre><code>mapReadPretty&lt;T extends VueComponent, C extends VueComponent&gt;(component, readPrettyProps?)

Paramètres
  component: C
  readPrettyProps?: Record&lt;string, any&gt;

Retour
(target: T) =&gt; DefineComponent&lt;{}, () =&gt; any, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {}, string, PublicProps, Readonly&lt;{}&gt; &amp; Readonly&lt;{}&gt;, {}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L435">Extrait du test</a></strong><pre><code>mapReadPretty({
      render() {
        return h(&#39;div&#39;, &#39;read pretty&#39;)
      },
    })</code></pre></details><details class="api-symbol"><summary><code>ObjectField</code> · Composant Vue</summary><p>Créez un groupe avec form.createObjectField({ name }). Les valeurs des enfants sont des propriétés du même objet.</p><pre><code>props: IObjectFieldProps</code></pre></details><details class="api-symbol"><summary><code>parseActionDocument</code> · Fonction</summary><p>Structural validation only. Never resolves references or invokes a handler.</p><pre><code>parseActionDocument(input)

Paramètres
  input: unknown

Retour
ActionDocument</code></pre><strong>Exemple d’appel</strong><pre><code>const document = parseActionDocument({
  version: 1,
  events: { click: [{ id: &#39;check&#39;, type: &#39;form.validate&#39; }] },
})</code></pre></details><details class="api-symbol"><summary><code>pointerSegments</code> · Fonction</summary><pre><code>pointerSegments(pointer)

Paramètres
  pointer: string

Retour
string[]</code></pre><strong>Exemple d’appel</strong><pre><code>pointerSegments(path)</code></pre></details><details class="api-symbol"><summary><code>projectDocumentRows</code> · Fonction</summary><p>Adapt a row source to consumers whose column keys are flat.</p><pre><code>projectDocumentRows(value, columns)

Paramètres
  value: unknown
  columns: Readonly&lt;Record&lt;string, readonly string[]&gt;&gt;

Retour
unknown</code></pre></details><details class="api-symbol"><summary><code>reactionEffects</code> · Export</summary><pre><code>reactionEffects: readonly [&quot;onFieldInit&quot;, &quot;onFieldMount&quot;, &quot;onFieldUnmount&quot;, &quot;onFieldValueChange&quot;, &quot;onFieldInputValueChange&quot;, &quot;onFieldInitialValueChange&quot;, &quot;onFieldValidateStart&quot;, &quot;onFieldValidateEnd&quot;, &quot;onFieldValidateFailed&quot;, &quot;onFieldValidateSuccess&quot;]</code></pre></details><details class="api-symbol"><summary><code>reactionPath</code> · Fonction</summary><pre><code>reactionPath(parts, ref)

Paramètres
  parts: readonly (string | number)[]
  ref: Reference

Retour
string</code></pre></details><details class="api-symbol"><summary><code>reactionTriggers</code> · Fonction</summary><pre><code>reactionTriggers({ target, effects, mode })

Paramètres
  { target, effects, mode }: Pick&lt;ReactionEntry, &#39;target&#39; | &#39;effects&#39; | &#39;mode&#39;&gt;

Retour
readonly (ReactionEffect | &#39;observe&#39;)[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L26">Extrait du test</a></strong><pre><code>reactionTriggers({})</code></pre></details><details class="api-symbol"><summary><code>readDocumentI18n</code> · Fonction</summary><pre><code>readDocumentI18n(value)

Paramètres
  value: unknown

Retour
DocumentI18nConfig</code></pre></details><details class="api-symbol"><summary><code>readDocumentTranslations</code> · Fonction</summary><p>Validate all languages, then index by presentation property, e.g. &quot;field.title&quot;.</p><pre><code>readDocumentTranslations(value, shape?, path?)

Paramètres
  value: unknown
  shape?: TranslationShape
  path?: Path

Retour
Readonly&lt;Partial&lt;Record&lt;string, LocalizedText&gt;&gt;&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L62">Extrait du test</a></strong><pre><code>const ui = readDocumentTranslations(docs.ui.nodes[0][&#39;x-i18n&#39;], uiTextShape)</code></pre></details><details class="api-symbol"><summary><code>RecursionField</code> · Composant Vue</summary><pre><code>props: IRecursionFieldProps</code></pre></details><details class="api-symbol"><summary><code>registerReactionActions</code> · Fonction</summary><pre><code>registerReactionActions(registry, form, allow?)

Paramètres
  registry: ActionRegistry
  form: Form
  allow?: (field: string, id: string, target: ActionTarget) =&gt; boolean

Retour
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>relocateActions</code> · Fonction</summary><p>A null owner denotes a form library, which has no unique calling row.</p><pre><code>relocateActions(input, owner, locations, fallback?, page?)

Paramètres
  input: unknown
  owner: ReactionRelocation | null
  locations: readonly ReactionRelocation[]
  fallback?: Parameters&lt;typeof relocatePath&gt;[4]
  page?: {
  from: string;
  to: string;
  ambiguous: boolean;
}

Retour
import(&quot;@formivue/actions&quot;).ActionDocument | import(&quot;@formivue/actions&quot;).ActionLibrary</code></pre></details><details class="api-symbol"><summary><code>relocateReactions</code> · Fonction</summary><p>Resolve references against both snapshots, before committing any edits.</p><pre><code>relocateReactions(input, owner, locations, fallback?)

Paramètres
  input: unknown
  owner: ReactionRelocation
  locations: readonly ReactionRelocation[]
  fallback?: {
  from: Path;
  to: Path;
}

Retour
DeclarativeReactions | undefined</code></pre></details><details class="api-symbol"><summary><code>SchemaExpressionScopeSymbol</code> · Export</summary><pre><code>SchemaExpressionScopeSymbol: InjectionKey&lt;Ref&lt;Record&lt;string, any&gt;&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>SchemaMarkupSymbol</code> · Export</summary><pre><code>SchemaMarkupSymbol: InjectionKey&lt;Ref&lt;Schema&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>SchemaOptionsSymbol</code> · Export</summary><pre><code>SchemaOptionsSymbol: InjectionKey&lt;Ref&lt;ISchemaFieldVueFactoryOptions&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>SchemaSymbol</code> · Export</summary><pre><code>SchemaSymbol: InjectionKey&lt;Ref&lt;Schema&gt;&gt;</code></pre></details><details class="api-symbol"><summary><code>setReactionContext</code> · Fonction</summary><p>Replace the complete projection, clearing omitted paths in the same batch.</p><pre><code>setReactionContext(form, values?)

Paramètres
  form: Form
  values?: Readonly&lt;Record&lt;string, Scalar&gt;&gt;

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L349">Extrait du test</a></strong><pre><code>setReactionContext(form, {
    &#39;$context.user.name&#39;: &#39;Ada&#39;,
    &#39;$steps.price.value.total&#39;: 15,
  })</code></pre></details><details class="api-symbol"><summary><code>simulateReactions</code> · Fonction</summary><pre><code>simulateReactions(fields, sample?, event?, rules?)

Paramètres
  fields: readonly ReactionField[]
  sample?: ReactionSample
  event?: ReactionEffect | &#39;observe&#39;
  rules?: readonly ReactionWriter[]

Retour
{
  trace: ReactionTrace[];
  diagnostics: ReactionDiagnostic[];
  values: Record&lt;string, unknown&gt;;
  properties: {
    [k: string]: unknown;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-simulation.spec.ts#L50">Extrait du test</a></strong><pre><code>const report = simulateReactions(fields, sample)</code></pre></details><details class="api-symbol"><summary><code>useField</code> · Fonction</summary><p><a href="#usage-2">Relier le schéma aux contrôles</a></p><pre><code>useField&lt;T = GeneralField&gt;()

Paramètres
  Aucun

Retour
Ref&lt;T&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L338">Extrait du test</a></strong><pre><code>const fieldRef = useField&lt;FieldType&gt;()</code></pre></details><details class="api-symbol"><summary><code>useFieldSchema</code> · Fonction</summary><p><a href="#usage-2">Relier le schéma aux contrôles</a></p><pre><code>useFieldSchema()

Paramètres
  Aucun

Retour
Ref&lt;import(&quot;@formivue/json-schema&quot;).Schema&lt;any, any, any, any, any, any, any, any, any&gt;, import(&quot;@formivue/json-schema&quot;).Schema&lt;any, any, any, any, any, any, any, any, any&gt;&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/schema.markup.spec.ts#L266">Extrait du test</a></strong><pre><code>const schemaRef = useFieldSchema()</code></pre></details><details class="api-symbol"><summary><code>useForm</code> · Fonction</summary><p><a href="#usage-1">Où créer le formulaire</a></p><pre><code>useForm()

Paramètres
  Aucun

Retour
Ref&lt;Form&gt;</code></pre></details><details class="api-symbol"><summary><code>useFormEffects</code> · Fonction</summary><pre><code>useFormEffects(effects?)

Paramètres
  effects?: (form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>useParentForm</code> · Fonction</summary><pre><code>useParentForm()

Paramètres
  Aucun

Retour
Ref&lt;Form | ObjectField&gt;</code></pre></details><details class="api-symbol"><summary><code>valueAt</code> · Fonction</summary><pre><code>valueAt(value, path)

Paramètres
  value: unknown
  path: readonly string[]

Retour
unknown</code></pre><strong>Exemple d’appel</strong><pre><code>valueAt(updated, pointerSegments(path))</code></pre></details><details class="api-symbol"><summary><code>VoidField</code> · Composant Vue</summary><p>Utilisez form.createVoidField({ name }) pour la mise en page. Ses enfants conservent le chemin de données du groupe englobant.</p><pre><code>props: IVoidFieldProps</code></pre></details><h3 id="class-actiondocumenterror" tabindex="-1"><code>ActionDocumentError</code> <a class="header-anchor" href="#class-actiondocumenterror" aria-label="Permalink to &quot;\`ActionDocumentError\` {#class-actiondocumenterror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ActionDocumentError</code> · Classe</summary><pre><code>ActionDocumentError extends Error
readonly code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;;
readonly path: string;</code></pre></details><details class="api-symbol"><summary><code>new ActionDocumentError</code> · Constructeur</summary><pre><code>new ActionDocumentError(code, path)

Paramètres
  code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;
  path: string

Retour
ActionDocumentError</code></pre></details><h3 id="class-documentvalidationerror" tabindex="-1"><code>DocumentValidationError</code> <a class="header-anchor" href="#class-documentvalidationerror" aria-label="Permalink to &quot;\`DocumentValidationError\` {#class-documentvalidationerror}&quot;">​</a></h3><details class="api-symbol"><summary><code>DocumentValidationError</code> · Classe</summary><pre><code>DocumentValidationError extends Error
readonly issues: readonly DocumentIssue[];</code></pre></details><details class="api-symbol"><summary><code>new DocumentValidationError</code> · Constructeur</summary><pre><code>new DocumentValidationError(issues)

Paramètres
  issues: readonly DocumentIssue[]

Retour
DocumentValidationError</code></pre></details><h3 id="class-schema" tabindex="-1"><code>Schema</code> <a class="header-anchor" href="#class-schema" aria-label="Permalink to &quot;\`Schema\` {#class-schema}&quot;">​</a></h3><details class="api-symbol"><summary><code>Schema</code> · Classe</summary><pre><code>Schema implements ISchema
parent?: Schema;
root?: Schema;
name?: SchemaKey;
title?: Message;
description?: Message;
default?: any;
readOnly?: boolean;
writeOnly?: boolean;
type?: SchemaTypes;
enum?: SchemaEnum&lt;Message&gt;;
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
definitions?: Record&lt;string, Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;&gt;;
properties?: Record&lt;string, Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;&gt;;
items?: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt; | Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;[];
additionalItems?: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;;
patternProperties?: Record&lt;string, Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;&gt;;
additionalProperties?: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;;
[&#39;x-index&#39;]?: number;
[&#39;x-pattern&#39;]?: Pattern;
[&#39;x-display&#39;]?: Display;
[&#39;x-validator&#39;]?: Validator;
[&#39;x-decorator&#39;]?: Decorator;
[&#39;x-decorator-props&#39;]?: DecoratorProps;
[&#39;x-component&#39;]?: Component;
[&#39;x-component-props&#39;]?: ComponentProps;
[&#39;x-actions&#39;]?: import(&#39;@formivue/actions&#39;).ActionDocument;
[&#39;x-declarative-reactions&#39;]?: DeclarativeReactions;
[&#39;x-reactions&#39;]?: SchemaReaction&lt;ReactionField&gt;[];
[&#39;x-content&#39;]?: any;
[&#39;x-data&#39;]?: any;
[&#39;x-visible&#39;]?: boolean;
[&#39;x-hidden&#39;]?: boolean;
[&#39;x-disabled&#39;]?: boolean;
[&#39;x-editable&#39;]?: boolean;
[&#39;x-read-only&#39;]?: boolean;
[&#39;x-read-pretty&#39;]?: boolean;
[&#39;x-compile-omitted&#39;]?: string[];
[&#39;x-slot-node&#39;]?: Slot;
_isJSONSchemaObject: boolean;
version: string;</code></pre></details><details class="api-symbol"><summary><code>new Schema</code> · Constructeur</summary><pre><code>new Schema(json, parent?)

Paramètres
  json: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;
  parent?: Schema

Retour
Schema</code></pre><strong>Exemple d’appel</strong><pre><code>const schema = new Schema({ type: &#39;object&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.addProperty</code> · Méthode</summary><p>Ajoute une propriété nommée et renvoie le schéma enfant à compléter.</p><pre><code>schema.addProperty(key, schema)

Paramètres
  key: SchemaKey
  schema: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>schema.addProperty(&#39;city&#39;, { type: &#39;string&#39;, title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.removeProperty</code> · Méthode</summary><p>Détache un enfant nommé et renvoie son schéma pour réutilisation.</p><pre><code>schema.removeProperty(key)

Paramètres
  key: SchemaKey

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>schema.removeProperty(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.setProperties</code> · Méthode</summary><p>Construit les enfants nommés en leur donnant ce schéma comme parent.</p><pre><code>schema.setProperties(properties)

Paramètres
  properties: SchemaProperties&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
this</code></pre><strong>Exemple d’appel</strong><pre><code>schema.setProperties({ city: { type: &#39;string&#39; } })</code></pre></details><details class="api-symbol"><summary><code>schema.addPatternProperty</code> · Méthode</summary><p>Décrit des clés dynamiques par motif. Cet exemple cible les clés commençant par code_.</p><pre><code>schema.addPatternProperty(key, schema)

Paramètres
  key: SchemaKey
  schema: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>schema.addPatternProperty(&#39;^code_&#39;, { type: &#39;string&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.removePatternProperty</code> · Méthode</summary><p>Supprime le motif avec son expression d’origine et non avec un nom de champ correspondant.</p><pre><code>schema.removePatternProperty(key)

Paramètres
  key: SchemaKey

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L238">Extrait du test</a></strong><pre><code>schema.removePatternProperty(&#39;^[a-zA-Z0-9]*$&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.setPatternProperties</code> · Méthode</summary><p>Configure plusieurs motifs à la fois avec leurs expressions comme clés.</p><pre><code>schema.setPatternProperties(properties)

Paramètres
  properties: SchemaProperties&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
this</code></pre><strong>Exemple d’appel</strong><pre><code>schema.setPatternProperties({ &#39;^code_&#39;: { type: &#39;string&#39; } })</code></pre></details><details class="api-symbol"><summary><code>schema.setAdditionalProperties</code> · Méthode</summary><p>Décrit les propriétés de l’objet en dehors des clés explicitement nommées.</p><pre><code>schema.setAdditionalProperties(properties)

Paramètres
  properties: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L200">Extrait du test</a></strong><pre><code>schema.setAdditionalProperties({
    type: &#39;string&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>schema.setItems</code> · Méthode</summary><p>Définit le schéma des éléments du tableau. Les lignes se trouvent dans les valeurs du formulaire.</p><pre><code>schema.setItems(schema)

Paramètres
  schema: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt; | ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;[]

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt; | Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;[]</code></pre><strong>Exemple d’appel</strong><pre><code>schema.setItems({ type: &#39;string&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.setAdditionalItems</code> · Méthode</summary><p>Décrit les éléments supplémentaires au-delà des positions définies par un tuple.</p><pre><code>schema.setAdditionalItems(items)

Paramètres
  items: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message, any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>schema.setAdditionalItems({ type: &#39;number&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.findDefinitions</code> · Méthode</summary><p>Recherche une définition réutilisable à partir d’une référence avant de construire le champ.</p><pre><code>schema.findDefinitions(ref)

Paramètres
  ref: string

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>schema.findDefinitions(&#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.mapProperties</code> · Méthode</summary><p>Parcourt les propriétés dans l’ordre d’affichage. Le rappel reçoit le schéma enfant, sa clé et sa position.</p><pre><code>schema.mapProperties&lt;T&gt;(callback?)

Paramètres
  callback?: (schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; T

Retour
T[]</code></pre><strong>Exemple d’appel</strong><pre><code>schema.mapProperties((field, key) =&gt; [key, field.title])</code></pre></details><details class="api-symbol"><summary><code>schema.mapPatternProperties</code> · Méthode</summary><p>Collecte un résultat par motif déclaré indépendamment des réponses courantes.</p><pre><code>schema.mapPatternProperties&lt;T&gt;(callback?)

Paramètres
  callback?: (schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; T

Retour
T[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L224">Extrait du test</a></strong><pre><code>schema.mapPatternProperties((schema, key) =&gt; key)</code></pre></details><details class="api-symbol"><summary><code>schema.reduceProperties</code> · Méthode</summary><p>Cumule un résultat sur les schémas enfants. Partez de zéro pour compter les déclarations.</p><pre><code>schema.reduceProperties&lt;P, R&gt;(callback?, predicate?)

Paramètres
  callback?: (buffer: P, schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; R
  predicate?: P

Retour
R</code></pre><strong>Exemple d’appel</strong><pre><code>schema.reduceProperties((count, child) =&gt; count + 1, 0)</code></pre></details><details class="api-symbol"><summary><code>schema.reducePatternProperties</code> · Méthode</summary><p>Cumule un résultat sur les schémas enfants. Partez de zéro pour compter les déclarations.</p><pre><code>schema.reducePatternProperties&lt;P, R&gt;(callback?, predicate?)

Paramètres
  callback?: (buffer: P, schema: Schema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;, key: SchemaKey, index: number) =&gt; R
  predicate?: P

Retour
R</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L228">Extrait du test</a></strong><pre><code>schema.reducePatternProperties(
      (buf, schema, key) =&gt; buf.concat(&#39;_&#39; + key),
      [],
    )</code></pre></details><details class="api-symbol"><summary><code>schema.compile</code> · Méthode</summary><p>Résout les expressions avec le contexte fourni avant de produire les options du champ.</p><pre><code>schema.compile(scope?)

Paramètres
  scope?: any

Retour
Schema&lt;any, any, any, any, any, any, any, any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/actions.spec.ts#L16">Extrait du test</a></strong><pre><code>schema.compile({ save })</code></pre></details><details class="api-symbol"><summary><code>schema.fromJSON</code> · Méthode</summary><p>Charge une définition simple dans le nœud et reconstruit les schémas imbriqués.</p><pre><code>schema.fromJSON(json)

Paramètres
  json: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;

Retour
Schema&lt;any, any, any, any, any, any, any, any, any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>schema.fromJSON({ type: &#39;string&#39;, title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.toJSON</code> · Méthode</summary><p>Exporte un schéma simple à sérialiser. Passez false pour omettre les sous-schémas.</p><pre><code>schema.toJSON(recursion?)

Paramètres
  recursion?: boolean

Retour
ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const saved = schema.toJSON()</code></pre></details><details class="api-symbol"><summary><code>schema.toFieldProps</code> · Méthode</summary><p>Convertit le nœud en options de création d’un champ du moteur.</p><pre><code>schema.toFieldProps(options?)

Paramètres
  options?: ISchemaTransformerOptions

Retour
IFieldFactoryProps&lt;any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/actions.spec.ts#L18">Extrait du test</a></strong><pre><code>schema.toFieldProps()</code></pre></details><details class="api-symbol"><summary><code>Schema.getOrderProperties</code> · Méthode statique</summary><p>Lit les enfants dans l’ordre d’affichage avant de construire la vue.</p><pre><code>Schema.getOrderProperties(schema?, propertiesName?)

Paramètres
  schema?: ISchema
  propertiesName?: keyof ISchema

Retour
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L250">Extrait du test</a></strong><pre><code>Schema.getOrderProperties()</code></pre></details><details class="api-symbol"><summary><code>Schema.compile</code> · Méthode statique</summary><p>Évalue les expressions de la structure avec le contexte fourni.</p><pre><code>Schema.compile(expression, scope?)

Paramètres
  expression: any
  scope?: any

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L248">Extrait du test</a></strong><pre><code>Schema.compile({ aa: &#39;{{123}}&#39; })</code></pre></details><details class="api-symbol"><summary><code>Schema.shallowCompile</code> · Méthode statique</summary><p>Compile le niveau courant et réserve les structures imbriquées à un traitement ultérieur.</p><pre><code>Schema.shallowCompile(expression, scope?)

Paramètres
  expression: any
  scope?: any

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L249">Extrait du test</a></strong><pre><code>Schema.shallowCompile(&#39;{{123}}&#39;)</code></pre></details><details class="api-symbol"><summary><code>Schema.isSchemaInstance</code> · Méthode statique</summary><p>Vérifie si la définition reçue est déjà un schéma avant de l’encapsuler.</p><pre><code>Schema.isSchemaInstance(value)

Paramètres
  value: any

Retour
value is Schema</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.isSchemaInstance(schema)</code></pre></details><details class="api-symbol"><summary><code>Schema.registerCompiler</code> · Méthode statique</summary><p>Installe le compilateur partagé avant de créer les schémas qui en dépendent.</p><pre><code>Schema.registerCompiler(compiler)

Paramètres
  compiler: (expression: string, scope: any) =&gt; any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.registerCompiler(compileExpression)</code></pre></details><details class="api-symbol"><summary><code>Schema.registerPatches</code> · Méthode statique</summary><p>Enregistre une transformation des schémas entrants une seule fois au démarrage.</p><pre><code>Schema.registerPatches(...args)

Paramètres
  ...args: SchemaPatch[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.registerPatches(normalizeLegacyLabels)</code></pre></details><details class="api-symbol"><summary><code>Schema.registerVoidComponents</code> · Méthode statique</summary><p>Identifie les composants de mise en page dont les nœuds ne portent aucune réponse propre.</p><pre><code>Schema.registerVoidComponents(components)

Paramètres
  components: string[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.registerVoidComponents([&#39;Panel&#39;])</code></pre></details><details class="api-symbol"><summary><code>Schema.registerTypeDefaultComponents</code> · Méthode statique</summary><p>Associe un type de schéma à un composant par défaut disponible dans le registre.</p><pre><code>Schema.registerTypeDefaultComponents(maps)

Paramètres
  maps: Record&lt;string, string&gt;

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.registerTypeDefaultComponents({ string: &#39;Input&#39; })</code></pre></details><details class="api-symbol"><summary><code>Schema.registerPolyfills</code> · Méthode statique</summary><p>Enregistre un correctif de compatibilité sous une version pour activation ultérieure.</p><pre><code>Schema.registerPolyfills(version, patch)

Paramètres
  version: string
  patch: SchemaPatch

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.registerPolyfills(&#39;1.0&#39;, migrateLabels)</code></pre></details><details class="api-symbol"><summary><code>Schema.enablePolyfills</code> · Méthode statique</summary><p>Active les migrations préalablement enregistrées pour les versions demandées.</p><pre><code>Schema.enablePolyfills(versions?)

Paramètres
  versions?: string[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.enablePolyfills([&#39;1.0&#39;])</code></pre></details><details class="api-symbol"><summary><code>Schema.silent</code> · Méthode statique</summary><p>Règle globalement le signalement des erreurs de compilation. Rétablissez le réglage après un changement temporaire.</p><pre><code>Schema.silent(value?)

Paramètres
  value?: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.silent(true)</code></pre></details>`,124)])])}const h=o(n,[["render",r]]);export{u as __pageData,h as default};
