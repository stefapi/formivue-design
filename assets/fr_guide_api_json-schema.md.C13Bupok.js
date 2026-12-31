import{_ as s,o as a,c as t,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/json-schema","description":"","frontmatter":{},"headers":[],"params":{"pkg":"json-schema"},"relativePath":"fr/guide/api/json-schema.md","filePath":"fr/guide/api/[pkg].md"}'),o={name:"fr/guide/api/json-schema.md"};function r(i,e,c,l,p,d){return a(),t("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-json-schema" tabindex="-1">@formivue/json-schema <a class="header-anchor" href="#formivue-json-schema" aria-label="Permalink to &quot;@formivue/json-schema&quot;">​</a></h1><p>Convertir un schéma en propriétés de champ avec <code>Schema</code> et gérer les données avec <code>createDataDocument</code>.</p><h2 id="usage-1" tabindex="-1">Du schéma au modèle de champ <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Du schéma au modèle de champ {#usage-1}&quot;">​</a></h2><p><code>Schema</code> transforme les propriétés imbriquées en nœuds navigables. Utilisez <code>schema.addProperty</code> pour ajouter un champ nommé et <code>schema.setItems</code> pour définir le modèle des éléments d’une liste. <code>schema.mapProperties</code> parcourt les enfants dans l’ordre de rendu. Son rappel reçoit le schéma enfant, la clé puis l’indice. Utilisez la clé pour retrouver la donnée même après un changement d’ordre.</p><p><code>schema.toFieldProps</code> prépare la configuration du modèle pour le moteur. <code>schema.toJSON</code> produit une représentation à stocker. Avec <code>false</code>, la sérialisation omet les sous-schémas, ce qui convient à la copie d’un seul nœud. Gardez la récursion pour enregistrer le formulaire complet. Les valeurs saisies se sauvegardent séparément.</p><h2 id="usage-2" tabindex="-1">Brouillon, données valides et conflits <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Brouillon, données valides et conflits {#usage-2}&quot;">​</a></h2><p><code>createDataDocument</code> distingue le brouillon de <code>form.values</code> et les données publiables. <code>dataDocument.exportData</code> tente de publier le brouillon et renvoie une copie. En présence d’erreurs ou de conflits, cette copie peut encore contenir la dernière version valide. Avant de confirmer une sauvegarde, vérifiez <code>issues</code> et <code>conflicts</code> après l’export.</p><p><code>dataDocument.replaceData</code> accepte une révision strictement plus récente. <code>dataDocument.applyPatch</code> exige en plus que <code>baseRevision</code> corresponde à la révision courante. Si le client est en révision 7 et reçoit un correctif basé sur 6, rechargez une version cohérente au lieu de renuméroter le correctif. L’opération s’applique à la référence distante.</p><p><code>dataDocument.resolveConflicts</code> s’applique à l’ensemble des conflits. Avec <code>true</code>, la session conserve le brouillon et tente de le republier. Avec <code>false</code>, elle restaure la référence. Présentez les deux versions avant ce choix. Appelez <code>dataDocument.dispose</code> lorsque la session est abandonnée pour supprimer son abonnement et démonter le formulaire.</p><p><code>jsonPointer</code> encode des segments en pointeur JSON. Ainsi une clé littérale <code>a/b</code> devient <code>/a~1b</code>. <code>pointerSegments</code> réalise l’opération inverse et <code>valueAt</code> lit les segments décodés. Construisez les chemins de correctif avec ces fonctions pour préserver les clés qui contiennent une barre oblique.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Lisez le titre du champ dans le schéma et transmettez ce même schéma au registre Vue. Le constructeur transforme les propriétés imbriquées en objets <code>Schema</code>. Montez Fields sous <code>FormProvider</code>. La clé du composant doit exister dans le registre fourni à <code>createSchemaField</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Schema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/json-schema&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Schema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  properties: {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    city: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;x-component&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Input&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(schema.properties?.city.title)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ components: Materials })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Fields</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SchemaField, { schema })</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Ajouter un champ au schéma puis modifier les données à l’aide d’un pointeur JSON. Le schéma et les valeurs sont deux objets distincts.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  Schema,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  applyJsonPatch,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  copyJson,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  jsonPointer,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  pointerSegments,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  valueAt,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isJsonObject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/json-schema&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> schema</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Schema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;object&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">mapProperties</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">((</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">field</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">key</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [key, field.title]))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> saved</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toJSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isSchemaInstance</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(schema), saved.properties)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> data</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> copyJson</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> path</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> jsonPointer</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">([</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">])</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> updated</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> applyJsonPatch</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(data, [{ op: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;replace&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, path, value: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }])</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isJsonObject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(updated)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">valueAt</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(updated, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">pointerSegments</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path))) </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// Tours</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">schema.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">removeProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-json-schema-1" tabindex="-1"><code>@formivue/json-schema</code> <a class="header-anchor" href="#formivue-json-schema-1" aria-label="Permalink to &quot;\`@formivue/json-schema\`&quot;">​</a></h2><details class="api-symbol"><summary><code>actionTypes</code> · Export</summary><pre><code>actionTypes: Readonly&lt;{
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
JsonValue</code></pre><strong>Exemple d’appel</strong><pre><code>const updated = applyJsonPatch(data, [{ op: &#39;replace&#39;, path, value: &#39;Tours&#39; }])</code></pre></details><details class="api-symbol"><summary><code>compileDataValidator</code> · Fonction</summary><pre><code>compileDataValidator(schema, { resources, format, includeConstantValues, includeValidationDetails }?)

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
}[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L102">Extrait du test</a></strong><pre><code>compileDeclarativeReactions({ version: 1, entries: [entry] })</code></pre></details><details class="api-symbol"><summary><code>copyJson</code> · Fonction</summary><pre><code>copyJson(value, omitUndefined?)

Paramètres
  value: unknown
  omitUndefined?: boolean

Retour
JsonValue</code></pre><strong>Exemple d’appel</strong><pre><code>const data = copyJson({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>createDataDocument</code> · Fonction</summary><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>createDataDocument(options)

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
  })</code></pre></details><details class="api-symbol"><summary><code>dataDocument.exportData</code> · Méthode</summary><p>Lit les données publiées. Vérifiez la validation et les conflits avant de considérer le dernier brouillon comme accepté.</p><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>dataDocument.exportData()

Paramètres
  Aucun

Retour
JsonObject</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.exportData()</code></pre></details><details class="api-symbol"><summary><code>dataDocument.validateDraft</code> · Méthode</summary><p>Renvoie une copie validée du brouillon sans la publier. Des données invalides déclenchent DocumentValidationError.</p><pre><code>dataDocument.validateDraft()

Paramètres
  Aucun

Retour
JsonObject</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.validateDraft()</code></pre></details><details class="api-symbol"><summary><code>dataDocument.replaceData</code> · Méthode</summary><p>Fournit une révision complète plus récente du serveur et permet de vérifier les conflits.</p><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>dataDocument.replaceData(data, nextRevision?)

Paramètres
  data: unknown
  nextRevision?: number

Retour
{
    revision: number;
    conflicts: string[];
  }</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.replaceData(serverData, 12)</code></pre></details><details class="api-symbol"><summary><code>dataDocument.applyPatch</code> · Méthode</summary><p>Applique une modification incrémentale à partir de la révision de référence indiquée.</p><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>dataDocument.applyPatch(update)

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
  }</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.applyPatch({ baseRevision: 12, revision: 13, operations: [{ op: &#39;replace&#39;, path: &#39;/city&#39;, value: &#39;Lyon&#39; }] })</code></pre></details><details class="api-symbol"><summary><code>dataDocument.resolveConflicts</code> · Méthode</summary><p>Conserve le brouillon local avec true ou restaure la référence avec false.</p><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>dataDocument.resolveConflicts(keepDraft)

Paramètres
  keepDraft: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>dataDocument.resolveConflicts(true)</code></pre></details><details class="api-symbol"><summary><code>dataDocument.dispose</code> · Méthode</summary><p>Arrête la synchronisation de la session après sauvegarde des modifications.</p><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>dataDocument.dispose()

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
string | undefined</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L67">Extrait du test</a></strong><pre><code>resolver.resolve(&#39;Ville&#39;, ui[&#39;field.title&#39;], data.title)</code></pre></details><details class="api-symbol"><summary><code>createReactionSources</code> · Fonction</summary><pre><code>createReactionSources(form, sources, notify?)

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
void</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSources.dispose()</code></pre></details><details class="api-symbol"><summary><code>dataSchemaChildren</code> · Export</summary><pre><code>dataSchemaChildren: readonly [&quot;items&quot;, &quot;contains&quot;, &quot;unevaluatedItems&quot;, &quot;additionalProperties&quot;, &quot;propertyNames&quot;, &quot;unevaluatedProperties&quot;, &quot;not&quot;, &quot;if&quot;, &quot;then&quot;, &quot;else&quot;, &quot;contentSchema&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaLists</code> · Export</summary><pre><code>dataSchemaLists: readonly [&quot;prefixItems&quot;, &quot;allOf&quot;, &quot;anyOf&quot;, &quot;oneOf&quot;]</code></pre></details><details class="api-symbol"><summary><code>dataSchemaLocations</code> · Fonction</summary><pre><code>dataSchemaLocations(schema, path?)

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
}</code></pre></details><details class="api-symbol"><summary><code>isJsonObject</code> · Fonction</summary><pre><code>isJsonObject(value)

Paramètres
  value: unknown

Retour
value is JsonObject</code></pre><strong>Exemple d’appel</strong><pre><code>isJsonObject(updated)</code></pre></details><details class="api-symbol"><summary><code>isReactionId</code> · Fonction</summary><pre><code>isReactionId(value)

Paramètres
  value: unknown

Retour
value is string</code></pre></details><details class="api-symbol"><summary><code>jsonPointer</code> · Fonction</summary><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>jsonPointer(segments)

Paramètres
  segments: readonly (string | number)[]

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>const path = jsonPointer([&#39;city&#39;])</code></pre></details><details class="api-symbol"><summary><code>parseActionDocument</code> · Fonction</summary><p>Structural validation only. Never resolves references or invokes a handler.</p><pre><code>parseActionDocument(input)

Paramètres
  input: unknown

Retour
ActionDocument</code></pre><strong>Exemple d’appel</strong><pre><code>const document = parseActionDocument({
  version: 1,
  events: { click: [{ id: &#39;check&#39;, type: &#39;form.validate&#39; }] },
})</code></pre></details><details class="api-symbol"><summary><code>pointerSegments</code> · Fonction</summary><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>pointerSegments(pointer)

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
Readonly&lt;Partial&lt;Record&lt;string, LocalizedText&gt;&gt;&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-transformer/src/__tests__/document-i18n.spec.ts#L62">Extrait du test</a></strong><pre><code>const ui = readDocumentTranslations(docs.ui.nodes[0][&#39;x-i18n&#39;], uiTextShape)</code></pre></details><details class="api-symbol"><summary><code>registerReactionActions</code> · Fonction</summary><pre><code>registerReactionActions(registry, form, allow?)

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
DeclarativeReactions | undefined</code></pre></details><details class="api-symbol"><summary><code>setReactionContext</code> · Fonction</summary><p>Replace the complete projection, clearing omitted paths in the same batch.</p><pre><code>setReactionContext(form, values?)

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
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-simulation.spec.ts#L50">Extrait du test</a></strong><pre><code>const report = simulateReactions(fields, sample)</code></pre></details><details class="api-symbol"><summary><code>valueAt</code> · Fonction</summary><p><a href="#usage-2">Brouillon, données valides et conflits</a></p><pre><code>valueAt(value, path)

Paramètres
  value: unknown
  path: readonly string[]

Retour
unknown</code></pre><strong>Exemple d’appel</strong><pre><code>valueAt(updated, pointerSegments(path))</code></pre></details><h3 id="class-actiondocumenterror" tabindex="-1"><code>ActionDocumentError</code> <a class="header-anchor" href="#class-actiondocumenterror" aria-label="Permalink to &quot;\`ActionDocumentError\` {#class-actiondocumenterror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ActionDocumentError</code> · Classe</summary><pre><code>ActionDocumentError extends Error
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
DocumentValidationError</code></pre></details><h3 id="class-schema" tabindex="-1"><code>Schema</code> <a class="header-anchor" href="#class-schema" aria-label="Permalink to &quot;\`Schema\` {#class-schema}&quot;">​</a></h3><details class="api-symbol"><summary><code>Schema</code> · Classe</summary><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>Schema implements ISchema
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
version: string;</code></pre></details><details class="api-symbol"><summary><code>new Schema</code> · Constructeur</summary><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>new Schema(json, parent?)

Paramètres
  json: ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;
  parent?: Schema

Retour
Schema</code></pre><strong>Exemple d’appel</strong><pre><code>const schema = new Schema({ type: &#39;object&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.addProperty</code> · Méthode</summary><p>Ajoute une propriété nommée et renvoie le schéma enfant à compléter.</p><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>schema.addProperty(key, schema)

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
  })</code></pre></details><details class="api-symbol"><summary><code>schema.setItems</code> · Méthode</summary><p>Définit le schéma des éléments du tableau. Les lignes se trouvent dans les valeurs du formulaire.</p><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>schema.setItems(schema)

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
any</code></pre><strong>Exemple d’appel</strong><pre><code>schema.findDefinitions(&#39;#/definitions/address&#39;)</code></pre></details><details class="api-symbol"><summary><code>schema.mapProperties</code> · Méthode</summary><p>Parcourt les propriétés dans l’ordre d’affichage. Le rappel reçoit le schéma enfant, sa clé et sa position.</p><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>schema.mapProperties&lt;T&gt;(callback?)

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
Schema&lt;any, any, any, any, any, any, any, any, any&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>schema.fromJSON({ type: &#39;string&#39;, title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>schema.toJSON</code> · Méthode</summary><p>Exporte un schéma simple à sérialiser. Passez false pour omettre les sous-schémas.</p><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>schema.toJSON(recursion?)

Paramètres
  recursion?: boolean

Retour
ISchema&lt;Decorator, Component, DecoratorProps, ComponentProps, Pattern, Display, Validator, Message&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const saved = schema.toJSON()</code></pre></details><details class="api-symbol"><summary><code>schema.toFieldProps</code> · Méthode</summary><p>Convertit le nœud en options de création d’un champ du moteur.</p><p><a href="#usage-1">Du schéma au modèle de champ</a></p><pre><code>schema.toFieldProps(options?)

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
void</code></pre><strong>Exemple d’appel</strong><pre><code>Schema.silent(true)</code></pre></details>`,101)])])}const h=s(o,[["render",r]]);export{u as __pageData,h as default};
