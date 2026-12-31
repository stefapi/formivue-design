import{_ as s,o as a,c as t,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/shared","description":"","frontmatter":{},"headers":[],"params":{"pkg":"shared"},"relativePath":"fr/guide/api/shared.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/shared.md"};function o(i,e,d,l,p,c){return a(),t("div",null,[...e[0]||(e[0]=[r(`<h1 id="formivue-shared" tabindex="-1">@formivue/shared <a class="header-anchor" href="#formivue-shared" aria-label="Permalink to &quot;@formivue/shared&quot;">​</a></h1><p>Réutiliser les fonctions de copie et de fusion du moteur.</p><h2 id="usage-1" tabindex="-1">Choisir le niveau de copie <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choisir le niveau de copie {#usage-1}&quot;">​</a></h2><p><code>shallowClone</code> crée un nouveau conteneur pour un tableau ou un objet simple. Les objets imbriqués restent partagés. Si vous copiez une commande ainsi puis modifiez <code>draft.lines[0].price</code>, vous pouvez aussi modifier le prix d’origine. Utilisez <code>clone</code> pour isoler les tableaux et objets simples imbriqués d’un brouillon annulable.</p><p><code>isPlainObj</code> permet de reconnaître les objets de données avant de les parcourir. <code>isUndef</code> distingue une absence de valeur d’une quantité nulle. Avant une opération sur une liste, vérifiez <code>isArr</code> si l’entrée peut être un objet ou un tableau. Conservez les identifiants métier existants lors d’une copie destinée à la comparaison.</p><h2 id="usage-2" tabindex="-1">Parcourir et déplacer <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Parcourir et déplacer {#usage-2}&quot;">​</a></h2><p><code>map</code> conserve les clés d’un objet et produit un tableau pour une entrée tableau. <code>each</code> convient à un effet sur chaque élément. Pour calculer une somme avec <code>reduce</code>, fournissez un accumulateur initial afin de définir aussi le résultat sur une liste vide.</p><p><code>move</code> modifie le tableau reçu et le renvoie. Des indices identiques ou hors limites le laissent inchangé. Pour une liste dont les champs sont déjà montés, utilisez <code>ArrayField.move</code> du moteur afin de déplacer également les adresses et états associés.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Copiez les valeurs imbriquées avant de modifier le brouillon. Le formulaire d’origine conserve Lyon. <code>clone</code> reçoit une valeur et en renvoie une copie. Sa déclaration utilise <code>any</code>. Typez le brouillon avant de le transmettre à d’autres fonctions.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { clone } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/shared&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { contact: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> draft</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> clone</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">draft.contact.city </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;Tours&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values.contact.city)</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Normaliser les noms de colonnes et calculer un nouveau tableau de prix sans modifier la source.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  camelCase,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  pascalCase,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  paramCase,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  each,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  map,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  find,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isNum,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isStr,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isArr,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  isPlainObj,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  uid,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/shared&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> name</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;unit price&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isStr</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">camelCase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">pascalCase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name), </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">paramCase</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(name))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> prices</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">12</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">15</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">20</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isArr</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(prices))</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  each</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(prices, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">price</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(price)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> totals</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> map</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(prices, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">price</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> price </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  find</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(totals, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">price</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> price </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 25</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">),</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  isNum</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(totals[</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> item</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { id: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">uid</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">8</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">), prices }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">isPlainObj</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(item))</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-shared-1" tabindex="-1"><code>@formivue/shared</code> <a class="header-anchor" href="#formivue-shared-1" aria-label="Permalink to &quot;\`@formivue/shared\`&quot;">​</a></h2><details class="api-symbol"><summary><code>applyMiddleware</code> · Fonction</summary><pre><code>applyMiddleware(payload, fns?)

Paramètres
  payload: any
  fns?: IMiddleware[]

Retour
Promise&lt;unknown&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L1050">Extrait du test</a></strong><pre><code>await applyMiddleware(0)</code></pre></details><details class="api-symbol"><summary><code>camelCase</code> · Fonction</summary><pre><code>camelCase(input)

Paramètres
  input: string

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>camelCase(name)</code></pre></details><details class="api-symbol"><summary><code>clone</code> · Fonction</summary><p><a href="#usage-1">Choisir le niveau de copie</a></p><pre><code>clone(values)

Paramètres
  values: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>const draft = clone(form.values)</code></pre></details><details class="api-symbol"><summary><code>createNumberSummary</code> · Fonction</summary><pre><code>createNumberSummary()

Paramètres
  Aucun

Retour
{
  add(value: unknown): void;
  result(): {
    count: number;
    sum: number;
    average: number;
    min: number;
    max: number;
  };
}</code></pre></details><details class="api-symbol"><summary><code>numberSummary.add</code> · Méthode</summary><p>Cumule une valeur de ligne. Utilisez un accumulateur distinct par colonne.</p><pre><code>numberSummary.add(value)

Paramètres
  value: unknown

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>numberSummary.add(19.95)</code></pre></details><details class="api-symbol"><summary><code>numberSummary.result</code> · Méthode</summary><p>Lit le résultat agrégé après ajout de toutes les lignes pertinentes.</p><pre><code>numberSummary.result()

Paramètres
  Aucun

Retour
{
    count: number;
    sum: number;
    average: number;
    min: number;
    max: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>numberSummary.result()</code></pre></details><details class="api-symbol"><summary><code>createRoundedFooterSummary</code> · Fonction</summary><pre><code>createRoundedFooterSummary(op, settings)

Paramètres
  op: NumberAggregate
  settings: FooterRounding

Retour
{
  add: (value: unknown) =&gt; void;
  sumParts(): {
    units: bigint;
    scale: number;
  };
  result(): string;
}</code></pre></details><details class="api-symbol"><summary><code>roundedFooterSummary.add</code> · Méthode</summary><p>Cumule une valeur de ligne. Utilisez un accumulateur distinct par colonne.</p><pre><code>roundedFooterSummary.add(value)

Paramètres
  value: unknown

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>roundedFooterSummary.add(19.95)</code></pre></details><details class="api-symbol"><summary><code>roundedFooterSummary.sumParts</code> · Méthode</summary><p>Lit les composantes de la somme avant formatage du pied de tableau arrondi.</p><pre><code>roundedFooterSummary.sumParts()

Paramètres
  Aucun

Retour
{
    units: bigint;
    scale: number;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>roundedFooterSummary.sumParts()</code></pre></details><details class="api-symbol"><summary><code>roundedFooterSummary.result</code> · Méthode</summary><p>Lit le résultat agrégé après ajout de toutes les lignes pertinentes.</p><pre><code>roundedFooterSummary.result()

Paramètres
  Aucun

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>roundedFooterSummary.result()</code></pre></details><details class="api-symbol"><summary><code>defaults</code> · Fonction</summary><pre><code>defaults(defaults_, targets)

Paramètres
  defaults_: any
  targets: any

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L1046">Extrait du test</a></strong><pre><code>defaults(defaultDate, date2)</code></pre></details><details class="api-symbol"><summary><code>deprecate</code> · Fonction</summary><pre><code>deprecate&lt;P1 = any, P2 = any, P3 = any, P4 = any, P5 = any&gt;(method, message?, help?)

Paramètres
  method: any
  message?: string
  help?: string

Retour
(p1?: P1, p2?: P2, p3?: P3, p4?: P4, p5?: P5) =&gt; any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L454">Extrait du test</a></strong><pre><code>deprecate(&#39;Some.Deprecated.Api&#39;)</code></pre></details><details class="api-symbol"><summary><code>distributeFooterRounding</code> · Fonction</summary><pre><code>distributeFooterRounding(target, groups, distribution?)

Paramètres
  target: string | null
  groups: FooterGroups
  distribution?: FooterRoundingDistribution

Retour
Map&lt;GroupKey, string&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/rounded-footer.spec.ts#L22">Extrait du test</a></strong><pre><code>const changes = distributeFooterRounding(&#39;305e-2&#39;, groups)</code></pre></details><details class="api-symbol"><summary><code>each</code> · Fonction</summary><p><a href="#usage-2">Parcourir et déplacer</a></p><pre><code>each(val, iterator, revert?)

Paramètres
  val: string
  iterator: EachStringIterator
  revert?: boolean

Retour
void

each&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
void

each&lt;T extends {}, TValue extends T[keyof T]&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator&lt;TValue&gt;
  revert?: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>each(prices, (price) =&gt; {
    console.log(price)
  })</code></pre></details><details class="api-symbol"><summary><code>every</code> · Fonction</summary><pre><code>every&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
boolean

every&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
boolean

every&lt;T extends {}&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L66">Extrait du test</a></strong><pre><code>every(values1, (item) =&gt; item &lt; 6)</code></pre></details><details class="api-symbol"><summary><code>find</code> · Fonction</summary><pre><code>find&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
any

find&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
T

find&lt;T extends {}&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
T[keyof T]</code></pre><strong>Exemple d’appel</strong><pre><code>find(totals, (price) =&gt; price &gt; 25)</code></pre></details><details class="api-symbol"><summary><code>findIndex</code> · Fonction</summary><pre><code>findIndex&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
number

findIndex&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
number

findIndex&lt;T extends {}&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
keyof T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L81">Extrait du test</a></strong><pre><code>findIndex(value, (item) =&gt; item &gt; 3)</code></pre></details><details class="api-symbol"><summary><code>footerDistributionDefault</code> · Fonction</summary><pre><code>footerDistributionDefault(enabled, distribution)

Paramètres
  enabled: unknown
  distribution: unknown

Retour
FooterRoundingOverride</code></pre></details><details class="api-symbol"><summary><code>footerRoundingChanges</code> · Fonction</summary><pre><code>footerRoundingChanges(target, groups, distribution?)

Paramètres
  target: string | null
  groups: FooterGroups
  distribution?: FooterRoundingDistribution

Retour
Map&lt;GroupKey, {
  adjusted: string;
  adjustment: string;
}&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/rounded-footer.spec.ts#L96">Extrait du test</a></strong><pre><code>footerRoundingChanges(&#39;3995e-3&#39;, groups, { method: &#39;proportional&#39; })</code></pre></details><details class="api-symbol"><summary><code>footerRoundingModes</code> · Export</summary><pre><code>footerRoundingModes: readonly [&quot;halfUp&quot;, &quot;halfEven&quot;, &quot;floor&quot;, &quot;ceil&quot;, &quot;trunc&quot;]</code></pre></details><details class="api-symbol"><summary><code>getType</code> · Fonction</summary><pre><code>getType(obj)

Paramètres
  obj: any

Retour
any</code></pre></details><details class="api-symbol"><summary><code>globalThisPolyfill</code> · Export</summary><pre><code>globalThisPolyfill: Window</code></pre></details><details class="api-symbol"><summary><code>groupKey</code> · Fonction</summary><pre><code>groupKey(value)

Paramètres
  value: unknown

Retour
GroupKey</code></pre></details><details class="api-symbol"><summary><code>includes</code> · Fonction</summary><pre><code>includes&lt;T extends string&gt;(val, searchElement, revert?)

Paramètres
  val: T
  searchElement: string
  revert?: boolean

Retour
boolean

includes&lt;T&gt;(val, searchElement, revert?)

Paramètres
  val: T[]
  searchElement: T
  revert?: boolean

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L123">Extrait du test</a></strong><pre><code>includes(value, 3)</code></pre></details><details class="api-symbol"><summary><code>instOf</code> · Fonction</summary><pre><code>instOf(value, cls)

Paramètres
  value: any
  cls: any

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L229">Extrait du test</a></strong><pre><code>instOf(new Date(), &#39;Date&#39;)</code></pre></details><details class="api-symbol"><summary><code>isArr</code> · Fonction</summary><p><a href="#usage-1">Choisir le niveau de copie</a></p><pre><code>isArr(arg)

Paramètres
  arg: any

Retour
arg is any[]</code></pre><strong>Exemple d’appel</strong><pre><code>isArr(prices)</code></pre></details><details class="api-symbol"><summary><code>isBool</code> · Fonction</summary><pre><code>isBool(obj)

Paramètres
  obj: unknown

Retour
obj is boolean</code></pre></details><details class="api-symbol"><summary><code>isEmpty</code> · Fonction</summary><pre><code>isEmpty(val, strict?)

Paramètres
  val: any
  strict?: boolean

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L473">Extrait du test</a></strong><pre><code>isEmpty(true)</code></pre></details><details class="api-symbol"><summary><code>isEqual</code> · Fonction</summary><pre><code>isEqual(a, b)

Paramètres
  a: any
  b: any

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L41">Extrait du test</a></strong><pre><code>isEqual(toArr([123]), [123])</code></pre></details><details class="api-symbol"><summary><code>isFn</code> · Fonction</summary><pre><code>isFn(val)

Paramètres
  val: any

Retour
val is (...args: any[]) =&gt; any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/schema.spec.ts#L13">Extrait du test</a></strong><pre><code>isFn(schema.setAdditionalItems)</code></pre></details><details class="api-symbol"><summary><code>isFooterId</code> · Fonction</summary><pre><code>isFooterId(value)

Paramètres
  value: unknown

Retour
value is string</code></pre></details><details class="api-symbol"><summary><code>isFooterRounding</code> · Fonction</summary><pre><code>isFooterRounding(value)

Paramètres
  value: unknown

Retour
value is FooterRounding</code></pre></details><details class="api-symbol"><summary><code>isFooterRoundingDistribution</code> · Fonction</summary><pre><code>isFooterRoundingDistribution(value)

Paramètres
  value: unknown

Retour
value is FooterRoundingDistribution</code></pre></details><details class="api-symbol"><summary><code>isFooterScope</code> · Fonction</summary><pre><code>isFooterScope(value)

Paramètres
  value: unknown

Retour
value is FooterScope</code></pre></details><details class="api-symbol"><summary><code>isHTMLElement</code> · Fonction</summary><pre><code>isHTMLElement(target)

Paramètres
  target: any

Retour
target is EventTarget</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L597">Extrait du test</a></strong><pre><code>isHTMLElement(document.createElement(&#39;div&#39;))</code></pre></details><details class="api-symbol"><summary><code>isMap</code> · Fonction</summary><pre><code>isMap(val)

Paramètres
  val: any

Retour
val is Map&lt;any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L600">Extrait du test</a></strong><pre><code>isMap(new Map())</code></pre></details><details class="api-symbol"><summary><code>isNum</code> · Fonction</summary><pre><code>isNum(obj)

Paramètres
  obj: unknown

Retour
obj is number</code></pre><strong>Exemple d’appel</strong><pre><code>isNum(totals[0])</code></pre></details><details class="api-symbol"><summary><code>isNumberLike</code> · Fonction</summary><pre><code>isNumberLike(index)

Paramètres
  index: any

Retour
index is number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L588">Extrait du test</a></strong><pre><code>isNumberLike(123)</code></pre></details><details class="api-symbol"><summary><code>isObj</code> · Fonction</summary><pre><code>isObj(val)

Paramètres
  val: unknown

Retour
val is object</code></pre></details><details class="api-symbol"><summary><code>isPlainObj</code> · Fonction</summary><p><a href="#usage-1">Choisir le niveau de copie</a></p><pre><code>isPlainObj(obj)

Paramètres
  obj: unknown

Retour
obj is object</code></pre><strong>Exemple d’appel</strong><pre><code>isPlainObj(item)</code></pre></details><details class="api-symbol"><summary><code>isReactElement</code> · Fonction</summary><pre><code>isReactElement(obj)

Paramètres
  obj: any

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L593">Extrait du test</a></strong><pre><code>isReactElement({ $$typeof: true, _owner: true })</code></pre></details><details class="api-symbol"><summary><code>isRegExp</code> · Fonction</summary><pre><code>isRegExp(obj)

Paramètres
  obj: unknown

Retour
obj is RegExp</code></pre></details><details class="api-symbol"><summary><code>isRowFilter</code> · Fonction</summary><pre><code>isRowFilter(input)

Paramètres
  input: unknown

Retour
input is RowFilter</code></pre></details><details class="api-symbol"><summary><code>isSet</code> · Fonction</summary><pre><code>isSet(val)

Paramètres
  val: any

Retour
val is Set&lt;any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L603">Extrait du test</a></strong><pre><code>isSet(new Set())</code></pre></details><details class="api-symbol"><summary><code>isStr</code> · Fonction</summary><pre><code>isStr(obj)

Paramètres
  obj: unknown

Retour
obj is string</code></pre><strong>Exemple d’appel</strong><pre><code>isStr(name)</code></pre></details><details class="api-symbol"><summary><code>isUndef</code> · Fonction</summary><p><a href="#usage-1">Choisir le niveau de copie</a></p><pre><code>isUndef(val)

Paramètres
  val: any

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>isValid</code> · Fonction</summary><pre><code>isValid(val)

Paramètres
  val: any

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>isWeakMap</code> · Fonction</summary><pre><code>isWeakMap(val)

Paramètres
  val: any

Retour
val is WeakMap&lt;any, any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L606">Extrait du test</a></strong><pre><code>isWeakMap(new WeakMap())</code></pre></details><details class="api-symbol"><summary><code>isWeakSet</code> · Fonction</summary><pre><code>isWeakSet(val)

Paramètres
  val: any

Retour
val is WeakSet&lt;any&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L610">Extrait du test</a></strong><pre><code>isWeakSet(new WeakSet())</code></pre></details><details class="api-symbol"><summary><code>lazyMerge</code> · Fonction</summary><pre><code>lazyMerge&lt;T extends object | ((...args: any[]) =&gt; any)&gt;(target, ...args)

Paramètres
  target: T
  ...args: T[]

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L901">Extrait du test</a></strong><pre><code>const merge1 = lazyMerge&lt;any&gt;(1, 2)</code></pre></details><details class="api-symbol"><summary><code>lowerCase</code> · Fonction</summary><p>Porté en interne depuis les paquets \`no-case@3.0.4\`, \`pascal-case@3.1.2\`, \`camel-case@4.1.2\`, \`param-case@3.0.4\`, \`lower-case@2.0.2\`, \`upper-case@2.0.1\` (MIT, blakeembrey/change-case) — cf. plan v3 A7 (zéro dep externe runtime).</p><pre><code>lowerCase(input, locale?)

Paramètres
  input: string
  locale?: string

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L166">Extrait du test</a></strong><pre><code>lowerCase(&#39;SOME_UPPER_CASE_TEXT&#39;)</code></pre></details><details class="api-symbol"><summary><code>map</code> · Fonction</summary><p><a href="#usage-2">Parcourir et déplacer</a></p><pre><code>map&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: string
  iterator: MapStringIterator&lt;T&gt;
  revert?: boolean

Retour
T[]

map&lt;TItem, TResult&gt;(val, iterator, revert?)

Paramètres
  val: TItem[]
  iterator: MapArrayIterator&lt;TItem, TResult&gt;
  revert?: boolean

Retour
TResult[]

map&lt;T extends {}, TResult&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: MapObjectIterator&lt;T[keyof T], TResult&gt;
  revert?: boolean

Retour
Record&lt;keyof T, TResult&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const totals = map(prices, (price) =&gt; price * 2)</code></pre></details><details class="api-symbol"><summary><code>merge</code> · Fonction</summary><pre><code>merge(target, source, options?)

Paramètres
  target: any
  source: any
  options?: Options

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L637">Extrait du test</a></strong><pre><code>merge(target, source, {
        assign: true,
      })</code></pre></details><details class="api-symbol"><summary><code>move</code> · Fonction</summary><p><a href="#usage-2">Parcourir et déplacer</a></p><pre><code>move&lt;T extends any&gt;(array, fromIndex, toIndex)

Paramètres
  array: T[]
  fromIndex: number
  toIndex: number

Retour
T[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L1089">Extrait du test</a></strong><pre><code>move(array1, 1, 0)</code></pre></details><details class="api-symbol"><summary><code>numberAggregates</code> · Export</summary><pre><code>numberAggregates: readonly [&quot;sum&quot;, &quot;average&quot;, &quot;min&quot;, &quot;max&quot;, &quot;count&quot;]</code></pre></details><details class="api-symbol"><summary><code>paramCase</code> · Fonction</summary><pre><code>paramCase(input)

Paramètres
  input: string

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>paramCase(name)</code></pre></details><details class="api-symbol"><summary><code>pascalCase</code> · Fonction</summary><pre><code>pascalCase(input)

Paramètres
  input: string

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>pascalCase(name)</code></pre></details><details class="api-symbol"><summary><code>reduce</code> · Fonction</summary><p><a href="#usage-2">Parcourir et déplacer</a></p><pre><code>reduce&lt;T, U&gt;(val, iterator, accumulator?, revert?)

Paramètres
  val: T[]
  iterator: MemoArrayIterator&lt;T, U&gt;
  accumulator?: U
  revert?: boolean

Retour
U

reduce&lt;T&gt;(val, iterator, accumulator?, revert?)

Paramètres
  val: string
  iterator: MemoStringIterator&lt;T&gt;
  accumulator?: T
  revert?: boolean

Retour
T

reduce&lt;T extends {}, TValue extends T[keyof T], TResult = any&gt;(val, iterator, accumulator?, revert?)

Paramètres
  val: T
  iterator: MemoObjectIterator&lt;TValue, TResult&gt;
  accumulator?: TResult
  revert?: boolean

Retour
TResult</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L157">Extrait du test</a></strong><pre><code>reduce(value, (acc, item) =&gt; acc + item, 0, true)</code></pre></details><details class="api-symbol"><summary><code>rowOperators</code> · Export</summary><pre><code>rowOperators: readonly [&quot;eq&quot;, &quot;neq&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;, &quot;contains&quot;, &quot;empty&quot;, &quot;notEmpty&quot;]</code></pre></details><details class="api-symbol"><summary><code>shallowClone</code> · Fonction</summary><p><a href="#usage-1">Choisir le niveau de copie</a></p><pre><code>shallowClone(values)

Paramètres
  values: any

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L385">Extrait du test</a></strong><pre><code>shallowClone({ aa: 123 })</code></pre></details><details class="api-symbol"><summary><code>some</code> · Fonction</summary><pre><code>some&lt;T extends string&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachStringIterator
  revert?: boolean

Retour
boolean

some&lt;T&gt;(val, iterator, revert?)

Paramètres
  val: T[]
  iterator: EachArrayIterator&lt;T&gt;
  revert?: boolean

Retour
boolean

some&lt;T extends {}&gt;(val, iterator, revert?)

Paramètres
  val: T
  iterator: EachObjectIterator
  revert?: boolean

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L51">Extrait du test</a></strong><pre><code>some(values1, (item) =&gt; item === 3)</code></pre></details><details class="api-symbol"><summary><code>stringLength</code> · Fonction</summary><pre><code>stringLength(input)

Paramètres
  input: string

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L522">Extrait du test</a></strong><pre><code>stringLength(&#39;🦄some text&#39;)</code></pre></details><details class="api-symbol"><summary><code>summarizeRows</code> · Fonction</summary><pre><code>summarizeRows&lt;T extends {
  add(value: unknown): void;
}&gt;(records, paths, create, groupBy?, filter?, overrides?)

Paramètres
  records: unknown[]
  paths: string[][]
  create: (index: number, subtotal: boolean) =&gt; T
  groupBy?: string[]
  filter?: RowFilter
  overrides?: readonly SummaryFilters[]

Retour
{
  total: T[];
  groups: Map&lt;GroupKey, T[]&gt;;
  sameRows: boolean[];
}</code></pre></details><details class="api-symbol"><summary><code>sumRoundedSubtotals</code> · Fonction</summary><pre><code>sumRoundedSubtotals(values, rounding?)

Paramètres
  values: Iterable&lt;string | null&gt;
  rounding?: FooterRounding

Retour
{
  raw: string;
  rounded: string;
}</code></pre></details><details class="api-symbol"><summary><code>toArr</code> · Fonction</summary><pre><code>toArr(val)

Paramètres
  val: any

Retour
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L41">Extrait du test</a></strong><pre><code>toArr([123])</code></pre></details><details class="api-symbol"><summary><code>uid</code> · Fonction</summary><pre><code>uid(len?)

Paramètres
  len?: number

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>uid(8)</code></pre></details><details class="api-symbol"><summary><code>upperCase</code> · Fonction</summary><pre><code>upperCase(input, locale?)

Paramètres
  input: string
  locale?: string

Retour
string</code></pre></details><details class="api-symbol"><summary><code>usesRoundedSubtotals</code> · Fonction</summary><pre><code>usesRoundedSubtotals(source, grouped, scope?)

Paramètres
  source: unknown
  grouped: boolean
  scope?: FooterScope

Retour
boolean</code></pre></details><h3 id="class-formpath" tabindex="-1"><code>FormPath</code> <a class="header-anchor" href="#class-formpath" aria-label="Permalink to &quot;\`FormPath\` {#class-formpath}&quot;">​</a></h3><details class="api-symbol"><summary><code>FormPath</code> · Classe</summary><pre><code>FormPath
entire: string | RegExp;
segments: Segments;
isMatchPattern: boolean;
isWildMatchPattern: boolean;
isRegExp: boolean;
haveRelativePattern: boolean;
haveExcludePattern: boolean;
matchScore: number;
tree: Node;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new FormPath</code> · Constructeur</summary><pre><code>new FormPath(input, base?)

Paramètres
  input: Pattern
  base?: Pattern

Retour
FormPath</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L462">Extrait du test</a></strong><pre><code>const path = new Path(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.toString</code> · Méthode</summary><p>Lit le chemin complet pour les journaux ou comme clé d’adresse.</p><pre><code>formPath.toString()

Paramètres
  Aucun

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>path.toString()</code></pre></details><details class="api-symbol"><summary><code>formPath.toArr</code> · Méthode</summary><p>Copie les segments. Modifier le tableau laisse le chemin intact.</p><pre><code>formPath.toArr()

Paramètres
  Aucun

Retour
(string | number)[]</code></pre><strong>Exemple d’appel</strong><pre><code>path.toArr()</code></pre></details><details class="api-symbol"><summary><code>formPath.concat</code> · Méthode</summary><p>Construit un nouveau chemin descendant à partir d’une base sans joker.</p><pre><code>formPath.concat(...args)

Paramètres
  ...args: Pattern[]

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>const second = Path.parse(&#39;stops&#39;).concat(1, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.slice</code> · Méthode</summary><p>Conserve les deux premiers segments dans un nouveau chemin. La borne finale est exclue.</p><pre><code>formPath.slice(start?, end?)

Paramètres
  start?: number
  end?: number

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>second.slice(0, 2)</code></pre></details><details class="api-symbol"><summary><code>formPath.push</code> · Méthode</summary><p>Construit un nouveau chemin descendant à partir d’une base sans joker.</p><pre><code>formPath.push(...items)

Paramètres
  ...items: Pattern[]

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L503">Extrait du test</a></strong><pre><code>path.push(&#39;d&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.pop</code> · Méthode</summary><p>Renvoie un chemin sans son dernier segment en conservant l’original.</p><pre><code>formPath.pop()

Paramètres
  Aucun

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L504">Extrait du test</a></strong><pre><code>path.pop()</code></pre></details><details class="api-symbol"><summary><code>formPath.splice</code> · Méthode</summary><p>Remplace le deuxième segment dans une copie pour cibler une autre ligne.</p><pre><code>formPath.splice(start, deleteCount?, ...items)

Paramètres
  start: number
  deleteCount?: number
  ...items: Array&lt;string | number&gt;

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L505">Extrait du test</a></strong><pre><code>path.splice(0, 1)</code></pre></details><details class="api-symbol"><summary><code>formPath.forEach</code> · Méthode</summary><p>Parcourt les segments de la racine à la feuille, indices numériques compris.</p><pre><code>formPath.forEach(callback)

Paramètres
  callback: (key: string | number) =&gt; any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L508">Extrait du test</a></strong><pre><code>path.forEach((p) =&gt; (key += p + &#39;_&#39;))</code></pre></details><details class="api-symbol"><summary><code>formPath.map</code> · Méthode</summary><p>Renvoie un tableau contenant une transformation par segment.</p><pre><code>formPath.map(callback)

Paramètres
  callback: (key: string | number) =&gt; any

Retour
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L510">Extrait du test</a></strong><pre><code>path.map((p) =&gt; p)</code></pre></details><details class="api-symbol"><summary><code>formPath.reduce</code> · Méthode</summary><p>Combine les segments de gauche à droite avec un accumulateur initial explicite.</p><pre><code>formPath.reduce&lt;T&gt;(callback, initial)

Paramètres
  callback: (buf: T, item: string | number, index: number) =&gt; T
  initial: T

Retour
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L511">Extrait du test</a></strong><pre><code>path.reduce((str, p) =&gt; str + p, &#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.parent</code> · Méthode</summary><p>Renvoie un chemin sans son dernier segment en conservant l’original.</p><pre><code>formPath.parent()

Paramètres
  Aucun

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>path.parent()</code></pre></details><details class="api-symbol"><summary><code>formPath.includes</code> · Méthode</summary><p>Teste un préfixe du chemin concret. Une occurrence au milieu ne suffit pas.</p><pre><code>formPath.includes(pattern)

Paramètres
  pattern: Pattern

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/traverse.spec.ts#L72">Extrait du test</a></strong><pre><code>FormPath.parse(path).includes(&#39;dd.mm&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.transform</code> · Méthode</summary><p>Passe les segments retenus comme arguments séparés du rappel et renvoie son résultat.</p><pre><code>formPath.transform&lt;T&gt;(regexp, callback)

Paramètres
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Retour
T | string</code></pre><strong>Exemple d’appel</strong><pre><code>formPath.transform(/^[0-9]+$/, (...ids) =&gt; ids)</code></pre></details><details class="api-symbol"><summary><code>formPath.match</code> · Méthode</summary><p>Compare une adresse concrète avec un motif. Deux motifs à jokers ne peuvent être comparés.</p><pre><code>formPath.match(pattern)

Paramètres
  pattern: Pattern

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>path.match(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.matchAliasGroup</code> · Méthode</summary><p>Teste l’adresse structurelle et son alias de données pour un sélecteur groupé.</p><pre><code>formPath.matchAliasGroup(name, alias)

Paramètres
  name: Pattern
  alias: Pattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/match.spec.ts#L53">Extrait du test</a></strong><pre><code>pattern.matchAliasGroup(&#39;aa&#39;, &#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.existIn</code> · Méthode</summary><p>Teste la présence de la clé avant écriture, même si sa valeur vaut false.</p><pre><code>formPath.existIn(source?, start?)

Paramètres
  source?: any
  start?: number | Path

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>path.existIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.getIn</code> · Méthode</summary><p>Suit ce chemin dans l’objet fourni. Une clé absente donne undefined.</p><pre><code>formPath.getIn(source?)

Paramètres
  source?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.getIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.setIn</code> · Méthode</summary><p>Écrit dans l’objet fourni à ce chemin. Copiez-le avant pour isoler un brouillon.</p><pre><code>formPath.setIn(source?, value?)

Paramètres
  source?: any
  value?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.setIn(order, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.deleteIn</code> · Méthode</summary><p>Supprime la propriété ciblée directement dans l’objet source.</p><pre><code>formPath.deleteIn(source?)

Paramètres
  source?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.deleteIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.ensureIn</code> · Méthode</summary><p>Fournit une valeur de repli au chemin courant et conserve les réponses existantes.</p><pre><code>formPath.ensureIn(source?, defaults?)

Paramètres
  source?: any
  defaults?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.ensureIn(order, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.match</code> · Méthode statique</summary><p>Construit un prédicat réutilisable sur les adresses concrètes des champs.</p><pre><code>FormPath.match(pattern)

Paramètres
  pattern: Pattern

Retour
{
    (target: any): boolean;
    path: Path;
    [isMatcher]: boolean;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L465">Extrait du test</a></strong><pre><code>const matchPath = Path.match(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.isPathPattern</code> · Méthode statique</summary><p>Reconnaît les représentations de motifs acceptées avant analyse sans vérifier l’existence du champ.</p><pre><code>FormPath.isPathPattern(target)

Paramètres
  target: any

Retour
target is Pattern</code></pre><strong>Exemple d’appel</strong><pre><code>FormPath.isPathPattern(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.transform</code> · Méthode statique</summary><p>Filtre les segments par expression régulière et renvoie le résultat du rappel.</p><pre><code>FormPath.transform&lt;T&gt;(pattern, regexp, callback)

Paramètres
  pattern: Pattern
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>FormPath.transform(&#39;users.2.city&#39;, /[0-9]/, id =&gt; Number(id))</code></pre></details><details class="api-symbol"><summary><code>FormPath.parse</code> · Méthode statique</summary><p>Prépare un chemin réutilisable pour plusieurs lectures dans des objets différents.</p><pre><code>FormPath.parse(path?, base?)

Paramètres
  path?: Pattern
  base?: Pattern

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>const path = Path.parse(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.getIn</code> · Méthode statique</summary><p>Lit une réponse imbriquée sans créer les objets intermédiaires manquants.</p><pre><code>FormPath.getIn(source, pattern)

Paramètres
  source: any
  pattern: Pattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.getIn(form.values, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.setIn</code> · Méthode statique</summary><p>Écrit directement dans l’objet source au chemin fourni.</p><pre><code>FormPath.setIn(source, pattern, value)

Paramètres
  source: any
  pattern: Pattern
  value: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.setIn(order, &#39;stops.0.city&#39;, &#39;Lille&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.deleteIn</code> · Méthode statique</summary><p>Supprime une clé imbriquée en conservant les propriétés voisines.</p><pre><code>FormPath.deleteIn(source, pattern)

Paramètres
  source: any
  pattern: Pattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.deleteIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.existIn</code> · Méthode statique</summary><p>Teste l’existence du chemin avant de décider de l’initialiser.</p><pre><code>FormPath.existIn(source, pattern, start?)

Paramètres
  source: any
  pattern: Pattern
  start?: number | Path

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>Path.existIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.ensureIn</code> · Méthode statique</summary><p>Initialise un chemin manquant sans écraser une ville déjà renseignée.</p><pre><code>FormPath.ensureIn(source, pattern, defaultValue?)

Paramètres
  source: any
  pattern: Pattern
  defaultValue?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.ensureIn(order, &#39;stops.0.city&#39;, &#39;Tours&#39;)</code></pre></details><h3 id="class-subscribable" tabindex="-1"><code>Subscribable</code> <a class="header-anchor" href="#class-subscribable" aria-label="Permalink to &quot;\`Subscribable\` {#class-subscribable}&quot;">​</a></h3><details class="api-symbol"><summary><code>Subscribable</code> · Classe</summary><pre><code>Subscribable
subscribers: {
    index?: number;
    [key: number]: Subscriber&lt;Payload&gt;;
  };
subscription: Subscription&lt;Payload&gt;;</code></pre></details><details class="api-symbol"><summary><code>subscribable.subscribe</code> · Méthode</summary><p>Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.</p><pre><code>subscribable.subscribe(callback?)

Paramètres
  callback?: Subscriber&lt;Payload&gt;

Retour
number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L532">Extrait du test</a></strong><pre><code>const handlerIdx = obj.subscribe(cb)</code></pre></details><details class="api-symbol"><summary><code>subscribable.unsubscribe</code> · Méthode</summary><p>Retire un abonnement avec l’identifiant obtenu à l’inscription.</p><pre><code>subscribable.unsubscribe(index?)

Paramètres
  index?: number

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L538">Extrait du test</a></strong><pre><code>obj.unsubscribe(handlerIdx)</code></pre></details><details class="api-symbol"><summary><code>subscribable.notify</code> · Méthode</summary><p>Transmet les données aux observateurs inscrits après la modification.</p><pre><code>subscribable.notify(payload?, silent?)

Paramètres
  payload?: Payload
  silent?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L534">Extrait du test</a></strong><pre><code>obj.notify({ key: &#39;val&#39; })</code></pre></details><h2 id="formivue-shared-expressions" tabindex="-1"><code>@formivue/shared/expressions</code> <a class="header-anchor" href="#formivue-shared-expressions" aria-label="Permalink to &quot;\`@formivue/shared/expressions\`&quot;">​</a></h2><p>Déjà décrits plus haut — <code>numberAggregates</code></p><details class="api-symbol"><summary><code>arithmetic</code> · Export</summary><pre><code>arithmetic: readonly [&quot;add&quot;, &quot;subtract&quot;, &quot;multiply&quot;, &quot;divide&quot;]</code></pre></details><details class="api-symbol"><summary><code>comparisons</code> · Export</summary><pre><code>comparisons: readonly [&quot;eq&quot;, &quot;neq&quot;, &quot;gt&quot;, &quot;gte&quot;, &quot;lt&quot;, &quot;lte&quot;, &quot;contains&quot;]</code></pre></details><details class="api-symbol"><summary><code>compileConnectorExpression</code> · Fonction</summary><pre><code>compileConnectorExpression(input, options?)

Paramètres
  input: unknown
  options?: ExpressionOptions

Retour
CompiledExpression&lt;Scalar&gt;</code></pre></details><details class="api-symbol"><summary><code>compileExpression</code> · Fonction</summary><pre><code>compileExpression(input, options?)

Paramètres
  input: unknown
  options?: ExpressionOptions &amp; {
  expectedType?: ExpressionType;
}

Retour
CompiledExpression&lt;Scalar&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/expressions.spec.ts#L32">Extrait du test</a></strong><pre><code>const compiled = compileExpression(input, { typeOf })</code></pre></details><details class="api-symbol"><summary><code>compileRuleCondition</code> · Fonction</summary><pre><code>compileRuleCondition(input, options?)

Paramètres
  input: unknown
  options?: ExpressionOptions

Retour
CompiledExpression&lt;boolean&gt;</code></pre></details><details class="api-symbol"><summary><code>compileRuleFormula</code> · Fonction</summary><pre><code>compileRuleFormula(input, options?)

Paramètres
  input: unknown
  options?: ExpressionOptions

Retour
CompiledExpression&lt;number | null&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/expressions.spec.ts#L213">Extrait du test</a></strong><pre><code>compileRuleFormula(value)</code></pre></details><details class="api-symbol"><summary><code>expressionLimits</code> · Export</summary><pre><code>expressionLimits: Readonly&lt;{
  readonly depth: 32;
  readonly nodes: 10000;
  readonly steps: 10000;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>maxDecimals</code> · Export</summary><pre><code>maxDecimals = 15</code></pre></details><details class="api-symbol"><summary><code>numericResult</code> · Fonction</summary><pre><code>numericResult(op, a, b)

Paramètres
  op: Arithmetic
  a: number | null
  b: number | null

Retour
number | null</code></pre></details><details class="api-symbol"><summary><code>parseExpression</code> · Fonction</summary><p>Detach and validate a native draft before rendering it. Type checks happen at compilation.</p><pre><code>parseExpression(input)

Paramètres
  input: unknown

Retour
Expression</code></pre></details><details class="api-symbol"><summary><code>roundingModes</code> · Export</summary><pre><code>roundingModes: readonly [&quot;halfUp&quot;, &quot;halfEven&quot;, &quot;floor&quot;, &quot;ceil&quot;, &quot;trunc&quot;]</code></pre></details><details class="api-symbol"><summary><code>scopes</code> · Export</summary><pre><code>scopes: readonly [&quot;field&quot;, &quot;row&quot;, &quot;self&quot;, &quot;dependency&quot;, &quot;context&quot;, &quot;steps&quot;, &quot;results&quot;, &quot;event&quot;, &quot;error&quot;]</code></pre></details><h3 id="class-expressionerror" tabindex="-1"><code>ExpressionError</code> <a class="header-anchor" href="#class-expressionerror" aria-label="Permalink to &quot;\`ExpressionError\` {#class-expressionerror}&quot;">​</a></h3><details class="api-symbol"><summary><code>ExpressionError</code> · Classe</summary><pre><code>ExpressionError extends Error
readonly code: ExpressionIssue;
readonly path: string;</code></pre></details><details class="api-symbol"><summary><code>new ExpressionError</code> · Constructeur</summary><pre><code>new ExpressionError(code, path)

Paramètres
  code: ExpressionIssue
  path: string

Retour
ExpressionError</code></pre></details>`,139)])])}const h=s(n,[["render",o]]);export{u as __pageData,h as default};
