import{_ as e,o as i,c as a,a2 as n}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue/rules","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rules"},"relativePath":"fr/guide/api/rules.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/rules.md"};function l(r,s,p,o,h,d){return i(),a("div",null,[...s[0]||(s[0]=[n(`<h1 id="formivue-rules" tabindex="-1">@formivue/rules <a class="header-anchor" href="#formivue-rules" aria-label="Permalink to &quot;@formivue/rules&quot;">​</a></h1><p>Évaluer les conditions et modifier les champs cibles avec <code>createRuleEngine</code>.</p><h2 id="usage-1" tabindex="-1">Définir puis activer les règles <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Définir puis activer les règles {#usage-1}&quot;">​</a></h2><p><code>createRuleRegistry</code> rassemble les opérateurs et actions disponibles. Passez le registre correspondant à <code>validateRuleDocument</code> pour vérifier un document externe avant de l’associer au formulaire. Si l’éditeur propose un opérateur personnalisé, le moteur doit recevoir la même extension pour savoir l’évaluer.</p><p><code>createRuleEngine</code> classe les règles par priorité décroissante, avec zéro par défaut. <code>engine.start</code> effectue un premier passage puis réagit notamment aux changements de valeurs et aux montages. <code>engine.evaluate</code> effectue un passage ponctuel. Une règle en mode <code>manual</code> reste exclue de ces passages, même lorsque vous appelez explicitement <code>evaluate()</code>.</p><h2 id="usage-2" tabindex="-1">Contrôler une décision <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Contrôler une décision {#usage-2}&quot;">​</a></h2><p><code>engine.available</code> indique si un identifiant désigne une règle active. <code>engine.evaluateRule</code> calcule la décision sans appliquer ses actions. <code>engine.applyRule</code> applique les écritures et accepte un rappel de validité. Pour un bouton « Vérifier puis appliquer », refaites le contrôle au clic si les valeurs ont changé depuis l’aperçu.</p><p><code>ruleScope</code> extrait le contexte répété, par exemple <code>lines.*</code> pour <code>lines.*.price</code>. Vérifiez la lisibilité d’une dépendance avec <code>canReadRulePath</code>. <code>engine.stop</code> coupe l’abonnement. Si le moteur doit rétablir les états qu’il a mémorisés, choisissez <code>restoreStateOnStop</code> à la création. Par défaut, l’arrêt ne défait pas ces modifications.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Appliquez une règle à un champ enregistré. Évaluez-la une fois ou utilisez start et stop pour suivre les changements. <code>form</code> fournit les champs actifs et <code>rules</code> la définition versionnée. Lisez le champ modifié après <code>evaluate()</code>, qui ne retourne aucune valeur.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createRuleEngine } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> engine</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  rules: {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    rules: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        when: { always: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        then: [{ action: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;setRequired&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, target: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    ],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">evaluate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.required)</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Valider la définition puis exiger une destination pour un déplacement international. Arrêter l’abonnement à la fermeture de l’éditeur.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createRuleRegistry,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validateRuleDocument,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createRuleEngine,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ruleScope,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  canReadRulePath,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/rules&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  rules: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      when: { field: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, operator: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;neq&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;FR&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      then: [{ action: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;setRequired&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, target: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      else: [{ action: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;setRequired&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, target: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">false</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validateRuleDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(rules, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createRuleRegistry</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> country</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;FR&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> engine</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createRuleEngine</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ form, rules })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">start</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">country.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;BE&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.required)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">engine.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stop</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> scope</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ruleScope</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows.*.price&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">canReadRulePath</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(scope, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows.*.quantity&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-rules-1" tabindex="-1"><code>@formivue/rules</code> <a class="header-anchor" href="#formivue-rules-1" aria-label="Permalink to &quot;\`@formivue/rules\`&quot;">​</a></h2><details class="api-symbol"><summary><code>aggregateKinds</code> · Export</summary><pre><code>aggregateKinds: {
  readonly footerTotal: &quot;number&quot;;
  readonly footerSubtotal: &quot;number&quot;;
  readonly sum: &quot;number&quot;;
  readonly average: &quot;number&quot;;
  readonly min: &quot;number&quot;;
  readonly max: &quot;number&quot;;
  readonly count: &quot;number&quot;;
  readonly hasDuplicates: &quot;boolean&quot;;
  readonly isDuplicate: &quot;boolean&quot;;
}</code></pre></details><details class="api-symbol"><summary><code>canAggregate</code> · Fonction</summary><pre><code>canAggregate(scope, field, aggregate)

Paramètres
  scope: string
  field: string
  aggregate: unknown

Retour
aggregate is Aggregate</code></pre></details><details class="api-symbol"><summary><code>canReadRulePath</code> · Fonction</summary><p><a href="#usage-2">Contrôler une décision</a></p><pre><code>canReadRulePath(scope, path)

Paramètres
  scope: string
  path: string

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>canReadRulePath(scope, &#39;rows.*.quantity&#39;)</code></pre></details><details class="api-symbol"><summary><code>canRound</code> · Fonction</summary><pre><code>canRound(operation)

Paramètres
  operation: unknown

Retour
operation is &quot;footerTotal&quot; | &quot;footerSubtotal&quot; | &quot;sum&quot; | &quot;average&quot; | &quot;min&quot; | &quot;max&quot;</code></pre></details><details class="api-symbol"><summary><code>createRuleEngine</code> · Fonction</summary><p><a href="#usage-1">Définir puis activer les règles</a></p><pre><code>createRuleEngine({ form, rules, extensions, onError, onTrace, restoreStateOnStop, footers: definitions })

Paramètres
  { form, rules, extensions, onError, onTrace, restoreStateOnStop, footers: definitions }: {
  form: Form;
  rules: RuleDocument;
  extensions?: RuleExtension[];
  onError?: (error: unknown) =&gt; void;
  onTrace?: (trace: RuleTrace) =&gt; void;
  restoreStateOnStop?: boolean;
  footers?: readonly FooterDefinition[];
}

Retour
{
  start: () =&gt; void;
  stop: () =&gt; void;
  evaluate: () =&gt; void;
  available: (id: string) =&gt; boolean;
  evaluateRule: (id: string) =&gt; {
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  };
  applyRule: (id: string, current?: () =&gt; boolean) =&gt; {
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  };
}</code></pre><strong>Exemple d’appel</strong><pre><code>const engine = createRuleEngine({ form, rules })</code></pre></details><details class="api-symbol"><summary><code>engine.start</code> · Méthode</summary><p>Active le suivi des règles à l’ouverture du formulaire. Prévoyez stop à la fermeture.</p><p><a href="#usage-1">Définir puis activer les règles</a></p><pre><code>engine.start()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>engine.start()</code></pre></details><details class="api-symbol"><summary><code>engine.stop</code> · Méthode</summary><p>Arrête le suivi automatique des règles avant de libérer le formulaire.</p><p><a href="#usage-2">Contrôler une décision</a></p><pre><code>engine.stop()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>engine.stop()</code></pre></details><details class="api-symbol"><summary><code>engine.evaluate</code> · Méthode</summary><p>Évalue les règles avec les valeurs actuelles après chargement d’un document.</p><p><a href="#usage-1">Définir puis activer les règles</a></p><pre><code>engine.evaluate()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>createRuleEngine({ form, rules, onTrace }).evaluate()</code></pre></details><details class="api-symbol"><summary><code>engine.available</code> · Méthode</summary><p>Vérifie la disponibilité de la règle avant de proposer une action manuelle.</p><p><a href="#usage-2">Contrôler une décision</a></p><pre><code>engine.available(id)

Paramètres
  id: string

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>engine.available(&#39;discount&#39;)</code></pre></details><details class="api-symbol"><summary><code>engine.evaluateRule</code> · Méthode</summary><p>Évalue une règle nommée pour examiner son résultat.</p><p><a href="#usage-2">Contrôler une décision</a></p><pre><code>engine.evaluateRule(id)

Paramètres
  id: string

Retour
{
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>engine.evaluateRule(&#39;discount&#39;)</code></pre></details><details class="api-symbol"><summary><code>engine.applyRule</code> · Méthode</summary><p>Applique la règle sélectionnée aux données actuelles et examine son résultat.</p><p><a href="#usage-2">Contrôler une décision</a></p><pre><code>engine.applyRule(id, current?)

Paramètres
  id: string
  current?: () =&gt; boolean

Retour
{
    matched: boolean;
    matches: number;
    evaluated: number;
    planned: number;
    applied: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>engine.applyRule(&#39;discount&#39;)</code></pre></details><details class="api-symbol"><summary><code>createRuleRegistry</code> · Fonction</summary><p><a href="#usage-1">Définir puis activer les règles</a></p><pre><code>createRuleRegistry(extensions?)

Paramètres
  extensions?: RuleExtension[]

Retour
{
  operators: Map&lt;string, Operator&gt;;
  actions: Map&lt;string, Action&gt;;
}</code></pre><strong>Exemple d’appel</strong><pre><code>createRuleRegistry()</code></pre></details><details class="api-symbol"><summary><code>isAggregateValue</code> · Fonction</summary><pre><code>isAggregateValue(value)

Paramètres
  value: Literal | AggregateValue | Formula

Retour
value is AggregateValue</code></pre></details><details class="api-symbol"><summary><code>isFormula</code> · Fonction</summary><pre><code>isFormula(value)

Paramètres
  value: Operand | AggregateValue | string | boolean | null

Retour
value is Formula</code></pre></details><details class="api-symbol"><summary><code>isRulePath</code> · Fonction</summary><pre><code>isRulePath(path)

Paramètres
  path: unknown

Retour
path is string</code></pre></details><details class="api-symbol"><summary><code>mapRulePaths</code> · Fonction</summary><pre><code>mapRulePaths(document, resolve)

Paramètres
  document: RuleDocument
  resolve: (path: string) =&gt; string

Retour
RuleDocument</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules/src/__tests__/footers.spec.ts#L207">Extrait du test</a></strong><pre><code>const rules = mapRulePaths(doc, (p) =&gt;
    p.replace(&#39;lines.*.amount&#39;, &#39;lines.*.n&#39;),
  )</code></pre></details><details class="api-symbol"><summary><code>maxDecimals</code> · Export</summary><pre><code>maxDecimals = 15</code></pre></details><details class="api-symbol"><summary><code>maxFormulaDepth</code> · Export</summary><pre><code>maxFormulaDepth = 16</code></pre></details><details class="api-symbol"><summary><code>operations</code> · Export</summary><pre><code>operations: readonly [&quot;add&quot;, &quot;subtract&quot;, &quot;multiply&quot;, &quot;divide&quot;]</code></pre></details><details class="api-symbol"><summary><code>registerRuleActions</code> · Fonction</summary><pre><code>registerRuleActions(registry, engine, allow?)

Paramètres
  registry: ActionRegistry
  engine: ReturnType&lt;typeof createRuleEngine&gt;
  allow?: (id: string, apply: boolean, target: ActionTarget) =&gt; boolean

Retour
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>remapRulePath</code> · Fonction</summary><pre><code>remapRulePath(path, paths)

Paramètres
  path: string
  paths: ReadonlyMap&lt;string, string&gt;

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules/src/__tests__/paths.spec.ts#L39">Extrait du test</a></strong><pre><code>remapRulePath(path, paths)</code></pre></details><details class="api-symbol"><summary><code>roundingModes</code> · Export</summary><pre><code>roundingModes: RoundingMode[]</code></pre></details><details class="api-symbol"><summary><code>ruleScope</code> · Fonction</summary><p><a href="#usage-2">Contrôler une décision</a></p><pre><code>ruleScope(path)

Paramètres
  path: string

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>const scope = ruleScope(&#39;rows.*.price&#39;)</code></pre></details><details class="api-symbol"><summary><code>upgradeLegacySubtotalValues</code> · Fonction</summary><pre><code>upgradeLegacySubtotalValues(document)

Paramètres
  document: RuleDocument

Retour
RuleDocument</code></pre></details><details class="api-symbol"><summary><code>validateRuleDocument</code> · Fonction</summary><p><a href="#usage-1">Définir puis activer les règles</a></p><pre><code>validateRuleDocument(input, registry?)

Paramètres
  input: unknown
  registry?: {
  operators: Map&lt;string, Operator&gt;;
  actions: Map&lt;string, Action&gt;;
}

Retour
asserts input is RuleDocument</code></pre><strong>Exemple d’appel</strong><pre><code>validateRuleDocument(rules, createRuleRegistry())</code></pre></details><h2 id="formivue-rules-conditions" tabindex="-1"><code>@formivue/rules/conditions</code> <a class="header-anchor" href="#formivue-rules-conditions" aria-label="Permalink to &quot;\`@formivue/rules/conditions\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>isRulePath</code></p><details class="api-symbol"><summary><code>createConditionOperators</code> · Fonction</summary><pre><code>createConditionOperators()

Paramètres
  Aucun

Retour
Map&lt;string, Operator&gt;</code></pre></details>`,45)])])}const k=e(t,[["render",l]]);export{c as __pageData,k as default};
