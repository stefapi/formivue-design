import{_ as s,o as a,c as t,a2 as i}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/reactive","description":"","frontmatter":{},"headers":[],"params":{"pkg":"reactive"},"relativePath":"fr/guide/api/reactive.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/reactive.md"};function r(o,e,l,p,d,c){return a(),t("div",null,[...e[0]||(e[0]=[i(`<h1 id="formivue-reactive" tabindex="-1">@formivue/reactive <a class="header-anchor" href="#formivue-reactive" aria-label="Permalink to &quot;@formivue/reactive&quot;">​</a></h1><p>Suivre les lectures d’état observable avec <code>autorun</code> et regrouper les écritures avec <code>batch</code>.</p><h2 id="usage-1" tabindex="-1">Choisir ce qui déclenche un calcul <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choisir ce qui déclenche un calcul {#usage-1}&quot;">​</a></h2><p><code>observable</code> rend les lectures d’un objet traçables. Un <code>autorun</code> s’exécute immédiatement puis suit les propriétés effectivement lues. Si le calcul lit le montant seulement lorsque la facture est active, la dépendance au montant disparaît lors d’une exécution où elle est inactive. Faites la lecture dans le rappel, même si vous pouvez déjà obtenir la valeur à sa création.</p><p><code>reaction</code> sépare la sélection et le traitement. Le premier rappel retourne la donnée à comparer, le second reçoit la nouvelle et l’ancienne valeur. Par défaut, la première lecture établit la référence. Utilisez <code>fireImmediately</code> pour initialiser aussi la sortie et <code>equals</code> si le sélecteur recrée des objets de contenu identique.</p><p><code>observe</code> décrit les mutations du sous-arbre, y compris les descendants par défaut. Passez <code>false</code> en troisième argument pour limiter l’écoute. Pour journaliser les changements d’une commande, observez l’objet. Pour recalculer sa taxe seulement quand le total change, préférez une réaction sur le total.</p><h2 id="usage-2" tabindex="-1">Éviter les notifications intermédiaires <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Éviter les notifications intermédiaires {#usage-2}&quot;">​</a></h2><p><code>batch</code> regroupe les écritures synchrones. Après un changement de pays, actualisez la devise et le taux dans le même lot pour éviter un calcul avec les anciennes unités. Si le taux provient d’une promesse, attendez la réponse avant d’ouvrir le lot. <code>untracked</code> permet de lire une information de diagnostic sans ajouter de dépendance au calcul courant.</p><p><code>raw</code> donne accès à l’objet sous-jacent. Utilisez <code>toJS</code> pour obtenir les valeurs ordinaires à transmettre à un adaptateur. Conservez les fonctions de désabonnement des observateurs. Pour un suivi manuel avec <code>Tracker</code>, appelez <code>tracker.dispose</code> lorsque le consommateur disparaît.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Observez le formulaire jusqu’à l’appel de la fonction de désabonnement. Le lot regroupe les deux écritures en une mise à jour. <code>autorun</code> s’exécute immédiatement et suit les propriétés lues dans son rappel. La fonction renvoyée supprime ces abonnements.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { autorun, batch } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/reactive&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, country: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;FR&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> stop</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> autorun</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values.city, form.values.country)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">batch</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Bruxelles&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;country&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;BE&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stop</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Suivre une propriété puis couper l’abonnement avant d’exporter les valeurs.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  observable,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  reaction,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  observe,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  toJS,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isObservable,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  raw,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/reactive&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> address</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> observable</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> stop</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> reaction</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> address.city,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">city</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">previous</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(previous, city),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unwatch</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> observe</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">change</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(change))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">address.city </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;Tours&#39;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stop</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">unwatch</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isObservable</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toJS</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">raw</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(address))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> count</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> observable.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">box</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">count.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">set</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(count.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">get</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">() </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">+</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-reactive-1" tabindex="-1"><code>@formivue/reactive</code> <a class="header-anchor" href="#formivue-reactive-1" aria-label="Permalink to &quot;\`@formivue/reactive\`&quot;">​</a></h2><details class="api-symbol"><summary><code>action</code> · Fonction</summary><pre><code>action&lt;T&gt;(callback?)

Paramètres
  callback?: () =&gt; T

Retour
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/action.spec.ts#L40">Extrait du test</a></strong><pre><code>action(() =&gt; {
      obs.aa.bb = 333
      obs.aa.bb = 444
    })</code></pre></details><details class="api-symbol"><summary><code>autorun</code> · Fonction</summary><p><a href="#usage-1">Choisir ce qui déclenche un calcul</a></p><pre><code>autorun(tracker, name?)

Paramètres
  tracker: Reaction
  name?: string

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>const stop = autorun(() =&gt; {
  console.log(form.values.city, form.values.country)
})</code></pre></details><details class="api-symbol"><summary><code>autorun.memo</code> · Méthode</summary><p>Réutilise un calcul entre exécutions tant que les dépendances restent stables.</p><pre><code>autorun.memo&lt;T&gt;(callback, dependencies?)

Paramètres
  callback: () =&gt; T
  dependencies?: any[]

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>autorun.memo(() =&gt; format(price), [price])</code></pre></details><details class="api-symbol"><summary><code>autorun.effect</code> · Méthode</summary><p>Programme une action dans autorun lors d’un changement des dépendances.</p><pre><code>autorun.effect(callback, dependencies?)

Paramètres
  callback: () =&gt; void | Dispose
  dependencies?: any[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>autorun.effect(() =&gt; { console.log(price) }, [price])</code></pre></details><details class="api-symbol"><summary><code>batch</code> · Fonction</summary><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>batch&lt;T&gt;(callback?)

Paramètres
  callback?: () =&gt; T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>batch(() =&gt; {
  form.setValuesIn(&#39;city&#39;, &#39;Bruxelles&#39;)
  form.setValuesIn(&#39;country&#39;, &#39;BE&#39;)
})</code></pre></details><details class="api-symbol"><summary><code>buildDataTree</code> · Fonction</summary><pre><code>buildDataTree(target, key, value)

Paramètres
  target: any
  key: PropertyKey
  value: any

Retour
any</code></pre></details><details class="api-symbol"><summary><code>contains</code> · Fonction</summary><pre><code>contains(target, property)

Paramètres
  target: any
  property: any

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/observable.spec.ts#L14">Extrait du test</a></strong><pre><code>contains(arr, arr[0])</code></pre></details><details class="api-symbol"><summary><code>define</code> · Fonction</summary><pre><code>define&lt;Target extends object = any&gt;(target, annotations?)

Paramètres
  target: Target
  annotations?: Annotations&lt;Target&gt;

Retour
Target</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/annotations.spec.ts#L314">Extrait du test</a></strong><pre><code>define(this, {
        _value: observable.ref,
        value: observable.computed,
      })</code></pre></details><details class="api-symbol"><summary><code>getDataNode</code> · Fonction</summary><pre><code>getDataNode(raw)

Paramètres
  raw: any

Retour
any</code></pre></details><details class="api-symbol"><summary><code>hasCollected</code> · Fonction</summary><pre><code>hasCollected(callback?)

Paramètres
  callback?: () =&gt; void

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/hasCollected.spec.ts#L7">Extrait du test</a></strong><pre><code>hasCollected(() =&gt; {
        obs.value
      })</code></pre></details><details class="api-symbol"><summary><code>isAnnotation</code> · Fonction</summary><pre><code>isAnnotation(target)

Paramètres
  target: any

Retour
target is Annotation</code></pre></details><details class="api-symbol"><summary><code>isObservable</code> · Fonction</summary><pre><code>isObservable(target)

Paramètres
  target: any

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>isObservable(address)</code></pre></details><details class="api-symbol"><summary><code>isSupportObservable</code> · Fonction</summary><pre><code>isSupportObservable(target)

Paramètres
  target: any

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/externals.spec.ts#L14">Extrait du test</a></strong><pre><code>isSupportObservable(obs)</code></pre></details><details class="api-symbol"><summary><code>markObservable</code> · Fonction</summary><pre><code>markObservable&lt;T&gt;(target)

Paramètres
  target: T

Retour
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/externals.spec.ts#L64">Extrait du test</a></strong><pre><code>markObservable({ aa: 111, toJS: () =&gt; {} })</code></pre></details><details class="api-symbol"><summary><code>markRaw</code> · Fonction</summary><pre><code>markRaw&lt;T&gt;(target)

Paramètres
  target: T

Retour
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/externals.spec.ts#L50">Extrait du test</a></strong><pre><code>markRaw({ aa: 111 })</code></pre></details><details class="api-symbol"><summary><code>model</code> · Fonction</summary><pre><code>model&lt;Target extends object = any&gt;(target)

Paramètres
  target: Target

Retour
Target</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/define.spec.ts#L164">Extrait du test</a></strong><pre><code>const obs = model({
    aa: 1,
    action() {
      this.aa++
    },
  })</code></pre></details><details class="api-symbol"><summary><code>observable</code> · Fonction</summary><p><a href="#usage-1">Choisir ce qui déclenche un calcul</a></p><pre><code>observable&lt;T extends object&gt;(target)

Paramètres
  target: T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>const address = observable({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>observable.box</code> · Méthode</summary><p>Encapsule un scalaire pour lire et écrire de manière réactive via get() et set().</p><pre><code>observable.box&lt;T&gt;(target)

Paramètres
  target: T

Retour
{
    get(): T;
    set(value: T): void;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>const count = observable.box(1)</code></pre></details><details class="api-symbol"><summary><code>observable.ref</code> · Méthode</summary><p>Suit la référence lors du remplacement d’un modèle géré hors du système réactif.</p><pre><code>observable.ref&lt;T&gt;(target)

Paramètres
  target: T

Retour
{
    value: T;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>observable.ref(externalModel)</code></pre></details><details class="api-symbol"><summary><code>observable.deep</code> · Méthode</summary><p>Suit les changements imbriqués pour que la lecture de la ville crée une dépendance.</p><pre><code>observable.deep&lt;T&gt;(target)

Paramètres
  target: T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>observable.deep({ address: { city: &#39;Paris&#39; } })</code></pre></details><details class="api-symbol"><summary><code>observable.shallow</code> · Méthode</summary><p>Suit les modifications de premier niveau. Remplacez rows pour signaler une modification interne.</p><pre><code>observable.shallow&lt;T&gt;(target)

Paramètres
  target: T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>observable.shallow({ rows: [] })</code></pre></details><details class="api-symbol"><summary><code>observable.computed</code> · Méthode</summary><p>Calcule une valeur à partir des observables lus pendant le calcul.</p><pre><code>observable.computed&lt;T&gt;(compute)

Paramètres
  compute: () =&gt; T

Retour
IValue&lt;T&gt;

observable.computed&lt;T&gt;(compute)

Paramètres
  compute: {
    get?: () =&gt; T;
    set?: (value: T) =&gt; void;
  }

Retour
IValue&lt;T&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>observable.computed(() =&gt; order.qty * order.price)</code></pre></details><details class="api-symbol"><summary><code>observe</code> · Fonction</summary><p><a href="#usage-1">Choisir ce qui déclenche un calcul</a></p><pre><code>observe(target, observer?, deep?)

Paramètres
  target: object
  observer?: (change: DataChange) =&gt; void
  deep?: boolean

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>const unwatch = observe(address, (change) =&gt; console.log(change))</code></pre></details><details class="api-symbol"><summary><code>raw</code> · Fonction</summary><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>raw&lt;T&gt;(target)

Paramètres
  target: T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>raw(address)</code></pre></details><details class="api-symbol"><summary><code>reaction</code> · Fonction</summary><p><a href="#usage-1">Choisir ce qui déclenche un calcul</a></p><pre><code>reaction&lt;T&gt;(tracker, subscriber?, options?)

Paramètres
  tracker: () =&gt; T
  subscriber?: (value: T, oldValue: T) =&gt; void
  options?: IReactionOptions&lt;T&gt;

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>const stop = reaction(
  () =&gt; address.city,
  (city, previous) =&gt; console.log(previous, city),
)</code></pre></details><details class="api-symbol"><summary><code>setDataNode</code> · Fonction</summary><pre><code>setDataNode(raw, node)

Paramètres
  raw: any
  node: DataNode

Retour
void</code></pre></details><details class="api-symbol"><summary><code>toJS</code> · Fonction</summary><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>toJS&lt;T&gt;(values)

Paramètres
  values: T

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>toJS(address)</code></pre></details><details class="api-symbol"><summary><code>untracked</code> · Fonction</summary><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>untracked&lt;F extends (...args: any) =&gt; any&gt;(fn?)

Paramètres
  fn?: F

Retour
ReturnType&lt;F&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/untracked.spec.ts#L7">Extrait du test</a></strong><pre><code>untracked(() =&gt; {
      fn(obs.value)
    })</code></pre></details><details class="api-symbol"><summary><code>untracked.bound</code> · Méthode</summary><p>Crée un rappel dont les lectures n’abonnent pas la réaction englobante.</p><pre><code>untracked.bound&lt;F extends (...args: any[]) =&gt; any&gt;(callback?, context?)

Paramètres
  callback?: F
  context?: any

Retour
F</code></pre><strong>Exemple d’appel</strong><pre><code>untracked.bound(() =&gt; console.log(order.id))</code></pre></details><h3 id="class-datachange" tabindex="-1"><code>DataChange</code> <a class="header-anchor" href="#class-datachange" aria-label="Permalink to &quot;\`DataChange\` {#class-datachange}&quot;">​</a></h3><details class="api-symbol"><summary><code>DataChange</code> · Classe</summary><pre><code>DataChange
node: DataNode;
key: PropertyKey;
object: object;
type: string;
value: any;
oldValue: any;
get path(): any;</code></pre></details><details class="api-symbol"><summary><code>new DataChange</code> · Constructeur</summary><pre><code>new DataChange(operation, node)

Paramètres
  operation: IOperation
  node: DataNode

Retour
DataChange</code></pre></details><h3 id="class-datanode" tabindex="-1"><code>DataNode</code> <a class="header-anchor" href="#class-datanode" aria-label="Permalink to &quot;\`DataNode\` {#class-datanode}&quot;">​</a></h3><details class="api-symbol"><summary><code>DataNode</code> · Classe</summary><pre><code>DataNode
target: any;
key: PropertyKey;
value: any;
get path(): any;
get targetRaw(): any;
get parent(): any;</code></pre></details><details class="api-symbol"><summary><code>new DataNode</code> · Constructeur</summary><pre><code>new DataNode(target, key, value)

Paramètres
  target: any
  key: PropertyKey
  value: any

Retour
DataNode</code></pre></details><details class="api-symbol"><summary><code>dataNode.isEqual</code> · Méthode</summary><p>Compare les nœuds dans l’arbre de dépendances indépendamment des valeurs affichées.</p><pre><code>dataNode.isEqual(node)

Paramètres
  node: DataNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>dataNode.isEqual(otherNode)</code></pre></details><details class="api-symbol"><summary><code>dataNode.contains</code> · Méthode</summary><p>Vérifie l’appartenance à une branche avant d’invalider les lectures dépendantes.</p><pre><code>dataNode.contains(node)

Paramètres
  node: DataNode

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>dataNode.contains(otherNode)</code></pre></details><h3 id="class-tracker" tabindex="-1"><code>Tracker</code> <a class="header-anchor" href="#class-tracker" aria-label="Permalink to &quot;\`Tracker\` {#class-tracker}&quot;">​</a></h3><details class="api-symbol"><summary><code>Tracker</code> · Classe</summary><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>Tracker</code></pre></details><details class="api-symbol"><summary><code>new Tracker</code> · Constructeur</summary><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>new Tracker(scheduler?, name?)

Paramètres
  scheduler?: (reaction: Reaction) =&gt; void
  name?: string

Retour
Tracker</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/tracker.spec.ts#L12">Extrait du test</a></strong><pre><code>const tracker = new Tracker(scheduler)</code></pre></details><details class="api-symbol"><summary><code>tracker.track</code> · Méthode</summary><p>Collecte les dépendances pendant le rappel. Libérez le suivi à la disparition de son propriétaire.</p><pre><code>tracker.track(...args)

Paramètres
  ...args: any[]

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/tracker.spec.ts#L10">Extrait du test</a></strong><pre><code>tracker.track(view)</code></pre></details><details class="api-symbol"><summary><code>tracker.dispose</code> · Méthode</summary><p>Libère les dépendances après démontage de la vue suivie.</p><p><a href="#usage-2">Éviter les notifications intermédiaires</a></p><pre><code>tracker.dispose()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/reactive/src/__tests__/tracker.spec.ts#L18">Extrait du test</a></strong><pre><code>tracker.dispose()</code></pre></details>`,60)])])}const k=s(n,[["render",r]]);export{u as __pageData,k as default};
