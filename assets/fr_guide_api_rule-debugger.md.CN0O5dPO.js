import{_ as s,o as a,c as i,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue-design/rule-debugger","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rule-debugger"},"relativePath":"fr/guide/api/rule-debugger.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/rule-debugger.md"};function r(l,e,o,p,d,u){return a(),i("div",null,[...e[0]||(e[0]=[n(`<h1 id="formivue-design-rule-debugger" tabindex="-1">@formivue-design/rule-debugger <a class="header-anchor" href="#formivue-design-rule-debugger" aria-label="Permalink to &quot;@formivue-design/rule-debugger&quot;">​</a></h1><p>Examiner les évaluations avec <code>RuleDebugger</code> et tester les entrées dans <code>ScenarioPanel</code>.</p><h2 id="usage-1" tabindex="-1">Relier le panneau à une évaluation <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Relier le panneau à une évaluation {#usage-1}&quot;">​</a></h2><p><code>RuleDebugger</code> fournit <code>onTrace</code> dans son slot par défaut. Passez ce rappel au moteur associé au formulaire testé. Si le panneau reste vide, vérifiez que l’instance qui exécute les règles est bien celle qui a reçu le rappel et qu’une évaluation a eu lieu après le montage du panneau.</p><p><code>ScenarioPanel</code> distingue les scénarios et les résultats calculés. Pour reproduire une anomalie, réduisez <code>input</code> aux champs qui participent à la décision et exprimez l’effet attendu dans <code>expected</code>. Rejouez avec la valeur située juste de l’autre côté du seuil. Cela distingue une mauvaise comparaison d’une mauvaise cible.</p><h2 id="usage-2" tabindex="-1">Reproduire une dépendance HTTP <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Reproduire une dépendance HTTP {#usage-2}&quot;">​</a></h2><p><code>RequestMockEditor</code> prépare les réponses simulées et <code>RequestExpectationEditor</code> précise les requêtes attendues. <code>createHttpRecorder</code> relève les appels pendant l’essai. Comparez les requêtes envoyées avant d’inspecter la réponse simulée. Une valeur finale correcte peut masquer deux appels identiques ou un paramètre omis.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Utilisez le slot par défaut pour envoyer les évaluations au panneau de traces. Créez le moteur à la demande pour éviter les abonnements pendant le rendu. Le slot par défaut reçoit <code>onTrace</code>. Le débogueur conserve jusqu’à <code>limit</code> traces pour ce panneau monté.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { RuleDebugger } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/rule-debugger&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createRuleEngine,</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RuleDocument,</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> RuleTrace,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> debug</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    RuleDebugger,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    { limit: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      default</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: ({ </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">onTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">onTrace</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">t</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> RuleTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">        h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">          &#39;button&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">          {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">            onClick</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">              createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ form, rules, onTrace }).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">evaluate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">          },</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">          &#39;Test&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        ),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  )</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./rules.html"><code>@formivue/rules</code></a> · <a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-rule-debugger-1" tabindex="-1"><code>@formivue-design/rule-debugger</code> <a class="header-anchor" href="#formivue-design-rule-debugger-1" aria-label="Permalink to &quot;\`@formivue-design/rule-debugger\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createHttpRecorder</code> · Fonction</summary><p><a href="#usage-2">Reproduire une dépendance HTTP</a></p><pre><code>createHttpRecorder(signal)

Paramètres
  signal: AbortSignal

Retour
{
  stats: ShallowReactive&lt;{
    pending: number;
    routes: number;
    skipped: number;
    responses: number;
  }&gt;;
  begin: (method: string, address: string) =&gt; {
    skip: () =&gt; void;
    error: () =&gt; void;
    response(response: Response): Promise&lt;void&gt;;
    xhr(xhr: XMLHttpRequest): void;
  };
  snapshot(): ScenarioRequestMock[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/rule-debugger/src/__tests__/http-recorder.spec.ts#L6">Extrait du test</a></strong><pre><code>const recorder = createHttpRecorder(lifecycle.signal)</code></pre></details><details class="api-symbol"><summary><code>httpRecorder.begin</code> · Méthode</summary><p>Démarre une trace avant l’envoi de la requête pour pouvoir y associer son résultat.</p><pre><code>httpRecorder.begin(method, address)

Paramètres
  method: string
  address: string

Retour
{
    skip: () =&gt; void;
    error: () =&gt; void;
    response(response: Response): Promise&lt;void&gt;;
    xhr(xhr: XMLHttpRequest): void;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>httpRecorder.begin(&#39;GET&#39;, &#39;/cities&#39;)</code></pre></details><details class="api-symbol"><summary><code>httpRecorder.snapshot</code> · Méthode</summary><p>Capture les requêtes enregistrées pour affichage dans le débogueur.</p><pre><code>httpRecorder.snapshot()

Paramètres
  Aucun

Retour
ScenarioRequestMock[]</code></pre><strong>Exemple d’appel</strong><pre><code>httpRecorder.snapshot()</code></pre></details><details class="api-symbol"><summary><code>createSimulationClients</code> · Fonction</summary><pre><code>createSimulationClients(adapters, context)

Paramètres
  adapters: readonly SimulationHttpAdapter[]
  context: SimulationHttpTransport

Retour
SimulationClients</code></pre></details><details class="api-symbol"><summary><code>editRequestMocks</code> · Fonction</summary><pre><code>editRequestMocks(mocks?)

Paramètres
  mocks?: ScenarioRequestMock[]

Retour
RequestMockDraft</code></pre></details><details class="api-symbol"><summary><code>readRequestExpectations</code> · Fonction</summary><pre><code>readRequestExpectations(draft, locale?)

Paramètres
  draft: RequestExpectationDraft
  locale?: string

Retour
ScenarioRequestExpectations</code></pre></details><details class="api-symbol"><summary><code>readRequestMocks</code> · Fonction</summary><pre><code>readRequestMocks(rows)

Paramètres
  rows: RequestMockDraft

Retour
ScenarioRequestMock[]</code></pre></details><details class="api-symbol"><summary><code>RequestExpectationEditor</code> · Composant Vue</summary><p><a href="#usage-2">Reproduire une dépendance HTTP</a></p><pre><code>props {
  locale?: string
  modelValue?: RequestExpectationDraft
  mocks?: RequestMockDraft
}
Événements &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>RequestMockEditor</code> · Composant Vue</summary><p><a href="#usage-2">Reproduire une dépendance HTTP</a></p><pre><code>props {
  modelValue?: Row[]
  locale?: string
}
Événements &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>RuleDebugger</code> · Composant Vue</summary><p><a href="#usage-1">Relier le panneau à une évaluation</a></p><pre><code>props {
  locale?: string
  limit?: number
  recording?: boolean
  traceTools?: boolean
}</code></pre></details><details class="api-symbol"><summary><code>ScenarioPanel</code> · Composant Vue</summary><p><a href="#usage-1">Relier le panneau à une évaluation</a></p><pre><code>props {
  scenarios: RuleScenario[]
  results: ScenarioResult[]
  capture?: () =&gt; Omit&lt;RuleScenario, &quot;name&quot;&gt;
  recordedMocks?: () =&gt; RuleScenario[&quot;requestMocks&quot;]
  pendingCaptures?: number
  waitForRequests?: RequestWaiter
  pause?: () =&gt; void
  listen?: (add: (step: ScenarioStep) =&gt; void, failed: (message: string) =&gt; void) =&gt; () =&gt; void
  running?: boolean
  locale?: string
}
Événements (&quot;recording&quot; | &quot;change&quot; | &quot;replay&quot; | &quot;stop&quot; | &quot;simulate&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>SimulationClientsKey</code> · Export</summary><pre><code>SimulationClientsKey: InjectionKey&lt;SimulationClients&gt;</code></pre></details><details class="api-symbol"><summary><code>useSimulationClient</code> · Fonction</summary><pre><code>useSimulationClient&lt;T extends object&gt;(adapter)

Paramètres
  adapter: SimulationHttpAdapter&lt;T&gt;

Retour
T | undefined</code></pre></details><h2 id="formivue-design-rule-debugger-styles-css" tabindex="-1"><code>@formivue-design/rule-debugger/styles.css</code> <a class="header-anchor" href="#formivue-design-rule-debugger-styles-css" aria-label="Permalink to &quot;\`@formivue-design/rule-debugger/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/rule-debugger/styles.css&quot;</code></p>`,28)])])}const k=s(t,[["render",r]]);export{c as __pageData,k as default};
