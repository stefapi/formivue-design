import{_ as e,o as i,c as a,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const c=JSON.parse('{"title":"@formivue/workflow","description":"","frontmatter":{},"headers":[],"params":{"pkg":"workflow"},"relativePath":"fr/guide/api/workflow.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/workflow.md"};function o(r,s,l,p,d,k){return i(),a("div",null,[...s[0]||(s[0]=[t(`<h1 id="formivue-workflow" tabindex="-1">@formivue/workflow <a class="header-anchor" href="#formivue-workflow" aria-label="Permalink to &quot;@formivue/workflow&quot;">​</a></h1><p>Instancier un circuit d’approbation avec <code>createWorkflow</code> et reprendre une sauvegarde avec <code>restoreWorkflow</code>.</p><h2 id="usage-1" tabindex="-1">Séparer définition et exécution <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Séparer définition et exécution {#usage-1}&quot;">​</a></h2><p><code>validateWorkflowDocument</code> vérifie la définition. Une séquence 1.0 suit les étapes dans l’ordre. Un graphe 2.0 choisit une transition par événement et condition. <code>toWorkflowGraph</code> donne une représentation commune pour l’affichage. <code>createWorkflow</code> crée l’état d’une demande. Instanciez un circuit par dossier, même lorsque la définition est partagée.</p><p><code>workflow.submit</code> reçoit l’identifiant du demandeur et les valeurs de la demande. Pour <code>workflow.decide</code>, transmettez l’identifiant de l’étape active, la décision et l’acteur avec ses rôles. Une étape qui n’est plus active ou un rôle manquant provoque une exception. Après un refus, relisez l’état avant de proposer une nouvelle action.</p><h2 id="usage-2" tabindex="-1">Suspendre et reprendre <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Suspendre et reprendre {#usage-2}&quot;">​</a></h2><p><code>workflow.runAutomatic</code> délègue une étape de règle ou de connecteur à l’exécuteur de l’hôte. Utilisez sa référence pour choisir l’opération et propagez le signal d’annulation. Le résultat contient l’état et les valeurs. Enregistrez les deux si l’étape a enrichi les données du dossier.</p><p><code>workflow.snapshot</code> produit la sauvegarde du circuit. <code>restoreWorkflow</code> accepte une définition attendue en second argument et rejette une sauvegarde incompatible. Si une nouvelle version du circuit est déployée, conservez la définition ayant servi à la demande en cours ou prévoyez une migration explicite.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Validez le JSON reçu de l’éditeur avant de créer le circuit. Le rôle indique qui peut examiner la demande. <code>submit(actor, values)</code> reçoit l’identifiant du demandeur et les données du formulaire. Il renvoie le nouvel état, ici <code>pending</code>. Conservez <code>snapshot()</code> pour reprendre avec <code>restoreWorkflow</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createWorkflow, validateWorkflowDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/workflow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> openWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">input</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  validateWorkflowDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(input)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(input)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> workflow</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> openWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Travel&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  steps: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, role: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;manager&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> state</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> workflow.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">submit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;alice&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, form.values)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(state.status)</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Enregistrer une demande en attente, la restaurer puis consigner la décision du responsable à l’étape review.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createWorkflow,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  restoreWorkflow,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validateWorkflowSnapshot,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/workflow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> workflow</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Travel&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;1.0&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  steps: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, role: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;manager&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">workflow.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">submit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;alice&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> saved</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringify</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(workflow.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">snapshot</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> snapshot</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(saved)</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validateWorkflowSnapshot</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(snapshot)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> restored</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> restoreWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(snapshot)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> result</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> restored.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">decide</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;review&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;approve&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;sam&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  roles: [</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;manager&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(result.status)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-workflow-1" tabindex="-1"><code>@formivue/workflow</code> <a class="header-anchor" href="#formivue-workflow-1" aria-label="Permalink to &quot;\`@formivue/workflow\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createWorkflow</code> · Fonction</summary><p>One in-memory instance. Supply authenticated actors and validated form values.</p><p><a href="#usage-1">Séparer définition et exécution</a></p><pre><code>createWorkflow(document)

Paramètres
  document: WorkflowDocument

Retour
{
  readonly publication: WorkflowPublication | undefined;
  snapshot(): WorkflowSnapshot;
  readonly state: WorkflowState;
  submit: (actor: string, values?: object) =&gt; WorkflowState;
  decide: (stepId: string, decision: WorkflowDecision, actor: WorkflowActor, comment?: string) =&gt; WorkflowState;
  runAutomatic: (input: Record&lt;string, unknown&gt;, execute: WorkflowExecutor, options?: AutomaticOptions) =&gt; Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;;
}</code></pre><strong>Exemple d’appel</strong><pre><code>const workflow = createWorkflow({
  name: &#39;Travel&#39;,
  version: &#39;1.0&#39;,
  steps: [{ id: &#39;review&#39;, name: &#39;Review&#39;, role: &#39;manager&#39; }],
})</code></pre></details><details class="api-symbol"><summary><code>workflow.snapshot</code> · Méthode</summary><p>Sérialisez le résultat pour le conserver. Passez la sauvegarde à restoreWorkflow pour reprendre la demande.</p><p><a href="#usage-2">Suspendre et reprendre</a></p><pre><code>workflow.snapshot()

Paramètres
  Aucun

Retour
WorkflowSnapshot</code></pre><strong>Exemple d’appel</strong><pre><code>workflow.snapshot()</code></pre></details><details class="api-symbol"><summary><code>workflow.submit</code> · Méthode</summary><p>Passez l’identifiant du demandeur et les valeurs courantes. Sauvegardez le nouvel état avant de solliciter une décision.</p><p><a href="#usage-1">Séparer définition et exécution</a></p><pre><code>workflow.submit(actor, values?)

Paramètres
  actor: string
  values?: object

Retour
WorkflowState</code></pre><strong>Exemple d’appel</strong><pre><code>workflow.submit(&#39;alice&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>workflow.decide</code> · Méthode</summary><p>Enregistre une décision sur l’étape en attente avec un acteur habilité pour le rôle.</p><p><a href="#usage-1">Séparer définition et exécution</a></p><pre><code>workflow.decide(stepId, decision, actor, comment?)

Paramètres
  stepId: string
  decision: WorkflowDecision
  actor: WorkflowActor
  comment?: string

Retour
WorkflowState</code></pre><strong>Exemple d’appel</strong><pre><code>workflow.decide(&#39;review&#39;, &#39;approve&#39;, { id: &#39;sam&#39;, roles: [&#39;manager&#39;] })</code></pre></details><details class="api-symbol"><summary><code>workflow.runAutomatic</code> · Méthode</summary><p>Fournit un exécuteur pour les étapes automatiques. Attendez la fin avant de capturer l’état.</p><p><a href="#usage-2">Suspendre et reprendre</a></p><pre><code>workflow.runAutomatic(input, execute, options?)

Paramètres
  input: Record&lt;string, unknown&gt;
  execute: WorkflowExecutor
  options?: AutomaticOptions

Retour
Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>workflow.runAutomatic(input, executeStep)</code></pre></details><details class="api-symbol"><summary><code>registerWorkflowActions</code> · Fonction</summary><pre><code>registerWorkflowActions(registry, host)

Paramètres
  registry: ActionRegistry
  host: WorkflowActionHost

Retour
() =&gt; void</code></pre></details><details class="api-symbol"><summary><code>restoreWorkflow</code> · Fonction</summary><p><a href="#usage-2">Suspendre et reprendre</a></p><pre><code>restoreWorkflow(input, expectedDocument?)

Paramètres
  input: unknown
  expectedDocument?: WorkflowDocument

Retour
{
  readonly publication: WorkflowPublication | undefined;
  snapshot(): WorkflowSnapshot;
  readonly state: WorkflowState;
  submit: (actor: string, values?: object) =&gt; WorkflowState;
  decide: (stepId: string, decision: WorkflowDecision, actor: WorkflowActor, comment?: string) =&gt; WorkflowState;
  runAutomatic: (input: Record&lt;string, unknown&gt;, execute: WorkflowExecutor, options?: AutomaticOptions) =&gt; Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;;
}</code></pre><strong>Exemple d’appel</strong><pre><code>const restored = restoreWorkflow(snapshot)</code></pre></details><details class="api-symbol"><summary><code>restored.snapshot</code> · Méthode</summary><p>Capture l’avancement du processus pour sauvegarde et restauration ultérieure.</p><pre><code>restored.snapshot()

Paramètres
  Aucun

Retour
WorkflowSnapshot</code></pre><strong>Exemple d’appel</strong><pre><code>restored.snapshot()</code></pre></details><details class="api-symbol"><summary><code>restored.submit</code> · Méthode</summary><p>Soumet les réponses de l’acteur pour lancer la revue. Vérifiez le statut renvoyé avant de poursuivre.</p><pre><code>restored.submit(actor, values?)

Paramètres
  actor: string
  values?: object

Retour
WorkflowState</code></pre><strong>Exemple d’appel</strong><pre><code>restored.submit(&#39;alice&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>restored.decide</code> · Méthode</summary><p>Enregistre une décision sur l’étape en attente avec un acteur habilité pour le rôle.</p><pre><code>restored.decide(stepId, decision, actor, comment?)

Paramètres
  stepId: string
  decision: WorkflowDecision
  actor: WorkflowActor
  comment?: string

Retour
WorkflowState</code></pre><strong>Exemple d’appel</strong><pre><code>const result = restored.decide(&#39;review&#39;, &#39;approve&#39;, {
  id: &#39;sam&#39;,
  roles: [&#39;manager&#39;],
})</code></pre></details><details class="api-symbol"><summary><code>restored.runAutomatic</code> · Méthode</summary><p>Fournit un exécuteur pour les étapes automatiques. Attendez la fin avant de capturer l’état.</p><pre><code>restored.runAutomatic(input, execute, options?)

Paramètres
  input: Record&lt;string, unknown&gt;
  execute: WorkflowExecutor
  options?: AutomaticOptions

Retour
Promise&lt;{
    state: WorkflowState;
    values: Record&lt;string, unknown&gt;;
  }&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>restored.runAutomatic(input, executeStep)</code></pre></details><details class="api-symbol"><summary><code>toWorkflowGraph</code> · Fonction</summary><p><a href="#usage-1">Séparer définition et exécution</a></p><pre><code>toWorkflowGraph(doc)

Paramètres
  doc: SequentialWorkflow

Retour
WorkflowGraph</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/workflow-builder/src/__tests__/entries.spec.ts#L19">Extrait du test</a></strong><pre><code>const graph = toWorkflowGraph(doc)</code></pre></details><details class="api-symbol"><summary><code>validateWorkflowDocument</code> · Fonction</summary><p><a href="#usage-1">Séparer définition et exécution</a></p><pre><code>validateWorkflowDocument(input)

Paramètres
  input: unknown

Retour
asserts input is WorkflowDocument</code></pre><strong>Exemple d’appel</strong><pre><code>validateWorkflowDocument(input)</code></pre></details><details class="api-symbol"><summary><code>validateWorkflowSnapshot</code> · Fonction</summary><pre><code>validateWorkflowSnapshot(input)

Paramètres
  input: unknown

Retour
asserts input is WorkflowSnapshot</code></pre><strong>Exemple d’appel</strong><pre><code>validateWorkflowSnapshot(snapshot)</code></pre></details><details class="api-symbol"><summary><code>workflowOperators</code> · Export</summary><pre><code>workflowOperators: readonly [&quot;eq&quot;, &quot;neq&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;, &quot;contains&quot;, &quot;empty&quot;]</code></pre></details><h2 id="formivue-workflow-document" tabindex="-1"><code>@formivue/workflow/document</code> <a class="header-anchor" href="#formivue-workflow-document" aria-label="Permalink to &quot;\`@formivue/workflow/document\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>toWorkflowGraph</code>, <code>validateWorkflowDocument</code>, <code>workflowOperators</code></p>`,34)])])}const u=e(n,[["render",o]]);export{c as __pageData,u as default};
