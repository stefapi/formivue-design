import{_ as o,o as r,c as i,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const f=JSON.parse('{"title":"@formivue-design/workflow-builder","description":"","frontmatter":{},"headers":[],"params":{"pkg":"workflow-builder"},"relativePath":"fr/guide/api/workflow-builder.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/workflow-builder.md"};function a(l,e,n,d,u,p){return r(),i("div",null,[...e[0]||(e[0]=[s(`<h1 id="formivue-design-workflow-builder" tabindex="-1">@formivue-design/workflow-builder <a class="header-anchor" href="#formivue-design-workflow-builder" aria-label="Permalink to &quot;@formivue-design/workflow-builder&quot;">​</a></h1><p>Modifier les graphes d’approbation et simuler les décisions avec <code>WorkflowSimulation</code>.</p><h2 id="usage-1" tabindex="-1">Choisir le mode de conception <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choisir le mode de conception {#usage-1}&quot;">​</a></h2><p><code>createWorkflowDocument</code> crée une définition séquentielle avec une première étape et des libellés adaptés à la langue demandée. Utilisez <code>WorkflowEditor</code> pour nommer les étapes et préciser les rôles. Pour un circuit comportant des destinations différentes après approbation et refus, passez à <code>WorkflowGraphEditor</code> et vérifiez les transitions depuis la soumission.</p><p><code>validWorkflowDraft</code> vérifie la définition avec les champs et les ressources disponibles. Une étape automatique référence une règle ou un connecteur par son identifiant. Après duplication d’un projet, vérifiez que chaque référence correspond encore à une ressource disponible avant d’accepter le document modifié.</p><h2 id="usage-2" tabindex="-1">Simuler les issues du circuit <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Simuler les issues du circuit {#usage-2}&quot;">​</a></h2><p><code>WorkflowSimulation</code> permet de parcourir les décisions. Testez la soumission puis chaque rôle autorisé, un retour et la branche d’échec d’une étape automatique. Enregistrez la définition émise par <code>update:modelValue</code>. En production, reprenez l’état de chaque demande depuis sa propre sauvegarde du moteur <code>@formivue/workflow</code>.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Partez d’un brouillon français et vérifiez-le avec les champs disponibles avant de le transmettre au moteur d’approbation. <code>createWorkflowDocument(locale)</code> renvoie une définition séquentielle avec une étape. <code>validWorkflowDraft</code> vérifie la définition à partir des champs et des ressources facultatives.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  createWorkflowDocument,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validWorkflowDraft,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/workflow-builder&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createWorkflow } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/workflow&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> draft</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createWorkflowDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validWorkflowDraft</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(draft, [])) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createWorkflow</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(draft))</span></span></code></pre></div><p><a href="./workflow.html"><code>@formivue/workflow</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-workflow-builder-1" tabindex="-1"><code>@formivue-design/workflow-builder</code> <a class="header-anchor" href="#formivue-design-workflow-builder-1" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createWorkflowBuilder</code> · Fonction</summary><pre><code>createWorkflowBuilder({ graph, simulation }?)

Paramètres
  { graph, simulation }?: {
  graph?: typeof GraphEditor;
  simulation?: typeof Simulation;
}

Retour
DefineComponent&lt;ExtractPropTypes&lt;{
  modelValue: {
    type: PropType&lt;WorkflowDocument&gt;;
    required: true;
  };
  fields: {
    type: PropType&lt;readonly WorkflowField[]&gt;;
    default: () =&gt; any[];
  };
  locale: StringConstructor;
  resources: PropType&lt;WorkflowResources&gt;;
  initialValues: PropType&lt;Record&lt;string, unknown&gt;&gt;;
  execute: PropType&lt;WorkflowExecutor&gt;;
  simulationStore: PropType&lt;WorkflowSimulationStore&gt;;
}&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
  [key: string]: any;
}&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, &quot;update:modelValue&quot;[], &quot;update:modelValue&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
  modelValue: {
    type: PropType&lt;WorkflowDocument&gt;;
    required: true;
  };
  fields: {
    type: PropType&lt;readonly WorkflowField[]&gt;;
    default: () =&gt; any[];
  };
  locale: StringConstructor;
  resources: PropType&lt;WorkflowResources&gt;;
  initialValues: PropType&lt;Record&lt;string, unknown&gt;&gt;;
  execute: PropType&lt;WorkflowExecutor&gt;;
  simulationStore: PropType&lt;WorkflowSimulationStore&gt;;
}&gt;&gt; &amp; Readonly&lt;{
  &quot;onUpdate:modelValue&quot;?: (...args: any[]) =&gt; any;
}&gt;, {
  fields: readonly WorkflowField[];
}, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/workflow-builder/src/__tests__/entries.spec.ts#L31">Extrait du test</a></strong><pre><code>createWorkflowBuilder({ graph: WorkflowGraphEditor })</code></pre></details><details class="api-symbol"><summary><code>createWorkflowDocument</code> · Fonction</summary><p><a href="#usage-1">Choisir le mode de conception</a></p><pre><code>createWorkflowDocument(locale?)

Paramètres
  locale?: string

Retour
SequentialWorkflow</code></pre><strong>Exemple d’appel</strong><pre><code>const draft = createWorkflowDocument(&#39;fr&#39;)</code></pre></details><details class="api-symbol"><summary><code>validWorkflowDraft</code> · Fonction</summary><p><a href="#usage-1">Choisir le mode de conception</a></p><pre><code>validWorkflowDraft(doc, fields, resources?)

Paramètres
  doc: WorkflowDocument
  fields: readonly WorkflowField[]
  resources?: WorkflowResources

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>validWorkflowDraft(draft, [])</code></pre></details><details class="api-symbol"><summary><code>WorkflowBuilder</code> · Composant Vue</summary><pre><code>props {
  modelValue: import(&quot;@formivue/workflow&quot;).WorkflowDocument
  fields?: readonly WorkflowField[]
  locale?: string
  resources?: WorkflowResources
  initialValues?: Record&lt;string, unknown&gt;
  execute?: import(&quot;@formivue/workflow&quot;).WorkflowExecutor
  simulationStore?: WorkflowSimulationStore
}
Événements &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowEditor</code> · Composant Vue</summary><p><a href="#usage-1">Choisir le mode de conception</a></p><pre><code>props {
  modelValue: WorkflowDocument
  fields?: readonly WorkflowField[]
  locale?: string
  resources?: WorkflowResources
  initialValues?: Record&lt;string, unknown&gt;
  execute?: WorkflowExecutor
  simulationStore?: WorkflowSimulationStore
}
Événements &quot;update:modelValue&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowGraphEditor</code> · Composant Vue</summary><p><a href="#usage-1">Choisir le mode de conception</a></p><pre><code>props {
  doc: WorkflowGraph
  resources?: WorkflowResources
  fields: readonly WorkflowField[]
  locale?: string
}
Événements &quot;update&quot;[]</code></pre></details><details class="api-symbol"><summary><code>WorkflowSimulation</code> · Composant Vue</summary><p><a href="#usage-2">Simuler les issues du circuit</a></p><pre><code>props {
  document: WorkflowDocument
  locale?: string
  restoreValues?: (values: Record&lt;string, unknown&gt;) =&gt; void
  initialValues?: Record&lt;string, unknown&gt;
  execute?: WorkflowExecutor
  readValues?: () =&gt; object | Promise&lt;object&gt;
  store?: WorkflowSimulationStore
}
Événements (&quot;snapshot&quot; | &quot;publication&quot; | &quot;actions&quot;)[]</code></pre></details><h2 id="formivue-design-workflow-builder-styles-css" tabindex="-1"><code>@formivue-design/workflow-builder/styles.css</code> <a class="header-anchor" href="#formivue-design-workflow-builder-styles-css" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/workflow-builder/styles.css&quot;</code></p><h2 id="formivue-design-workflow-builder-editor" tabindex="-1"><code>@formivue-design/workflow-builder/editor</code> <a class="header-anchor" href="#formivue-design-workflow-builder-editor" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/editor\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>createWorkflowBuilder</code>, <code>createWorkflowDocument</code>, <code>validWorkflowDraft</code>, <code>WorkflowEditor</code></p><h2 id="formivue-design-workflow-builder-graph" tabindex="-1"><code>@formivue-design/workflow-builder/graph</code> <a class="header-anchor" href="#formivue-design-workflow-builder-graph" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/graph\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>WorkflowGraphEditor</code></p><h2 id="formivue-design-workflow-builder-simulation" tabindex="-1"><code>@formivue-design/workflow-builder/simulation</code> <a class="header-anchor" href="#formivue-design-workflow-builder-simulation" aria-label="Permalink to &quot;\`@formivue-design/workflow-builder/simulation\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>WorkflowSimulation</code></p>`,28)])])}const m=o(t,[["render",a]]);export{f as __pageData,m as default};
