import{_ as s,o as n,c as i,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const h=JSON.parse('{"title":"@formivue-design/action-builder","description":"","frontmatter":{},"headers":[],"params":{"pkg":"action-builder"},"relativePath":"fr/guide/api/action-builder.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/action-builder.md"};function o(r,e,l,d,u,c){return n(),i("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-action-builder" tabindex="-1">@formivue-design/action-builder <a class="header-anchor" href="#formivue-design-action-builder" aria-label="Permalink to &quot;@formivue-design/action-builder&quot;">​</a></h1><p>Composer les séquences imbriquées des boutons avec <code>ActionBuilder</code>.</p><h2 id="usage-1" tabindex="-1">Éditer une séquence de bouton <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Éditer une séquence de bouton {#usage-1}&quot;">​</a></h2><p><code>ActionBuilder</code> reçoit le document des événements dans <code>document</code> et les cibles disponibles dans <code>fields</code>. Une commande de validation globale peut fonctionner avec une liste vide. Une commande qui écrit dans <code>city</code> exige que l’hôte fournisse ce chemin. Si une cible manque, vérifiez le catalogue issu du canevas actif.</p><p><code>createActionSession</code> permet de manipuler la structure indépendamment du panneau. Après un changement de champs, rafraîchissez la session pour détecter les références devenues invalides. Gardez les identifiants des étapes qui fournissent un résultat aux étapes suivantes. Un changement d’ordre peut placer une lecture avant son producteur.</p><h2 id="usage-2" tabindex="-1">Sauvegarder une bibliothèque partagée <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Sauvegarder une bibliothèque partagée {#usage-2}&quot;">​</a></h2><p><code>GlobalActionManager</code> regroupe les actions réutilisables. Lorsque <code>apply</code> fournit le document et une bibliothèque, enregistrez-les ensemble pour que chaque appel retrouve sa définition à la réouverture. Sur <code>cancel</code>, conservez les versions antérieures. Le moteur <code>@formivue/actions</code> exécutera ensuite la séquence avec les services enregistrés par l’hôte.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Ouvrez l’éditeur avec une commande de réinitialisation. Une liste de champs vide suffit pour cette opération globale. <code>apply</code> transmet le document d’actions modifié et éventuellement une bibliothèque partagée. Traitez <code>cancel</code> pour fermer sans enregistrer.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ActionBuilder } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/action-builder&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ActionDocument } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/actions&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> document</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ActionDocument</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  version: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  events: { click: [{ id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;clear&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;form.reset&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ResetEditor</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(ActionBuilder, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    document,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    fields: [],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    locale: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    onApply</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">next</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ActionDocument</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(next.events),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span></code></pre></div><p><a href="./actions.html"><code>@formivue/actions</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-action-builder-1" tabindex="-1"><code>@formivue-design/action-builder</code> <a class="header-anchor" href="#formivue-design-action-builder-1" aria-label="Permalink to &quot;\`@formivue-design/action-builder\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ActionBuilder</code> · Composant Vue</summary><p><a href="#usage-1">Éditer une séquence de bouton</a></p><pre><code>props {
  inline?: boolean
  usages?: readonly GlobalActionUsage[]
  createGlobal?: boolean
  initialEdit?: StepEdit
  initialAction?: Kind
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  document: ActionDocument
  fields: simpleActions.Target[]
  locale?: string
  conflict?: boolean
  globals?: readonly GlobalAction[]
  shared?: boolean
  excludesCallers?: boolean
  host?: readonly HostActionChoice[]
  workflow?: readonly simpleActions.ApprovalChoice[] | null
  pages?: readonly simpleActions.RuleChoice[]
  rules?: readonly simpleActions.RuleChoice[]
  connectors?: readonly simpleActions.ConnectorChoice[]
  sources?: readonly VariableSource[]
}
Événements {
  apply: (doc: ActionDocument, library?: ActionLibrary) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>createActionSession</code> · Fonction</summary><p><a href="#usage-1">Éditer une séquence de bouton</a></p><pre><code>createActionSession(input, context)

Paramètres
  input: ActionDocument
  context: Context

Retour
{
  readonly root: import(&quot;@formivue-design/structure-editor&quot;).StructureNode&lt;unknown&gt;;
  readonly draft: StructureDraft&lt;Value&gt;;
  readonly valid: boolean;
  readonly document: ActionDocument;
  dispatch: (command: Command) =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  };
  add: (parentId: string, kind: Kind, globalId?: string) =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  };
  refresh: () =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/action-builder/src/__tests__/actions.spec.ts#L40">Extrait du test</a></strong><pre><code>const s = createActionSession(nested, context)</code></pre></details><details class="api-symbol"><summary><code>actionSession.dispatch</code> · Méthode</summary><p>Applique une commande au brouillon actif. Vérifiez les diagnostics avant publication.</p><pre><code>actionSession.dispatch(command)

Paramètres
  command: Command

Retour
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>actionSession.dispatch(editCommand)</code></pre></details><details class="api-symbol"><summary><code>actionSession.add</code> · Méthode</summary><p>Insère une étape sous son parent. Fournissez un identifiant global pour référencer une action partagée.</p><pre><code>actionSession.add(parentId, kind, globalId?)

Paramètres
  parentId: string
  kind: Kind
  globalId?: string

Retour
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  } | {
    readonly status: &quot;rejected&quot;;
    readonly reason: &quot;invalid-target&quot;;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>actionSession.add(parentId, actionKind)</code></pre></details><details class="api-symbol"><summary><code>actionSession.refresh</code> · Méthode</summary><p>Synchronise l’éditeur avec sa source après un changement externe.</p><pre><code>actionSession.refresh()

Paramètres
  Aucun

Retour
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>actionSession.refresh()</code></pre></details><details class="api-symbol"><summary><code>GlobalActionManager</code> · Composant Vue</summary><p><a href="#usage-2">Sauvegarder une bibliothèque partagée</a></p><pre><code>props {
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  focusId?: string
  conflict?: boolean
  library: ActionLibrary
  context: Context
  usages: readonly GlobalActionUsage[]
}
Événements {
  editing: (value: boolean) =&gt; boolean;
  apply: (library: ActionLibrary) =&gt; boolean;
  navigate: (id: string) =&gt; boolean;
}</code></pre></details><h2 id="formivue-design-action-builder-styles-css" tabindex="-1"><code>@formivue-design/action-builder/styles.css</code> <a class="header-anchor" href="#formivue-design-action-builder-styles-css" aria-label="Permalink to &quot;\`@formivue-design/action-builder/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/action-builder/styles.css&quot;</code></p>`,21)])])}const g=s(t,[["render",o]]);export{h as __pageData,g as default};
