import{_ as s,o as r,c as a,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue/rules-inspector","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rules-inspector"},"relativePath":"fr/guide/api/rules-inspector.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/rules-inspector.md"};function i(o,e,l,c,d,p){return r(),a("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-rules-inspector" tabindex="-1">@formivue/rules-inspector <a class="header-anchor" href="#formivue-rules-inspector" aria-label="Permalink to &quot;@formivue/rules-inspector&quot;">​</a></h1><p>Collecter les traces des règles en mémoire avec <code>createRuleInspector</code> pour le débogage.</p><h2 id="usage-1" tabindex="-1">Lire une trace dans son contexte <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Lire une trace dans son contexte {#usage-1}&quot;">​</a></h2><p><code>createRuleInspector</code> reçoit une limite entière strictement positive, 50 par défaut. Reliez <code>ruleInspector.onTrace</code> à l’option <code>onTrace</code> du moteur avant son démarrage. L’historique place le dernier passage en tête. Il compte des passages, chacun pouvant contenir plusieurs évaluations de règles.</p><p><code>current</code> représente les résultats courants par règle et par ligne. Un montage de champ peut ne concerner qu’une ligne alors qu’un passage complet remplace la vue courante. Pour expliquer pourquoi une livraison est devenue obligatoire, retrouvez la ligne, vérifiez la condition lue et rapprochez-la de l’action enregistrée dans le même passage.</p><h2 id="usage-2" tabindex="-1">Isoler deux essais <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Isoler deux essais {#usage-2}&quot;">​</a></h2><p><code>ruleInspector.clearHistory</code> vide les passages enregistrés en conservant la vue courante. <code>ruleInspector.reset</code> efface les deux. Utilisez le premier pour observer le prochain clic et le second pour changer de projet. La fonction renvoyée par <code>ruleInspector.subscribe</code> supprime l’écouteur de l’interface. Arrêtez aussi le moteur si le scénario possède sa propre instance.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Transmettez le rappel de l’inspecteur au moteur. Fournissez un document de règles pour consulter les dix dernières évaluations en mémoire. <code>limit</code> est un entier positif qui vaut 50 par défaut. <code>history[0]</code> est la dernière trace. <code>subscribe(listener)</code> renvoie la fonction de désabonnement.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createRuleInspector } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules-inspector&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createRuleEngine, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RuleDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> inspect</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> inspector</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createRuleInspector</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ limit: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ form, rules, onTrace: inspector.onTrace }).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">evaluate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> inspector.history</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./rules.html"><code>@formivue/rules</code></a> · <a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-rules-inspector-1" tabindex="-1"><code>@formivue/rules-inspector</code> <a class="header-anchor" href="#formivue-rules-inspector-1" aria-label="Permalink to &quot;\`@formivue/rules-inspector\`&quot;">​</a></h2><details class="api-symbol"><summary><code>awaitScenarioRequests</code> · Fonction</summary><pre><code>awaitScenarioRequests(wait, ms, signal?)

Paramètres
  wait: RequestWaiter | undefined
  ms: number
  signal?: AbortSignal

Retour
Promise&lt;ScenarioOutput&gt;</code></pre></details><details class="api-symbol"><summary><code>createRuleInspector</code> · Fonction</summary><p><a href="#usage-1">Lire une trace dans son contexte</a></p><pre><code>createRuleInspector({ limit }?)

Paramètres
  { limit }?: {
  limit?: number;
}

Retour
{
  onTrace: (trace: RuleTrace) =&gt; void;
  readonly history: readonly Inspection[];
  readonly current: RuleEvaluation[];
  subscribe(listener: () =&gt; void): () =&gt; void;
  clearHistory(): void;
  reset(): void;
}</code></pre><strong>Exemple d’appel</strong><pre><code>const inspector = createRuleInspector({ limit: 10 })</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.onTrace</code> · Méthode</summary><p>Transmet une trace d’exécution à l’inspecteur pour analyse.</p><p><a href="#usage-1">Lire une trace dans son contexte</a></p><pre><code>ruleInspector.onTrace(trace)

Paramètres
  trace: RuleTrace

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>ruleInspector.onTrace(trace)</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.subscribe</code> · Méthode</summary><p>Actualise un panneau quand l’inspecteur change. Libérez l’écouteur au démontage.</p><p><a href="#usage-2">Isoler deux essais</a></p><pre><code>ruleInspector.subscribe(listener)

Paramètres
  listener: () =&gt; void

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>ruleInspector.subscribe(() =&gt; refreshPanel())</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.clearHistory</code> · Méthode</summary><p>Retire les événements enregistrés avant un nouveau diagnostic.</p><p><a href="#usage-2">Isoler deux essais</a></p><pre><code>ruleInspector.clearHistory()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>ruleInspector.clearHistory()</code></pre></details><details class="api-symbol"><summary><code>ruleInspector.reset</code> · Méthode</summary><p>Réinitialise l’inspecteur lors du changement de scénario.</p><p><a href="#usage-2">Isoler deux essais</a></p><pre><code>ruleInspector.reset()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>ruleInspector.reset()</code></pre></details><details class="api-symbol"><summary><code>createScenarioRequestCheck</code> · Fonction</summary><pre><code>createScenarioRequestCheck(expected, baseURL)

Paramètres
  expected: ScenarioRequestExpectations
  baseURL: string

Retour
{
  observe(method: string, address: string, details?: ScenarioRequestDetails): void;
  result(): ScenarioRequestResult;
}</code></pre></details><details class="api-symbol"><summary><code>scenarioRequestCheck.observe</code> · Méthode</summary><p>Enregistre une requête pour comparaison avec les attentes du scénario.</p><pre><code>scenarioRequestCheck.observe(method, address, details?)

Paramètres
  method: string
  address: string
  details?: ScenarioRequestDetails

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/src/__tests__/request-differences.spec.ts#L25">Extrait du test</a></strong><pre><code>check.observe(&#39;POST&#39;, &#39;/save&#39;, {
      body: [{ id: 2 }, { id: 1, qty, password: &#39;secret&#39; }],
    })</code></pre></details><details class="api-symbol"><summary><code>scenarioRequestCheck.result</code> · Méthode</summary><p>Lit le bilan des requêtes après la fin des appels du scénario.</p><pre><code>scenarioRequestCheck.result()

Paramètres
  Aucun

Retour
ScenarioRequestResult</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/src/__tests__/request-differences.spec.ts#L32">Extrait du test</a></strong><pre><code>check.result()</code></pre></details><details class="api-symbol"><summary><code>createScenarioRequestResolver</code> · Fonction</summary><pre><code>createScenarioRequestResolver(mocks, baseURL)

Paramètres
  mocks: ScenarioRequestMock[]
  baseURL: string

Retour
(method: string, path: string) =&gt; ScenarioRequestMock</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/src/__tests__/scenarios.spec.ts#L328">Extrait du test</a></strong><pre><code>const next = createScenarioRequestResolver(mocks, base)</code></pre></details><details class="api-symbol"><summary><code>MAX_SCENARIO_DELAY_MS</code> · Export</summary><pre><code>MAX_SCENARIO_DELAY_MS = 2147483647</code></pre></details><details class="api-symbol"><summary><code>remapRequestArrayOverrides</code> · Fonction</summary><pre><code>remapRequestArrayOverrides(before, after, overrides)

Paramètres
  before: unknown
  after: unknown
  overrides: Overrides

Retour
Overrides</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/src/__tests__/request-array-edits.spec.ts#L39">Extrait du test</a></strong><pre><code>remapRequestArrayOverrides(before, after, options)</code></pre></details><details class="api-symbol"><summary><code>reorderRequestArrayOverrides</code> · Fonction</summary><pre><code>reorderRequestArrayOverrides(overrides, path, indices)

Paramètres
  overrides: Overrides
  path: string
  indices: readonly (number | null)[]

Retour
Overrides</code></pre></details><details class="api-symbol"><summary><code>replayRuleScenarios</code> · Fonction</summary><pre><code>replayRuleScenarios(scenarios, open, signal?)

Paramètres
  scenarios: RuleScenario[]
  open: (input: RuleScenario[&#39;input&#39;], requestMocks?: ScenarioRequestMock[], expectedRequests?: ScenarioRequestExpectations) =&gt; ScenarioSession | Promise&lt;ScenarioSession&gt;
  signal?: AbortSignal

Retour
Promise&lt;ScenarioResult[]&gt;</code></pre></details><details class="api-symbol"><summary><code>requestArrayAt</code> · Fonction</summary><pre><code>requestArrayAt(body, path)

Paramètres
  body: unknown
  path: string

Retour
unknown[]</code></pre></details><details class="api-symbol"><summary><code>requestArrayKeyFields</code> · Fonction</summary><pre><code>requestArrayKeyFields(rows)

Paramètres
  rows: unknown[]

Retour
string[]

requestArrayKeyFields(rows, nested)

Paramètres
  rows: unknown[]
  nested: true

Retour
ScenarioIdentityField[]</code></pre></details><details class="api-symbol"><summary><code>requestArrayPaths</code> · Fonction</summary><pre><code>requestArrayPaths(body)

Paramètres
  body: unknown

Retour
string[]</code></pre></details><details class="api-symbol"><summary><code>runRuleScenarios</code> · Fonction</summary><pre><code>runRuleScenarios(scenarios, simulate, signal?)

Paramètres
  scenarios: RuleScenario[]
  simulate: (input: RuleScenario[&#39;input&#39;]) =&gt; ScenarioOutput | Promise&lt;ScenarioOutput&gt;
  signal?: AbortSignal

Retour
Promise&lt;ScenarioResult[]&gt;</code></pre></details><details class="api-symbol"><summary><code>SCENARIO_EXHAUSTION_MODES</code> · Export</summary><pre><code>SCENARIO_EXHAUSTION_MODES: readonly [&quot;repeatLast&quot;, &quot;restart&quot;, &quot;error&quot;]</code></pre></details><details class="api-symbol"><summary><code>SCENARIO_HTTP_METHODS</code> · Export</summary><pre><code>SCENARIO_HTTP_METHODS: readonly [&quot;GET&quot;, &quot;POST&quot;, &quot;PUT&quot;, &quot;PATCH&quot;, &quot;DELETE&quot;, &quot;HEAD&quot;, &quot;OPTIONS&quot;]</code></pre></details><details class="api-symbol"><summary><code>scenarioRouteKey</code> · Fonction</summary><pre><code>scenarioRouteKey(method, path, baseURL)

Paramètres
  method: string
  path: string
  baseURL: string

Retour
string</code></pre></details><details class="api-symbol"><summary><code>validateRequestExpectations</code> · Fonction</summary><pre><code>validateRequestExpectations(value)

Paramètres
  value: unknown

Retour
asserts value is ScenarioRequestExpectations</code></pre></details><details class="api-symbol"><summary><code>validateRequestMocks</code> · Fonction</summary><pre><code>validateRequestMocks(value, baseURL?)

Paramètres
  value: unknown
  baseURL?: string

Retour
asserts value is ScenarioRequestMock[]</code></pre></details><details class="api-symbol"><summary><code>validateRuleScenarios</code> · Fonction</summary><pre><code>validateRuleScenarios(value)

Paramètres
  value: unknown

Retour
asserts value is RuleScenario[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules-inspector/src/__tests__/scenarios.spec.ts#L305">Extrait du test</a></strong><pre><code>validateRuleScenarios(JSON.parse(JSON.stringify([saved])))</code></pre></details><details class="api-symbol"><summary><code>validDuplicateKeys</code> · Fonction</summary><pre><code>validDuplicateKeys(value)

Paramètres
  value: unknown

Retour
value is NonNullable&lt;ScenarioArrayOverride[&#39;duplicateKeys&#39;]&gt;</code></pre></details><details class="api-symbol"><summary><code>validRequestArrayKey</code> · Fonction</summary><pre><code>validRequestArrayKey(rows, key)

Paramètres
  rows: unknown[]
  key: unknown

Retour
key is ScenarioIdentityKey</code></pre></details>`,39)])])}const h=s(t,[["render",i]]);export{m as __pageData,h as default};
