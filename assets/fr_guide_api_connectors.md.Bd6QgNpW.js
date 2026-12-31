import{_ as n,o as s,c as t,a2 as o}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue/connectors","description":"","frontmatter":{},"headers":[],"params":{"pkg":"connectors"},"relativePath":"fr/guide/api/connectors.md","filePath":"fr/guide/api/[pkg].md"}'),r={name:"fr/guide/api/connectors.md"};function a(i,e,c,l,d,p){return s(),t("div",null,[...e[0]||(e[0]=[o(`<h1 id="formivue-connectors" tabindex="-1">@formivue/connectors <a class="header-anchor" href="#formivue-connectors" aria-label="Permalink to &quot;@formivue/connectors&quot;">​</a></h1><p>Construire la requête avec <code>connectorRequest</code>, l’envoyer via le transport de l’application et convertir la réponse avec <code>mapConnectorResponse</code>.</p><h2 id="usage-1" tabindex="-1">Choisir le bon niveau de test <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choisir le bon niveau de test {#usage-1}&quot;">​</a></h2><p><code>previewConnectorRequest</code> construit un aperçu sans appeler le transport. Contrôlez l’URL, les paramètres issus des champs et les secrets manquants. <code>inspectConnector</code> appelle le transport lorsque les secrets sont disponibles et renvoie un diagnostic, notamment le statut HTTP. Une réponse vide 204 ou 205 est traitée sans lecture JSON dans cet inspecteur.</p><p><code>testConnector</code> envoie une requête sans exiger la définition de sortie et renvoie <code>status</code> et <code>data</code>. <code>executeConnector</code> valide aussi la sortie puis applique le mappage. Ces deux fonctions attendent une réponse HTTP réussie avec corps JSON. Un test réseau réussi suivi d’une erreur d’exécution invite à contrôler les chemins de sortie.</p><h2 id="usage-2" tabindex="-1">Relier la réponse au formulaire <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Relier la réponse au formulaire {#usage-2}&quot;">​</a></h2><p><code>mapConnectorResponse</code> permet de tester un échantillon local. Pour une réponse contenant <code>result.cities</code>, pointez <code>output.path</code> sur ce tableau, puis donnez les clés de libellé et de valeur de chaque ligne. Dans la branche <code>options</code>, mettez à jour les choix du champ. Dans la branche <code>value</code>, écrivez le scalaire dans <code>output.field</code>.</p><p><code>createConnectorSecrets</code> garde les valeurs en mémoire pour une session. La clé inclut l’identifiant, la méthode, l’URL, le nom de l’en-tête et le schéma. Après modification de l’URL, un secret peut donc redevenir manquant. Passez <code>connectorSecrets.resolve</code> à l’appel et utilisez <code>connectorSecrets.clear</code> en quittant le projet.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Convertissez une réponse HTTP simulée sans requête réseau. Seule la branche scalaire écrit dans le formulaire. <code>output.path</code> sélectionne la valeur de réponse et <code>output.field</code> identifie la destination. Pour une liste de choix, utilisez la branche <code>options</code> pour alimenter la source du champ.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { mapConnectorResponse, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RestConnector } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/connectors&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> source</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RestConnector</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;lookup&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  method: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;GET&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  url: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;/api/city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parameters: [],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  output: { kind: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;value&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, field: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, path: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;result.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> mapped</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> mapConnectorResponse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(source, { result: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (mapped.kind </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">===</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;value&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(source.output.field, mapped.value)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-connectors-1" tabindex="-1"><code>@formivue/connectors</code> <a class="header-anchor" href="#formivue-connectors-1" aria-label="Permalink to &quot;\`@formivue/connectors\`&quot;">​</a></h2><details class="api-symbol"><summary><code>bodyComparisons</code> · Export</summary><pre><code>bodyComparisons: readonly [&quot;eq&quot;, &quot;ne&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;]</code></pre></details><details class="api-symbol"><summary><code>bodyMime</code> · Export</summary><pre><code>bodyMime: {
  readonly text: &quot;text/plain&quot;;
  readonly xml: &quot;application/xml&quot;;
  readonly urlencoded: &quot;application/x-www-form-urlencoded&quot;;
  readonly multipart: &quot;multipart/form-data&quot;;
}</code></pre></details><details class="api-symbol"><summary><code>bodyOperations</code> · Export</summary><pre><code>bodyOperations: readonly [&quot;add&quot;, &quot;subtract&quot;, &quot;multiply&quot;, &quot;divide&quot;]</code></pre></details><details class="api-symbol"><summary><code>connectorInputPaths</code> · Fonction</summary><pre><code>connectorInputPaths(request)

Paramètres
  request: Pick&lt;ConnectorRequest, &#39;parameters&#39; | &#39;body&#39;&gt;

Retour
string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L67">Extrait du test</a></strong><pre><code>connectorInputPaths(item)</code></pre></details><details class="api-symbol"><summary><code>connectorListPaths</code> · Fonction</summary><pre><code>connectorListPaths(body)

Paramètres
  body: ConnectorBody

Retour
string[]</code></pre></details><details class="api-symbol"><summary><code>connectorReactionSource</code> · Fonction</summary><pre><code>connectorReactionSource(connector, transport, resolve?)

Paramètres
  connector: RestConnector
  transport: ConnectorTransport
  resolve?: ResolveHeader

Retour
{
  id: string;
  method: &quot;GET&quot; | &quot;POST&quot;;
  output: {
    field: string;
    path: string;
    kind: &quot;value&quot;;
  } | {
    field: string;
    path: string;
    kind: &quot;options&quot;;
    label: string;
    value: string;
  };
  inputs: string[];
  execute(read: (path: string) =&gt; unknown, signal: AbortSignal): Promise&lt;ConnectorResult&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>connectorReactionSource.execute</code> · Méthode</summary><p>Résout les entrées avec le lecteur fourni et transmet l’annulation à la requête.</p><pre><code>connectorReactionSource.execute(read, signal)

Paramètres
  read: (path: string) =&gt; unknown
  signal: AbortSignal

Retour
Promise&lt;ConnectorResult&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>connectorReactionSource.execute(read, controller.signal)</code></pre></details><details class="api-symbol"><summary><code>connectorRequest</code> · Fonction</summary><pre><code>connectorRequest(connector, read, resolve?)

Paramètres
  connector: RestConnector
  read: (field: string) =&gt; unknown
  resolve?: ResolveHeader

Retour
{
  url: string;
  init: RequestInit;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L65">Extrait du test</a></strong><pre><code>const { url, init } = connectorRequest(item, read, resolve)</code></pre></details><details class="api-symbol"><summary><code>createConnectorReader</code> · Fonction</summary><p>Resolve scoped body variables exclusively from data exposed by the host.</p><pre><code>createConnectorReader(read, scope)

Paramètres
  read: (field: string) =&gt; unknown
  scope: {
  context?: Record&lt;string, unknown&gt;;
  steps?: Record&lt;string, unknown&gt;;
}

Retour
(key: string) =&gt; unknown</code></pre></details><details class="api-symbol"><summary><code>createConnectorSecrets</code> · Fonction</summary><p><a href="#usage-2">Relier la réponse au formulaire</a></p><pre><code>createConnectorSecrets()

Paramètres
  Aucun

Retour
{
  resolve: ResolveHeader;
  set: (c: ConnectorRequest, h: SecretHeader, value: string) =&gt; void;
  clear: () =&gt; void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/connectors.spec.ts#L119">Extrait du test</a></strong><pre><code>const secrets = createConnectorSecrets()</code></pre></details><details class="api-symbol"><summary><code>connectorSecrets.resolve</code> · Méthode</summary><p>Recherche le secret associé à un en-tête lors de la construction de la requête.</p><p><a href="#usage-2">Relier la réponse au formulaire</a></p><pre><code>connectorSecrets.resolve(connector, header)

Paramètres
  connector: ConnectorRequest
  header: SecretHeader

Retour
string | undefined</code></pre><strong>Exemple d’appel</strong><pre><code>connectorSecrets.resolve(connector, header)</code></pre></details><details class="api-symbol"><summary><code>connectorSecrets.set</code> · Méthode</summary><p>Associe une valeur à un en-tête du connecteur en mémoire. Gardez les secrets hors du JSON enregistré.</p><pre><code>connectorSecrets.set(c, h, value)

Paramètres
  c: ConnectorRequest
  h: SecretHeader
  value: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>connectorSecrets.set(connector, header, token)</code></pre></details><details class="api-symbol"><summary><code>connectorSecrets.clear</code> · Méthode</summary><p>Retire les valeurs d’en-têtes mémorisées à la fermeture de session.</p><p><a href="#usage-2">Relier la réponse au formulaire</a></p><pre><code>connectorSecrets.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>connectorSecrets.clear()</code></pre></details><details class="api-symbol"><summary><code>executeConnector</code> · Fonction</summary><p><a href="#usage-1">Choisir le bon niveau de test</a></p><pre><code>executeConnector(connector, read, transport, signal?, resolve?, parameters?)

Paramètres
  connector: RestConnector
  read: (field: string) =&gt; unknown
  transport: ConnectorTransport
  signal?: AbortSignal
  resolve?: ResolveHeader
  parameters?: Readonly&lt;Record&lt;string, ConnectorScalar&gt;&gt;

Retour
Promise&lt;ConnectorResult&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L243">Extrait du test</a></strong><pre><code>await executeConnector(connector, read, send)</code></pre></details><details class="api-symbol"><summary><code>inspectConnector</code> · Fonction</summary><p><a href="#usage-1">Choisir le bon niveau de test</a></p><pre><code>inspectConnector(item, read, transport, signal?, resolve?)

Paramètres
  item: ConnectorRequest
  read: (path: string) =&gt; unknown
  transport: ConnectorTransport
  signal?: AbortSignal
  resolve?: ResolveHeader

Retour
Promise&lt;ConnectorInspection&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/formats.spec.ts#L100">Extrait du test</a></strong><pre><code>const report = await inspectConnector(item, read, send)</code></pre></details><details class="api-symbol"><summary><code>mapConnectorResponse</code> · Fonction</summary><p><a href="#usage-2">Relier la réponse au formulaire</a></p><pre><code>mapConnectorResponse(connector, response)

Paramètres
  connector: RestConnector
  response: unknown

Retour
ConnectorResult</code></pre><strong>Exemple d’appel</strong><pre><code>const mapped = mapConnectorResponse(source, { result: { city: &#39;Tours&#39; } })</code></pre></details><details class="api-symbol"><summary><code>previewConnectorRequest</code> · Fonction</summary><p><a href="#usage-1">Choisir le bon niveau de test</a></p><pre><code>previewConnectorRequest(item, read, resolve?)

Paramètres
  item: ConnectorRequest
  read: (path: string) =&gt; unknown
  resolve?: ResolveHeader

Retour
ConnectorPreview</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/formats.spec.ts#L35">Extrait du test</a></strong><pre><code>previewConnectorRequest(xml, read)</code></pre></details><details class="api-symbol"><summary><code>requiresSecret</code> · Fonction</summary><pre><code>requiresSecret(name)

Paramètres
  name: string

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>resolveConnectorBody</code> · Fonction</summary><pre><code>resolveConnectorBody(body, read)

Paramètres
  body: ConnectorJsonBody
  read: (field: string) =&gt; unknown

Retour
ConnectorJson

resolveConnectorBody(body, read)

Paramètres
  body: ConnectorFormatBody
  read: (field: string) =&gt; unknown

Retour
string | FormData

resolveConnectorBody(body, read)

Paramètres
  body: ConnectorBody
  read: (field: string) =&gt; unknown

Retour
ConnectorJson | FormData</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L90">Extrait du test</a></strong><pre><code>const result = resolveConnectorBody(
    { kind: &#39;json&#39;, value: amount },
    () =&gt; rows,
  )</code></pre></details><details class="api-symbol"><summary><code>testConnector</code> · Fonction</summary><p><a href="#usage-1">Choisir le bon niveau de test</a></p><pre><code>testConnector(connector, read, transport, signal?, resolve?)

Paramètres
  connector: ConnectorRequest
  read: (field: string) =&gt; unknown
  transport: ConnectorTransport
  signal?: AbortSignal
  resolve?: ResolveHeader

Retour
Promise&lt;{
  status: number;
  data: unknown;
}&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L242">Extrait du test</a></strong><pre><code>await testConnector(connector, read, send)</code></pre></details><details class="api-symbol"><summary><code>validateConnector</code> · Fonction</summary><pre><code>validateConnector(input)

Paramètres
  input: unknown

Retour
asserts input is RestConnector</code></pre></details><details class="api-symbol"><summary><code>validateConnectorBody</code> · Fonction</summary><pre><code>validateConnectorBody(body)

Paramètres
  body: unknown

Retour
asserts body is ConnectorBody</code></pre></details><details class="api-symbol"><summary><code>validateConnectorDocument</code> · Fonction</summary><pre><code>validateConnectorDocument(input)

Paramètres
  input: unknown

Retour
asserts input is ConnectorDocument</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/connectors/src/__tests__/body.spec.ts#L56">Extrait du test</a></strong><pre><code>validateConnectorDocument(restored)</code></pre></details>`,37)])])}const h=n(r,[["render",a]]);export{m as __pageData,h as default};
