import{_ as n,o as t,c as o,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue/actions","description":"","frontmatter":{},"headers":[],"params":{"pkg":"actions"},"relativePath":"fr/guide/api/actions.md","filePath":"fr/guide/api/[pkg].md"}'),a={name:"fr/guide/api/actions.md"};function i(r,e,c,d,l,p){return t(),o("div",null,[...e[0]||(e[0]=[s(`<h1 id="formivue-actions" tabindex="-1">@formivue/actions <a class="header-anchor" href="#formivue-actions" aria-label="Permalink to &quot;@formivue/actions&quot;">​</a></h1><p>Exécuter les <a href="./../actions.html">séquences des boutons</a> avec les services fournis par l’application.</p><h2 id="usage-1" tabindex="-1">Préparer la commande <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Préparer la commande {#usage-1}&quot;">​</a></h2><p><code>parseActionDocument</code> vérifie la structure de la séquence. <code>createActionRegistry</code> relie chaque type de commande à un gestionnaire fourni par l’hôte. Un deuxième enregistrement du même type est refusé. Pour une action partagée, chargez également la bibliothèque avec <code>parseActionLibrary</code> et vérifiez que les paramètres transmis correspondent aux entrées déclarées.</p><p><code>createActionEngine</code> fournit <code>check</code> et <code>dispatch</code>. Contrôlez la disponibilité pour la cible affichée, puis transmettez au déclenchement la cible, la lecture des données et la charge utile de l’événement. Attendez la réponse et vérifiez son <code>status</code>. Une commande refusée ou annulée peut fournir un résultat sans lever d’exception.</p><h2 id="usage-2" tabindex="-1">Que faire d’un deuxième clic <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Que faire d’un deuxième clic {#usage-2}&quot;">​</a></h2><p><code>actionPolicies</code> permet de choisir le traitement des appels concurrents pour la même cible. Avec <code>drop</code> par défaut, le second appel reçoit <code>busy</code>. <code>queue</code> attend la fin des appels précédents dans la limite de la file. <code>restart</code> demande leur annulation. <code>parallel</code> autorise le recouvrement. Pour une recherche, transmettez le signal d’annulation au transport et vérifiez que le résultat est encore actuel avant toute écriture.</p><p><code>cancel</code> vise une cible. <code>dispose</code> annule l’ensemble des traitements du moteur et empêche de nouvelles exécutions. Une requête déjà reçue par un serveur peut avoir produit ses effets. Pour une création de commande, prévoyez également une protection contre les doublons côté service.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Analysez le document du bouton avant d’ouvrir l’éditeur d’actions. Une définition invalide déclenche une exception avant le rendu. <code>parseActionDocument</code> accepte une entrée inconnue et renvoie un <code>ActionDocument</code> vérifié. L’exécution nécessite un moteur et des gestionnaires pour les commandes sélectionnées.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { parseActionDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/actions&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ActionBuilder } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/action-builder&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> document</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseActionDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  events: { click: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;check&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;form.validate&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Editor</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(ActionBuilder, { document, fields: [] })</span></span></code></pre></div><p><a href="./action-builder.html"><code>@formivue-design/action-builder</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-actions-1" tabindex="-1"><code>@formivue/actions</code> <a class="header-anchor" href="#formivue-actions-1" aria-label="Permalink to &quot;\`@formivue/actions\`&quot;">​</a></h2><details class="api-symbol"><summary><code>acceptsActionCall</code> · Fonction</summary><pre><code>acceptsActionCall(definition, call)

Paramètres
  definition: Pick&lt;GlobalAction, &#39;inputs&#39;&gt;
  call: GlobalCall

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>actionCalls</code> · Fonction</summary><p>Visit every branch, including recovery and cleanup. Never inspect arbitrary payloads.</p><pre><code>actionCalls(steps)

Paramètres
  steps: readonly ActionStep[]

Retour
GlobalCall[]</code></pre></details><details class="api-symbol"><summary><code>actionEvents</code> · Export</summary><pre><code>actionEvents: readonly [&quot;click&quot;, &quot;change&quot;, &quot;select&quot;, &quot;blur&quot;, &quot;submit&quot;, &quot;reset&quot;]</code></pre></details><details class="api-symbol"><summary><code>actionLimits</code> · Export</summary><pre><code>actionLimits: Readonly&lt;{
  steps: 100;
  depth: 8;
  jsonDepth: 64;
  nodes: 10000;
  textUnits: 1048576;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>actionPolicies</code> · Export</summary><p><a href="#usage-2">Que faire d’un deuxième clic</a></p><pre><code>actionPolicies: readonly [&quot;drop&quot;, &quot;restart&quot;, &quot;queue&quot;, &quot;parallel&quot;]</code></pre></details><details class="api-symbol"><summary><code>actionReferenceType</code> · Fonction</summary><pre><code>actionReferenceType(ref, scope)

Paramètres
  ref: Reference
  scope: ActionScope

Retour
ExpressionType | undefined</code></pre></details><details class="api-symbol"><summary><code>actionScopes</code> · Fonction</summary><p>Definite predecessors on normal continuation. Never merge mutually exclusive paths.</p><pre><code>actionScopes(steps)

Paramètres
  steps: readonly ActionFlow[]

Retour
Map&lt;string, ActionScope&gt;</code></pre></details><details class="api-symbol"><summary><code>actionStateKeys</code> · Export</summary><pre><code>actionStateKeys: readonly string[]</code></pre></details><details class="api-symbol"><summary><code>actionStateType</code> · Fonction</summary><pre><code>actionStateType(key)

Paramètres
  key: string

Retour
&quot;string&quot; | &quot;boolean&quot;</code></pre></details><details class="api-symbol"><summary><code>allowedState</code> · Fonction</summary><pre><code>allowedState(state)

Paramètres
  state: Record&lt;string, Expression&gt;

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>checkActionCalls</code> · Fonction</summary><p>Resolve calls only when the complete form is available, never on a detached fragment.</p><pre><code>checkActionCalls(document, actions)

Paramètres
  document: ActionDocument
  actions: readonly GlobalAction[]

Retour
void</code></pre></details><details class="api-symbol"><summary><code>createActionEngine</code> · Fonction</summary><p>Each engine owns a fork of the supplied capabilities and its own pending work.</p><p><a href="#usage-1">Préparer la commande</a></p><pre><code>createActionEngine(options?)

Paramètres
  options?: {
  registry?: ActionRegistry;
  library?: ActionLibrary;
  restricted?: boolean;
  authorize?: ActionAuthorization;
  onTrace?: Observer;
}

Retour
Readonly&lt;{
  registry: ActionRegistry;
  check: (input: unknown, target: ActionTarget) =&gt; ActionDiagnostic | undefined;
  dispatch: (input: unknown, invocation: ActionInvocation) =&gt; Promise&lt;ActionExecution&gt;;
  cancel: (target: ActionTarget) =&gt; void;
  dispose: () =&gt; void;
}&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/action-builder/src/__tests__/actions.spec.ts#L178">Extrait du test</a></strong><pre><code>const engine = createActionEngine()</code></pre></details><details class="api-symbol"><summary><code>createActionRegistry</code> · Fonction</summary><p><a href="#usage-1">Préparer la commande</a></p><pre><code>createActionRegistry()

Paramètres
  Aucun

Retour
ActionRegistry</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/engine.spec.ts#L432">Extrait du test</a></strong><pre><code>const registry = createActionRegistry()</code></pre></details><details class="api-symbol"><summary><code>createActionScenario</code> · Fonction</summary><p>Generate fixtures from structure only, without copying any actual field or command values.</p><pre><code>createActionScenario(input, options?)

Paramètres
  input: unknown
  options?: ActionSimulationOptions

Retour
ActionScenario</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/simulation.spec.ts#L53">Extrait du test</a></strong><pre><code>const data = createActionScenario(input, { library })</code></pre></details><details class="api-symbol"><summary><code>hostActionCatalog</code> · Fonction</summary><pre><code>hostActionCatalog(extensions)

Paramètres
  extensions: readonly HostActionChoice[]

Retour
readonly HostActionChoice[]</code></pre></details><details class="api-symbol"><summary><code>hostActionId</code> · Fonction</summary><pre><code>hostActionId(step)

Paramètres
  step: HostStep

Retour
string</code></pre></details><details class="api-symbol"><summary><code>isActionFieldPath</code> · Fonction</summary><pre><code>isActionFieldPath(path)

Paramètres
  path: string

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>isActionIdentifier</code> · Fonction</summary><pre><code>isActionIdentifier(value)

Paramètres
  value: unknown

Retour
value is string</code></pre></details><details class="api-symbol"><summary><code>matchesHostInput</code> · Fonction</summary><pre><code>matchesHostInput(choice, step)

Paramètres
  choice: HostActionChoice
  step: HostStep

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>navigationKey</code> · Export</summary><pre><code>navigationKey: unique symbol</code></pre></details><details class="api-symbol"><summary><code>notificationLevels</code> · Export</summary><pre><code>notificationLevels: readonly [&quot;info&quot;, &quot;success&quot;, &quot;warning&quot;, &quot;error&quot;]</code></pre></details><details class="api-symbol"><summary><code>parseActionDocument</code> · Fonction</summary><p>Structural validation only. Never resolves references or invokes a handler.</p><p><a href="#usage-1">Préparer la commande</a></p><pre><code>parseActionDocument(input)

Paramètres
  input: unknown

Retour
ActionDocument</code></pre><strong>Exemple d’appel</strong><pre><code>const document = parseActionDocument({
  version: 1,
  events: { click: [{ id: &#39;check&#39;, type: &#39;form.validate&#39; }] },
})</code></pre></details><details class="api-symbol"><summary><code>parseActionLibrary</code> · Fonction</summary><p><a href="#usage-1">Préparer la commande</a></p><pre><code>parseActionLibrary(input)

Paramètres
  input: unknown

Retour
ActionLibrary</code></pre></details><details class="api-symbol"><summary><code>registerFeedbackActions</code> · Fonction</summary><p>Only an explicit affirmative answer allows the next step to run.</p><pre><code>registerFeedbackActions(registry, { confirm, notify })

Paramètres
  registry: ActionRegistry
  { confirm, notify }: ActionFeedback

Retour
() =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/feedback.spec.ts#L28">Extrait du test</a></strong><pre><code>const release = registerFeedbackActions(engine.registry, { confirm })</code></pre></details><details class="api-symbol"><summary><code>registerFlowActions</code> · Fonction</summary><pre><code>registerFlowActions(registry, scope)

Paramètres
  registry: ActionRegistry
  scope: NavigationScope

Retour
() =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/navigation.spec.ts#L17">Extrait du test</a></strong><pre><code>const release = registerFlowActions(engine.registry, {
    flow: () =&gt; flow,
    allow,
  })</code></pre></details><details class="api-symbol"><summary><code>registerHostActions</code> · Fonction</summary><pre><code>registerHostActions(registry, extensions)

Paramètres
  registry: ActionRegistry
  extensions: readonly HostExtension[]

Retour
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>renameActionStep</code> · Fonction</summary><p>Rename one producer and only its bound result references. Recheck dotted IDs after the edit.</p><pre><code>renameActionStep(input, from, to)

Paramètres
  input: ActionDocument
  from: string
  to: string

Retour
ActionDocument</code></pre></details><details class="api-symbol"><summary><code>resultReference</code> · Fonction</summary><p>Dotted identifiers are allowed. Never silently choose between two possible producers.</p><pre><code>resultReference(path, previous)

Paramètres
  path: string
  previous: readonly string[]

Retour
{
  id: string;
  key: string;
}</code></pre></details><details class="api-symbol"><summary><code>simulateActions</code> · Fonction</summary><p>The replay closure owns its input snapshot. Only the redacted projection is serializable.</p><pre><code>simulateActions(input, scenario?, options?)

Paramètres
  input: unknown
  scenario?: ActionScenario
  options?: ActionSimulationOptions

Retour
Promise&lt;ActionSimulation&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/simulation.spec.ts#L64">Extrait du test</a></strong><pre><code>const result = await simulateActions(input, data, {
      library,
      visible: [&#39;total&#39;],
    })</code></pre></details><details class="api-symbol"><summary><code>validStateValue</code> · Fonction</summary><pre><code>validStateValue(key, value)

Paramètres
  key: string
  value: Scalar

Retour
boolean</code></pre></details><h3 id="class-actiondocumenterror" tabindex="-1"><code>ActionDocumentError</code> <a class="header-anchor" href="#class-actiondocumenterror" aria-label="Permalink to &quot;\`ActionDocumentError\` {#class-actiondocumenterror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ActionDocumentError</code> · Classe</summary><pre><code>ActionDocumentError extends Error
readonly code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;;
readonly path: string;</code></pre></details><details class="api-symbol"><summary><code>new ActionDocumentError</code> · Constructeur</summary><pre><code>new ActionDocumentError(code, path)

Paramètres
  code: &#39;shape&#39; | &#39;version&#39; | &#39;event&#39; | &#39;policy&#39; | &#39;type&#39; | &#39;duplicate&#39; | &#39;cycle&#39; | &#39;reference&#39; | &#39;expression&#39; | &#39;limit&#39; | &#39;json&#39;
  path: string

Retour
ActionDocumentError</code></pre></details><h2 id="formivue-actions-form" tabindex="-1"><code>@formivue/actions/form</code> <a class="header-anchor" href="#formivue-actions-form" aria-label="Permalink to &quot;\`@formivue/actions/form\`&quot;">​</a></h2><details class="api-symbol"><summary><code>registerFormActions</code> · Fonction</summary><p>Bind once to a session registry. Unregister all commands with the returned function.</p><pre><code>registerFormActions&lt;Values extends object&gt;(registry, form, options?)

Paramètres
  registry: ActionRegistry
  form: Form&lt;Values&gt;
  options?: FormActionOptions&lt;Values&gt;

Retour
() =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L207">Extrait du test</a></strong><pre><code>registerFormActions(engine.registry, form, {
    allow: (step) =&gt; step.type !== &#39;form.reset&#39;,
  })</code></pre></details><h2 id="formivue-actions-connectors" tabindex="-1"><code>@formivue/actions/connectors</code> <a class="header-anchor" href="#formivue-actions-connectors" aria-label="Permalink to &quot;\`@formivue/actions/connectors\`&quot;">​</a></h2><details class="api-symbol"><summary><code>connectorParameters</code> · Fonction</summary><pre><code>connectorParameters(item)

Paramètres
  item: RestConnector

Retour
string[]</code></pre></details><details class="api-symbol"><summary><code>createConnectorActions</code> · Fonction</summary><p>One owner per form. Manual commands and action buttons compete for the same output.</p><pre><code>createConnectorActions(form, options)

Paramètres
  form: Form
  options: ConnectorActionOptions

Retour
{
  register: (registry: ActionRegistry, document: ConnectorDocument) =&gt; () =&gt; void;
  run: (item: RestConnector, signal?: AbortSignal) =&gt; Promise&lt;boolean&gt;;
  dispose: () =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>connectorActions.register</code> · Méthode</summary><p>Relie les actions de connexion au registre avant exécution des événements du document.</p><pre><code>connectorActions.register(registry, document)

Paramètres
  registry: ActionRegistry
  document: ConnectorDocument

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>connectorActions.register(registry, actionDocument)</code></pre></details><details class="api-symbol"><summary><code>connectorActions.run</code> · Méthode</summary><p>Exécute une action de connexion. Passez un signal d’annulation si la vue peut fermer pendant la requête.</p><pre><code>connectorActions.run(item, signal?)

Paramètres
  item: RestConnector
  signal?: AbortSignal

Retour
Promise&lt;boolean&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>connectorActions.run(item, controller.signal)</code></pre></details><details class="api-symbol"><summary><code>connectorActions.dispose</code> · Méthode</summary><p>Libère les ressources des actions de connexion au remplacement du document.</p><pre><code>connectorActions.dispose()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>connectorActions.dispose()</code></pre></details><details class="api-symbol"><summary><code>trackConnectorInputs</code> · Fonction</summary><pre><code>trackConnectorInputs(form)

Paramètres
  form: Form

Retour
{
  read(path: string): any;
  changed: () =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>trackConnectorInputs.read</code> · Méthode</summary><p>Lit via le suivi pour inclure cette entrée dans la détection des changements.</p><pre><code>trackConnectorInputs.read(path)

Paramètres
  path: string

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>trackConnectorInputs.read(&#39;address.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>trackConnectorInputs.changed</code> · Méthode</summary><p>Vérifie les entrées déjà lues avant application d’un résultat asynchrone potentiellement périmé.</p><pre><code>trackConnectorInputs.changed()

Paramètres
  Aucun

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>trackConnectorInputs.changed()</code></pre></details>`,58)])])}const h=n(a,[["render",i]]);export{m as __pageData,h as default};
